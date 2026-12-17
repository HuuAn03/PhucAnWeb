"use client";

import Link from "next/link";
import { ArrowUpRight, Check, Plus } from "lucide-react";
import { formatVND } from "@/lib/format";
import { ProductArtwork } from "./ProductArtwork";
import { useQuoteCart } from "./QuoteCartProvider";
import type { ProductWithCategory } from "@/types/database";
import type { StorefrontDictionary } from "@/lib/i18n/dictionaries";

interface ProductCardProps {
  product: ProductWithCategory;
  t: StorefrontDictionary["product"];
  tQuote: StorefrontDictionary["quoteCart"];
}

export function ProductCard({ product, t, tQuote }: ProductCardProps) {
  const { items, addItem } = useQuoteCart();
  const inCart = items.some((item) => item.id === product.id);

  const priceDisplay =
    product.wholesale_price !== null
      ? formatVND(product.wholesale_price)
      : t.contactForPrice;

  function handleAddToQuote() {
    addItem({
      id: product.id,
      sku: product.sku,
      name: product.name,
      slug: product.slug,
      wholesale_price: product.wholesale_price,
      moq: product.moq,
      unit: product.unit,
      packing_spec: product.packing_spec,
      thumbnail_url: product.thumbnail_url,
      category_slug: product.category?.slug ?? null,
    });
  }

  return (
    <div className="group flex flex-col h-full bg-white rounded-2xl border border-hair p-2.5 sm:p-3 card-warm-shadow card-warm-shadow-hover hover:-translate-y-1 hover:border-sage/35 transition-all duration-300">
      <Link
        href={`/san-pham/${product.slug}`}
        className="flex flex-col flex-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-sage rounded-xl"
      >
        {/* Clean media frame with frosted SKU badge */}
        <div className="relative aspect-[4/3] rounded-xl bg-gradient-to-b from-porcelain to-linen/70 overflow-hidden flex items-center justify-center mb-3">
          {product.thumbnail_url ? (
            <img
              src={product.thumbnail_url}
              alt={product.name}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
            />
          ) : (
            <div className="p-5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105">
              <ProductArtwork
                sku={product.sku}
                categorySlug={product.category?.slug}
                className="w-28 h-22 sm:w-32 sm:h-24"
              />
            </div>
          )}

          {/* Frosted SKU pill */}
          <span className="absolute left-2.5 bottom-2.5 px-2 py-0.5 rounded-full bg-white/88 backdrop-blur-md border border-hair text-[10px] sm:text-[11px] font-mono font-medium text-charcoal/85 tabular-nums shadow-xs">
            {product.sku}
          </span>

          {/* Subtle hover quick arrow */}
          <span
            aria-hidden="true"
            className="absolute right-2.5 top-2.5 w-7 h-7 rounded-full bg-white/90 backdrop-blur-md border border-hair text-charcoal inline-flex items-center justify-center opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300"
          >
            <ArrowUpRight className="w-3.5 h-3.5 text-sage" />
          </span>
        </div>

        {/* Category subtle label */}
        <div className="px-1 text-[11px] text-muted truncate mb-1">
          {product.category?.name ?? t.defaultCategory}
        </div>

        {/* Product title */}
        <h3 className="px-1 text-sm sm:text-[15px] font-medium text-charcoal leading-snug line-clamp-2 min-h-[2.5rem] group-hover:text-sage transition-colors mb-3">
          {product.name}
        </h3>

        {/* Price & MOQ */}
        <div className="mt-auto pt-2.5 px-1 border-t border-hair flex flex-wrap items-end justify-between gap-x-2 gap-y-1.5 tabular-nums">
          <div className="min-w-0">
            <div
              className={`font-semibold leading-tight ${
                product.wholesale_price !== null
                  ? "text-sm sm:text-base text-sage"
                  : "text-[13px] sm:text-sm text-amber-deep"
              }`}
            >
              {priceDisplay}
            </div>
            <div className="text-[11px] text-muted mt-0.5">
              {t.unitLabel}: {product.unit}
            </div>
          </div>
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-porcelain border border-hair text-charcoal/80 font-medium shrink-0 whitespace-nowrap">
            {t.moqPrefix} {product.moq} {product.unit.toLowerCase()}
          </span>
        </div>
      </Link>

      {/* Harmonized Add-to-Quote Action */}
      <button
        type="button"
        data-tour="product-quote-btn"
        onClick={handleAddToQuote}
        className={`mt-2.5 w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium transition-all cursor-pointer active:scale-[0.98] ${
          inCart
            ? "bg-pastel-mint text-forest border border-sage/30 hover:bg-sage hover:text-white"
            : "bg-porcelain text-charcoal border border-hair hover:bg-sage hover:text-white hover:border-sage"
        }`}
      >
        {inCart ? (
          <>
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{tQuote.addedButton}</span>
          </>
        ) : (
          <>
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{tQuote.addButton.replace(/^\+\s*/, "")}</span>
          </>
        )}
      </button>
    </div>
  );
}
