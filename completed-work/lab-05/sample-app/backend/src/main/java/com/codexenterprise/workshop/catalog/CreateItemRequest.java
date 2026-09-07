package com.codexenterprise.workshop.catalog;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateItemRequest(
        @NotBlank @Size(max = 40) String sku,
        @NotBlank @Size(max = 120) String itemName
) {
}
