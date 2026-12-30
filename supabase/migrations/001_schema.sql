create type public.user_role as enum ('customer','staff','owner');
create type public.order_status as enum ('pending','paid','processing','delivered','cancelled','refunded');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role public.user_role not null default 'customer',
  created_at timestamptz not null default now()
);

create table public.categories (
  id bigint generated always as identity primary key,
  name text not null,
  slug text not null unique
);

create table public.products (
  id bigint generated always as identity primary key,
  category_id bigint references public.categories(id) on delete set null,
  name text not null,
  slug text not null unique,
  description text not null default '',
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.product_variants (
  id bigint generated always as identity primary key,
  product_id bigint not null references public.products(id) on delete cascade,
  sku text not null unique,
  colour text not null,
  colour_hex text,
  size text,
  price numeric(12,2) not null check (price >= 0),
  stock int not null default 0 check (stock >= 0)
);

create table public.product_images (
  id bigint generated always as identity primary key,
  variant_id bigint not null references public.product_variants(id) on delete cascade,
  path text not null,
  position int not null default 0
);

create table public.cart_items (
  user_id uuid not null references auth.users(id) on delete cascade,
  variant_id bigint not null references public.product_variants(id) on delete cascade,
  quantity int not null check (quantity between 1 and 99),
  primary key (user_id, variant_id)
);

create table public.wishlist_items (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id bigint not null references public.products(id) on delete cascade,
  primary key (user_id, product_id)
);

create table public.branches (
  id bigint generated always as identity primary key,
  name text not null,
  address text not null,
  phone text,
  hours text,
  map_url text
);

create table public.orders (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete set null,
  tx_ref text not null unique,
  status public.order_status not null default 'pending',
  customer_name text not null,
  phone text not null,
  email text,
  delivery_method text not null check (delivery_method in ('delivery','pickup')),
  address text,
  branch_id bigint references public.branches(id),
  note text check (char_length(note) <= 500),
  total numeric(12,2) not null check (total >= 0),
  currency text not null default 'ETB',
  created_at timestamptz not null default now()
);

create table public.order_items (
  id bigint generated always as identity primary key,
  order_id bigint not null references public.orders(id) on delete cascade,
  variant_id bigint references public.product_variants(id) on delete set null,
  product_name text not null,
  unit_price numeric(12,2) not null,
  quantity int not null check (quantity > 0)
);

create table public.blog_posts (
  id bigint generated always as identity primary key,
  title text not null,
  slug text not null unique,
  body text not null default '',
  cover_path text,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.contact_messages (
  id bigint generated always as identity primary key,
  name text not null,
  email text not null,
  message text not null check (char_length(message) <= 2000),
  created_at timestamptz not null default now()
);

create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid,
  action text not null,
  details jsonb,
  created_at timestamptz not null default now()
);

create index on public.products (category_id);
create index on public.product_variants (product_id);
create index on public.product_images (variant_id);
create index on public.orders (user_id);
create index on public.order_items (order_id);