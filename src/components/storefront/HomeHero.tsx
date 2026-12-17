"use client";

import { Check, Search } from "lucide-react";
import { motion } from "motion/react";
import {
  EDITORIAL_EASE,
  ParallaxFloat,
  SparkleMark,
} from "./MotionPrimitives";
import type { SiteSettings } from "@/types/database";
import type { StorefrontDictionary } from "@/lib/i18n/dictionaries";

interface HomeHeroProps {
  settings: SiteSettings;
  t: StorefrontDictionary["hero"];
}

export function HomeHero({ settings, t }: HomeHeroProps) {
  return (
    <section className="relative sunlit-mesh-hero -mt-20 pt-28 sm:pt-32 pb-12 sm:pb-16 border-b border-hair/70 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left: Clear editorial headline + pill search + trust markers */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 backdrop-blur border border-hair text-xs font-medium text-forest shadow-2xs">
              <SparkleMark className="w-3.5 h-3.5 text-amber-accent" />
              <span>{t.eyebrow}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-[46px] font-semibold tracking-[-0.025em] leading-[1.14] text-charcoal max-w-xl">
              {t.headlineLead}{" "}
              <span className="font-editorial italic font-medium text-sage">
                {t.headlineAccent}
              </span>{" "}
              {t.headlineTail}
            </h1>

            <p className="text-[15px] sm:text-base leading-relaxed text-muted max-w-lg">
              {t.subtitle}
            </p>

            {/* Sleek Pill Search Bar */}
            <form
              data-tour="hero-search"
              action="/san-pham"
              method="GET"
              className="flex items-center gap-2 p-1.5 rounded-full bg-white/95 border border-hair shadow-[0_10px_28px_-12px_rgba(21,43,30,0.14)] focus-within:border-sage/50 focus-within:ring-4 focus-within:ring-sage/10 transition-all max-w-xl"
            >
              <div className="relative flex-1 flex items-center">
                <Search
                  className="w-4 h-4 text-muted ml-3.5 shrink-0 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  name="q"
                  placeholder={t.searchPlaceholder}
                  className="w-full pl-2.5 pr-3 py-2 text-sm bg-transparent text-charcoal placeholder:text-muted/75 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                aria-label={t.searchButton}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-5 py-2.5 rounded-full bg-sage hover:bg-sage-hover active:scale-[0.98] text-white text-sm font-medium shrink-0 transition-all cursor-pointer whitespace-nowrap shadow-[0_6px_16px_-6px_rgba(52,135,59,0.55)]"
              >
                <Search className="w-4 h-4 sm:hidden" aria-hidden="true" />
                <span className="hidden sm:inline">{t.searchButton}</span>
              </button>
            </form>

            {/* Trust Signals */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 pt-1 text-xs sm:text-[13px] text-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-pastel-mint text-sage inline-flex items-center justify-center">
                  <Check className="w-2.5 h-2.5 stroke-[3]" aria-hidden="true" />
                </span>
                {t.trustShipping}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-pastel-mint text-sage inline-flex items-center justify-center">
                  <Check className="w-2.5 h-2.5 stroke-[3]" aria-hidden="true" />
                </span>
                {t.trustPacking}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-pastel-cream text-amber-deep inline-flex items-center justify-center">
                  <Check className="w-2.5 h-2.5 stroke-[3]" aria-hidden="true" />
                </span>
                {t.trustDirect}
              </span>
            </div>

            <div className="text-xs text-muted/90">
              {t.hotlineLabel}:{" "}
              <strong className="text-charcoal font-mono font-semibold tabular-nums">
                {settings.hotline}
              </strong>
            </div>
          </motion.div>

          {/* Right: Organic Arch & Curated Lifestyle Studio Collage */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.08, ease: EDITORIAL_EASE }}
            className="lg:col-span-6 relative"
          >
            <div className="grid grid-cols-12 gap-3.5 sm:gap-4 items-center max-w-xl mx-auto lg:ml-auto lg:mr-0">
              {/* Primary Arch Frame — Brooms & Dustpan */}
              <div className="col-span-6 pt-6">
                <ParallaxFloat offset={14}>
                  <div className="aspect-[3/4] rounded-t-[999px] rounded-b-3xl overflow-hidden border-4 border-white shadow-[0_18px_40px_-18px_rgba(21,43,30,0.22)] bg-linen">
                    <img
                      src="/images/hero/brooms.jpg"
                      alt="Chổi quét nhà và ky hốt rác PhucAnbroom"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </ParallaxFloat>
              </div>

              {/* Right Column: Spin Mop Bucket + Cleaning Brushes */}
              <div className="col-span-6 space-y-3.5 sm:space-y-4">
                <ParallaxFloat offset={-10}>
                  <div className="aspect-square rounded-3xl overflow-hidden border-4 border-white shadow-[0_18px_36px_-18px_rgba(21,43,30,0.18)] bg-linen">
                    <img
                      src="/images/hero/mop-bucket.jpg"
                      alt="Bộ cây lau nhà và xô vắt thông minh"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </ParallaxFloat>

                <ParallaxFloat offset={10}>
                  <div className="aspect-[4/3] rounded-3xl overflow-hidden border-4 border-white shadow-[0_18px_36px_-18px_rgba(21,43,30,0.18)] bg-linen">
                    <img
                      src="/images/hero/brushes.jpg"
                      alt="Bàn chải cọ vệ sinh và dụng cụ lau kính"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </ParallaxFloat>
              </div>
            </div>

            {/* Floating Frosted QC Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.15, ease: EDITORIAL_EASE }}
              className="absolute z-20 top-2 left-2 sm:top-4 sm:left-[38%] glass-bar border border-white/90 rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5"
            >
              <span className="w-8 h-8 rounded-xl bg-pastel-cream text-amber-accent inline-flex items-center justify-center shrink-0">
                <SparkleMark className="w-4 h-4" />
              </span>
              <div className="leading-tight">
                <div className="font-display font-bold text-sm text-charcoal tabular-nums">
                  {t.qcBadgeValue}
                </div>
                <div className="text-[11px] text-muted whitespace-nowrap">
                  {t.qcBadgeLabel}
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
