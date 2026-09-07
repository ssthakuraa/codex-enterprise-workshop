package com.codexenterprise.workshop.order;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record SubmitOrderLineRequest(
        @NotNull Long itemId,
        @Min(1) @Max(999) int quantity
) {
}
