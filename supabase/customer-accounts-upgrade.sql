-- Run in Supabase SQL Editor after the base schema and admin-panel-upgrade.sql.
-- Links future signed-in customer orders to their account; guest orders remain unlinked.

alter table public.orders
  add column if not exists customer_id uuid references auth.users(id) on delete set null;

create index if not exists orders_customer_idx
  on public.orders (customer_id, created_at desc);

drop policy if exists "Customers can read their own orders" on public.orders;
create policy "Customers can read their own orders"
  on public.orders for select to authenticated
  using (customer_id = (select auth.uid()));

drop policy if exists "Customers can read their own order items" on public.order_items;
create policy "Customers can read their own order items"
  on public.order_items for select to authenticated
  using (exists (
    select 1 from public.orders o
    where o.id = order_id and o.customer_id = (select auth.uid())
  ));

create or replace function public.place_order(
  p_business_id uuid,
  p_customer_name text,
  p_customer_phone text,
  p_delivery_address text,
  p_notes text,
  p_items jsonb
)
returns table (order_id uuid, order_total numeric)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order_id uuid := gen_random_uuid();
  v_business public.businesses%rowtype;
  v_product public.products%rowtype;
  v_item jsonb;
  v_product_id uuid;
  v_quantity integer;
  v_total numeric(10, 2) := 0;
begin
  if char_length(trim(coalesce(p_customer_name, ''))) not between 1 and 100
     or char_length(trim(coalesce(p_customer_phone, ''))) not between 8 and 24
     or char_length(trim(coalesce(p_delivery_address, ''))) not between 5 and 300
     or char_length(coalesce(p_notes, '')) > 500 then
    raise exception 'Please provide valid customer and delivery details.';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) not between 1 and 50 then
    raise exception 'An order must contain between 1 and 50 items.';
  end if;

  select * into v_business from public.businesses
    where id = p_business_id and is_active = true and review_status = 'approved';
  if not found then
    raise exception 'This business is not currently accepting orders.';
  end if;

  insert into public.orders (
    id, business_id, customer_id, customer_name, customer_phone, delivery_address, notes, total
  ) values (
    v_order_id, p_business_id, (select auth.uid()), trim(p_customer_name), trim(p_customer_phone),
    trim(p_delivery_address), coalesce(trim(p_notes), ''), 0.01
  );

  for v_item in select value from jsonb_array_elements(p_items) as items(value)
  loop
    begin
      v_product_id := (v_item ->> 'product_id')::uuid;
      v_quantity := (v_item ->> 'quantity')::integer;
    exception when others then
      raise exception 'An order item is invalid.';
    end;
    if v_quantity not between 1 and 50 then
      raise exception 'Item quantity must be between 1 and 50.';
    end if;
    select * into v_product from public.products
      where id = v_product_id and business_id = p_business_id and is_active = true
      for share;
    if not found then
      raise exception 'A product is no longer available.';
    end if;
    v_total := v_total + (v_product.price * v_quantity);
    if v_total > 1000000 then
      raise exception 'Order total exceeds the allowed limit.';
    end if;
    insert into public.order_items (order_id, product_id, product_name, unit_price, quantity)
    values (v_order_id, v_product.id, v_product.name, v_product.price, v_quantity);
  end loop;

  update public.orders set total = v_total where id = v_order_id;
  return query select v_order_id, v_total;
end;
$$;

revoke all on function public.place_order(uuid, text, text, text, text, jsonb) from public;
grant execute on function public.place_order(uuid, text, text, text, text, jsonb) to anon, authenticated;
