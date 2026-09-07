package com.codexenterprise.workshop.reference;

import com.codexenterprise.workshop.common.ApiResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/reference")
public class ReferenceDataController {

    private final ReferenceDataService referenceDataService;

    public ReferenceDataController(ReferenceDataService referenceDataService) {
        this.referenceDataService = referenceDataService;
    }

    @GetMapping("/countries")
    public ApiResponse<List<Country>> listCountries() {
        return ApiResponse.ok(referenceDataService.listCountries());
    }

    @GetMapping("/shipping-methods")
    public ApiResponse<List<ShippingMethod>> listShippingMethods() {
        return ApiResponse.ok(referenceDataService.listShippingMethods());
    }
}
