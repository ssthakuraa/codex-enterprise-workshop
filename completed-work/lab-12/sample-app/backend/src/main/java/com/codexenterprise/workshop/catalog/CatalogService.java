package com.codexenterprise.workshop.catalog;

import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

import static org.springframework.http.HttpStatus.NOT_FOUND;
import static org.springframework.http.HttpStatus.CONFLICT;

@Service
public class CatalogService {

    private final CatalogRepository catalogRepository;

    public CatalogService(CatalogRepository catalogRepository) {
        this.catalogRepository = catalogRepository;
    }

    public List<Item> listItems() {
        return catalogRepository.findItems();
    }

    public Item createItem(CreateItemRequest request) {
        String sku = request.sku().trim().toUpperCase();
        String itemName = request.itemName().trim();
        if (catalogRepository.existsBySku(sku)) {
            throw new ResponseStatusException(CONFLICT, "An item with this SKU already exists.");
        }
        return catalogRepository.insertItem(sku, itemName);
    }

    public List<PriceList> listPriceLists() {
        return catalogRepository.findPriceLists();
    }

    public List<PriceListLine> listPriceListLines(long priceListId) {
        return catalogRepository.findPriceListLines(priceListId);
    }

    public EffectivePrice getEffectivePrice(long priceListId, long itemId, LocalDate asOfDate) {
        return catalogRepository.findEffectivePrice(priceListId, itemId, asOfDate)
                .orElseThrow(() -> new ResponseStatusException(
                        NOT_FOUND,
                        "No effective price exists for the selected item, price list, and date."
                ));
    }
}
