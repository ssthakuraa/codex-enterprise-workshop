package com.codexenterprise.workshop.customer;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Locale;

import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.springframework.http.HttpStatus.CONFLICT;
import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
public class CustomerService {

    private static final Logger log = LoggerFactory.getLogger(CustomerService.class);

    private final CustomerRepository customerRepository;
    private final CustomerRequestNormalizer normalizer;
    private final CustomerRequestFingerprint fingerprint;
    private final ObjectMapper objectMapper;

    public CustomerService(
            CustomerRepository customerRepository,
            CustomerRequestNormalizer normalizer,
            CustomerRequestFingerprint fingerprint,
            ObjectMapper objectMapper
    ) {
        this.customerRepository = customerRepository;
        this.normalizer = normalizer;
        this.fingerprint = fingerprint;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public CustomerResponse onboardCustomer(CustomerOnboardingRequest request, String idempotencyKey) {
        try {
            CustomerOnboardingRequest normalized = normalizer.normalize(request);
            validateNormalizedRequest(normalized);
            String requestFingerprint = fingerprint.fingerprint(normalized);
            var existing = customerRepository.findIdempotencyRecord(idempotencyKey);
            CustomerResponse response = existing.isPresent()
                    ? replayOrReject(existing.get(), requestFingerprint)
                    : createCustomer(normalized, idempotencyKey, requestFingerprint);
            recordCompletedOutcome(existing.isPresent() ? "replayed" : "created", response);
            return response;
        } catch (ResponseStatusException ex) {
            if (ex.getStatusCode().is4xxClientError()) {
                log.warn("customer_onboarding outcome=rejected");
            } else {
                log.error("customer_onboarding outcome=failed");
            }
            throw ex;
        } catch (RuntimeException ex) {
            log.error("customer_onboarding outcome=failed");
            throw ex;
        }
    }

    private void recordCompletedOutcome(String outcome, CustomerResponse response) {
        // A returned service result is not proof that its surrounding transaction committed.
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCompletion(int status) {
                    if (status == STATUS_COMMITTED) {
                        logSuccess(outcome, response);
                    } else {
                        log.error("customer_onboarding outcome=failed");
                    }
                }
            });
        } else {
            logSuccess(outcome, response);
        }
    }

    private void logSuccess(String outcome, CustomerResponse response) {
        log.info("customer_onboarding outcome={} customerId={} customerNumber={}",
                outcome, response.customerId(), response.customerNumber());
    }

    public List<CustomerSummary> search(String query, String status, String region) {
        return customerRepository.findByCriteria(
                query == null ? "" : query.trim().toLowerCase(Locale.ROOT),
                status == null ? "" : status.trim().toUpperCase(Locale.ROOT),
                region == null ? "" : region.trim()
        );
    }

    public CustomerResponse getCustomer(long customerId) {
        return customerRepository.findById(customerId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Customer was not found."));
    }

    private void validateNormalizedRequest(CustomerOnboardingRequest request) {
        if (!request.email().contains("@") || request.email().startsWith("@") || request.email().endsWith("@")) {
            throw new ResponseStatusException(BAD_REQUEST, "Email must be a well-formed email address.");
        }

        if (request.billingAddress().countryCode().length() != 2) {
            throw new ResponseStatusException(BAD_REQUEST, "Country code must contain exactly two characters.");
        }
    }

    private CustomerResponse replayOrReject(IdempotencyRecord record, String requestFingerprint) {
        if (!record.requestFingerprint().equals(requestFingerprint)) {
            throw new ResponseStatusException(CONFLICT, "Idempotency key was already used for a different request.");
        }

        try {
            return objectMapper.readValue(record.responseJson(), CustomerResponse.class);
        } catch (JsonProcessingException ex) {
            throw new IllegalStateException("Stored idempotency response could not be read.", ex);
        }
    }

    private CustomerResponse createCustomer(
            CustomerOnboardingRequest request,
            String idempotencyKey,
            String requestFingerprint
    ) {
        if (customerRepository.emailExists(request.email())) {
            throw new ResponseStatusException(CONFLICT, "A customer already exists for this email.");
        }

        long customerId = customerRepository.insertCustomer(request.displayName(), request.email());
        String customerNumber = customerRepository.assignCustomerNumber(customerId);
        customerRepository.insertBillingAddress(customerId, request.billingAddress());
        customerRepository.insertEvent(customerId, customerNumber);

        CustomerResponse response = new CustomerResponse(
                customerId,
                customerNumber,
                request.displayName(),
                request.email(),
                "ACTIVE",
                new AddressResponse(
                        request.billingAddress().line1(),
                        request.billingAddress().city(),
                        request.billingAddress().region(),
                        request.billingAddress().postalCode(),
                        request.billingAddress().countryCode()
                )
        );

        customerRepository.insertIdempotencyRecord(idempotencyKey, requestFingerprint, writeResponse(response));
        return response;
    }

    private String writeResponse(CustomerResponse response) {
        try {
            return objectMapper.writeValueAsString(response);
        } catch (JsonProcessingException ex) {
            throw new IllegalStateException("Unable to store idempotency response.", ex);
        }
    }
}
