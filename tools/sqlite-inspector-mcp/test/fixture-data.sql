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
