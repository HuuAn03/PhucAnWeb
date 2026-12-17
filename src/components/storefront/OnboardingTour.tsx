"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { EDITORIAL_EASE, SparkleMark } from "./MotionPrimitives";
import type { StorefrontDictionary } from "@/lib/i18n/dictionaries";

const TOUR_STORAGE_KEY = "phucan_onboarding_seen_v1";
const TOUR_EVENT = "phucan:start-tour";

const TARGET_SELECTORS = [
  '[data-tour="hero-search"]',
  '[data-tour="categories"]',
  '[data-tour="product-quote-btn"]',
  '[data-tour="header-quote-btn"]',
];

interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export function triggerOnboardingTour() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(TOUR_EVENT));
  }
}

export function OnboardingTour({ t }: { t: StorefrontDictionary["tour"] }) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [active, setActive] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState<TargetRect | null>(null);
  const [viewport, setViewport] = useState({ w: 1200, h: 800 });

  const markSeen = useCallback(() => {
    try {
      window.localStorage.setItem(TOUR_STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors
    }
  }, []);

  const closeTour = useCallback(() => {
    setActive(false);
    markSeen();
  }, [markSeen]);

  const startTour = useCallback(() => {
    setStepIndex(0);
    setActive(true);
  }, []);

  // Auto-start once on first visit to homepage, or when ?tour=1 is present
  useEffect(() => {
    if (pathname !== "/") return;

    const forceTour = searchParams.get("tour") === "1";
    if (forceTour) {
      const timer = setTimeout(() => {
        startTour();
        router.replace("/", { scroll: false });
      }, 450);
      return () => clearTimeout(timer);
    }

    try {
      const seen = window.localStorage.getItem(TOUR_STORAGE_KEY);
      if (!seen) {
        const timer = setTimeout(() => {
          startTour();
        }, 850);
        return () => clearTimeout(timer);
      }
    } catch {
      // Ignore storage errors
    }
  }, [pathname, searchParams, router, startTour]);

  // Listen for manual replay trigger
  useEffect(() => {
    function onTrigger() {
      if (pathname !== "/") {
        router.push("/?tour=1");
        return;
      }
      startTour();
    }
    window.addEventListener(TOUR_EVENT, onTrigger);
    return () => window.removeEventListener(TOUR_EVENT, onTrigger);
  }, [pathname, router, startTour]);

  // Measure target element & keep synced on scroll/resize
  const measureTarget = useCallback(() => {
    if (!active) return;
    setViewport({ w: window.innerWidth, h: window.innerHeight });
    const selector = TARGET_SELECTORS[stepIndex];
    const el = selector ? document.querySelector(selector) : null;
    if (!el) {
      setRect(null);
      return;
    }
    const box = el.getBoundingClientRect();
    const pad = 6;
    setRect({
      top: Math.max(8, box.top - pad),
      left: Math.max(8, box.left - pad),
      width: Math.min(window.innerWidth - 16, box.width + pad * 2),
      height: box.height + pad * 2,
    });
  }, [active, stepIndex]);

  useEffect(() => {
    if (!active) return;
    const selector = TARGET_SELECTORS[stepIndex];
    const el = selector ? document.querySelector(selector) : null;
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    const t1 = setTimeout(measureTarget, 80);
    const t2 = setTimeout(measureTarget, 380);

    window.addEventListener("scroll", measureTarget, { passive: true });
    window.addEventListener("resize", measureTarget);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener("scroll", measureTarget);
      window.removeEventListener("resize", measureTarget);
    };
  }, [active, stepIndex, measureTarget]);

  // Keyboard Escape & Arrows
  useEffect(() => {
    if (!active) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") closeTour();
      if (e.key === "ArrowRight") {
        if (stepIndex < t.steps.length - 1) setStepIndex((i) => i + 1);
        else closeTour();
      }
      if (e.key === "ArrowLeft" && stepIndex > 0) {
        setStepIndex((i) => i - 1);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active, stepIndex, t.steps.length, closeTour]);

  const currentStep = t.steps[stepIndex];
  const isLast = stepIndex === t.steps.length - 1;

  // Compute safe tooltip position so it never clips off mobile or desktop screens
  const isMobile = viewport.w < 640;
  let tooltipTop = viewport.h / 2 - 110;
  let tooltipLeft = Math.max(16, (viewport.w - 360) / 2);

  if (rect) {
    const spaceBelow = viewport.h - (rect.top + rect.height);
    const placeBelow = spaceBelow >= 220 || rect.top < 200;
    tooltipTop = placeBelow
      ? Math.min(viewport.h - 230, rect.top + rect.height + 14)
      : Math.max(16, rect.top - 224);

    if (!isMobile) {
      tooltipLeft = Math.min(
        Math.max(16, rect.left + rect.width / 2 - 180),
        viewport.w - 376
      );
    }
  }

  return (
    <AnimatePresence>
      {active && currentStep && (
        <div
          className="fixed inset-0 z-50 pointer-events-auto"
          role="dialog"
          aria-modal="true"
          aria-label={currentStep.title}
        >
          {/* Clickable backdrop when spotlight isn't covering */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeTour}
            className="fixed inset-0 bg-transparent"
          />

          {/* Animated Spotlight Cutout */}
          {rect ? (
            <motion.div
              aria-hidden="true"
              initial={false}
              animate={{
                top: rect.top,
                left: rect.left,
                width: rect.width,
                height: rect.height,
              }}
              transition={{ type: "spring", stiffness: 280, damping: 28 }}
              style={{
                boxShadow: "0 0 0 9999px rgba(21, 43, 30, 0.58)",
              }}
              className="fixed rounded-2xl ring-2 ring-amber-accent pointer-events-none"
            />
          ) : (
            <div className="fixed inset-0 bg-forest/55 pointer-events-none" />
          )}

          {/* Animated Floating Guide Card */}
          <motion.div
            key={stepIndex}
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
            style={
              isMobile
                ? { top: tooltipTop, left: 16, right: 16 }
                : { top: tooltipTop, left: tooltipLeft, width: 360 }
            }
            className="fixed z-10 bg-white rounded-3xl border border-hair p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-pastel-cream text-amber-deep text-[11px] font-mono font-semibold">
                <SparkleMark className="w-3 h-3 text-amber-accent" />
                <span>
                  {t.stepOf} {stepIndex + 1}/{t.steps.length}
                </span>
              </div>

              <button
                type="button"
                onClick={closeTour}
                className="inline-flex items-center gap-1 text-xs text-muted hover:text-charcoal cursor-pointer"
              >
                <span>{t.skip}</span>
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-1.5">
              <h3 className="font-display font-semibold text-base text-charcoal leading-snug">
                {currentStep.title}
              </h3>
              <p className="text-xs sm:text-[13px] text-muted leading-relaxed">
                {currentStep.description}
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              {/* Step dots */}
              <div className="flex items-center gap-1.5">
                {t.steps.map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === stepIndex
                        ? "w-5 bg-sage"
                        : "w-1.5 bg-hair-strong"
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                {stepIndex > 0 && (
                  <button
                    type="button"
                    onClick={() => setStepIndex((i) => i - 1)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-porcelain border border-hair text-xs font-medium text-charcoal hover:border-sage/45 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.prev}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (isLast) closeTour();
                    else setStepIndex((i) => i + 1);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-sage hover:bg-sage-hover text-white text-xs font-medium cursor-pointer shadow-[0_6px_14px_-6px_rgba(52,135,59,0.55)]"
                >
                  <span>{isLast ? t.finish : t.next}</span>
                  {isLast ? (
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
