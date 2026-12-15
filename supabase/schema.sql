-- Run this file once in Supabase Dashboard > SQL Editor.
create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 80),
  category text not null check (category in ('Food', 'Groceries', 'Bakery', 'Fashion', 'Electronics', 'Beauty', 'Fruits', 'Services', 'Other')),
  district text not null check (district in (
    'Agra', 'Aligarh', 'Ambedkar Nagar', 'Amethi', 'Amroha', 'Auraiya', 'Ayodhya', 'Azamgarh', 'Baghpat',
    'Bahraich', 'Ballia', 'Balrampur', 'Banda', 'Barabanki', 'Bareilly', 'Basti', 'Bhadohi', 'Bijnor',
    'Budaun', 'Bulandshahr', 'Chandauli', 'Chitrakoot', 'Deoria', 'Etah', 'Etawah', 'Farrukhabad',
    'Fatehpur', 'Firozabad', 'Gautam Buddha Nagar', 'Ghaziabad', 'Ghazipur', 'Gonda', 'Gorakhpur',
    'Hamirpur', 'Hapur', 'Hardoi', 'Hathras', 'Jalaun', 'Jaunpur', 'Jhansi', 'Kannauj', 'Kanpur Dehat',
    'Kanpur Nagar', 'Kasganj', 'Kaushambi', 'Kushinagar', 'Lakhimpur Kheri', 'Lalitpur', 'Lucknow',
    'Maharajganj', 'Mahoba', 'Mainpuri', 'Mathura', 'Mau', 'Meerut', 'Mirzapur', 'Moradabad',
    'Muzaffarnagar', 'Pilibhit', 'Pratapgarh', 'Prayagraj', 'Raebareli', 'Rampur', 'Saharanpur',
    'Sambhal', 'Sant Kabir Nagar', 'Shahjahanpur', 'Shamli', 'Shravasti', 'Siddharthnagar', 'Sitapur',
    'Sonbhadra', 'Sultanpur', 'Unnao', 'Varanasi', 'Tappal'
  )),
  area text not null check (char_length(area) between 2 and 100),
  tagline text not null default '' check (char_length(tagline) <= 120),
  phone text not null check (char_length(phone) between 8 and 24),
  upi_id text not null check (
    char_length(upi_id) between 5 and 80
    and upi_id ~ '^[A-Za-z0-9._-]+@[A-Za-z0-9.-]+$'
  ),
  logo_url text,
  cover_url text,
  qr_url text,
  is_active boolean not null default true,
  review_status text not null default 'pending' check (review_status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  description text not null default '' check (char_length(description) <= 240),
  price numeric(10, 2) not null check (price > 0),
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  customer_id uuid references auth.users(id) on delete set null,
  customer_name text not null check (char_length(customer_name) between 1 and 100),
  customer_phone text not null check (char_length(customer_phone) between 8 and 24),
  delivery_address text not null check (char_length(delivery_address) between 5 and 300),
  notes text not null default '' check (char_length(notes) <= 500),
  total numeric(10, 2) not null check (total > 0),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'preparing', 'ready', 'completed', 'cancelled')),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'merchant_confirmed')),
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  product_name text not null,
  unit_price numeric(10, 2) not null check (unit_price > 0),
  quantity integer not null check (quantity between 1 and 50)
);

create index if not exists businesses_active_idx on public.businesses (is_active, created_at desc);
create index if not exists businesses_district_active_idx on public.businesses (district, is_active, created_at desc);
create index if not exists businesses_owner_idx on public.businesses (owner_id);
create unique index if not exists businesses_one_store_per_owner on public.businesses (owner_id);
create index if not exists products_business_idx on public.products (business_id, is_active);
create index if not exists orders_business_idx on public.orders (business_id, created_at desc);
create index if not exists orders_customer_idx on public.orders (customer_id, created_at desc);
create index if not exists order_items_order_idx on public.order_items (order_id);

alter table public.businesses enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.admin_users enable row level security;

create or replace function public.is_bazaaro_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = (select auth.uid())
  );
$$;
revoke all on function public.is_bazaaro_admin() from public;
grant execute on function public.is_bazaaro_admin() to authenticated;
grant execute on function public.is_bazaaro_admin() to anon;

drop policy if exists "Admins can check their own access" on public.admin_users;
create policy "Admins can check their own access"
  on public.admin_users for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Public can read active businesses" on public.businesses;
create policy "Public can read active businesses"
  on public.businesses for select to anon, authenticated
  using (
    (is_active and review_status = 'approved')
    or owner_id = (select auth.uid())
    or (select public.is_bazaaro_admin())
  );
drop policy if exists "Admins can moderate businesses" on public.businesses;
create policy "Admins can moderate businesses"
  on public.businesses for update to authenticated
  using ((select public.is_bazaaro_admin()))
  with check ((select public.is_bazaaro_admin()));
drop policy if exists "Owners can create businesses" on public.businesses;
create policy "Owners can create businesses"
  on public.businesses for insert to authenticated
  with check (owner_id = (select auth.uid()));
