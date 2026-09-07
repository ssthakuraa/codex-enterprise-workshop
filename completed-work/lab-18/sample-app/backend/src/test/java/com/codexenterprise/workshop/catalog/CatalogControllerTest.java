package com.codexenterprise.workshop.catalog;

import com.codexenterprise.workshop.WorkshopApplication;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.jdbc.core.JdbcTemplate;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(classes = WorkshopApplication.class)
@AutoConfigureMockMvc
class CatalogControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @BeforeEach
    void removeCreatedTestItem() {
        jdbcTemplate.update("delete from items where sku = ?", "SKU-COCOA-001");
    }

    @Test
    void listsSeededItems() throws Exception {
        mockMvc.perform(get("/api/catalog/items"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data", hasSize(4)))
                .andExpect(jsonPath("$.data[0].sku").value("SKU-COFFEE-001"));
    }

    @Test
    void createsAnActiveItemWithNormalizedSku() throws Exception {
        mockMvc.perform(post("/api/catalog/items")
                        .contentType(APPLICATION_JSON)
                        .content("""
                                {"sku":" sku-cocoa-001 ","itemName":"Drinking Chocolate"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.sku").value("SKU-COCOA-001"))
                .andExpect(jsonPath("$.data.itemName").value("Drinking Chocolate"))
                .andExpect(jsonPath("$.data.active").value(true));
    }

    @Test
    void rejectsBlankItemFields() throws Exception {
        mockMvc.perform(post("/api/catalog/items")
                        .contentType(APPLICATION_JSON)
                        .content("{\"sku\":\" \",\"itemName\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").isNotEmpty());
    }

    @Test
    void rejectsDuplicateSku() throws Exception {
        mockMvc.perform(post("/api/catalog/items")
                        .contentType(APPLICATION_JSON)
                        .content("""
                                {"sku":"sku-coffee-001","itemName":"Duplicate"}
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("An item with this SKU already exists."));
    }

    @Test
    void listsSeededPriceLists() throws Exception {
        mockMvc.perform(get("/api/catalog/price-lists"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data", hasSize(3)))
                .andExpect(jsonPath("$.data[0].currency").value("EUR"));
    }

    @Test
    void listsPriceListLinesForSelectedPriceList() throws Exception {
        mockMvc.perform(get("/api/catalog/price-lists/2001/lines"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data", hasSize(5)))
                .andExpect(jsonPath("$.data[0].unitPrice").value(17.99))
                .andExpect(jsonPath("$.data[1].unitPrice").value(18.99));
    }

    @Test
    void returnsEffectivePriceOnInclusiveEndDateBoundary() throws Exception {
        mockMvc.perform(get("/api/catalog/price-lists/2001/items/1001/effective-price")
                        .queryParam("asOfDate", "2026-06-30"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.unitPrice").value(17.99))
                .andExpect(jsonPath("$.data.asOfDate").value("2026-06-30"));
    }

    @Test
    void returnsEffectivePriceForSelectedItemPriceListAndDate() throws Exception {
        mockMvc.perform(get("/api/catalog/price-lists/2001/items/1001/effective-price")
                        .queryParam("asOfDate", "2026-08-31"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.sku").value("SKU-COFFEE-001"))
                .andExpect(jsonPath("$.data.unitPrice").value(18.99))
                .andExpect(jsonPath("$.data.asOfDate").value("2026-08-31"));
    }

    @Test
    void returnsNotFoundWhenEffectivePriceDoesNotExist() throws Exception {
        mockMvc.perform(get("/api/catalog/price-lists/2001/items/1001/effective-price")
                        .queryParam("asOfDate", "2025-12-31"))
                .andExpect(status().isNotFound());
    }
}
