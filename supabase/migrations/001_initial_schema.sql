-- =============================================================================
-- PhucAnHouse — Initial Database Schema, Indexes, RLS Policies & Storage
-- Chạy toàn bộ file này trong Supabase Dashboard -> SQL Editor
-- =============================================================================

-- 1. Helper trigger function for updated_at (SECURITY INVOKER + fixed search_path)
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. Admin membership table (explicit authorization, avoids BOLA/IDOR)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- 3. Categories table
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 4. Products table (B2B wholesale household goods)
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  sku text not null unique,
  name text not null,
  slug text not null unique,
  category_id uuid references public.categories(id) on delete set null,
  wholesale_price numeric(12, 0) check (wholesale_price is null or wholesale_price >= 0),
  retail_price numeric(12, 0) check (retail_price is null or retail_price >= 0),
  moq integer not null default 1 check (moq >= 1),
  unit text not null default 'Cái',
  packing_spec text,
  short_description text,
  description text,
  specs jsonb not null default '[]'::jsonb,
  thumbnail_url text,
  gallery_urls text[] not null default '{}'::text[],
  status text not null default 'active' check (status in ('active', 'hidden')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_products_updated_at
before update on public.products
for each row execute function public.set_updated_at();

-- 5. Site settings table (single-row config for Hotline / Zalo / Messenger)
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  company_name text not null default 'PhucAnHouse',
  hotline text not null default '0901 234 567',
  zalo_phone text not null default '0901234567',
  messenger_url text not null default 'https://m.me/phucanhouse',
  address text not null default 'Kho sỉ PhucAnHouse, TP. Hồ Chí Minh',
  working_hours text not null default 'Thứ 2 – Thứ 7: 8:00 – 17:30',
  updated_at timestamptz not null default now()
);

create trigger trg_site_settings_updated_at
before update on public.site_settings
for each row execute function public.set_updated_at();

-- 6. Indexes for B2B catalog search, category filter & sorting
create index if not exists idx_products_category_id on public.products (category_id);
create index if not exists idx_products_status_created_at on public.products (status, created_at desc);
create index if not exists idx_products_status_wholesale_price on public.products (status, wholesale_price);
create index if not exists idx_categories_sort_order on public.categories (sort_order asc, name asc);

-- 7. Explicit grants for Data API roles
grant usage on schema public to anon, authenticated;
grant select on public.categories, public.products, public.site_settings to anon;
grant select, insert, update, delete on public.categories, public.products, public.site_settings to authenticated;
grant select on public.admin_users to authenticated;

-- 8. Enable Row Level Security on every table in public
alter table public.admin_users enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.site_settings enable row level security;

-- 9. RLS Policies
-- admin_users: authenticated user can only verify their own membership
create policy "admin_users_select_own"
on public.admin_users
for select
to authenticated
using ((select auth.uid()) = user_id);

-- categories: public read; only admins write
create policy "categories_public_read"
on public.categories
for select
to anon, authenticated
using (true);

create policy "categories_admin_insert"
on public.categories
for insert
to authenticated
with check (
  exists (select 1 from public.admin_users where user_id = (select auth.uid()))
);

create policy "categories_admin_update"
on public.categories
for update
to authenticated
using (
  exists (select 1 from public.admin_users where user_id = (select auth.uid()))
)
with check (
  exists (select 1 from public.admin_users where user_id = (select auth.uid()))
);

create policy "categories_admin_delete"
on public.categories
for delete
to authenticated
using (
  exists (select 1 from public.admin_users where user_id = (select auth.uid()))
);

-- products: guests read active only; admins read & manage all
create policy "products_public_read_active"
on public.products
for select
to anon
using (status = 'active');

create policy "products_authenticated_read"
on public.products
for select
to authenticated
using (
  status = 'active'
  or exists (select 1 from public.admin_users where user_id = (select auth.uid()))
);

create policy "products_admin_insert"
on public.products
for insert
to authenticated
with check (
  exists (select 1 from public.admin_users where user_id = (select auth.uid()))
);

create policy "products_admin_update"
on public.products
for update
to authenticated
using (
  exists (select 1 from public.admin_users where user_id = (select auth.uid()))
)
with check (
  exists (select 1 from public.admin_users where user_id = (select auth.uid()))
);

create policy "products_admin_delete"
on public.products
for delete
to authenticated
using (
  exists (select 1 from public.admin_users where user_id = (select auth.uid()))
);

-- site_settings: public read; only admins update/insert
create policy "site_settings_public_read"
on public.site_settings
for select
to anon, authenticated
using (true);

create policy "site_settings_admin_insert"
on public.site_settings
for insert
to authenticated
with check (
  exists (select 1 from public.admin_users where user_id = (select auth.uid()))
);

