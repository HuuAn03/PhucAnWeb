import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthenticatedAdmin } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { signOutAdmin } from "@/app/admin/actions";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isSupabaseConfigured()) {
    redirect("/admin/login");
  }

  const { user, isAdmin } = await getAuthenticatedAdmin();

  if (!user) {
    redirect("/admin/login");
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-porcelain flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-hair rounded-2xl p-6 space-y-4">
          <h1 className="text-lg font-semibold text-charcoal">
            Tài khoản chưa có quyền quản trị
          </h1>
          <p className="text-sm text-muted leading-relaxed">
            Tài khoản <strong className="text-charcoal">{user.email}</strong> đã
            đăng nhập nhưng chưa có trong bảng{" "}
            <code className="text-charcoal font-medium">public.admin_users</code>.
            Vui lòng chạy câu lệnh SQL cấp quyền ở cuối file{" "}
            <code className="text-charcoal font-medium">
              supabase/migrations/001_initial_schema.sql
            </code>
            .
          </p>
          <div className="flex items-center gap-3 pt-2">
            <form action={signOutAdmin}>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-sage text-white text-sm font-medium cursor-pointer"
              >
                Đăng xuất
              </button>
            </form>
            <Link href="/" className="text-sm text-muted hover:text-charcoal">
              Về trang chủ
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-porcelain text-charcoal">
      <AdminSidebar userEmail={user.email ?? "Admin"} />
      <main className="flex-1 min-w-0 p-5 sm:p-8">{children}</main>
    </div>
  );
}
