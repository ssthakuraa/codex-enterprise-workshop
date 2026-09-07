package com.codexenterprise.workshop.reference;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class CurrencyRepository {

    private final JdbcTemplate jdbcTemplate;

    public CurrencyRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<Currency> findCurrencies() {
        return jdbcTemplate.query("""
                select distinct currency
                from price_lists
                where trim(currency) <> ''
                order by currency
                """, (rs, rowNum) -> new Currency(rs.getString("currency")));
    }
}
