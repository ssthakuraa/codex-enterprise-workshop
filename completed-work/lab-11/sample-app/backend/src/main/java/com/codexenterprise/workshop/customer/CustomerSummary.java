package com.codexenterprise.workshop.customer;

public record CustomerSummary(
        long customerId,
        String customerNumber,
        String displayName,
        String email,
        String status,
        String region
) {
}
