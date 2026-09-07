package com.codexenterprise.workshop.customer;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AddressRequest(
        @NotBlank @Size(max = 120) String line1,
        @NotBlank @Size(max = 80) String city,
        @Size(max = 80) String region,
        @NotBlank @Size(max = 20) String postalCode,
        @NotBlank @Size(max = 8) String countryCode
) {
}
