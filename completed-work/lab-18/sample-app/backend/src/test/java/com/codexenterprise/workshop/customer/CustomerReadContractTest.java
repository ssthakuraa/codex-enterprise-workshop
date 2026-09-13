package com.codexenterprise.workshop.customer;

import com.codexenterprise.workshop.WorkshopApplication;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Locale;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(
        classes = WorkshopApplication.class,
        properties = {
                "spring.datasource.url=jdbc:sqlite:file:customer-read-contract?mode=memory&cache=shared",
                "spring.sql.init.mode=always"
        }
)
@AutoConfigureMockMvc
class CustomerReadContractTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @BeforeEach
    void seedCustomers() {
        jdbcTemplate.update("delete from idempotency_records");
        jdbcTemplate.update("delete from customer_events");
        jdbcTemplate.update("delete from customer_addresses");
        jdbcTemplate.update("delete from customers");

        insertCustomer(9101, "CUST-09101", "Northstar Coffee", "buyer@northstar.example", "ACTIVE", "CA");
        insertCustomer(9102, "CUST-09102", "Maple Supply", "orders@maple.example", "ON_HOLD", "ON");
        insertCustomer(9103, "CUST-09103", "London Market", "ap@london.example", "ACTIVE", "ENG");
    }

    @Test
    void supportsCanonicalQueryAndCompatibleEmailSearchWithoutSummaryAddressLeak() throws Exception {
        assertSingleSearch("q", "northstar", "CUST-09101");
        assertSingleSearch("q", "09102", "CUST-09102");
        assertSingleSearch("q", "AP@LONDON.EXAMPLE", "CUST-09103");
        assertSingleSearch("email", " BUYER@NORTHSTAR.EXAMPLE ", "CUST-09101");

        mockMvc.perform(get("/api/customers")
                        .queryParam("q", "maple")
                        .queryParam("email", "buyer@northstar.example"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(1))
                .andExpect(jsonPath("$.data[0].customerNumber").value("CUST-09102"));

        mockMvc.perform(get("/api/customers").queryParam("q", "northstar"))
                .andExpect(jsonPath("$.data[0].region").value("CA"))
                .andExpect(jsonPath("$.data[0].billingAddress").doesNotExist())
                .andExpect(jsonPath("$.data[0].line1").doesNotExist());
    }

    @Test
    void supportsUnfilteredStatusRegionAndCombinedFilters() throws Exception {
        mockMvc.perform(get("/api/customers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(3));

        mockMvc.perform(get("/api/customers").queryParam("status", "active"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(2));

        mockMvc.perform(get("/api/customers").queryParam("region", "on"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(1))
                .andExpect(jsonPath("$.data[0].customerNumber").value("CUST-09102"));

        mockMvc.perform(get("/api/customers")
                        .queryParam("status", "ACTIVE")
                        .queryParam("region", "ENG"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(1))
                .andExpect(jsonPath("$.data[0].customerNumber").value("CUST-09103"));
    }

    @Test
    void normalizesLowercaseStatusIndependentlyOfDefaultLocale() throws Exception {
        Locale originalLocale = Locale.getDefault();
        try {
            Locale.setDefault(Locale.forLanguageTag("tr-TR"));

            mockMvc.perform(get("/api/customers").queryParam("status", "active"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.length()").value(2));
        } finally {
            Locale.setDefault(originalLocale);
        }
    }

    @Test
    void returnsNotFoundForUnknownCustomerDetail() throws Exception {
        mockMvc.perform(get("/api/customers/999999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.success").value(false));
    }

    private void assertSingleSearch(String parameter, String value, String customerNumber) throws Exception {
        mockMvc.perform(get("/api/customers").queryParam(parameter, value))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.length()").value(1))
                .andExpect(jsonPath("$.data[0].customerNumber").value(customerNumber));
    }

    private void insertCustomer(
            long customerId,
            String customerNumber,
            String displayName,
            String email,
            String status,
            String region
    ) {
        jdbcTemplate.update("""
                insert into customers (customer_id, customer_number, display_name, email, status)
                values (?, ?, ?, ?, ?)
                """, customerId, customerNumber, displayName, email, status);
        jdbcTemplate.update("""
                insert into customer_addresses (
                    customer_id, address_type, line1, city, region, postal_code, country_code, primary_flag
                ) values (?, 'BILL_TO', ?, ?, ?, ?, 'US', 1)
                """, customerId, customerNumber + " Billing", displayName, region, "00000");
    }
}
