-- A failed seed transaction can be retried without overwriting existing rows.
begin immediate;
insert into items (item_id, sku, item_name, active)
select * from (values
    (1001, 'SKU-COFFEE-001', 'Arabica Coffee Beans', 1),
    (1002, 'SKU-TEA-001', 'Assam Black Tea', 1),
    (1003, 'SKU-MUG-001', 'Ceramic Travel Mug', 1),
    (1004, 'SKU-FILTER-001', 'Reusable Coffee Filter', 1))
where exists (select 1 from workshop_pending_seed where name = 'catalog');

insert into price_lists (price_list_id, name, currency)
select * from (values
    (2001, 'Standard US Price List', 'USD'),
    (2002, 'Partner US Price List', 'USD'),
    (2003, 'European Launch Price List', 'EUR'))
where exists (select 1 from workshop_pending_seed where name = 'catalog');

insert into price_list_lines (
    price_list_line_id,
    price_list_id,
    item_id,
    unit_price,
    effective_start_date,
    effective_end_date
)
select * from (values
    (3001, 2001, 1001, 17.99, '2026-01-01', '2026-06-30'),
    (3009, 2001, 1001, 18.99, '2026-07-01', null),
    (3002, 2001, 1002, 12.49, '2026-01-01', null),
    (3003, 2001, 1003, 24.99, '2026-01-01', null),
    (3004, 2001, 1004, 9.99, '2026-01-01', null),
    (3005, 2002, 1001, 16.99, '2026-01-01', null),
    (3006, 2002, 1002, 10.99, '2026-01-01', null),
    (3007, 2002, 1003, 21.99, '2026-01-01', null),
    (3008, 2002, 1004, 8.49, '2026-01-01', null),
    (3010, 2003, 1001, 17.49, '2026-01-01', null),
    (3011, 2003, 1002, 11.49, '2026-01-01', null),
    (3012, 2003, 1003, 22.99, '2026-01-01', null),
    (3013, 2003, 1004, 8.99, '2026-01-01', null))
where exists (select 1 from workshop_pending_seed where name = 'catalog');

delete from workshop_pending_seed;
commit;
