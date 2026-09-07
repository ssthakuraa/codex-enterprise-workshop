drop table if exists price_list_lines;
drop table if exists price_lists;
drop table if exists items;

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
