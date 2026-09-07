package com.codexenterprise.workshop.customer;

import org.springframework.stereotype.Component;

import java.util.Locale;

@Component
public class CustomerRequestNormalizer {

    public CustomerOnboardingRequest normalize(CustomerOnboardingRequest request) {
        AddressRequest address = request.billingAddress();
        return new CustomerOnboardingRequest(
                clean(request.displayName()),
                clean(request.email()).toLowerCase(Locale.ROOT),
                new AddressRequest(
                        clean(address.line1()),
                        clean(address.city()),
                        cleanNullable(address.region()),
                        clean(address.postalCode()),
                        clean(address.countryCode()).toUpperCase(Locale.ROOT)
                )
        );
    }

    private String clean(String value) {
        return value == null ? "" : value.trim();
    }

    private String cleanNullable(String value) {
        String cleaned = clean(value);
        return cleaned.isBlank() ? null : cleaned;
    }
}
