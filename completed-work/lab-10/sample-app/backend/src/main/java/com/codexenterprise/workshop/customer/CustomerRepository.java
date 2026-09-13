package com.codexenterprise.workshop.customer;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.List;
import java.util.Optional;

@Repository
public class CustomerRepository {

    private final JdbcTemplate jdbcTemplate;

    public CustomerRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public boolean emailExists(String email) {
        Integer count = jdbcTemplate.queryForObject(
                "select count(*) from customers where email = ?",
                Integer.class,
                email
        );
        return count != null && count > 0;
    }

    public long insertCustomer(String displayName, String email) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement statement = connection.prepareStatement("""
                    insert into customers (display_name, email, status)
                    values (?, ?, 'ACTIVE')
                    """, Statement.RETURN_GENERATED_KEYS);
            statement.setString(1, displayName);
            statement.setString(2, email);
            return statement;
        }, keyHolder);
        Number key = keyHolder.getKey();
        if (key == null) {
            throw new IllegalStateException("Customer insert did not return a key.");
        }
        return key.longValue();
    }

    public String assignCustomerNumber(long customerId) {
        String customerNumber = "CUST-%05d".formatted(customerId);
        jdbcTemplate.update(
                "update customers set customer_number = ? where customer_id = ?",
                customerNumber,
                customerId
        );
        return customerNumber;
    }

    public void insertBillingAddress(long customerId, AddressRequest address) {
        jdbcTemplate.update("""
                insert into customer_addresses (
                    customer_id, address_type, line1, city, region, postal_code, country_code, primary_flag
                ) values (?, 'BILL_TO', ?, ?, ?, ?, ?, 1)
                """,
                customerId,
                address.line1(),
                address.city(),
                address.region(),
                address.postalCode(),
                address.countryCode()
        );
    }

    public void insertEvent(long customerId, String customerNumber) {
        jdbcTemplate.update("""
                insert into customer_events (customer_id, event_type, event_payload)
                values (?, 'CUSTOMER_CREATED', ?)
                """,
                customerId,
                "{\"customerNumber\":\"%s\"}".formatted(customerNumber)
        );
    }

    public Optional<IdempotencyRecord> findIdempotencyRecord(String idempotencyKey) {
        List<IdempotencyRecord> records = jdbcTemplate.query("""
                select idempotency_key, request_fingerprint, response_json
                from idempotency_records
                where idempotency_key = ?
                """, (rs, rowNum) -> new IdempotencyRecord(
                rs.getString("idempotency_key"),
                rs.getString("request_fingerprint"),
                rs.getString("response_json")
        ), idempotencyKey);

        return records.stream().findFirst();
    }

    public void insertIdempotencyRecord(String idempotencyKey, String fingerprint, String responseJson) {
        jdbcTemplate.update("""
                insert into idempotency_records (idempotency_key, request_fingerprint, response_json)
                values (?, ?, ?)
                """, idempotencyKey, fingerprint, responseJson);
    }

    public List<CustomerSummary> findByCriteria(String query, String status, String region) {
        return jdbcTemplate.query("""
                select c.customer_id, c.customer_number, c.display_name, c.email, c.status,
                       coalesce(a.region, '') as region
                from customers c
                left join customer_addresses a on a.customer_id = c.customer_id
                    and a.address_type = 'BILL_TO' and a.primary_flag = 1
                where (? = '' or lower(c.customer_number) like '%' || ? || '%'
                    or lower(c.display_name) like '%' || ? || '%'
                    or lower(c.email) like '%' || ? || '%')
                  and (? = '' or c.status = ?)
                  and (? = '' or lower(coalesce(a.region, '')) = lower(?))
                order by c.customer_number
                """, (rs, rowNum) -> new CustomerSummary(
                rs.getLong("customer_id"),
                rs.getString("customer_number"),
                rs.getString("display_name"),
                rs.getString("email"),
                rs.getString("status"),
                rs.getString("region")
        ), query, query, query, query, status, status, region, region);
    }

    public Optional<CustomerResponse> findById(long customerId) {
        return jdbcTemplate.query("""
                select c.customer_id, c.customer_number, c.display_name, c.email, c.status,
                       a.line1, a.city, a.region, a.postal_code, a.country_code
                from customers c
                join customer_addresses a on a.customer_id = c.customer_id
                    and a.address_type = 'BILL_TO' and a.primary_flag = 1
                where c.customer_id = ?
                """, (rs, rowNum) -> new CustomerResponse(
                rs.getLong("customer_id"),
                rs.getString("customer_number"),
                rs.getString("display_name"),
                rs.getString("email"),
                rs.getString("status"),
                new AddressResponse(
                        rs.getString("line1"),
                        rs.getString("city"),
                        rs.getString("region"),
                        rs.getString("postal_code"),
                        rs.getString("country_code")
                )
        ), customerId).stream().findFirst();
    }

    public int countRows(String tableName) {
        return jdbcTemplate.queryForObject("select count(*) from " + tableName, Integer.class);
    }
}
