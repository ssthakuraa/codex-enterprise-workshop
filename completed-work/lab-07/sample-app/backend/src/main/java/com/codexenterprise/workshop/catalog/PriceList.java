package com.codexenterprise.workshop.catalog;

public record PriceList(
        long priceListId,
        String name,
        String currency
) {
}
