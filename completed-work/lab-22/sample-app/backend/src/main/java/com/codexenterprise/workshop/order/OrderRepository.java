package com.codexenterprise.workshop.order;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.sql.PreparedStatement;
import java.sql.Statement;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public class OrderRepository {

    private final JdbcTemplate jdbcTemplate;

    public OrderRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<OrderSummary> findOrders() {
        return jdbcTemplate.query("""
                select oh.order_id, oh.order_number, oh.customer_id, c.display_name as customer_name,
                       oh.order_date, oh.status, oh.currency, oh.order_total
                from order_headers oh
                join customers c on c.customer_id = oh.customer_id
                order by oh.order_number
                """, (rs, rowNum) -> new OrderSummary(
                rs.getLong("order_id"),
                rs.getString("order_number"),
                rs.getLong("customer_id"),
                rs.getString("customer_name"),
                LocalDate.parse(rs.getString("order_date")),
                rs.getString("status"),
                rs.getString("currency"),
                rs.getBigDecimal("order_total")
        ));
    }

    public Optional<OrderDetail> findOrder(long orderId) {
        List<OrderDetail> orders = jdbcTemplate.query("""
                select oh.order_id, oh.order_number, oh.customer_id, c.display_name as customer_name,
                       oh.price_list_id, oh.order_date, oh.status, oh.currency, oh.order_total
                from order_headers oh
                join customers c on c.customer_id = oh.customer_id
                where oh.order_id = ?
                """, (rs, rowNum) -> new OrderDetail(
                rs.getLong("order_id"),
                rs.getString("order_number"),
                rs.getLong("customer_id"),
                rs.getString("customer_name"),
                rs.getLong("price_list_id"),
                LocalDate.parse(rs.getString("order_date")),
                rs.getString("status"),
                rs.getString("currency"),
                rs.getBigDecimal("order_total"),
                findLines(rs.getLong("order_id"))
        ), orderId);
        return orders.stream().findFirst();
    }

    public Optional<String> customerStatus(long customerId) {
        List<String> statuses = jdbcTemplate.query(
                "select status from customers where customer_id = ?",
                (rs, rowNum) -> rs.getString("status"),
                customerId
        );
        return statuses.stream().findFirst();
    }

    public Optional<String> priceListCurrency(long priceListId) {
        List<String> currencies = jdbcTemplate.query(
                "select currency from price_lists where price_list_id = ?",
                (rs, rowNum) -> rs.getString("currency"),
                priceListId
        );
        return currencies.stream().findFirst();
    }

    public Optional<PricedItem> findPrice(long priceListId, long itemId, LocalDate businessDate) {
        List<PricedItem> prices = jdbcTemplate.query("""
                select i.item_id, i.sku, i.item_name, pll.unit_price
                from price_list_lines pll
                join items i on i.item_id = pll.item_id
                where pll.price_list_id = ?
                  and pll.item_id = ?
                  and i.active = 1
                  and pll.effective_start_date <= ?
                  and (pll.effective_end_date is null or pll.effective_end_date >= ?)
                order by pll.effective_start_date desc
                limit 1
                """, (rs, rowNum) -> new PricedItem(
                rs.getLong("item_id"),
                rs.getString("sku"),
                rs.getString("item_name"),
                rs.getBigDecimal("unit_price")
        ), priceListId, itemId, businessDate.toString(), businessDate.toString());
        return prices.stream().findFirst();
    }

    public long insertOrderHeader(long customerId, long priceListId, LocalDate orderDate, String status, String currency, BigDecimal total) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement statement = connection.prepareStatement("""
                    insert into order_headers (customer_id, price_list_id, order_date, status, currency, order_total)
                    values (?, ?, ?, ?, ?, ?)
                    """, Statement.RETURN_GENERATED_KEYS);
            statement.setLong(1, customerId);
            statement.setLong(2, priceListId);
            statement.setString(3, orderDate.toString());
            statement.setString(4, status);
            statement.setString(5, currency);
            statement.setBigDecimal(6, total);
            return statement;
        }, keyHolder);
        Number key = keyHolder.getKey();
        if (key == null) {
            throw new IllegalStateException("Order insert did not return a key.");
        }
        return key.longValue();
    }

    public String assignOrderNumber(long orderId) {
        String orderNumber = "ORD-%05d".formatted(orderId);
        jdbcTemplate.update("update order_headers set order_number = ? where order_id = ?", orderNumber, orderId);
        return orderNumber;
    }

    public void insertLine(long orderId, long itemId, int quantity, BigDecimal unitPrice, BigDecimal lineTotal) {
        jdbcTemplate.update("""
                insert into order_lines (order_id, item_id, quantity, unit_price, line_total)
                values (?, ?, ?, ?, ?)
                """, orderId, itemId, quantity, unitPrice, lineTotal);
    }

    public void insertEvent(long orderId, String orderNumber, String status) {
        jdbcTemplate.update("""
                insert into order_events (order_id, event_type, event_payload)
                values (?, 'ORDER_SUBMITTED', ?)
                """, orderId, "{\"orderNumber\":\"%s\",\"status\":\"%s\"}".formatted(orderNumber, status));
    }

    public Optional<OrderIdempotencyRecord> findIdempotencyRecord(String idempotencyKey) {
        List<OrderIdempotencyRecord> records = jdbcTemplate.query("""
                select idempotency_key, request_fingerprint, response_json
                from order_idempotency_records
                where idempotency_key = ?
                """, (rs, rowNum) -> new OrderIdempotencyRecord(
                rs.getString("idempotency_key"),
                rs.getString("request_fingerprint"),
                rs.getString("response_json")
        ), idempotencyKey);
        return records.stream().findFirst();
    }

    public void insertIdempotencyRecord(String idempotencyKey, String fingerprint, String responseJson) {
        jdbcTemplate.update("""
                insert into order_idempotency_records (idempotency_key, request_fingerprint, response_json)
                values (?, ?, ?)
                """, idempotencyKey, fingerprint, responseJson);
    }

    private List<OrderLineDetail> findLines(long orderId) {
        return jdbcTemplate.query("""
                select ol.order_line_id, ol.item_id, i.sku, i.item_name, ol.quantity, ol.unit_price, ol.line_total
                from order_lines ol
                join items i on i.item_id = ol.item_id
                where ol.order_id = ?
                order by ol.order_line_id
                """, (rs, rowNum) -> new OrderLineDetail(
                rs.getLong("order_line_id"),
                rs.getLong("item_id"),
                rs.getString("sku"),
                rs.getString("item_name"),
                rs.getInt("quantity"),
                rs.getBigDecimal("unit_price"),
                rs.getBigDecimal("line_total")
        ), orderId);
    }

    public record PricedItem(long itemId, String sku, String itemName, BigDecimal unitPrice) {
    }
}