create policy "site_settings_admin_update"
on public.site_settings
for update
to authenticated
using (
  exists (select 1 from public.admin_users where user_id = (select auth.uid()))
)
with check (
  exists (select 1 from public.admin_users where user_id = (select auth.uid()))
);

-- 10. Storage Bucket for product images (public read, admin full CRUD + upsert)
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "product_images_public_read"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'product-images');

create policy "product_images_admin_insert"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'product-images'
  and exists (select 1 from public.admin_users where user_id = (select auth.uid()))
);

create policy "product_images_admin_update"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'product-images'
  and exists (select 1 from public.admin_users where user_id = (select auth.uid()))
)
with check (
  bucket_id = 'product-images'
  and exists (select 1 from public.admin_users where user_id = (select auth.uid()))
);

create policy "product_images_admin_delete"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'product-images'
  and exists (select 1 from public.admin_users where user_id = (select auth.uid()))
);

-- 11. Seed initial data (safe to re-run)
insert into public.site_settings (id, company_name, hotline, zalo_phone, messenger_url, address, working_hours)
values (
  1,
  'PhucAnHouse',
  '0901 234 567',
  '0901234567',
  'https://m.me/phucanhouse',
  'Kho sỉ PhucAnHouse, TP. Hồ Chí Minh',
  'Thứ 2 – Thứ 7: 8:00 – 17:30'
)
on conflict (id) do nothing;

insert into public.categories (name, slug, sort_order)
values
  ('Đồ bếp', 'do-bep', 1),
  ('Lưu trữ thực phẩm', 'luu-tru-thuc-pham', 2),
  ('Tổ chức nhà cửa', 'to-chuc-nha-cua', 3),
  ('Vệ sinh', 've-sinh', 4)
on conflict (slug) do nothing;

