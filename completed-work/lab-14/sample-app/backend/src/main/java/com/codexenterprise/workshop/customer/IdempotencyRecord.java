package com.codexenterprise.workshop.customer;

public record IdempotencyRecord(
        String idempotencyKey,
        String requestFingerprint,
        String responseJson
) {
}
