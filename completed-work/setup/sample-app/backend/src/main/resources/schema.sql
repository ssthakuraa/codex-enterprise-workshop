-- Capture new fixture groups before creating tables. Existing tables belong to the learner.
begin immediate;
create table if not exists workshop_pending_seed (name text primary key);
insert or ignore into workshop_pending_seed select 'catalog'
where not exists (select 1 from sqlite_master where type = 'table' and name in ('items', 'price_lists', 'price_list_lines'));

create table if not exists items (
    item_id integer primary key,
    sku text not null unique,
    item_name text not null,
    active integer not null default 1
);

create table if not exists price_lists (
    price_list_id integer primary key,
    name text not null unique,
    currency text not null
);

create table if not exists price_list_lines (
    price_list_line_id integer primary key,
    price_list_id integer not null,
    item_id integer not null,
    unit_price numeric not null,
    effective_start_date text not null,
    effective_end_date text,
    foreign key (price_list_id) references price_lists(price_list_id),
    foreign key (item_id) references items(item_id)
);

create index if not exists idx_price_list_lines_price_list on price_list_lines(price_list_id);
create index if not exists idx_price_list_lines_item on price_list_lines(item_id);
commit;
