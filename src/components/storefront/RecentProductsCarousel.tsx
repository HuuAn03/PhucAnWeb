"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "./ProductCard";
import type { ProductWithCategory } from "@/types/database";
import type { StorefrontDictionary } from "@/lib/i18n/dictionaries";

interface RecentProductsCarouselProps {
  products: ProductWithCategory[];
  tHome: StorefrontDictionary["home"];
  tProduct: StorefrontDictionary["product"];
  tQuote: StorefrontDictionary["quoteCart"];
}

export function RecentProductsCarousel({
  products,
  tHome,
  tProduct,
  tQuote,
}: RecentProductsCarouselProps) {
  const items = products.slice(0, 6);
  const [visibleCount, setVisibleCount] = useState(3);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    function updateVisible() {
      const w = window.innerWidth;
      if (w < 640) {
        setVisibleCount(1);
      } else if (w < 1024) {
        setVisibleCount(2);
      } else {
        setVisibleCount(3);
      }
    }
    updateVisible();
    window.addEventListener("resize", updateVisible);
    return () => window.removeEventListener("resize", updateVisible);
  }, []);

  const maxIndex = Math.max(0, items.length - visibleCount);
  const safeIndex = Math.min(index, maxIndex);

  function goPrev() {
    setIndex((prev) => Math.max(0, Math.min(prev, maxIndex) - 1));
  }

  function goNext() {
    setIndex((prev) => Math.min(maxIndex, Math.min(prev, maxIndex) + 1));
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-charcoal">
            {tHome.recentTitle}
          </h2>
          <p className="text-sm text-muted max-w-xl">{tHome.recentSubtitle}</p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={goPrev}
              disabled={safeIndex === 0}
              aria-label={tHome.prevProduct}
              className="w-9 h-9 rounded-lg bg-white border border-hair hover:border-sage disabled:opacity-40 disabled:hover:border-hair text-charcoal inline-flex items-center justify-center transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              disabled={safeIndex >= maxIndex}
              aria-label={tHome.nextProduct}
              className="w-9 h-9 rounded-lg bg-white border border-hair hover:border-sage disabled:opacity-40 disabled:hover:border-hair text-charcoal inline-flex items-center justify-center transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <Link
            href="/san-pham"
            className="hidden sm:inline-flex items-center justify-center min-w-[148px] px-4 py-2 rounded-lg bg-white border border-hair hover:border-sage text-sm font-medium text-charcoal whitespace-nowrap transition-colors"
          >
            {tHome.openFullCatalog}
          </Link>
        </div>
      </div>

      {/* Single-row viewport */}
      <div className="overflow-hidden -mx-3 px-0">
        <div
          className="flex transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            transform: `translateX(-${(safeIndex * 100) / visibleCount}%)`,
          }}
        >
          {items.map((product) => (
            <div
              key={product.id}
              className="shrink-0 px-3"
              style={{ width: `${100 / visibleCount}%` }}
            >
              <ProductCard product={product} t={tProduct} tQuote={tQuote} />
            </div>
          ))}
        </div>
      </div>

      {/* Position indicator */}
      {maxIndex > 0 && (
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-1.5">
            {Array.from({ length: maxIndex + 1 }).map((_, step) => (
              <button
                key={step}
                type="button"
                aria-label={`${step + 1}`}
                onClick={() => setIndex(step)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  step === safeIndex
                    ? "w-6 bg-sage"
                    : "w-1.5 bg-hair hover:bg-muted"
                }`}
              />
            ))}
          </div>
          <span className="text-xs text-muted tabular-nums">
            {safeIndex + 1}–{Math.min(safeIndex + visibleCount, items.length)} /{" "}
            {items.length}
          </span>
        </div>
      )}
    </section>
  );
}
