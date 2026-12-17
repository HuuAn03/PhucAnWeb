import Link from "next/link";
import { FileSpreadsheet, Plus } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function AdminOverviewPage() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const [
    { count: totalProducts },
    { count: activeProducts },
    { count: hiddenProducts },
    { count: totalCategories },
  ] = await Promise.all([
    supabase.from("products").select("*", { count: "exact", head: true }),
    supabase
      .from("products")
      .select("*", { count: "exact", head: true })
      .eq("status", "active"),
    supabase
      .from("products")
      .select("*", { count: "exact", head: true })
      .eq("status", "hidden"),
    supabase.from("categories").select("*", { count: "exact", head: true }),
  ]);

  const stats = [
    { label: "Tổng số sản phẩm", value: totalProducts ?? 0 },
    { label: "Đang hiển thị", value: activeProducts ?? 0 },
    { label: "Đang tạm ẩn", value: hiddenProducts ?? 0 },
    { label: "Danh mục ngành hàng", value: totalCategories ?? 0 },
  ];

  return (
    <div className="space-y-8 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-hair pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold text-charcoal">
            Tổng quan kho hàng
          </h1>
          <p className="text-sm text-muted">
            Quản lý danh mục dụng cụ gia dụng sỉ PhucAnHouse.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/products/import"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-hair hover:border-sage text-sm font-medium text-charcoal"
          >
            <FileSpreadsheet className="w-4 h-4 text-sage" aria-hidden="true" />
            Import Excel
          </Link>
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sage hover:bg-sage-hover text-white text-sm font-medium"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Thêm sản phẩm
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="bg-white border border-hair rounded-xl p-5 space-y-1"
          >
            <div className="text-xs text-muted">{s.label}</div>
            <div className="text-2xl font-semibold text-charcoal tabular-nums">
              {s.value}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-linen border border-hair rounded-xl p-5 space-y-2">
        <div className="text-sm font-semibold text-charcoal">
          Mẹo nhập hàng nhanh cho kho mới
        </div>
        <p className="text-sm text-muted leading-relaxed">
          Nếu bạn có sẵn bảng giá sỉ trên Excel, hãy vào mục{" "}
          <Link
            href="/admin/products/import"
            className="text-sage font-medium hover:underline"
          >
            Import Excel
          </Link>{" "}
          để tải file mẫu, nhập hàng loạt mã SKU và giá sỉ trong vài giây, sau
          đó bổ sung hình ảnh thực tế cho từng mã hàng.
        </p>
      </div>
    </div>
  );
}
