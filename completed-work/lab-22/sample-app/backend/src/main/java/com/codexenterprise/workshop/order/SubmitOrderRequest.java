package com.codexenterprise.workshop.order;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record SubmitOrderRequest(
        @NotNull Long customerId,
        @NotNull Long priceListId,
        @NotEmpty List<@Valid SubmitOrderLineRequest> lines
) {
}
