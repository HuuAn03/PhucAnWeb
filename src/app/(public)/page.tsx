import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import {
  getActiveProducts,
  getCategories,
  getSiteSettings,
} from "@/lib/data/storefront";
import { getStorefrontI18n } from "@/lib/i18n/locale";
import { buildZaloUrl } from "@/lib/format";
import { HomeHero } from "@/components/storefront/HomeHero";
import { HomeCategories } from "@/components/storefront/HomeCategories";
import { ProductCard } from "@/components/storefront/ProductCard";
import { FactoryProcessBand } from "@/components/storefront/FactoryProcessBand";
import {
  Reveal,
  SparkleMark,
  StaggerGrid,
  StaggerItem,
} from "@/components/storefront/MotionPrimitives";

export default async function HomePage() {
  const [settings, categories, featuredProducts, { t }] = await Promise.all([
    getSiteSettings(),
    getCategories(),
    getActiveProducts({ limit: 8 }),
    getStorefrontI18n(),
  ]);

  return (
    <div className="space-y-0">
      {/* 1. Sunlit Mesh Hero with Arch Studio Collage */}
      <HomeHero settings={settings} t={t.hero} />

      {/* 2 & 3. Categories (Rotating Strip) + Featured Products (4-Col Aligned E-Commerce Grid) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18 space-y-16 sm:space-y-20">
        <HomeCategories categories={categories} t={t.home} />

        <section className="space-y-6">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-display text-2xl sm:text-[28px] font-semibold tracking-tight text-charcoal">
                {t.home.recentTitle}
              </h2>
              <p className="text-sm text-muted max-w-xl">
                {t.home.recentSubtitle}
              </p>
            </div>

            <Link
              href="/san-pham"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-white border border-hair hover:border-sage/50 text-sm font-medium text-charcoal hover:text-sage transition-all shrink-0 self-start sm:self-auto card-warm-shadow"
            >
              <span>{t.home.openFullCatalog}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </Reveal>

          <StaggerGrid
            immediate
            staggerDelay={0.03}
            className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5"
          >
            {featuredProducts.map((product) => (
              <StaggerItem key={product.id}>
                <ProductCard
                  product={product}
                  t={t.product}
                  tQuote={t.quoteCart}
                />
              </StaggerItem>
            ))}
          </StaggerGrid>
        </section>
      </div>

      {/* 5. Deep Forest Aurora — Factory & Warehouse Process */}
      <FactoryProcessBand t={t.factory} />

      {/* 6. Warm Sunlit Wholesale CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <Reveal>
          <div className="warm-cta-mesh rounded-[2rem] border border-hair px-6 py-10 sm:px-12 sm:py-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8 card-warm-shadow">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-forest bg-white/80 border border-hair rounded-full px-3.5 py-1">
                <SparkleMark className="w-3.5 h-3.5 text-amber-accent" />
                <span>{t.home.ctaEyebrow}</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-charcoal leading-tight">
                {t.home.ctaTitle}
              </h2>
              <p className="text-sm sm:text-[15px] text-muted leading-relaxed">
                {t.home.ctaSubtitle}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <a
                href={buildZaloUrl(settings.zalo_phone)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-sage hover:bg-sage-hover active:scale-[0.98] text-white text-sm font-medium transition-all shadow-[0_12px_24px_-10px_rgba(52,135,59,0.6)] whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>{t.home.ctaZalo}</span>
              </a>
              <Link
                href="/san-pham"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white/90 hover:bg-white border border-hair text-charcoal text-sm font-medium transition-colors whitespace-nowrap"
              >
                <span>{t.home.ctaCatalog}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
