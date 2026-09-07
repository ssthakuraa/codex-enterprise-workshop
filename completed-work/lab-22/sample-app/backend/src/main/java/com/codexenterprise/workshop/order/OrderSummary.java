package com.codexenterprise.workshop.order;

import java.math.BigDecimal;
import java.time.LocalDate;

public record OrderSummary(
        long orderId,
        String orderNumber,
        long customerId,
        String customerName,
        LocalDate orderDate,
        String status,
        String currency,
        BigDecimal orderTotal
) {
}
