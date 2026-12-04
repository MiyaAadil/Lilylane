alter table public.products
  add column legacy_id text unique;

update storage.buckets
set file_size_limit = 5242880
where id = 'products';
