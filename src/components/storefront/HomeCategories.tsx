import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductArtwork } from "./ProductArtwork";
import type { Category } from "@/types/database";
import type { StorefrontDictionary } from "@/lib/i18n/dictionaries";

interface HomeCategoriesProps {
  categories: Category[];
  t: StorefrontDictionary["home"];
}

const PASTEL_THEMES = [
  {
    bg: "bg-pastel-cream/85 hover:bg-pastel-cream",
    border: "border-[#F3DFB9]/80 hover:border-amber-accent/60",
    accent: "text-amber-deep",
  },
  {
    bg: "bg-pastel-mint/85 hover:bg-pastel-mint",
    border: "border-[#CBE5C8]/80 hover:border-sage/50",
    accent: "text-sage",
  },
  {
    bg: "bg-pastel-sand/85 hover:bg-pastel-sand",
    border: "border-[#EAD3BC]/80 hover:border-amber-accent/60",
    accent: "text-[#9A5B25]",
  },
  {
    bg: "bg-pastel-aqua/85 hover:bg-pastel-aqua",
    border: "border-[#C5E3F5]/80 hover:border-aqua-accent/70",
    accent: "text-[#1E75A3]",
  },
];

export function HomeCategories({ categories, t }: HomeCategoriesProps) {
  if (categories.length === 0) return null;

  const loopingCategories = [...categories, ...categories];

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <h2 className="font-display text-2xl sm:text-[28px] font-semibold tracking-tight text-charcoal">
            {t.categoriesTitle}
          </h2>
          <p className="text-sm text-muted">{t.categoriesSubtitle}</p>
        </div>
        <Link
          href="/san-pham"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-sage hover:text-sage-hover group whitespace-nowrap"
        >
          <span>{t.viewAllProducts}</span>
          <ArrowRight
            className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>

      {/* Continuous Smooth Rotating Category Carousel (pauses on hover) */}
      <div
        data-tour="categories"
        className="relative overflow-hidden marquee-edge-fade py-2 -my-2"
      >
        <div className="flex w-max animate-marquee-categories gap-4">
          {loopingCategories.map((cat, idx) => {
            const theme = PASTEL_THEMES[idx % PASTEL_THEMES.length];
            const isDuplicate = idx >= categories.length;

            return (
              <Link
                key={`${cat.id}-${idx}`}
                href={`/san-pham?category=${cat.slug}`}
                aria-hidden={isDuplicate || undefined}
                tabIndex={isDuplicate ? -1 : undefined}
                className={`group relative shrink-0 w-[260px] sm:w-[290px] overflow-hidden rounded-2xl border ${theme.bg} ${theme.border} p-4 sm:p-5 transition-all duration-300 hover:-translate-y-1 card-warm-shadow-hover flex items-center justify-between gap-2.5 min-h-[112px]`}
              >
                <div className="space-y-1.5 z-10 min-w-0">
                  <h3 className="font-display font-semibold text-[15px] sm:text-base text-charcoal leading-snug line-clamp-2">
                    {cat.name}
                  </h3>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap ${theme.accent}`}
                  >
                    <span>{t.viewWholesaleQuote}</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </div>

                <div className="shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 group-hover:scale-105">
                  <ProductArtwork
                    categorySlug={cat.slug}
                    className="w-16 h-14 sm:w-18 sm:h-15"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
