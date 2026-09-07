package com.codexenterprise.workshop.catalog;

import com.codexenterprise.workshop.common.ApiResponse;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/catalog")
public class CatalogController {

    private final CatalogService catalogService;

    public CatalogController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping("/items")
    public ApiResponse<List<Item>> listItems() {
        return ApiResponse.ok(catalogService.listItems());
    }

    @PostMapping("/items")
    public ApiResponse<Item> createItem(@Valid @RequestBody CreateItemRequest request) {
        return ApiResponse.ok(catalogService.createItem(request), "Item created.");
    }

    @GetMapping("/price-lists")
    public ApiResponse<List<PriceList>> listPriceLists() {
        return ApiResponse.ok(catalogService.listPriceLists());
    }

    @GetMapping("/price-lists/{priceListId}/lines")
    public ApiResponse<List<PriceListLine>> listPriceListLines(@PathVariable long priceListId) {
        return ApiResponse.ok(catalogService.listPriceListLines(priceListId));
    }

    @GetMapping("/price-lists/{priceListId}/items/{itemId}/effective-price")
    public ApiResponse<EffectivePrice> getEffectivePrice(
            @PathVariable long priceListId,
            @PathVariable long itemId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate asOfDate
    ) {
        return ApiResponse.ok(catalogService.getEffectivePrice(priceListId, itemId, asOfDate));
    }
}
