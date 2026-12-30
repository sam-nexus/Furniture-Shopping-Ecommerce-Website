create function public.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles
    where id = auth.uid() and role in ('staff','owner'));
$$;

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

do $$
declare t text;
begin
  foreach t in array array['profiles','categories','products','product_variants',
    'product_images','cart_items','wishlist_items','branches','orders',
    'order_items','blog_posts','contact_messages','audit_log']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;

  foreach t in array array['categories','products','product_variants',
    'product_images','branches','blog_posts']
  loop
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);
    execute format('create policy staff_all on public.%I for all to authenticated
      using (public.is_staff()) with check (public.is_staff())', t);
  end loop;
end $$;

create policy public_read on public.categories for select using (true);
create policy public_read on public.branches for select using (true);
create policy public_read on public.products for select using (is_published);
create policy public_read on public.blog_posts for select using (is_published);
create policy public_read on public.product_variants for select
  using (exists (select 1 from public.products p where p.id = product_id and p.is_published));
create policy public_read on public.product_images for select
  using (exists (select 1 from public.product_variants v where v.id = variant_id));

grant select on public.profiles, public.orders, public.order_items,
  public.contact_messages, public.audit_log to authenticated;
grant update (full_name, phone) on public.profiles to authenticated;
grant select, insert, update, delete on public.cart_items, public.wishlist_items to authenticated;

create policy read_profile on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_staff());
create policy update_own on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
create policy own_cart on public.cart_items for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own_wishlist on public.wishlist_items for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy read_orders on public.orders for select to authenticated
  using (user_id = auth.uid() or public.is_staff());
create policy read_items on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id));
create policy staff_read on public.contact_messages for select to authenticated
  using (public.is_staff());
create policy staff_read on public.audit_log for select to authenticated
  using (public.is_staff());

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true);

create policy staff_images on storage.objects for all to authenticated
  using (bucket_id = 'product-images' and public.is_staff())
  with check (bucket_id = 'product-images' and public.is_staff());