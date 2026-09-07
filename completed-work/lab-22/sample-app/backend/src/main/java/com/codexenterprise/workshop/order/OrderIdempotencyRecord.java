package com.codexenterprise.workshop.order;

public record OrderIdempotencyRecord(
        String idempotencyKey,
        String requestFingerprint,
        String responseJson
) {
}
