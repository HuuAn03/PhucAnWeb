import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Box, Layers, Package } from "lucide-react";
import {
  getProductBySlug,
  getRelatedProducts,
  getSiteSettings,
} from "@/lib/data/storefront";
import { getStorefrontI18n } from "@/lib/i18n/locale";
import { formatVND } from "@/lib/format";
import { ProductGallery } from "@/components/storefront/ProductGallery";
import { QuickContactBar } from "@/components/storefront/QuickContactBar";
import { ProductCard } from "@/components/storefront/ProductCard";
import {
  Reveal,
  StaggerGrid,
  StaggerItem,
} from "@/components/storefront/MotionPrimitives";

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return { title: "Không tìm thấy sản phẩm" };
  }
  return {
    title: `${product.name} (${product.sku})`,
    description:
      product.short_description ??
      `Giá sỉ ${product.name}, mã ${product.sku}, MOQ ${product.moq} ${product.unit} tại PhucAnHouse.`,
  };
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { slug } = await params;
  const [product, settings, { t }] = await Promise.all([
    getProductBySlug(slug),
    getSiteSettings(),
    getStorefrontI18n(),
  ]);

  if (!product) {
    notFound();
  }

  const related = await getRelatedProducts(product.category_id, product.id);
  const inquiryMessage = t.product.inquiryTemplate
    .replace("{sku}", product.sku)
    .replace("{name}", product.name)
    .replace("{moq}", String(product.moq))
    .replace("{unit}", product.unit);

  const wholesalePriceDisplay =
    product.wholesale_price !== null
      ? formatVND(product.wholesale_price)
      : t.product.contactForPrice;

  return (
    <div className="soft-page-mesh -mt-20 pt-28 sm:pt-32 pb-24 sm:pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-xs text-muted"
        >
          <Link href="/" className="hover:text-sage transition-colors">
            {t.product.breadcrumbHome}
          </Link>
          <span className="opacity-40">/</span>
          <Link href="/san-pham" className="hover:text-sage transition-colors">
            {t.product.breadcrumbCatalog}
          </Link>
          {product.category && (
            <>
              <span className="opacity-40">/</span>
              <Link
                href={`/san-pham?category=${product.category.slug}`}
                className="hover:text-sage transition-colors"
              >
                {product.category.name}
              </Link>
            </>
          )}
          <span className="opacity-40">/</span>
          <span className="text-charcoal font-mono font-medium tabular-nums">
            {product.sku}
          </span>
        </nav>

        {/* Main 2-column Familiar + Modern B2B Detail */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-6">
            <ProductGallery
              name={product.name}
              sku={product.sku}
              categorySlug={product.category?.slug}
              thumbnailUrl={product.thumbnail_url}
              galleryUrls={product.gallery_urls}
              placeholderNote={t.product.imagePlaceholderNote}
              zoomHint={t.product.zoomHint}
              closeLightboxLabel={t.product.closeLightbox}
            />
          </div>

          <div className="lg:col-span-6 lg:sticky lg:top-24 bg-white rounded-3xl border border-hair p-5 sm:p-7 card-warm-shadow space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
                {product.category && (
                  <Link
                    href={`/san-pham?category=${product.category.slug}`}
                    className="px-3 py-1 rounded-full bg-pastel-mint text-forest font-medium hover:bg-sage hover:text-white transition-colors"
                  >
                    {product.category.name}
                  </Link>
                )}
                <span className="px-3 py-1 rounded-full bg-porcelain border border-hair font-mono text-charcoal/85">
                  {t.product.skuLabel}: {product.sku}
                </span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-charcoal leading-tight tracking-tight">
                {product.name}
              </h1>

              {product.short_description && (
                <p className="text-sm sm:text-[15px] text-muted leading-relaxed">
                  {product.short_description}
                </p>
              )}
            </div>

            {/* Wholesale Pricing & MOQ Bento Panel */}
            <div className="grid grid-cols-2 gap-3 tabular-nums">
              <div className="rounded-2xl bg-pastel-mint/55 border border-sage/15 p-4">
                <div className="text-xs text-muted">
                  {t.product.wholesalePriceLabel}
                </div>
                <div
                  className={`font-display text-2xl sm:text-[26px] font-bold mt-1 ${
                    product.wholesale_price !== null
                      ? "text-sage"
                      : "text-amber-deep"
                  }`}
                >
                  {wholesalePriceDisplay}
                </div>
                {product.retail_price !== null && (
                  <div className="text-xs text-muted mt-1">
                    {t.product.retailPriceLabel}:{" "}
                    <span className="line-through opacity-80">
                      {formatVND(product.retail_price)}
                    </span>
                  </div>
                )}
              </div>

              <div className="rounded-2xl bg-pastel-cream/65 border border-amber-accent/20 p-4">
                <div className="text-xs text-muted flex items-center gap-1.5">
                  <Package
                    className="w-3.5 h-3.5 text-amber-deep"
                    aria-hidden="true"
                  />
                  <span>{t.product.moqLabel}</span>
                </div>
                <div className="font-display text-2xl sm:text-[26px] font-bold text-charcoal mt-1">
                  {product.moq} {product.unit}
                </div>
                <div className="text-xs text-muted mt-1">
                  {t.product.unitNameLabel}: {product.unit}
                </div>
              </div>

              {product.packing_spec && (
                <div className="col-span-2 rounded-2xl bg-porcelain border border-hair px-4 py-3 flex items-center gap-2.5 text-sm text-muted">
                  <Box
                    className="w-4 h-4 text-sage shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    {t.product.packingSpecLabel}:{" "}
                    <strong className="text-charcoal font-medium">
                      {product.packing_spec}
                    </strong>
                  </span>
                </div>
              )}
            </div>

            <QuickContactBar
              product={{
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
              }}
              settings={settings}
              t={t.product}
              tQuote={t.quoteCart}
              inquiryMessage={inquiryMessage}
            />
          </div>
        </div>

        {/* Technical Specs & Description */}
        <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4">
          <div className="lg:col-span-6 bg-white rounded-3xl border border-hair p-6 sm:p-7 card-warm-shadow space-y-4">
            <h2 className="font-display text-lg font-semibold text-charcoal flex items-center gap-2">
              <Layers className="w-4 h-4 text-sage" aria-hidden="true" />
              <span>{t.product.specsTitle}</span>
            </h2>
            {product.specs.length > 0 ? (
              <div className="border border-hair rounded-2xl overflow-hidden">
                <table className="w-full text-sm border-collapse">
                  <tbody className="divide-y divide-hair">
                    {product.specs.map((spec, idx) => (
                      <tr key={`${spec.label}-${idx}`}>
                        <td className="py-3.5 px-4 w-2/5 bg-porcelain text-muted font-medium">
                          {spec.label}
                        </td>
                        <td className="py-3.5 px-4 text-charcoal">
                          {spec.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-muted">
                {t.product.specsEmptyPrefix} {product.sku}.
              </p>
            )}
          </div>

          <div className="lg:col-span-6 bg-white rounded-3xl border border-hair p-6 sm:p-7 card-warm-shadow space-y-4">
            <h2 className="font-display text-lg font-semibold text-charcoal">
              {t.product.descriptionTitle}
            </h2>
            <div className="text-sm sm:text-[15px] text-muted leading-relaxed whitespace-pre-line max-w-[68ch]">
              {product.description ||
                product.short_description ||
                t.product.descriptionFallback}
            </div>
          </div>
        </Reveal>

        {/* Related Products (Aligned 4-Col Grid) */}
        {related.length > 0 && (
          <section className="space-y-6 pt-4">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-charcoal">
                {t.product.relatedTitle}
              </h2>
              <Link
                href="/san-pham"
                className="inline-flex items-center gap-1 text-sm font-medium text-sage hover:text-sage-hover transition-colors"
              >
                <span>{t.product.viewMore}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
            <StaggerGrid className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
              {related.map((item) => (
                <StaggerItem key={item.id}>
                  <ProductCard
                    product={item}
                    t={t.product}
                    tQuote={t.quoteCart}
                  />
                </StaggerItem>
              ))}
            </StaggerGrid>
          </section>
        )}
      </div>
    </div>
  );
}
