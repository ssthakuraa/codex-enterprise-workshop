package com.codexenterprise.workshop.catalog;

public record Item(
        long itemId,
        String sku,
        String itemName,
        boolean active
) {
}
