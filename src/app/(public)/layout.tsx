import { Suspense } from "react";
import { Header } from "@/components/storefront/Header";
import { Footer } from "@/components/storefront/Footer";
import { RouteProgressBar } from "@/components/storefront/RouteProgressBar";
import { SmoothScrollProvider } from "@/components/storefront/SmoothScrollProvider";
import { QuoteCartProvider } from "@/components/storefront/QuoteCartProvider";
import { QuoteCartDrawer } from "@/components/storefront/QuoteCartDrawer";
import { OnboardingTour } from "@/components/storefront/OnboardingTour";
import { getSiteSettings } from "@/lib/data/storefront";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getStorefrontI18n } from "@/lib/i18n/locale";
import { resolveGoogleMapsEmbedUrl } from "@/lib/maps";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, { locale, t }] = await Promise.all([
    getSiteSettings(),
    getStorefrontI18n(),
  ]);
  const mapEmbedSrc = await resolveGoogleMapsEmbedUrl(
    settings.google_maps_url,
    settings.address
  );
  const isDemoMode = !isSupabaseConfigured();

  return (
    <SmoothScrollProvider>
      <QuoteCartProvider>
        <div className="relative min-h-screen flex flex-col bg-porcelain text-charcoal">
          {/* Subtle tactile paper grain overlay */}
          <div
            aria-hidden="true"
            className="fixed inset-0 pointer-events-none z-50 micro-grain"
          />
          <Suspense fallback={null}>
            <RouteProgressBar />
          </Suspense>
          <Header
            settings={settings}
            locale={locale}
            t={t.nav}
            tQuote={t.quoteCart}
            tTour={t.tour}
            isDemoMode={isDemoMode}
          />
          <main className="flex-1">{children}</main>
          <Footer
            settings={settings}
            t={t.footer}
            tNav={t.nav}
            mapEmbedSrc={mapEmbedSrc}
          />
          <QuoteCartDrawer
            settings={settings}
            t={t.quoteCart}
            tProduct={t.product}
          />
          <Suspense fallback={null}>
            <OnboardingTour t={t.tour} />
          </Suspense>
        </div>
      </QuoteCartProvider>
    </SmoothScrollProvider>
  );
}
