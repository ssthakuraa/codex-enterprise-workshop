package com.codexenterprise.workshop.order;

import com.codexenterprise.workshop.WorkshopApplication;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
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

    private int rowCount(String tableName) {
        return jdbcTemplate.queryForObject("select count(*) from " + tableName, Integer.class);
    }
}
