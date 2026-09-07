package com.codexenterprise.workshop.catalog;

import java.math.BigDecimal;
import java.time.LocalDate;

public record EffectivePrice(
        long priceListId,
        String priceListName,
        String currency,
        long itemId,
        String sku,
        String itemName,
        BigDecimal unitPrice,
        LocalDate asOfDate,
        LocalDate effectiveStartDate,
        LocalDate effectiveEndDate
) {
}
