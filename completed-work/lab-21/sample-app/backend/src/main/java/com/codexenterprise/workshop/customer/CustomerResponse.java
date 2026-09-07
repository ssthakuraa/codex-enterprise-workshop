package com.codexenterprise.workshop.customer;

public record CustomerResponse(
        long customerId,
        String customerNumber,
        String displayName,
        String email,
        String status,
        AddressResponse billingAddress
) {
}
