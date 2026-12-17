import type { Metadata } from "next";
import { Suspense } from "react";
import {
  getActiveCategoryCounts,
  getActiveProductsPaginated,
  getCategories,
} from "@/lib/data/storefront";
import { getStorefrontI18n } from "@/lib/i18n/locale";
import {
  CatalogFilters,
  CatalogToolbar,
} from "@/components/storefront/CatalogFilters";
import { CatalogPagination } from "@/components/storefront/CatalogPagination";
import { ProductCard } from "@/components/storefront/ProductCard";
import {
  SparkleMark,
  StaggerGrid,
  StaggerItem,
} from "@/components/storefront/MotionPrimitives";

export const metadata: Metadata = {
  title: "Danh mục sản phẩm sỉ",
  description:
    "Tra cứu mã SKU, giá sỉ tham khảo, số lượng tối thiểu (MOQ) và quy cách đóng thùng toàn bộ dụng cụ gia dụng PhucAnHouse.",
};

const CATALOG_PAGE_SIZE = 12;

interface CatalogPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    sort?: string;
    page?: string;
  }>;
}

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const params = await searchParams;
  const sort =
    params.sort === "price-asc" || params.sort === "price-desc"
      ? params.sort
      : "newest";
  const page = Math.max(1, Number(params.page) || 1);

  const [categories, categoryCountsData, productResult, { t }] =
    await Promise.all([
      getCategories(),
      getActiveCategoryCounts(),
      getActiveProductsPaginated({
        q: params.q,
        category: params.category,
        sort,
        page,
        pageSize: CATALOG_PAGE_SIZE,
      }),
      getStorefrontI18n(),
    ]);

  const { items: products, totalCount } = productResult;

  return (
    <div className="soft-page-mesh -mt-20 pt-28 sm:pt-32 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
        {/* Clean Editorial Header */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-sage">
            <SparkleMark className="w-3.5 h-3.5 text-amber-accent" />
            <span>PhucAnHouse Wholesale</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-charcoal">
            {t.catalog.title}
          </h1>
          <p className="text-sm sm:text-[15px] text-muted max-w-2xl leading-relaxed">
            {t.catalog.subtitle}
          </p>
        </div>

        {/* Vertical Sidebar (Left) + Product Grid (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-3">
            <Suspense
              fallback={
                <div className="h-96 bg-white/70 rounded-3xl border border-hair animate-pulse" />
              }
            >
              <CatalogFilters
                categories={categories}
                categoryCounts={categoryCountsData.byCategoryId}
                allProductsTotal={categoryCountsData.total}
                totalCount={totalCount}
                t={t.catalog}
              />
            </Suspense>
          </div>

          <div className="lg:col-span-9 space-y-5">
            <Suspense fallback={null}>
              <CatalogToolbar totalCount={totalCount} t={t.catalog} />
            </Suspense>

            {products.length === 0 ? (
              <div className="bg-white/90 border border-hair rounded-3xl p-12 text-center space-y-2 card-warm-shadow">
                <div className="font-display text-lg font-semibold text-charcoal">
                  {t.catalog.emptyTitle}
                </div>
                <p className="text-sm text-muted max-w-md mx-auto">
                  {t.catalog.emptySubtitle}
                </p>
              </div>
            ) : (
              <>
                <StaggerGrid
                  key={`${params.category ?? "all"}-${params.q ?? ""}-${page}-${sort}`}
                  immediate
                  staggerDelay={0.02}
                  className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-5"
                >
                  {products.map((product) => (
                    <StaggerItem key={product.id}>
                      <ProductCard
                        product={product}
                        t={t.product}
                        tQuote={t.quoteCart}
                      />
                    </StaggerItem>
                  ))}
                </StaggerGrid>

                <Suspense fallback={null}>
                  <CatalogPagination
                    totalCount={totalCount}
                    page={page}
                    pageSize={CATALOG_PAGE_SIZE}
                  />
                </Suspense>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
