package com.codexenterprise.workshop.catalog;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public class CatalogRepository {

    private final JdbcTemplate jdbcTemplate;

    public CatalogRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<Item> findItems() {
        return jdbcTemplate.query("""
                select item_id, sku, item_name, active
                from items
                order by sku
                """, (rs, rowNum) -> new Item(
                rs.getLong("item_id"),
                rs.getString("sku"),
                rs.getString("item_name"),
                rs.getBoolean("active")
        ));
    }

    public boolean existsBySku(String sku) {
        Integer count = jdbcTemplate.queryForObject(
                "select count(*) from items where upper(sku) = upper(?)",
                Integer.class,
                sku
        );
        return count != null && count > 0;
    }

    public Item insertItem(String sku, String itemName) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            var statement = connection.prepareStatement(
                    "insert into items (sku, item_name, active) values (?, ?, 1)",
                    new String[]{"item_id"}
            );
            statement.setString(1, sku);
            statement.setString(2, itemName);
            return statement;
        }, keyHolder);
        Number key = keyHolder.getKey();
        if (key == null) {
            throw new IllegalStateException("Item insert did not return an identifier.");
        }
        return new Item(key.longValue(), sku, itemName, true);
    }

    public List<PriceList> findPriceLists() {
        return jdbcTemplate.query("""
                select price_list_id, name, currency
                from price_lists
                order by name
                """, (rs, rowNum) -> new PriceList(
                rs.getLong("price_list_id"),
                rs.getString("name"),
                rs.getString("currency")
        ));
    }

    public List<PriceListLine> findPriceListLines(long priceListId) {
        return jdbcTemplate.query("""
                select pll.price_list_line_id,
                       pll.price_list_id,
                       pll.item_id,
                       i.sku,
                       i.item_name,
                       pll.unit_price,
                       pll.effective_start_date,
                       pll.effective_end_date
                from price_list_lines pll
                join items i on i.item_id = pll.item_id
                where pll.price_list_id = ?
                order by i.sku, pll.effective_start_date
                """, (rs, rowNum) -> new PriceListLine(
                rs.getLong("price_list_line_id"),
                rs.getLong("price_list_id"),
                rs.getLong("item_id"),
                rs.getString("sku"),
                rs.getString("item_name"),
                rs.getBigDecimal("unit_price"),
                LocalDate.parse(rs.getString("effective_start_date")),
                parseNullableDate(rs.getString("effective_end_date"))
        ), priceListId);
    }

    public Optional<EffectivePrice> findEffectivePrice(long priceListId, long itemId, LocalDate asOfDate) {
        List<EffectivePrice> prices = jdbcTemplate.query("""
                select pl.price_list_id,
                       pl.name as price_list_name,
                       pl.currency,
                       i.item_id,
                       i.sku,
                       i.item_name,
                       pll.unit_price,
                       pll.effective_start_date,
                       pll.effective_end_date
                from price_list_lines pll
                join price_lists pl on pl.price_list_id = pll.price_list_id
                join items i on i.item_id = pll.item_id
                where pll.price_list_id = ?
                  and pll.item_id = ?
                  and pll.effective_start_date <= ?
                  and (pll.effective_end_date is null or pll.effective_end_date >= ?)
                  and i.active = 1
                order by pll.effective_start_date desc
                limit 1
                """, (rs, rowNum) -> new EffectivePrice(
                rs.getLong("price_list_id"),
                rs.getString("price_list_name"),
                rs.getString("currency"),
                rs.getLong("item_id"),
                rs.getString("sku"),
                rs.getString("item_name"),
                rs.getBigDecimal("unit_price"),
                asOfDate,
                LocalDate.parse(rs.getString("effective_start_date")),
                parseNullableDate(rs.getString("effective_end_date"))
        ), priceListId, itemId, asOfDate.toString(), asOfDate.toString());

        return prices.stream().findFirst();
    }

    private LocalDate parseNullableDate(String value) {
        return value == null ? null : LocalDate.parse(value);
    }
}
