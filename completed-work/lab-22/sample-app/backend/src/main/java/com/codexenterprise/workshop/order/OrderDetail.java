package com.codexenterprise.workshop.order;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record OrderDetail(
        long orderId,
        String orderNumber,
        long customerId,
        String customerName,
        long priceListId,
        LocalDate orderDate,
        String status,
        String currency,
        BigDecimal orderTotal,
        List<OrderLineDetail> lines
) {
}
