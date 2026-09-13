package com.codexenterprise.workshop.customer;

import ch.qos.logback.classic.Logger;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.core.read.ListAppender;
import com.codexenterprise.workshop.WorkshopApplication;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.SpyBean;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.doThrow;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(classes = WorkshopApplication.class, properties = {
        "spring.datasource.url=jdbc:sqlite:file:customer-observability?mode=memory&cache=shared",
        "spring.sql.init.mode=always",
        "logging.level.com.codexenterprise.workshop.customer.CustomerService=INFO"
})
@AutoConfigureMockMvc
class CustomerObservabilityTest {

    @Autowired private CustomerService service;
    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper mapper;
    @Autowired private JdbcTemplate jdbc;
    @Autowired private PlatformTransactionManager transactionManager;
    @SpyBean private CustomerRepository repository;

    private final Logger logger = (Logger) LoggerFactory.getLogger(CustomerService.class);
    private ListAppender<ILoggingEvent> appender;
    private String email;
    private String key;
    private CustomerOnboardingRequest request;

    @BeforeEach
    void captureLogs() {
        email = UUID.randomUUID() + "@private.example";
        key = "private-key-" + UUID.randomUUID();
        request = new CustomerOnboardingRequest("Private Buyer", email,
                new AddressRequest("Secret Street", "Hidden City", "ZZ", "Secret Postal", "US"));
        appender = new ListAppender<>();
        appender.start();
        logger.addAppender(appender);
    }

    @AfterEach
    void releaseCapture() {
        try {
            for (ILoggingEvent event : appender.list) {
                assertThat(event.getFormattedMessage()).doesNotContain(
                        email, key, "Private Buyer", "Secret Street", "Hidden City",
                        "Secret Postal", "ZZ", "private failure", "billingAddress");
                assertThat(event.getThrowableProxy()).isNull();
            }
        } finally {
            logger.detachAppender(appender);
            appender.stop();
        }
    }

    @Test
    void correlatesCreatedAndReplayedLogsWithApiAndDatabase() throws Exception {
        String json = mapper.writeValueAsString(request);
        var result = mockMvc.perform(post("/api/customers")
                        .header("Idempotency-Key", key).contentType("application/json").content(json))
                .andExpect(status().isCreated()).andReturn();
        var data = mapper.readTree(result.getResponse().getContentAsString()).get("data");
        long id = data.get("customerId").asLong();
        String number = data.get("customerNumber").asText();
        assertThat(messages()).containsExactly(success("created", id, number));
        assertThat(jdbc.queryForObject("select customer_number from customers where customer_id = ?",
                String.class, id)).isEqualTo(number);

        var replay = mockMvc.perform(post("/api/customers")
                        .header("Idempotency-Key", key).contentType("application/json").content(json))
                .andExpect(status().isCreated()).andReturn();
        assertThat(mapper.readTree(replay.getResponse().getContentAsString()).get("data")).isEqualTo(data);
        assertThat(messages()).containsExactly(success("created", id, number), success("replayed", id, number));
    }

    @Test
    void logsServiceValidationRejectionSafely() {
        var invalid = new CustomerOnboardingRequest(request.displayName(), "private-invalid-email",
                request.billingAddress());
        assertThatThrownBy(() -> service.onboardCustomer(invalid, key))
                .isInstanceOf(ResponseStatusException.class);
        assertThat(messages()).containsExactly("customer_onboarding outcome=rejected");
    }

    @Test
    void logsDuplicateEmailConflictSafely() {
        service.onboardCustomer(request, key);
        appender.list.clear();
        assertThatThrownBy(() -> service.onboardCustomer(request, key + "-other"))
                .isInstanceOf(ResponseStatusException.class);
        assertThat(messages()).containsExactly("customer_onboarding outcome=rejected");
    }

    @Test
    void logsChangedRequestConflictSafely() {
        service.onboardCustomer(request, key);
        appender.list.clear();
        var changed = new CustomerOnboardingRequest("Private Changed Buyer", email, request.billingAddress());
        assertThatThrownBy(() -> service.onboardCustomer(changed, key))
                .isInstanceOf(ResponseStatusException.class);
        assertThat(messages()).containsExactly("customer_onboarding outcome=rejected");
    }

    @Test
    void logsLateWriteFailureWithoutSuccessOrExceptionDetails() {
        doThrow(new IllegalStateException("private failure " + email + key))
                .when(repository).insertIdempotencyRecord(anyString(), anyString(), anyString());
        assertThatThrownBy(() -> service.onboardCustomer(request, key)).isInstanceOf(IllegalStateException.class);
        assertThat(messages()).containsExactly("customer_onboarding outcome=failed");
        assertThat(jdbc.queryForObject("select count(*) from customers where email = ?", Integer.class, email))
                .isZero();
    }

    @Test
    void waitsForCommitAndDoesNotClaimSuccessOnRollback() {
        var transaction = new TransactionTemplate(transactionManager);
        CustomerResponse created = transaction.execute(status -> {
            CustomerResponse response = service.onboardCustomer(request, key);
            assertThat(messages()).isEmpty();
            return response;
        });
        assertThat(messages()).containsExactly(success("created", created.customerId(), created.customerNumber()));
        appender.list.clear();
        transaction.executeWithoutResult(status -> {
            service.onboardCustomer(request, key);
            assertThat(messages()).isEmpty();
            status.setRollbackOnly();
        });
        assertThat(messages()).containsExactly("customer_onboarding outcome=failed");
    }

    private List<String> messages() {
        return appender.list.stream().map(ILoggingEvent::getFormattedMessage).toList();
    }

    private String success(String outcome, long id, String number) {
        return "customer_onboarding outcome=" + outcome + " customerId=" + id + " customerNumber=" + number;
    }
}
