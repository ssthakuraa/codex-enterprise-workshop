package com.codexenterprise.workshop.order;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Clock;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.springframework.http.HttpStatus.CONFLICT;
import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
public class OrderService {

    private static final BigDecimal APPROVAL_THRESHOLD = new BigDecimal("1000.00");

    private final OrderRepository orderRepository;
    private final SubmitOrderFingerprint fingerprint;
    private final ObjectMapper objectMapper;
    private final Clock clock;

    public OrderService(OrderRepository orderRepository, SubmitOrderFingerprint fingerprint, ObjectMapper objectMapper, Clock clock) {
        this.orderRepository = orderRepository;
        this.fingerprint = fingerprint;
        this.objectMapper = objectMapper;
        this.clock = clock;
    }

    public List<OrderSummary> listOrders() {
        return orderRepository.findOrders();
    }

    public OrderDetail getOrder(long orderId) {
        return orderRepository.findOrder(orderId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Order was not found."));
    }

    @Transactional
    public OrderDetail submitOrder(SubmitOrderRequest request, String idempotencyKey) {
        validateRequest(request);
        String requestFingerprint = fingerprint.fingerprint(request);
        return orderRepository.findIdempotencyRecord(idempotencyKey)
                .map(record -> replayOrReject(record, requestFingerprint))
                .orElseGet(() -> createOrder(request, idempotencyKey, requestFingerprint));
    }

    private void validateRequest(SubmitOrderRequest request) {
        String customerStatus = orderRepository.customerStatus(request.customerId())
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Customer was not found."));
        if (!"ACTIVE".equals(customerStatus)) {
            throw new ResponseStatusException(BAD_REQUEST, "Customer must be active.");
        }
        Set<Long> itemIds = new HashSet<>();
        for (SubmitOrderLineRequest line : request.lines()) {
            if (!itemIds.add(line.itemId())) {
                throw new ResponseStatusException(BAD_REQUEST, "Duplicate item lines are not allowed.");
            }
        }
    }

    private OrderDetail createOrder(SubmitOrderRequest request, String idempotencyKey, String requestFingerprint) {
        String currency = orderRepository.priceListCurrency(request.priceListId())
                .orElseThrow(() -> new ResponseStatusException(BAD_REQUEST, "Price list was not found."));
        LocalDate businessDate = LocalDate.now(clock);
        BigDecimal total = BigDecimal.ZERO;
        List<PricedLine> pricedLines = new java.util.ArrayList<>();

        for (SubmitOrderLineRequest line : request.lines()) {
            OrderRepository.PricedItem pricedItem = orderRepository.findPrice(request.priceListId(), line.itemId(), businessDate)
                    .orElseThrow(() -> new ResponseStatusException(BAD_REQUEST, "Every item must have an active effective price."));
            BigDecimal lineTotal = pricedItem.unitPrice().multiply(BigDecimal.valueOf(line.quantity())).setScale(2, RoundingMode.HALF_UP);
            pricedLines.add(new PricedLine(pricedItem.itemId(), line.quantity(), pricedItem.unitPrice(), lineTotal));
            total = total.add(lineTotal);
        }

        total = total.setScale(2, RoundingMode.HALF_UP);
        String status = total.compareTo(APPROVAL_THRESHOLD) > 0 ? "PENDING_APPROVAL" : "SUBMITTED";
        long orderId = orderRepository.insertOrderHeader(request.customerId(), request.priceListId(), businessDate, status, currency, total);
        String orderNumber = orderRepository.assignOrderNumber(orderId);
        for (PricedLine line : pricedLines) {
            orderRepository.insertLine(orderId, line.itemId(), line.quantity(), line.unitPrice(), line.lineTotal());
        }
        orderRepository.insertEvent(orderId, orderNumber, status);
        OrderDetail response = getOrder(orderId);
        orderRepository.insertIdempotencyRecord(idempotencyKey, requestFingerprint, writeResponse(response));
        return response;
    }

    private OrderDetail replayOrReject(OrderIdempotencyRecord record, String requestFingerprint) {
        if (!record.requestFingerprint().equals(requestFingerprint)) {
            throw new ResponseStatusException(CONFLICT, "Idempotency key was already used for a different order request.");
        }
        try {
            return objectMapper.readValue(record.responseJson(), OrderDetail.class);
        } catch (JsonProcessingException ex) {
            throw new IllegalStateException("Stored order idempotency response could not be read.", ex);
        }
    }

    private String writeResponse(OrderDetail response) {
        try {
            return objectMapper.writeValueAsString(response);
        } catch (JsonProcessingException ex) {
            throw new IllegalStateException("Unable to store order idempotency response.", ex);
        }
    }

    private record PricedLine(long itemId, int quantity, BigDecimal unitPrice, BigDecimal lineTotal) {
    }
}
