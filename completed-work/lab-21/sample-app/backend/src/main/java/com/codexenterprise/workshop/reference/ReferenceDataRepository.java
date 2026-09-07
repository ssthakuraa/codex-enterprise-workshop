package com.codexenterprise.workshop.reference;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class ReferenceDataRepository {

    private final JdbcTemplate jdbcTemplate;

    public ReferenceDataRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<Country> findActiveCountries() {
        return jdbcTemplate.query("""
                select country_code, country_name
                from countries
                where active = 1
                order by country_name
                """, (rs, rowNum) -> new Country(
                rs.getString("country_code"),
                rs.getString("country_name")
        ));
    }

    public List<ShippingMethod> findActiveShippingMethods() {
        return jdbcTemplate.query("""
                select shipping_method_code, shipping_method_name
                from shipping_methods
                where active = 1
                order by shipping_method_name
                """, (rs, rowNum) -> new ShippingMethod(
                rs.getString("shipping_method_code"),
                rs.getString("shipping_method_name")
        ));
    }
}
