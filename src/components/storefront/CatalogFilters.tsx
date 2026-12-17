"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { EDITORIAL_EASE } from "./MotionPrimitives";
import type { Category } from "@/types/database";
import type { StorefrontDictionary } from "@/lib/i18n/dictionaries";

interface CatalogFiltersProps {
  categories: Category[];
  categoryCounts: Record<string, number>;
  allProductsTotal: number;
  totalCount: number;
  t: StorefrontDictionary["catalog"];
}

export function CatalogFilters({
  categories,
  categoryCounts,
  allProductsTotal,
  totalCount,
  t,
}: CatalogFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentQ = searchParams.get("q") ?? "";
  const currentCategory = searchParams.get("category") ?? "all";
  const currentSort = searchParams.get("sort") ?? "newest";

  const [queryText, setQueryText] = useState(currentQ);
  const [mobileOpen, setMobileOpen] = useState(false);

  function pushParams(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (!value || value === "all" || (key === "sort" && value === "newest")) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });
    params.delete("page");
    params.delete("minPrice");
    params.delete("maxPrice");
    const qs = params.toString();
    router.push(qs ? `/san-pham?${qs}` : "/san-pham");
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    pushParams({
      q: queryText.trim() || null,
    });
  }

  function handleClearAll() {
    setQueryText("");
    router.push("/san-pham");
  }

  const hasActiveFilters = Boolean(
    currentQ || (currentCategory && currentCategory !== "all")
  );

  const allCategoryItems = [
    {
      id: "all",
      slug: "all",
      name: t.allCategories,
      count: allProductsTotal,
    },
    ...categories.map((cat) => ({
      ...cat,
      count: categoryCounts[cat.id] ?? 0,
    })),
  ];

  const activeCategoryName =
    allCategoryItems.find((c) => c.slug === currentCategory)?.name ??
    t.allCategories;

  const filterFormContent = (
    <div className="space-y-4">
      {/* Search Vertical Form */}
      <form onSubmit={handleSearchSubmit} className="space-y-3">
        <div className="space-y-1.5">
          <label
            htmlFor="catalog-search"
            className="block text-xs font-medium text-charcoal"
          >
            {t.searchLabel}
          </label>
          <div className="relative">
            <Search
              className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="catalog-search"
              type="text"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full pl-9 pr-3.5 py-2 text-sm rounded-xl bg-porcelain border border-hair text-charcoal placeholder:text-muted/75 focus:outline-none focus:bg-white focus:border-sage/60 transition-colors"
            />
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            onClick={() => setMobileOpen(false)}
            className="flex-1 px-4 py-2 rounded-full bg-sage hover:bg-sage-hover active:scale-[0.98] text-white text-xs sm:text-sm font-medium transition-all cursor-pointer shadow-[0_6px_16px_-6px_rgba(52,135,59,0.5)]"
          >
            {t.filterButton}
          </button>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                handleClearAll();
                setMobileOpen(false);
              }}
              className="inline-flex items-center justify-center px-3 py-2 rounded-full bg-porcelain border border-hair text-muted hover:text-charcoal text-xs cursor-pointer"
              title={t.clearFilters}
              aria-label={t.clearFilters}
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </form>

      {/* Vertical Category List with Product Counts */}
      <div className="space-y-2 pt-2 border-t border-hair">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted pt-1">
          {t.allCategories === "Tất cả" ? "Danh mục" : "Categories"}
        </div>
        <div className="flex flex-col gap-1 max-h-[420px] overflow-y-auto pr-1">
          {allCategoryItems.map((cat) => {
            const active = currentCategory === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  pushParams({ category: cat.slug });
                  setMobileOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs sm:text-[13px] font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-sage text-white shadow-[0_6px_14px_-6px_rgba(52,135,59,0.5)]"
                    : "text-charcoal/85 hover:bg-porcelain hover:text-sage"
                }`}
              >
                <span className="leading-snug">{cat.name}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-mono tabular-nums shrink-0 ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-porcelain border border-hair text-muted"
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Controls: Filter Toggle + Count + Sort */}
      <div className="lg:hidden space-y-3">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-medium cursor-pointer transition-colors ${
              mobileOpen || hasActiveFilters
                ? "bg-pastel-mint border-sage/30 text-forest"
                : "bg-white border-hair text-charcoal"
            }`}
          >
            <SlidersHorizontal
              className="w-3.5 h-3.5 text-sage"
              aria-hidden="true"
            />
            <span className="truncate max-w-[150px]">{activeCategoryName}</span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs font-mono text-muted tabular-nums bg-white/80 border border-hair px-2.5 py-1.5 rounded-full">
              {totalCount}
            </span>
            <select
              aria-label={t.sortNewest}
              value={currentSort}
              onChange={(e) => pushParams({ sort: e.target.value })}
              className="text-xs bg-white border border-hair rounded-full px-3 py-2 text-charcoal focus:outline-none focus:border-sage/60 cursor-pointer"
            >
              <option value="newest">{t.sortNewest}</option>
              <option value="price-asc">{t.sortPriceAsc}</option>
              <option value="price-desc">{t.sortPriceDesc}</option>
            </select>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
              className="overflow-hidden"
            >
              <div className="bg-white border border-hair rounded-3xl p-4 card-warm-shadow">
                {filterFormContent}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Desktop Vertical Sidebar */}
      <aside className="hidden lg:block bg-white/95 border border-hair rounded-3xl p-5 card-warm-shadow sticky top-24">
        {filterFormContent}
      </aside>
    </>
  );
}

export function CatalogToolbar({
  totalCount,
  t,
}: {
  totalCount: number;
  t: StorefrontDictionary["catalog"];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentSort = searchParams.get("sort") ?? "newest";

  function handleSortChange(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === "newest") {
      params.delete("sort");
    } else {
      params.set("sort", value);
    }
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `/san-pham?${qs}` : "/san-pham");
  }

  return (
    <div className="hidden lg:flex items-center justify-between gap-3 bg-white/85 border border-hair rounded-2xl px-4 py-2.5">
      <span className="text-xs font-mono text-muted tabular-nums">
        <strong className="text-charcoal">{totalCount}</strong> {t.productsCount}
      </span>
      <select
        aria-label={t.sortNewest}
        value={currentSort}
        onChange={(e) => handleSortChange(e.target.value)}
        className="text-sm bg-porcelain border border-hair rounded-full px-3.5 py-1.5 text-charcoal focus:outline-none focus:border-sage/60 cursor-pointer"
      >
        <option value="newest">{t.sortNewest}</option>
        <option value="price-asc">{t.sortPriceAsc}</option>
        <option value="price-desc">{t.sortPriceDesc}</option>
      </select>
    </div>
  );
}
