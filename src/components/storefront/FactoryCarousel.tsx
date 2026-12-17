"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { StorefrontDictionary } from "@/lib/i18n/dictionaries";

interface FactoryCarouselProps {
  t: StorefrontDictionary["factory"];
}

function FactoryIllustration({ index }: { index: number }) {
  if (index === 0) {
    // Production & Assembly Line
    return (
      <svg
        viewBox="0 0 480 260"
        fill="none"
        className="w-full h-full object-cover"
        aria-hidden="true"
      >
        <rect width="480" height="260" fill="#ECEAE3" />
        {/* Factory sawtooth roof */}
        <path
          d="M28 110L110 62V110L192 62V110L274 62V110L356 62V110L452 62V210H28V110Z"
          fill="#FAFAF8"
          stroke="#2E5A44"
          strokeWidth="2.5"
        />
        {/* Skylights */}
        <path d="M52 104L102 74V104H52Z" fill="#DCE8E2" />
        <path d="M134 104L184 74V104H134Z" fill="#DCE8E2" />
        <path d="M216 104L266 74V104H216Z" fill="#DCE8E2" />
        <path d="M298 104L348 74V104H298Z" fill="#DCE8E2" />
        {/* Conveyor belt */}
        <rect
          x="56"
          y="168"
          width="368"
          height="16"
          rx="8"
          fill="#2E5A44"
        />
        <circle cx="80" cy="176" r="4" fill="#FAFAF8" />
        <circle cx="160" cy="176" r="4" fill="#FAFAF8" />
        <circle cx="240" cy="176" r="4" fill="#FAFAF8" />
        <circle cx="320" cy="176" r="4" fill="#FAFAF8" />
        <circle cx="400" cy="176" r="4" fill="#FAFAF8" />
        {/* Cookware / household items on line */}
        <rect x="92" y="138" width="46" height="30" rx="5" fill="#FFFFFF" stroke="#1F2421" strokeWidth="2.2" />
        <rect x="108" y="130" width="14" height="8" rx="3" fill="#C87D20" />
        <rect x="208" y="138" width="46" height="30" rx="5" fill="#FFFFFF" stroke="#1F2421" strokeWidth="2.2" />
        <rect x="224" y="130" width="14" height="8" rx="3" fill="#C87D20" />
        <rect x="324" y="138" width="46" height="30" rx="5" fill="#FFFFFF" stroke="#1F2421" strokeWidth="2.2" />
        <rect x="340" y="130" width="14" height="8" rx="3" fill="#C87D20" />
      </svg>
    );
  }

  if (index === 1) {
    // Batch Quality Inspection
    return (
      <svg
        viewBox="0 0 480 260"
        fill="none"
        className="w-full h-full object-cover"
        aria-hidden="true"
      >
        <rect width="480" height="260" fill="#ECEAE3" />
        <rect x="44" y="42" width="392" height="176" rx="12" fill="#FAFAF8" stroke="#2E5A44" strokeWidth="2.5" />
        {/* Inspection table */}
        <rect x="76" y="160" width="328" height="12" rx="4" fill="#D5D0C5" />
        <rect x="96" y="172" width="10" height="32" fill="#1F2421" />
        <rect x="374" y="172" width="10" height="32" fill="#1F2421" />
        {/* Sample items */}
        <rect x="116" y="116" width="54" height="44" rx="6" fill="#DCE8E2" stroke="#2E5A44" strokeWidth="2.2" />
        <path d="M214 96H260L265 160H209L214 96Z" fill="#FFFFFF" stroke="#2E5A44" strokeWidth="2.2" />
        <rect x="212" y="88" width="50" height="9" rx="3" fill="#2E5A44" />
        {/* QC check badge */}
        <circle cx="332" cy="118" r="34" fill="#FDF3E3" stroke="#C87D20" strokeWidth="2.5" />
        <path
          d="M317 118L327 128L348 107"
          stroke="#2E5A44"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (index === 2) {
    // B2B Carton Packaging
    return (
      <svg
        viewBox="0 0 480 260"
        fill="none"
        className="w-full h-full object-cover"
        aria-hidden="true"
      >
        <rect width="480" height="260" fill="#ECEAE3" />
        {/* Pallet base */}
        <rect x="64" y="196" width="352" height="16" rx="3" fill="#C87D20" />
        <rect x="84" y="212" width="28" height="10" fill="#9A5E14" />
        <rect x="226" y="212" width="28" height="10" fill="#9A5E14" />
        <rect x="368" y="212" width="28" height="10" fill="#9A5E14" />
        {/* Stacked B2B cartons */}
        <rect x="84" y="124" width="146" height="72" rx="4" fill="#F5E6CC" stroke="#9A5E14" strokeWidth="2.2" />
        <rect x="250" y="124" width="146" height="72" rx="4" fill="#F5E6CC" stroke="#9A5E14" strokeWidth="2.2" />
        <rect x="148" y="52" width="184" height="72" rx="4" fill="#FAFAF8" stroke="#2E5A44" strokeWidth="2.5" />
        {/* Carton tape & SKU labels */}
        <rect x="228" y="52" width="24" height="26" fill="#DCE8E2" />
        <rect x="166" y="74" width="44" height="22" rx="2" fill="#2E5A44" />
        <line x1="173" y1="82" x2="203" y2="82" stroke="#FAFAF8" strokeWidth="2" />
        <line x1="173" y1="88" x2="195" y2="88" stroke="#FAFAF8" strokeWidth="2" />
        <rect x="102" y="144" width="38" height="18" rx="2" fill="#2E5A44" />
        <rect x="268" y="144" width="38" height="18" rx="2" fill="#2E5A44" />
      </svg>
    );
  }

  // Ready-to-Ship Warehouse
  return (
    <svg
      viewBox="0 0 480 260"
      fill="none"
      className="w-full h-full object-cover"
      aria-hidden="true"
    >
      <rect width="480" height="260" fill="#ECEAE3" />
      {/* Shelving racks */}
      <line x1="56" y1="44" x2="56" y2="216" stroke="#1F2421" strokeWidth="3" />
      <line x1="232" y1="44" x2="232" y2="216" stroke="#1F2421" strokeWidth="3" />
      <line x1="424" y1="44" x2="424" y2="216" stroke="#1F2421" strokeWidth="3" />
      <line x1="56" y1="100" x2="424" y2="100" stroke="#2E5A44" strokeWidth="4" />
      <line x1="56" y1="160" x2="424" y2="160" stroke="#2E5A44" strokeWidth="4" />
      <line x1="56" y1="214" x2="424" y2="214" stroke="#2E5A44" strokeWidth="4" />
      {/* Inventory boxes */}
      <rect x="74" y="60" width="62" height="38" rx="3" fill="#FAFAF8" stroke="#2E5A44" strokeWidth="2" />
      <rect x="148" y="60" width="66" height="38" rx="3" fill="#DCE8E2" stroke="#2E5A44" strokeWidth="2" />
      <rect x="252" y="60" width="72" height="38" rx="3" fill="#F5E6CC" stroke="#C87D20" strokeWidth="2" />
      <rect x="336" y="60" width="68" height="38" rx="3" fill="#FAFAF8" stroke="#2E5A44" strokeWidth="2" />
      <rect x="74" y="118" width="84" height="40" rx="3" fill="#F5E6CC" stroke="#C87D20" strokeWidth="2" />
      <rect x="170" y="118" width="44" height="40" rx="3" fill="#FAFAF8" stroke="#2E5A44" strokeWidth="2" />
      <rect x="252" y="118" width="152" height="40" rx="3" fill="#DCE8E2" stroke="#2E5A44" strokeWidth="2" />
      <rect x="74" y="172" width="138" height="40" rx="3" fill="#FAFAF8" stroke="#2E5A44" strokeWidth="2" />
      <rect x="252" y="172" width="78" height="40" rx="3" fill="#FAFAF8" stroke="#2E5A44" strokeWidth="2" />
      <rect x="342" y="172" width="62" height="40" rx="3" fill="#F5E6CC" stroke="#C87D20" strokeWidth="2" />
    </svg>
  );
}

export function FactoryCarousel({ t }: FactoryCarouselProps) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = t.slides.length;

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % total);
    }, 5200);
    return () => clearInterval(timer);
  }, [paused, total]);

  function prev() {
    setActive((i) => (i - 1 + total) % total);
  }

  function next() {
    setActive((i) => (i + 1) % total);
  }

  const current = t.slides[active];

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="bg-linen rounded-2xl border border-hair overflow-hidden"
    >
      {/* Visual Track */}
      <div className="relative aspect-[16/10] overflow-hidden bg-[#ECEAE3]">
        <div
          className="flex h-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translateX(-${active * 100}%)` }}
        >
          {t.slides.map((slide, idx) => (
            <div key={slide.tag} className="w-full h-full shrink-0 relative">
              <FactoryIllustration index={idx} />
            </div>
          ))}
        </div>

        {/* Tag badge */}
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-porcelain/95 border border-hair text-xs font-medium text-charcoal">
          {current.tag}
        </span>

        {/* Prev / Next Controls */}
        <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={prev}
            aria-label={t.prevSlide}
            className="w-8 h-8 rounded-lg bg-porcelain/95 border border-hair hover:border-sage text-charcoal inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label={t.nextSlide}
            className="w-8 h-8 rounded-lg bg-porcelain/95 border border-hair hover:border-sage text-charcoal inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Caption & Dot Indicator */}
      <div className="p-4 sm:p-5 bg-white border-t border-hair space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1 min-h-[60px]">
            <div className="font-semibold text-sm sm:text-base text-charcoal">
              {current.title}
            </div>
            <p className="text-xs sm:text-[13px] text-muted leading-relaxed">
              {current.caption}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <span className="text-xs font-medium text-sage">
            {current.metric}
          </span>

          <div className="flex items-center gap-1.5" role="tablist">
            {t.slides.map((slide, idx) => (
              <button
                key={slide.tag}
                type="button"
                role="tab"
                aria-selected={idx === active}
                aria-label={slide.title}
                onClick={() => setActive(idx)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === active ? "w-5 bg-sage" : "w-1.5 bg-hair hover:bg-muted"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
