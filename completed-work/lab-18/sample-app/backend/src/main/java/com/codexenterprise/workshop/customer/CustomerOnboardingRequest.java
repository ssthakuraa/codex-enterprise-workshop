package com.codexenterprise.workshop.customer;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CustomerOnboardingRequest(
        @NotBlank @Size(max = 120) String displayName,
        @NotBlank @Size(max = 160) String email,
        @Valid @NotNull AddressRequest billingAddress
) {
}