drop policy if exists "Owners can update businesses" on public.businesses;
create policy "Owners can update businesses"
  on public.businesses for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));
drop policy if exists "Owners can delete businesses" on public.businesses;
create policy "Owners can delete businesses"
  on public.businesses for delete to authenticated
  using (owner_id = (select auth.uid()));

drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products"
  on public.products for select to anon, authenticated
  using (
    (is_active and exists (
      select 1 from public.businesses b
      where b.id = business_id and b.is_active and b.review_status = 'approved'
    ))
    or exists (
      select 1 from public.businesses b
      where b.id = business_id and (b.owner_id = (select auth.uid()) or (select public.is_bazaaro_admin()))
    )
  );
drop policy if exists "Owners can add products" on public.products;
create policy "Owners can add products"
  on public.products for insert to authenticated
  with check (exists (
    select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid())
  ));
drop policy if exists "Owners can update products" on public.products;
create policy "Owners can update products"
  on public.products for update to authenticated
  using (exists (
    select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid())
  ));
drop policy if exists "Owners can delete products" on public.products;
create policy "Owners can delete products"
  on public.products for delete to authenticated
  using (exists (
    select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid())
  ));
drop policy if exists "Admins can manage products" on public.products;
create policy "Admins can manage products"
  on public.products for all to authenticated
  using ((select public.is_bazaaro_admin()))
  with check ((select public.is_bazaaro_admin()));

drop policy if exists "Business owners can read orders" on public.orders;
create policy "Business owners can read orders"
  on public.orders for select to authenticated
  using (exists (
    select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid())
  ));
drop policy if exists "Customers can read their own orders" on public.orders;
create policy "Customers can read their own orders"
  on public.orders for select to authenticated
  using (customer_id = (select auth.uid()));
drop policy if exists "Admins can read all orders" on public.orders;
create policy "Admins can read all orders"
  on public.orders for select to authenticated
  using ((select public.is_bazaaro_admin()));
drop policy if exists "Business owners can update order status" on public.orders;
create policy "Business owners can update order status"
  on public.orders for update to authenticated
  using (exists (
    select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid())
  ));
drop policy if exists "Admins can update all orders" on public.orders;
create policy "Admins can update all orders"
  on public.orders for update to authenticated
  using ((select public.is_bazaaro_admin()))
  with check ((select public.is_bazaaro_admin()));
drop policy if exists "Business owners can read order items" on public.order_items;
create policy "Business owners can read order items"
  on public.order_items for select to authenticated
  using (exists (
    select 1 from public.orders o join public.businesses b on b.id = o.business_id
    where o.id = order_id and b.owner_id = (select auth.uid())
  ));
drop policy if exists "Customers can read their own order items" on public.order_items;
create policy "Customers can read their own order items"
  on public.order_items for select to authenticated
  using (exists (
    select 1 from public.orders o where o.id = order_id and o.customer_id = (select auth.uid())
  ));
drop policy if exists "Admins can read all order items" on public.order_items;
create policy "Admins can read all order items"
  on public.order_items for select to authenticated
  using ((select public.is_bazaaro_admin()));

revoke all on public.businesses, public.products, public.orders, public.order_items from anon, authenticated;
grant select on public.businesses, public.products to anon, authenticated;
grant insert (owner_id, name, category, district, area, tagline, phone, upi_id, logo_url, cover_url, qr_url, is_active)
  on public.businesses to authenticated;
grant update (name, category, district, area, tagline, phone, upi_id, logo_url, cover_url, qr_url, is_active)
  on public.businesses to authenticated;
grant delete on public.businesses to authenticated;
grant insert, update, delete on public.products to authenticated;
grant select on public.orders, public.order_items to authenticated;
grant update (status, payment_status) on public.orders to authenticated;
grant select on public.admin_users to authenticated;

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

create or replace function public.admin_review_business(p_business_id uuid, p_review_status text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (select public.is_bazaaro_admin()) then
    raise exception 'Administrator access required.';
  end if;
  if p_review_status not in ('pending', 'approved', 'rejected') then
    raise exception 'Invalid review status.';
  end if;
  update public.businesses
    set review_status = p_review_status
    where id = p_business_id;
  if not found then
    raise exception 'Business not found.';
  end if;
end;
$$;
revoke all on function public.admin_review_business(uuid, text) from public;
grant execute on function public.admin_review_business(uuid, text) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('business-media', 'business-media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view business media" on storage.objects;
create policy "Public can view business media"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'business-media');
drop policy if exists "Owners can upload business media" on storage.objects;
create policy "Owners can upload business media"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'business-media'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );
drop policy if exists "Owners can update business media" on storage.objects;
create policy "Owners can update business media"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'business-media'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  )
  with check (
    bucket_id = 'business-media'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );
drop policy if exists "Owners can delete business media" on storage.objects;
create policy "Owners can delete business media"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'business-media'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );
