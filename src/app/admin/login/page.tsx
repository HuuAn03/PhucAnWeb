import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const configured = isSupabaseConfigured();

  return (
    <div className="min-h-screen bg-porcelain flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-hair rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.png"
              alt="PhucAnHouse"
              className="w-9 h-9 object-contain shrink-0"
            />
            <span className="font-semibold text-lg text-charcoal">
              PhucAnHouse Admin
            </span>
          </div>
          <p className="text-sm text-muted">
            Đăng nhập để quản lý sản phẩm, ảnh và nhập hàng loạt từ Excel.
          </p>
        </div>

        {!configured ? (
          <div className="bg-linen border border-hair rounded-xl p-4 space-y-3 text-xs text-charcoal leading-relaxed">
            <div className="font-semibold text-sm text-[#9A5E14]">
              Chưa kết nối Supabase (.env.local)
            </div>
            <p className="text-muted">
              Để bật đăng nhập Admin và lưu dữ liệu thật, hãy hoàn tất 3 bước:
            </p>
            <ol className="list-decimal pl-4 space-y-1.5 text-muted">
              <li>
                Tạo file <code className="text-charcoal font-medium">.env.local</code>{" "}
                từ <code className="text-charcoal font-medium">.env.example</code> và
                điền URL + Publishable Key của Supabase.
              </li>
              <li>
                Chạy file{" "}
                <code className="text-charcoal font-medium">
                  supabase/migrations/001_initial_schema.sql
                </code>{" "}
                trong Supabase SQL Editor.
              </li>
              <li>
                Tạo tài khoản trong Supabase Authentication rồi thêm vào bảng{" "}
                <code className="text-charcoal font-medium">admin_users</code> theo
                hướng dẫn ở cuối file SQL.
              </li>
            </ol>
          </div>
        ) : (
          <AdminLoginForm nextPath={next} />
        )}

        <div className="pt-2 border-t border-hair text-center">
          <Link href="/" className="text-xs text-muted hover:text-charcoal">
            Quay lại trang sản phẩm khách sỉ
          </Link>
        </div>
      </div>
    </div>
  );
}
