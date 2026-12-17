# PhucAnHouse — Website Catalog Bán Sỉ Dụng Cụ Gia Dụng (B2B)

Website giới thiệu sản phẩm dụng cụ gia dụng sỉ cho đại lý, xây dựng bằng **Next.js 16 (App Router, TypeScript, Tailwind CSS)** và **Supabase (PostgreSQL, Auth, Storage)**.

## Tính năng chính

### Khu vực Khách sỉ (Guest — không cần đăng nhập)
- **Trang chủ (`/`)**: Tìm kiếm nhanh theo tên hoặc mã SKU, danh mục ngành hàng và sản phẩm nổi bật.
- **Danh mục sỉ (`/san-pham`)**: Tìm theo tên/SKU, lọc theo danh mục, lọc khoảng giá sỉ và sắp xếp (Mới nhất / Giá tăng dần / Giá giảm dần).
- **Chi tiết sản phẩm (`/san-pham/[slug]`)**: Thư viện ảnh, giá sỉ tham khảo (tự hiển thị *"Liên hệ báo giá"* nếu để trống), MOQ tối thiểu, quy cách đóng thùng, bảng thông số kỹ thuật và nút **Nhắn Zalo / Gọi hotline / Messenger** tự động sao chép sẵn tên và mã SKU sản phẩm.

### Khu vực Quản trị (`/admin`)
- **Đăng nhập Admin (`/admin/login`)** bằng Supabase Auth + kiểm tra quyền trong bảng `public.admin_users`.
- **Quản lý sản phẩm (`/admin/products`)**: Thêm, sửa, ẩn/hiện, xóa sản phẩm, quản lý thông số kỹ thuật và tải nhiều ảnh trực tiếp lên Supabase Storage (`product-images`).
- **Import Excel (`/admin/products/import`)**: Tải file mẫu `.xlsx`, xem trước và kiểm tra lỗi từng dòng (thiếu SKU, sai giá/MOQ, trùng SKU trong file hoặc trong kho), chọn chế độ bỏ qua hoặc cập nhật đè theo SKU.
- **Quản lý danh mục (`/admin/categories`)** và **Thông tin liên hệ (`/admin/settings`)**.

---

## Hướng dẫn chạy dự án & Kết nối Supabase

### 1. Chạy thử ngay (chế độ dữ liệu mẫu)
```bash
npm install
npm run dev
```
Mở `http://localhost:3000`. Khi chưa cấu hình `.env.local`, website sẽ tự hiển thị bộ dữ liệu mẫu B2B để bạn kiểm tra giao diện.

### 2. Kết nối Supabase thật
1. Tạo project mới tại [supabase.com](https://supabase.com).
2. Vào **SQL Editor** trên Supabase Dashboard, dán và chạy toàn bộ nội dung file [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql).
3. Vào **Authentication -> Users -> Add user** để tạo tài khoản Admin (nên tắt *Allow new users to sign up* trong **Authentication -> Sign In / Providers** nếu chỉ dùng nội bộ).
4. Cấp quyền Admin cho tài khoản vừa tạo bằng câu lệnh SQL trong **SQL Editor**:
   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'admin@phucanhouse.vn'
   on conflict do nothing;
   ```
5. Tạo file `.env.local` ở thư mục gốc (copy từ `.env.example`):
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   ```
6. Khởi động lại `npm run dev` và đăng nhập tại `http://localhost:3000/admin/login`.
