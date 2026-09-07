package com.codexenterprise.workshop.customer;

public record AddressResponse(
        String line1,
        String city,
        String region,
        String postalCode,
        String countryCode
) {
}
