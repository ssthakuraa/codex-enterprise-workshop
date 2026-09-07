package com.codexenterprise.workshop.reference;

import com.codexenterprise.workshop.common.ApiResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/reference")
public class CurrencyController {

    private final CurrencyService currencyService;

    public CurrencyController(CurrencyService currencyService) {
        this.currencyService = currencyService;
    }

    @GetMapping("/currencies")
    public ApiResponse<List<Currency>> listCurrencies() {
        return ApiResponse.ok(currencyService.listCurrencies());
    }
}
