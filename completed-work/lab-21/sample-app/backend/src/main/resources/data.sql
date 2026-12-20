-- A failed seed transaction can be retried without overwriting existing rows.
begin immediate;
insert into items (item_id, sku, item_name, active)
select * from (values
    (1001, 'SKU-COFFEE-001', 'Arabica Coffee Beans', 1),
    (1002, 'SKU-TEA-001', 'Assam Black Tea', 1),
    (1003, 'SKU-MUG-001', 'Ceramic Travel Mug', 1),
    (1004, 'SKU-FILTER-001', 'Reusable Coffee Filter', 1))
where exists (select 1 from workshop_pending_seed where name = 'catalog');

insert into customers (customer_id, customer_number, display_name, email, status, created_at)
select * from (values
    (1, 'CUST-00001', 'Northstar Coffee', 'buyer@northstar.example', 'ACTIVE', '2026-08-31T00:00:00Z'),
    (2, 'CUST-00002', 'Riverside Market', 'purchasing@riverside.example', 'ACTIVE', '2026-08-31T00:00:00Z'),
    (3, 'CUST-00003', 'Summit Grocery', 'orders@summitgrocery.example', 'ACTIVE', '2026-08-31T00:00:00Z'),
    (4, 'CUST-00004', 'Metro Office Supply', 'ap@metrooffice.example', 'ACTIVE', '2026-08-31T00:00:00Z'),
    (5, 'CUST-00005', 'Lakeside Hotels', 'procurement@lakeside.example', 'ACTIVE', '2026-08-31T00:00:00Z'),
    (6, 'CUST-00006', 'Harborline Cafe Group', 'buying@harborline.example', 'ON_HOLD', '2026-08-31T00:00:00Z'),
    (7, 'CUST-00007', 'Blue Ridge Kitchens', 'supply@blueridge.example', 'ACTIVE', '2026-08-31T00:00:00Z'),
    (8, 'CUST-00008', 'Alpine Campus Stores', 'purchasing@alpinecampus.example', 'ON_HOLD', '2026-08-31T00:00:00Z'))
where exists (select 1 from workshop_pending_seed where name = 'customer');

insert into customer_addresses (
    customer_address_id, customer_id, address_type, line1, city, region, postal_code, country_code, primary_flag
)
select * from (values
    (1, 1, 'BILL_TO', '100 Market Street', 'San Francisco', 'CA', '94105', 'US', 1),
    (2, 2, 'BILL_TO', '425 Congress Avenue', 'Austin', 'TX', '78701', 'US', 1),
    (3, 3, 'BILL_TO', '88 Summit Avenue', 'Denver', 'CO', '80202', 'US', 1),
    (4, 4, 'BILL_TO', '21 King Street', 'Toronto', 'ON', 'M5H 1A1', 'CA', 1),
    (5, 5, 'BILL_TO', '14 Park Lane', 'London', 'ENG', 'SW1A 1AA', 'GB', 1),
    (6, 6, 'BILL_TO', '700 Harbor Drive', 'San Diego', 'CA', '92101', 'US', 1),
    (7, 7, 'BILL_TO', '44 Elm Street', 'Dallas', 'TX', '75201', 'US', 1),
    (8, 8, 'BILL_TO', '1900 Pearl Street', 'Boulder', 'CO', '80302', 'US', 1))
where exists (select 1 from workshop_pending_seed where name = 'customer');

insert into countries (country_code, country_name, active)
select * from (values
    ('CA', 'Canada', 1),
    ('GB', 'United Kingdom', 1),
    ('US', 'United States', 1),
    ('ZZ', 'Retired Test Country', 0))
where exists (select 1 from workshop_pending_seed where name = 'customer');

insert into shipping_methods (shipping_method_code, shipping_method_name, active)
select * from (values
    ('GROUND', 'Ground', 1),
    ('EXPRESS', 'Express', 1),
    ('PICKUP', 'Customer Pickup', 1),
    ('DRONE', 'Retired Drone Trial', 0))
where exists (select 1 from workshop_pending_seed where name = 'customer');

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