insert into public.products (
  sku, name, slug, category_id, wholesale_price, retail_price,
  moq, unit, packing_spec, short_description, description, specs, status
)
values
  (
    'PAH-NB01',
    'Bộ nồi Inox 304 đáy 3 lớp nắp kính cường lực',
    'bo-noi-inox-304-day-3-lop-nap-kinh',
    (select id from public.categories where slug = 'do-bep'),
    465000, 690000, 10, 'Bộ', '6 bộ / thùng carton 5 lớp',
    'Dùng được trên mọi loại bếp kể cả bếp từ, thành nồi dày giữ nhiệt đều.',
    'Bộ nồi Inox 304 nguyên khối gồm 3 kích thước phổ thông (16cm, 20cm, 24cm) phù hợp bán lẻ hộ gia đình và làm quà tặng doanh nghiệp. Đáy 3 lớp liền khối bắt từ nhanh, tay cầm tán đinh chắc chắn.',
    '[{"label":"Chất liệu","value":"Inox 304 nguyên khối, nắp kính cường lực"},{"label":"Kích thước","value":"16cm, 20cm và 24cm"},{"label":"Độ dày đáy","value":"3 lớp liền khối (2.5mm)"},{"label":"Bảo hành sỉ","value":"Đổi mới lỗi nhà sản xuất trong 30 ngày"}]'::jsonb,
    'active'
  ),
  (
    'PAH-LT04',
    'Hộp đựng thực phẩm thủy tinh Borosilicate 1040ml',
    'hop-dung-thuc-pham-thuy-tinh-1040ml',
    (select id from public.categories where slug = 'luu-tru-thuc-pham'),
    54000, 89000, 24, 'Hộp', '24 hộp / thùng (có vách ngăn chống vỡ)',
    'Chịu nhiệt đến 400°C, dùng an toàn trong lò vi sóng và máy rửa chén.',
    'Hộp thủy tinh Borosilicate chịu sốc nhiệt cao, gioăng silicone tháo rời dễ vệ sinh, khóa gài 4 cạnh kín nước tuyệt đối khi mang cơm hoặc bảo quản tủ lạnh.',
    '[{"label":"Chất liệu","value":"Thủy tinh Borosilicate, nắp nhựa PP + gioăng silicone"},{"label":"Dung tích","value":"1040ml"},{"label":"Màu gioăng","value":"Xanh rêu / Xám nhạt"},{"label":"Quy cách thùng","value":"24 hộp / thùng (14.2kg)"}]'::jsonb,
    'active'
  ),
  (
    'PAH-GN08',
    'Bình giữ nhiệt chân không gia đình 1.5L lõi Inox 316',
    'binh-giu-nhiet-gia-dinh-1-5l-inox-316',
    (select id from public.categories where slug = 'do-bep'),
    138000, 225000, 15, 'Bình', '15 bình / thùng',
    'Giữ nóng 12 giờ, giữ lạnh 24 giờ, nút rót một chạm tiện dụng trên bàn ăn.',
    'Bình thủy cầm tay dung tích 1.5L phù hợp gia đình và văn phòng nhỏ. Lõi Inox 316 an toàn cho trà, cà phê và nước nóng cả ngày.',
    '[{"label":"Lõi trong","value":"Inox 316 chống ăn mòn"},{"label":"Dung tích","value":"1.5 Lít"},{"label":"Màu sắc sẵn kho","value":"Trắng sứ, Xanh gốm, Xám đá"},{"label":"Trọng lượng","value":"680g / bình"}]'::jsonb,
    'active'
  ),
  (
    'PAH-KV02',
    'Kệ gia vị 2 tầng thép sơn tĩnh điện chống gỉ',
    'ke-gia-vi-2-tang-thep-son-tinh-dien',
    (select id from public.categories where slug = 'to-chuc-nha-cua'),
    92000, 155000, 20, 'Cái', '20 cái / thùng (đóng hộp phẳng)',
    'Lắp ráp nhanh không cần khoan tường, chịu tải đến 15kg mỗi tầng.',
    'Kệ để bàn bếp 2 tầng thiết kế gọn gàng, bề mặt sơn tĩnh điện nhám chống bám dầu mỡ, dễ lau chùi. Đóng hộp phẳng giúp tối ưu chi phí vận chuyển cho đại lý tỉnh.',
    '[{"label":"Chất liệu","value":"Thép carbon phủ sơn tĩnh điện 2 lớp"},{"label":"Kích thước","value":"35 x 20 x 38 cm"},{"label":"Tải trọng","value":"Tối đa 15kg / tầng"},{"label":"Màu sắc","value":"Đen mờ / Trắng ngà"}]'::jsonb,
    'active'
  ),
  (
    'PAH-VS03',
    'Bộ cây lau nhà tự vắt 2 ngăn tách nước bẩn',
    'bo-cay-lau-nha-tu-vat-2-ngan',
    (select id from public.categories where slug = 've-sinh'),
    null, 240000, 12, 'Bộ', '12 bộ / thùng',
    'Thiết kế thùng nhỏ gọn tiết kiệm diện tích, kèm 2 bông lau sợi microfiber.',
    'Bộ lau nhà thông minh tách biệt ngăn giặt và ngăn vắt khô, phù hợp căn hộ chung cư và nhà phố. Giá sỉ linh hoạt theo số lượng thùng nhập.',
    '[{"label":"Chất liệu thùng","value":"Nhựa PP nguyên sinh dày dặn"},{"label":"Chiều dài cán","value":"128cm (Inox chống gỉ)"},{"label":"Phụ kiện kèm","value":"2 miếng bông lau microfiber"},{"label":"Ghi chú giá","value":"Giá sỉ tính theo bậc số lượng thùng"}]'::jsonb,
    'active'
  ),
  (
    'PAH-DB05',
    'Bộ dao bếp 5 món thép không gỉ kèm đế gỗ tre',
    'bo-dao-bep-5-mon-thep-khong-gi-de-tre',
    (select id from public.categories where slug = 'do-bep'),
    215000, 349000, 10, 'Bộ', '10 bộ / thùng',
    'Lưỡi dao sắc bền, cán đúc liền thân chắc tay, phù hợp làm quà tặng gia dụng.',
    'Bộ 5 món đầy đủ cho gian bếp gia đình: dao chặt, dao thái, dao gọt trái cây, kéo cắt thực phẩm và đế cắm gỗ tre tự nhiên xử lý chống ẩm mốc.',
    '[{"label":"Thành phần","value":"Dao chặt, dao thái, dao gọt, kéo bếp, đế cắm tre"},{"label":"Chất liệu lưỡi","value":"Thép 3Cr13 không gỉ"},{"label":"Đóng gói","value":"Hộp màu riêng từng bộ"},{"label":"MOQ","value":"10 bộ"}]'::jsonb,
    'active'
  )
on conflict (sku) do nothing;

-- =============================================================================
-- HƯỚNG DẪN CẤP QUYỀN ADMIN SAU KHI TẠO TÀI KHOẢN TRONG SUPABASE AUTH:
-- 1. Vào Authentication -> Users -> Add user (tạo email/mật khẩu Admin của bạn)
-- 2. Chạy dòng SQL dưới đây (thay bằng email bạn vừa tạo):
--
-- insert into public.admin_users (user_id)
-- select id from auth.users where email = 'admin@phucanhouse.vn'
-- on conflict do nothing;
-- =============================================================================
