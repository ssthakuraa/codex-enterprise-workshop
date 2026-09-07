package com.codexenterprise.workshop.customer;

import com.codexenterprise.workshop.WorkshopApplication;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.notNullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(classes = WorkshopApplication.class)
@AutoConfigureMockMvc
class CustomerOnboardingTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @BeforeEach
    void resetCustomerTables() {
        jdbcTemplate.update("delete from idempotency_records");
        jdbcTemplate.update("delete from customer_events");
        jdbcTemplate.update("delete from customer_addresses");
        jdbcTemplate.update("delete from customers");
    }

    @Test
    void createsCustomerAddressEventAndIdempotencyRecordAtomically() throws Exception {
        mockMvc.perform(post("/api/customers")
                        .header("Idempotency-Key", "customer-create-001")
                        .contentType("application/json")
                        .content("""
                                {
                                  "displayName": "  Northstar Coffee  ",
                                  "email": "  BUYER@NORTHSTAR.EXAMPLE  ",
                                  "billingAddress": {
                                    "line1": " 100 Market Street ",
                                    "city": " San Francisco ",
                                    "region": "CA",
                                    "postalCode": "94105",
                                    "countryCode": " us "
                                  }
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.customerId", notNullValue()))
                .andExpect(jsonPath("$.data.customerNumber", notNullValue()))
                .andExpect(jsonPath("$.data.displayName").value("Northstar Coffee"))
                .andExpect(jsonPath("$.data.email").value("buyer@northstar.example"))
                .andExpect(jsonPath("$.data.billingAddress.countryCode").value("US"));

        assertCounts(1, 1, 1, 1);
    }

    @Test
    void replaysEquivalentNormalizedRequestForSameIdempotencyKey() throws Exception {
        String first = """
                {
                  "displayName": "Northstar Replay",
                  "email": "replay@northstar.example",
                  "billingAddress": {
                    "line1": "100 Market Street",
                    "city": "San Francisco",
                    "region": "CA",
                    "postalCode": "94105",
                    "countryCode": "US"
                  }
                }
                """;
        String equivalent = """
                {
                  "displayName": " Northstar Replay ",
                  "email": " REPLAY@NORTHSTAR.EXAMPLE ",
                  "billingAddress": {
                    "line1": " 100 Market Street ",
                    "city": " San Francisco ",
                    "region": "CA",
                    "postalCode": "94105",
                    "countryCode": "us"
                  }
                }
                """;

        mockMvc.perform(post("/api/customers")
                        .header("Idempotency-Key", "customer-create-002")
                        .contentType("application/json")
                        .content(first))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.email").value("replay@northstar.example"));

        mockMvc.perform(post("/api/customers")
                        .header("Idempotency-Key", "customer-create-002")
                        .contentType("application/json")
                        .content(equivalent))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.email").value("replay@northstar.example"));

        assertCounts(1, 1, 1, 1);
    }

    @Test
    void rejectsDifferentRequestForSameIdempotencyKey() throws Exception {
        createCustomer("customer-create-003", "Delta Buyer", "delta@northstar.example");

        mockMvc.perform(post("/api/customers")
                        .header("Idempotency-Key", "customer-create-003")
                        .contentType("application/json")
                        .content(validCustomerJson("Other Buyer", "other@northstar.example")))
                .andExpect(status().isConflict());

        assertCounts(1, 1, 1, 1);
    }

    @Test
    void rejectsDuplicateEmailForDifferentIdempotencyKey() throws Exception {
        createCustomer("customer-create-004", "Echo Buyer", "echo@northstar.example");

        mockMvc.perform(post("/api/customers")
                        .header("Idempotency-Key", "customer-create-005")
                        .contentType("application/json")
                        .content(validCustomerJson("Echo Duplicate", " ECHO@NORTHSTAR.EXAMPLE ")))
                .andExpect(status().isConflict());

        assertCounts(1, 1, 1, 1);
    }

    @Test
    void invalidRequestWritesNoRows() throws Exception {
        mockMvc.perform(post("/api/customers")
                        .header("Idempotency-Key", "customer-create-006")
                        .contentType("application/json")
                        .content("""
                                {
                                  "displayName": "",
                                  "email": "not-an-email",
                                  "billingAddress": null
                                }
                                """))
                .andExpect(status().isBadRequest());

        assertCounts(0, 0, 0, 0);
    }

    @Test
    void missingIdempotencyKeyWritesNoRows() throws Exception {
        mockMvc.perform(post("/api/customers")
                        .contentType("application/json")
                        .content(validCustomerJson("Foxtrot Buyer", "foxtrot@northstar.example")))
                .andExpect(status().isBadRequest());

        assertCounts(0, 0, 0, 0);
    }

    @Test
    void searchesByNameStatusAndRegionWithoutAddressLeak() throws Exception {
        createCustomer("customer-create-007", "Golf Buyer", "golf@northstar.example");

        mockMvc.perform(get("/api/customers")
                        .queryParam("q", "golf")
                        .queryParam("status", "active")
                        .queryParam("region", "ca"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.length()").value(1))
                .andExpect(jsonPath("$.data[0].email").value("golf@northstar.example"))
                .andExpect(jsonPath("$.data[0].region").value("CA"))
                .andExpect(jsonPath("$.data[0].billingAddress").doesNotExist());
    }

    @Test
    void returnsCustomerDetailsOnDemand() throws Exception {
        createCustomer("customer-create-009", "Indigo Buyer", "indigo@northstar.example");
        Long customerId = jdbcTemplate.queryForObject(
                "select customer_id from customers where email = ?",
                Long.class,
                "indigo@northstar.example"
        );

        mockMvc.perform(get("/api/customers/{customerId}", customerId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.displayName").value("Indigo Buyer"))
                .andExpect(jsonPath("$.data.billingAddress.city").value("San Francisco"));
    }

    @Test
    void returnsEmptySearchResultForUnknownEmail() throws Exception {
        createCustomer("customer-create-008", "Hotel Buyer", "hotel@northstar.example");

        mockMvc.perform(get("/api/customers")
                        .queryParam("q", "missing"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.length()").value(0));
    }

    private void createCustomer(String idempotencyKey, String displayName, String email) throws Exception {
        mockMvc.perform(post("/api/customers")
                        .header("Idempotency-Key", idempotencyKey)
                        .contentType("application/json")
                        .content(validCustomerJson(displayName, email)))
                .andExpect(status().isCreated());
    }

    private String validCustomerJson(String displayName, String email) {
        return """
                {
                  "displayName": "%s",
                  "email": "%s",
                  "billingAddress": {
                    "line1": "100 Market Street",
                    "city": "San Francisco",
                    "region": "CA",
                    "postalCode": "94105",
                    "countryCode": "US"
                  }
                }
                """.formatted(displayName, email);
    }

    private void assertCounts(int customers, int addresses, int events, int idempotencyRecords) {
        org.assertj.core.api.Assertions.assertThat(customerRepository.countRows("customers")).isEqualTo(customers);
        org.assertj.core.api.Assertions.assertThat(customerRepository.countRows("customer_addresses")).isEqualTo(addresses);
        org.assertj.core.api.Assertions.assertThat(customerRepository.countRows("customer_events")).isEqualTo(events);
        org.assertj.core.api.Assertions.assertThat(customerRepository.countRows("idempotency_records")).isEqualTo(idempotencyRecords);
    }
}
