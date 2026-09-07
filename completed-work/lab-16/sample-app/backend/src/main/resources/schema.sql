drop table if exists idempotency_records;
drop table if exists customer_events;
drop table if exists customer_addresses;
drop table if exists customers;
drop table if exists price_list_lines;
drop table if exists price_lists;
drop table if exists items;
drop table if exists shipping_methods;
drop table if exists countries;

create table customers (
    customer_id integer primary key autoincrement,
    customer_number text unique,
    display_name text not null,
    email text not null unique,
    status text not null default 'ACTIVE',
    created_at text not null default current_timestamp
);

create table customer_addresses (
    customer_address_id integer primary key autoincrement,
    customer_id integer not null,
    address_type text not null,
    line1 text not null,
    city text not null,
    region text,
    postal_code text not null,
    country_code text not null,
    primary_flag integer not null default 1,
    foreign key (customer_id) references customers(customer_id)
);

create table customer_events (
    customer_event_id integer primary key autoincrement,
    customer_id integer not null,
    event_type text not null,
    event_payload text not null,
    created_at text not null default current_timestamp,
    foreign key (customer_id) references customers(customer_id)
);

create table idempotency_records (
    idempotency_key text primary key,
    request_fingerprint text not null,
    response_json text not null,
    created_at text not null default current_timestamp
);

create index idx_customers_email on customers(email);
create index idx_customer_addresses_customer on customer_addresses(customer_id);
create index idx_customer_events_customer on customer_events(customer_id);

create table countries (
    country_code text primary key,
    country_name text not null,
    active integer not null default 1
);

create table shipping_methods (
    shipping_method_code text primary key,
    shipping_method_name text not null,
    active integer not null default 1
);

create table items (
    item_id integer primary key,
    sku text not null unique,
    item_name text not null,
    active integer not null default 1
);

create table price_lists (
    price_list_id integer primary key,
    name text not null unique,
    currency text not null
);

create table price_list_lines (
    price_list_line_id integer primary key,
    price_list_id integer not null,
    item_id integer not null,
    unit_price numeric not null,
    effective_start_date text not null,
    effective_end_date text,
    foreign key (price_list_id) references price_lists(price_list_id),
    foreign key (item_id) references items(item_id)
);

create index idx_price_list_lines_price_list on price_list_lines(price_list_id);
create index idx_price_list_lines_item on price_list_lines(item_id);
