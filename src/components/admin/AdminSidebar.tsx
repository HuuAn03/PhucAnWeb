"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  Store,
} from "lucide-react";
import { signOutAdmin } from "@/app/admin/actions";

const navItems = [
  { href: "/admin", label: "Tổng quan", icon: LayoutDashboard },
  { href: "/admin/products", label: "Sản phẩm & Danh mục", icon: Package },
  { href: "/admin/products/import", label: "Import Excel", icon: FileSpreadsheet },
  { href: "/admin/settings", label: "Liên hệ & Kho", icon: Settings },
];

export function AdminSidebar({ userEmail }: { userEmail: string }) {
  const pathname = usePathname();

  return (
    <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-hair bg-linen">
      <div className="p-4 sm:p-5 flex items-center justify-between lg:block">
        <Link href="/admin" className="flex items-center gap-2.5">
          <img
            src="/logo.png"
            alt="PhucAnHouse"
            className="w-8 h-8 object-contain shrink-0"
          />
          <div>
            <div className="font-semibold text-sm text-charcoal">PhucAnHouse</div>
            <div className="text-xs text-muted">Quản trị kho sỉ</div>
          </div>
        </Link>

        <Link
          href="/"
          className="lg:hidden text-xs font-medium text-sage hover:underline"
        >
          Xem trang khách
        </Link>
      </div>

      <nav className="px-3 pb-3 lg:pb-6 flex lg:flex-col gap-1 overflow-x-auto whitespace-nowrap">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname === item.href ||
                (item.href === "/admin/products" &&
                  pathname.startsWith("/admin/products") &&
                  !pathname.startsWith("/admin/products/import"));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`inline-flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? "bg-sage text-white"
                  : "text-charcoal/80 hover:bg-white hover:text-charcoal"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="hidden lg:block px-4 py-4 border-t border-hair space-y-3 mt-auto">
        <div className="text-xs text-muted truncate" title={userEmail}>
          {userEmail}
        </div>
        <div className="flex flex-col gap-1.5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-charcoal hover:text-sage py-1"
          >
            <Store className="w-3.5 h-3.5" aria-hidden="true" />
            Mở trang khách (Guest)
          </Link>
          <form action={signOutAdmin}>
            <button
              type="submit"
              className="inline-flex items-center gap-2 text-xs font-medium text-[#B42318] hover:underline py-1 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              Đăng xuất
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
