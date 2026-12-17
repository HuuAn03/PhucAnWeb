import Link from "next/link";
import { Suspense } from "react";
import { FileSpreadsheet, Plus } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  CollapsibleCategoryPanel,
  type CategoryWithCount,
} from "@/components/admin/CollapsibleCategoryPanel";
import {
  AdminProductsTable,
  type AdminProductRow,
} from "@/components/admin/AdminProductsTable";
import type { Category } from "@/types/database";

const FULL_PAGE_SIZE = 12;
const COMPACT_PAGE_SIZE = 6;

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    status?: string;
    page?: string;
    view?: string;
  }>;
}) {
  const params = await searchParams;
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const currentQuery = params.q?.trim() ?? "";
  const currentCategory = params.category?.trim() ?? "all";
  const currentStatus = params.status?.trim() ?? "all";
  const isCompact = params.view === "compact";
  const pageSize = isCompact ? COMPACT_PAGE_SIZE : FULL_PAGE_SIZE;
  const requestedPage = Math.max(1, Number(params.page) || 1);

  // 1. Fetch all categories + lightweight product category_ids for counts
  const [{ data: rawCategories }, { data: allProductCats }] = await Promise.all([
    supabase
      .from("categories")
      .select("id, name, slug, sort_order")
      .order("sort_order", { ascending: true }),
    supabase.from("products").select("category_id"),
  ]);

  const categories = (rawCategories ?? []) as Category[];
  const countMap = new Map<string, number>();
  (allProductCats ?? []).forEach((row) => {
    if (row.category_id) {
      countMap.set(row.category_id, (countMap.get(row.category_id) ?? 0) + 1);
    }
  });

  const categoriesWithCounts: CategoryWithCount[] = categories.map((cat) => ({
    ...cat,
    productCount: countMap.get(cat.id) ?? 0,
  }));

  // Resolve category filter slug -> category id
  const matchedCat =
    currentCategory && currentCategory !== "all"
      ? categories.find((c) => c.slug === currentCategory)
      : undefined;

  // 2. Build paginated products query
  let query = supabase
    .from("products")
    .select(
      "id, sku, name, wholesale_price, moq, unit, status, thumbnail_url, categories(name)",
      { count: "exact" }
    )
    .order("created_at", { ascending: false });

  if (currentQuery) {
    const term = currentQuery.replace(/,/g, " ");
    query = query.or(`name.ilike.%${term}%,sku.ilike.%${term}%`);
  }

  if (matchedCat) {
    query = query.eq("category_id", matchedCat.id);
  }

  if (currentStatus === "active" || currentStatus === "hidden") {
    query = query.eq("status", currentStatus);
  }

  const from = isCompact ? 0 : (requestedPage - 1) * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data: rawProducts, count } = await query;

  const products: AdminProductRow[] = (rawProducts ?? []).map((p) => {
    const rawCat = p.categories as
      | { name: string }
      | { name: string }[]
      | null;
    const category_name = Array.isArray(rawCat)
      ? (rawCat[0]?.name ?? null)
      : (rawCat?.name ?? null);

    return {
      id: p.id,
      sku: p.sku,
      name: p.name,
      wholesale_price:
        p.wholesale_price !== null ? Number(p.wholesale_price) : null,
      moq: p.moq,
      unit: p.unit,
      status: p.status,
      thumbnail_url: p.thumbnail_url,
      category_name,
    };
  });

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-hair pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold text-charcoal">
            Quản lý sản phẩm &amp; Danh mục
          </h1>
          <p className="text-sm text-muted">
            Quản lý nhóm ngành hàng, lọc nhanh, cập nhật hàng loạt hoặc nhập từ
            Excel.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/products/import"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-hair hover:border-sage text-sm font-medium text-charcoal"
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

      {/* Top Component: Collapsible Category Panel */}
      <Suspense
        fallback={
          <div className="h-24 bg-white border border-hair rounded-xl animate-pulse" />
        }
      >
        <CollapsibleCategoryPanel
          categories={categoriesWithCounts}
          activeCategorySlug={currentCategory}
        />
      </Suspense>

      {/* Main Component: Products Table with Bulk Actions & Pagination */}
      <Suspense
        fallback={
          <div className="h-64 bg-white border border-hair rounded-xl animate-pulse" />
        }
      >
        <AdminProductsTable
          products={products}
          categories={categories}
          totalCount={count ?? products.length}
          page={isCompact ? 1 : requestedPage}
          pageSize={pageSize}
          isCompact={isCompact}
          currentQuery={currentQuery}
          currentCategory={currentCategory}
          currentStatus={currentStatus}
        />
      </Suspense>
    </div>
  );
}
