insert or ignore into customers (customer_id, customer_number, display_name, email, status, created_at)
values (1, 'CUST-00001', 'Northstar Coffee', 'buyer@northstar.example', 'ACTIVE', '2026-08-31T00:00:00Z');

insert or ignore into customer_addresses (
    customer_address_id,
    customer_id,
    address_type,
    line1,
    city,
    region,
    postal_code,
    country_code,
    primary_flag
) values (
    1,
    1,
    'BILLING',
    '100 Market Street',
    'San Francisco',
    'CA',
    '94105',
    'US',
    1
);

insert or ignore into customer_events (customer_event_id, customer_id, event_type, event_payload, created_at)
values (1, 1, 'CUSTOMER_CREATED', '{"source":"lab-12-fixture"}', '2026-08-31T00:00:00Z');

-- Exercise the planned Order lookup contract without adding Order tables to
-- the application before the capstone.
create table if not exists order_headers (
    order_id integer primary key autoincrement,
    order_number text unique,
    customer_id integer not null,
    price_list_id integer not null,
    order_date text not null,
    status text not null,
    currency text not null,
    order_total numeric not null,
    created_at text not null default current_timestamp
);

create table if not exists order_lines (
    order_line_id integer primary key autoincrement,
    order_id integer not null,
    item_id integer not null,
    quantity integer not null,
    unit_price numeric not null,
    line_total numeric not null
);

insert or ignore into order_headers (
    order_id, order_number, customer_id, price_list_id, order_date, status, currency, order_total, created_at
) values (
    1, 'ORD-00001', 1, 2001, '2026-08-31', 'SUBMITTED', 'USD', 60.46, '2026-08-31T00:00:00Z'
);

insert or ignore into order_lines (order_line_id, order_id, item_id, quantity, unit_price, line_total) values
    (1, 1, 1001, 2, 18.99, 37.98),
    (2, 1, 1002, 1, 12.49, 12.49),
    (3, 1, 1004, 1, 9.99, 9.99);
