package com.codexenterprise.workshop.order;

import com.codexenterprise.workshop.WorkshopApplication;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.notNullValue;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(classes = WorkshopApplication.class)
@AutoConfigureMockMvc
class OrderControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @MockBean
    private Clock clock;

    @BeforeEach
    void resetOrderState() {
        when(clock.instant()).thenReturn(Instant.parse("2026-08-31T00:00:00Z"));
        when(clock.getZone()).thenReturn(ZoneOffset.UTC);

        jdbcTemplate.update("delete from order_idempotency_records");
        jdbcTemplate.update("delete from order_events");
        jdbcTemplate.update("delete from order_lines");
        jdbcTemplate.update("delete from order_headers");
        jdbcTemplate.update("delete from idempotency_records");
        jdbcTemplate.update("delete from customer_events");
        jdbcTemplate.update("delete from customer_addresses");
        jdbcTemplate.update("delete from customers");
        jdbcTemplate.update("delete from price_list_lines where item_id >= 9000");
        jdbcTemplate.update("delete from items where item_id >= 9000");
        jdbcTemplate.update("""
                insert into customers (customer_id, customer_number, display_name, email, status)
                values (1, 'CUST-00001', 'Northstar Coffee', 'buyer@northstar.example', 'ACTIVE')
                """);
    }

    @Test
    void readsSeededOrderListAndDetailShape() throws Exception {
        jdbcTemplate.update("""
                insert into order_headers (order_id, order_number, customer_id, price_list_id, order_date, status, currency, order_total)
                values (1, 'ORD-00001', 1, 2001, '2026-08-31', 'SUBMITTED', 'USD', 18.99)
                """);
        jdbcTemplate.update("""
                insert into order_lines (order_id, item_id, quantity, unit_price, line_total)
                values (1, 1001, 1, 18.99, 18.99)
                """);

        mockMvc.perform(get("/api/orders"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].orderNumber").value("ORD-00001"))
                .andExpect(jsonPath("$.data[0].customerName").value("Northstar Coffee"));

        mockMvc.perform(get("/api/orders/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.lines[0].sku").value("SKU-COFFEE-001"))
                .andExpect(jsonPath("$.data.lines[0].lineTotal").value(18.99));
    }

    @Test
    void submitsOrderWithServerOwnedPricesTotalsAndStatus() throws Exception {
        mockMvc.perform(post("/api/orders")
                        .header("Idempotency-Key", "order-submit-001")
                        .contentType("application/json")
                        .content("""
                                {
                                  "customerId": 1,
                                  "priceListId": 2001,
                                  "clientTotal": 0.01,
                                  "lines": [
                                    { "itemId": 1001, "quantity": 2 },
                                    { "itemId": 1002, "quantity": 1 }
                                  ]
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.orderNumber", notNullValue()))
                .andExpect(jsonPath("$.data.status").value("SUBMITTED"))
                .andExpect(jsonPath("$.data.currency").value("USD"))
                .andExpect(jsonPath("$.data.orderTotal").value(50.47))
                .andExpect(jsonPath("$.data.lines[0].unitPrice").value(18.99));

        assertThat(rowCount("order_headers")).isEqualTo(1);
        assertThat(rowCount("order_lines")).isEqualTo(2);
        assertThat(rowCount("order_events")).isEqualTo(1);
        assertThat(rowCount("order_idempotency_records")).isEqualTo(1);
    }

    @Test
    void setsPendingApprovalOnlyWhenTotalExceedsThreshold() throws Exception {
        mockMvc.perform(post("/api/orders")
                        .header("Idempotency-Key", "order-submit-002")
                        .contentType("application/json")
                        .content("""
                                {
                                  "customerId": 1,
                                  "priceListId": 2001,
                                  "lines": [
                                    { "itemId": 1001, "quantity": 53 }
                                  ]
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("PENDING_APPROVAL"))
                .andExpect(jsonPath("$.data.orderTotal").value(1006.47));
    }

    @ParameterizedTest(name = "{0}")
    @CsvSource({
            "ORDER-012, 1000.00, 1,   201, SUBMITTED",
            "ORDER-013, 1000.01, 1,   201, PENDING_APPROVAL",
            "ORDER-014, 1.00,    999, 201, SUBMITTED",
            "ORDER-015, 1.00,   1000, 400, REJECTED"
    })
    void verifiesOrderBoundaries(String caseId, String price, int quantity, int httpStatus, String expectedStatus) throws Exception {
        jdbcTemplate.update("insert into items (item_id, sku, item_name, active) values (9900, 'BOUNDARY', 'Fixture', 1)");
        jdbcTemplate.update("""
                insert into price_list_lines (price_list_line_id, price_list_id, item_id, unit_price, effective_start_date)
                values (9900, 2001, 9900, ?, '2026-01-01')
                """, price);

        var result = mockMvc.perform(post("/api/orders")
                        .header("Idempotency-Key", caseId)
                        .contentType("application/json")
                        .content("""
                                {"customerId":1,"priceListId":2001,"lines":[{"itemId":9900,"quantity":%d}]}
                                """.formatted(quantity)))
                .andExpect(status().is(httpStatus));

        int expectedRows = httpStatus == 201 ? 1 : 0;
        assertThat(jdbcTemplate.queryForObject("select count(*) from order_headers", Integer.class)).isEqualTo(expectedRows);
        assertThat(jdbcTemplate.queryForObject("select count(*) from order_lines", Integer.class)).isEqualTo(expectedRows);
        if (expectedRows == 1) {
            result.andExpect(jsonPath("$.data.status").value(expectedStatus))
                    .andExpect(jsonPath("$.data.lines[0].quantity").value(quantity))
                    .andExpect(jsonPath("$.data.orderTotal").value(Double.parseDouble(price) * quantity));
        }
    }

    @Test
    void replaysEquivalentOrderAndRejectsMismatch() throws Exception {
        String orderJson = """
                {
                  "customerId": 1,
                  "priceListId": 2001,
                  "lines": [
                    { "itemId": 1001, "quantity": 1 }
                  ]
                }
                """;

        mockMvc.perform(post("/api/orders")
                        .header("Idempotency-Key", "order-submit-003")
                        .contentType("application/json")
                        .content(orderJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.orderNumber", notNullValue()));

        mockMvc.perform(post("/api/orders")
                        .header("Idempotency-Key", "order-submit-003")
                        .contentType("application/json")
                        .content(orderJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.orderNumber", notNullValue()));

        mockMvc.perform(post("/api/orders")
                        .header("Idempotency-Key", "order-submit-003")
                        .contentType("application/json")
                        .content("""
                                {
                                  "customerId": 1,
                                  "priceListId": 2001,
                                  "lines": [
                                    { "itemId": 1001, "quantity": 2 }
                                  ]
                                }
                                """))
                .andExpect(status().isConflict());

        assertThat(rowCount("order_headers")).isEqualTo(1);
        assertThat(rowCount("order_lines")).isEqualTo(1);
    }

    @Test
    void rejectsDuplicateLinesWithoutWritingOrderRows() throws Exception {
        mockMvc.perform(post("/api/orders")
                        .header("Idempotency-Key", "order-submit-004")
                        .contentType("application/json")
                        .content("""
                                {
                                  "customerId": 1,
                                  "priceListId": 2001,
                                  "lines": [
                                    { "itemId": 1001, "quantity": 1 },
                                    { "itemId": 1001, "quantity": 2 }
                                  ]
                                }
                                """))
                .andExpect(status().isBadRequest());

        assertThat(rowCount("order_headers")).isZero();
        assertThat(rowCount("order_lines")).isZero();
    }

    @Test
    void rejectsMissingAndInactiveCustomersWithoutWritingOrderRows() throws Exception {
        submit("order-submit-missing-customer", 404, 99, 1001, 1);

        jdbcTemplate.update("""
                insert into customers (customer_id, customer_number, display_name, email, status)
                values (2, 'CUST-00002', 'Paused Buyer', 'paused@example.test', 'ON_HOLD')
                """);
        submit("order-submit-inactive-customer", 400, 2, 1001, 1);

        assertNoOrderState();
    }

    @Test
    void rejectsInactiveItemAndMissingPriceWithoutWritingOrderRows() throws Exception {
        jdbcTemplate.update("insert into items (item_id, sku, item_name, active) values (9001, 'SKU-INACTIVE', 'Inactive Item', 0)");
        submit("order-submit-inactive-item", 400, 1, 9001, 1);

        jdbcTemplate.update("insert into items (item_id, sku, item_name, active) values (9002, 'SKU-NO-PRICE', 'Unpriced Item', 1)");
        submit("order-submit-missing-price", 400, 1, 9002, 1);

        assertNoOrderState();
    }

    @Test
    void rejectsNonpositiveQuantityWithoutWritingOrderRows() throws Exception {
        submit("order-submit-zero-quantity", 400, 1, 1001, 0);
        assertNoOrderState();
    }

    @Test
    void rollsBackEveryRowWhenOneLineIsInvalid() throws Exception {
        mockMvc.perform(post("/api/orders")
                        .header("Idempotency-Key", "order-submit-atomic")
                        .contentType("application/json")
                        .content("""
                                {
                                  "customerId": 1,
                                  "priceListId": 2001,
                                  "lines": [
                                    { "itemId": 1001, "quantity": 1 },
                                    { "itemId": 9999, "quantity": 1 }
                                  ]
                                }
                                """))
                .andExpect(status().isBadRequest());

        assertNoOrderState();
    }

    private void submit(String idempotencyKey, int expectedStatus, long customerId, long itemId, int quantity) throws Exception {
        mockMvc.perform(post("/api/orders")
                        .header("Idempotency-Key", idempotencyKey)
                        .contentType("application/json")
                        .content("""
                                {
                                  "customerId": %d,
                                  "priceListId": 2001,
                                  "lines": [{ "itemId": %d, "quantity": %d }]
                                }
                                """.formatted(customerId, itemId, quantity)))
                .andExpect(status().is(expectedStatus));
    }

    private void assertNoOrderState() {
        assertThat(rowCount("order_headers")).isZero();
        assertThat(rowCount("order_lines")).isZero();
        assertThat(rowCount("order_events")).isZero();
        assertThat(rowCount("order_idempotency_records")).isZero();
    }

    private int rowCount(String tableName) {
        return jdbcTemplate.queryForObject("select count(*) from " + tableName, Integer.class);
    }
}
