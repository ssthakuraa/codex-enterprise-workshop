package com.codexenterprise.workshop.order;

import java.math.BigDecimal;

public record OrderLineDetail(
        long orderLineId,
        long itemId,
        String sku,
        String itemName,
        int quantity,
        BigDecimal unitPrice,
        BigDecimal lineTotal
) {
}
