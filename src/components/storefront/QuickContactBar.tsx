"use client";

import { useState } from "react";
import { Check, ClipboardList, Copy, MessageCircle, Phone, Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { buildZaloUrl, cleanPhoneDigits } from "@/lib/format";
import { EDITORIAL_EASE } from "./MotionPrimitives";
import { useQuoteCart } from "./QuoteCartProvider";
import type { SiteSettings } from "@/types/database";
import type { StorefrontDictionary } from "@/lib/i18n/dictionaries";

interface QuickContactBarProps {
  product: {
    id: string;
    sku: string;
    name: string;
    slug: string;
    wholesale_price: number | null;
    moq: number;
    unit: string;
    packing_spec: string | null;
    thumbnail_url: string | null;
    category_slug: string | null;
  };
  settings: SiteSettings;
  t: StorefrontDictionary["product"];
  tQuote: StorefrontDictionary["quoteCart"];
  inquiryMessage: string;
}

export function QuickContactBar({
  product,
  settings,
  t,
  tQuote,
  inquiryMessage,
}: QuickContactBarProps) {
  const [copied, setCopied] = useState(false);
  const { items, addItem, openDrawer } = useQuoteCart();
  const inCart = items.some((item) => item.id === product.id);

  const zaloUrl = buildZaloUrl(settings.zalo_phone);
  const telDigits = cleanPhoneDigits(settings.hotline);

  async function handleCopyAndOpenZalo() {
    try {
      await navigator.clipboard.writeText(inquiryMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 3500);
    } catch {
      // Clipboard blocked on insecure context; still open Zalo
    }
    window.open(zaloUrl, "_blank", "noopener,noreferrer");
  }

  async function handleCopyOnly() {
    try {
      await navigator.clipboard.writeText(inquiryMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // Ignore
    }
  }

  function handleAddToQuote() {
    addItem(product, product.moq);
  }

  return (
    <>
      <div className="space-y-3">
        {/* Primary CTA Row: Add to Quote List + Zalo */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleAddToQuote}
            className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-sage hover:bg-sage-hover active:scale-[0.98] text-white text-sm font-medium transition-all cursor-pointer whitespace-nowrap shadow-[0_12px_24px_-10px_rgba(52,135,59,0.6)]"
          >
            {inCart ? (
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>
              {inCart ? tQuote.addedButton : tQuote.addFullButton}
            </span>
          </button>

          <button
            type="button"
            onClick={handleCopyAndOpenZalo}
            className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-forest hover:bg-forest-soft active:scale-[0.98] text-white text-sm font-medium transition-all cursor-pointer whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.zaloButton}</span>
          </button>
        </div>

        {/* Secondary CTA Row: Call + Messenger (+ View Quote List if in cart) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <a
            href={`tel:${telDigits}`}
            className={`${
              settings.messenger_url ? "" : "sm:col-span-2"
            } inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-white border border-hair hover:border-sage/45 hover:bg-porcelain text-charcoal text-sm font-medium transition-all tabular-nums whitespace-nowrap`}
          >
            <Phone className="w-4 h-4 text-sage shrink-0" aria-hidden="true" />
            {t.callButton} {settings.hotline}
          </a>

          {settings.messenger_url && (
            <a
              href={settings.messenger_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center px-4 py-3 rounded-full bg-white border border-hair hover:border-sage/45 hover:bg-porcelain text-charcoal text-sm font-medium transition-all whitespace-nowrap"
            >
              {t.messengerButton}
            </a>
          )}
        </div>

        {inCart && (
          <button
            type="button"
            onClick={openDrawer}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-pastel-mint/80 border border-sage/25 text-forest text-xs font-medium hover:bg-pastel-mint transition-colors cursor-pointer"
          >
            <ClipboardList className="w-3.5 h-3.5 text-sage" aria-hidden="true" />
            <span>{tQuote.viewListAction}</span>
          </button>
        )}

        <div className="bg-porcelain border border-hair rounded-2xl p-3.5 flex items-start justify-between gap-3">
          <div className="text-xs text-muted leading-relaxed">
            <span className="font-medium text-charcoal">
              {t.prefilledLabel}:{" "}
            </span>
            {inquiryMessage}
          </div>
          <button
            type="button"
            onClick={handleCopyOnly}
            className="shrink-0 min-w-[78px] inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-full bg-white border border-hair text-xs font-medium text-charcoal hover:border-sage/50 cursor-pointer whitespace-nowrap transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-sage" aria-hidden="true" />
                {t.copiedButton}
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                {t.copyButton}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Smooth Floating Toast Notification */}
      <AnimatePresence>
        {copied && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
            className="fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-50 max-w-sm rounded-2xl bg-forest text-white px-4 py-3 shadow-xl border border-white/10 flex items-start gap-2.5 text-xs leading-relaxed"
          >
            <span className="w-5 h-5 rounded-full bg-sage text-white inline-flex items-center justify-center shrink-0 mt-0.5">
              <Check className="w-3 h-3 stroke-[3]" aria-hidden="true" />
            </span>
            <span>
              {t.copiedStatusPrefix}{" "}
              <strong className="font-mono text-amber-accent">
                {product.sku}
              </strong>{" "}
              {t.copiedStatusSuffix}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile sticky quick-contact frosted bar */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-30 glass-bar border-t border-hair px-3 py-2.5 flex items-center gap-2">
        <a
          href={`tel:${telDigits}`}
          className="inline-flex items-center justify-center gap-1 px-3.5 py-2.5 rounded-full bg-white border border-hair text-charcoal text-xs font-medium shrink-0 whitespace-nowrap"
        >
          <Phone className="w-3.5 h-3.5 text-sage" aria-hidden="true" />
          {t.callShort}
        </a>
        <button
          type="button"
          onClick={handleAddToQuote}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-full bg-sage text-white text-xs font-medium whitespace-nowrap shadow-[0_8px_18px_-8px_rgba(52,135,59,0.65)]"
        >
          {inCart ? (
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span>{inCart ? tQuote.addedButton : tQuote.addButton.replace(/^\+\s*/, "")}</span>
        </button>
        <button
          type="button"
          onClick={handleCopyAndOpenZalo}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-forest text-white text-xs font-medium shrink-0 whitespace-nowrap"
        >
          <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
          Zalo
        </button>
      </div>
    </>
  );
}
