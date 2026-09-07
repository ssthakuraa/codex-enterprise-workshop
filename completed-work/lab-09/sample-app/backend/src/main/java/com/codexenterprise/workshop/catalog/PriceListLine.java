package com.codexenterprise.workshop.catalog;

import java.math.BigDecimal;
import java.time.LocalDate;

public record PriceListLine(
        long priceListLineId,
        long priceListId,
        long itemId,
        String sku,
        String itemName,
        BigDecimal unitPrice,
        LocalDate effectiveStartDate,
        LocalDate effectiveEndDate
) {
}
