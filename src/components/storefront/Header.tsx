"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ClipboardList, HelpCircle, Menu, Phone, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { cleanPhoneDigits } from "@/lib/format";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { EDITORIAL_EASE } from "./MotionPrimitives";
import { useQuoteCart } from "./QuoteCartProvider";
import { triggerOnboardingTour } from "./OnboardingTour";
import type { SiteSettings } from "@/types/database";
import type { Locale, StorefrontDictionary } from "@/lib/i18n/dictionaries";

interface HeaderProps {
  settings: SiteSettings;
  locale: Locale;
  t: StorefrontDictionary["nav"];
  tQuote: StorefrontDictionary["quoteCart"];
  tTour: StorefrontDictionary["tour"];
  isDemoMode?: boolean;
}

export function Header({
  settings,
  locale,
  t,
  tQuote,
  tTour,
  isDemoMode = false,
}: HeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalItems, openDrawer } = useQuoteCart();
  const telDigits = cleanPhoneDigits(settings.hotline);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 18);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navItems = [
    { href: "/", label: t.home, active: pathname === "/" },
    {
      href: "/san-pham",
      label: t.catalog,
      active: pathname.startsWith("/san-pham"),
    },
    { href: "/#quy-trinh", label: t.aboutFactory, active: false },
    { href: "/#lien-he", label: t.contact, active: false },
  ];

  return (
    <>
      {isDemoMode && (
        <div className="bg-pastel-cream border-b border-amber-accent/25 px-4 py-1.5 text-center text-xs text-amber-deep">
          {t.demoBanner}
        </div>
      )}

      <header className="sticky top-0 z-40 px-3 sm:px-6 pt-3 pb-1 pointer-events-none">
        <div
          className={`max-w-7xl mx-auto pointer-events-auto transition-all duration-300 rounded-full border border-hair glass-bar ${
            scrolled ? "px-3 sm:px-5 h-14" : "px-3.5 sm:px-6 h-14 sm:h-16"
          } flex items-center justify-between gap-2 sm:gap-3`}
        >
          {/* Brand */}
          <Link
            href="/"
            className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-sage rounded-full pr-1"
          >
            <img
              src="/logo.png"
              alt={settings.company_name}
              className="w-7 h-7 sm:w-9 sm:h-9 object-contain shrink-0"
            />
            <span className="font-display font-semibold tracking-tight text-charcoal text-[15px] sm:text-lg whitespace-nowrap">
              {settings.company_name}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-1 text-sm"
          >
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`relative px-4 py-2 rounded-full font-medium transition-colors whitespace-nowrap ${
                  item.active
                    ? "text-charcoal"
                    : "text-muted hover:text-charcoal hover:bg-porcelain/70"
                }`}
              >
                {item.label}
                {item.active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-1/2 -translate-x-1/2 bottom-0.5 w-1.5 h-1.5 rounded-full bg-sage"
                  />
                )}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <div className="hidden sm:block">
              <LanguageSwitcher locale={locale} />
            </div>

            <button
              type="button"
              onClick={triggerOnboardingTour}
              aria-label={tTour.replayLabel}
              title={tTour.replayLabel}
              className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/90 border border-hair hover:border-sage/45 text-muted hover:text-sage transition-colors cursor-pointer shrink-0"
            >
              <HelpCircle className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              data-tour="header-quote-btn"
              onClick={openDrawer}
              aria-label={tQuote.buttonLabel}
              className="relative inline-flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:px-3.5 sm:py-2 rounded-full bg-white/95 border border-hair hover:border-sage/45 text-charcoal text-xs sm:text-sm font-medium transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <ClipboardList className="w-4 h-4 text-sage shrink-0" aria-hidden="true" />
              <span className="hidden md:inline">{tQuote.buttonLabel}</span>
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 sm:static min-w-[18px] h-[18px] px-1 rounded-full bg-sage text-white text-[10px] font-mono font-semibold inline-flex items-center justify-center tabular-nums">
                  {totalItems}
                </span>
              )}
            </button>

            <a
              href={`tel:${telDigits}`}
              aria-label={`${t.callWarehouse} ${settings.hotline}`}
              className="inline-flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:px-4 sm:py-2 rounded-full bg-sage hover:bg-sage-hover active:scale-[0.98] text-white text-xs sm:text-sm font-medium transition-all tabular-nums whitespace-nowrap shrink-0 shadow-[0_6px_16px_-6px_rgba(52,135,59,0.55)]"
            >
              <Phone className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{settings.hotline}</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={t.menuLabel}
              aria-expanded={mobileOpen}
              className="lg:hidden w-9 h-9 inline-flex items-center justify-center rounded-full bg-porcelain/90 border border-hair text-charcoal hover:border-sage/40 transition-colors cursor-pointer"
            >
              {mobileOpen ? (
                <X className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Menu className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
              className="lg:hidden max-w-7xl mx-auto mt-2 pointer-events-auto rounded-3xl border border-hair glass-bar p-4 space-y-3"
            >
              <nav className="grid grid-cols-2 gap-2 text-sm">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`px-3.5 py-2.5 rounded-2xl font-medium transition-colors text-center ${
                      item.active
                        ? "bg-pastel-mint text-forest border border-sage/20"
                        : "bg-porcelain/80 text-charcoal hover:bg-linen"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>

              <div className="sm:hidden pt-2 border-t border-hair flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    triggerOnboardingTour();
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-sage cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{tTour.replayLabel}</span>
                </button>
                <LanguageSwitcher locale={locale} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
