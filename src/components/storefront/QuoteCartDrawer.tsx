"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  ClipboardList,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { buildZaloUrl, formatVND } from "@/lib/format";
import { useQuoteCart } from "./QuoteCartProvider";
import { ProductArtwork } from "./ProductArtwork";
import { EDITORIAL_EASE, SparkleMark } from "./MotionPrimitives";
import type { SiteSettings } from "@/types/database";
import type { StorefrontDictionary } from "@/lib/i18n/dictionaries";

interface QuoteCartDrawerProps {
  settings: SiteSettings;
  t: StorefrontDictionary["quoteCart"];
  tProduct: StorefrontDictionary["product"];
}

export function QuoteCartDrawer({
  settings,
  t,
  tProduct,
}: QuoteCartDrawerProps) {
  const {
    items,
    totalItems,
    totalUnits,
    isOpen,
    lastAddedSku,
    openDrawer,
    closeDrawer,
    updateQuantity,
    removeItem,
    clearCart,
    dismissToast,
  } = useQuoteCart();

  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") closeDrawer();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, closeDrawer]);

  const quoteMessage = useMemo(() => {
    if (items.length === 0) return "";
    const lines = items.map((item, idx) => {
      return `${idx + 1}. [${item.sku}] ${item.name} — SL: ${item.quantity} ${item.unit}`;
    });

    const summary = [
      t.inquiryHeader,
      "",
      ...lines,
    ];

    if (note.trim()) {
      summary.push("", `${t.inquiryNoteLabel}: ${note.trim()}`);
    }

    return summary.join("\n");
  }, [items, note, t]);

  async function handleCopyOnly() {
    if (!quoteMessage) return;
    try {
      await navigator.clipboard.writeText(quoteMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // Ignore clipboard failure on insecure context
    }
  }

  async function handleCopyAndOpenZalo() {
    if (!quoteMessage) return;
    try {
      await navigator.clipboard.writeText(quoteMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 3500);
    } catch {
      // Ignore clipboard failure; still open Zalo
    }
    window.open(buildZaloUrl(settings.zalo_phone), "_blank", "noopener,noreferrer");
  }

  return (
    <>
      {/* Floating Added-to-Quote Toast */}
      <AnimatePresence>
        {lastAddedSku && !isOpen && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
            className="fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-40 max-w-sm rounded-2xl bg-forest text-white px-4 py-3 shadow-xl border border-white/10 flex items-center gap-3 text-xs"
          >
            <span className="w-6 h-6 rounded-full bg-sage text-white inline-flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5 stroke-[3]" aria-hidden="true" />
            </span>
            <span className="flex-1 leading-snug">
              {t.addedToastPrefix}{" "}
              <strong className="font-mono text-amber-accent">
                {lastAddedSku}
              </strong>{" "}
              {t.addedToastSuffix}
            </span>
            <button
              type="button"
              onClick={() => {
                dismissToast();
                openDrawer();
              }}
              className="px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white font-medium whitespace-nowrap cursor-pointer transition-colors"
            >
              {t.viewListAction} ({totalItems})
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Slide-over Quote Drawer */}
      <AnimatePresence>
        {isOpen && (
          <div
            className="fixed inset-0 z-50 flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-label={t.drawerTitle}
          >
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={closeDrawer}
              className="fixed inset-0 bg-forest/45 backdrop-blur-xs"
            />

            {/* Drawer Panel */}
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
              className="relative z-10 w-full max-w-md h-full bg-porcelain border-l border-hair shadow-2xl flex flex-col"
            >
              {/* Drawer Header */}
              <div className="warm-cta-mesh px-5 py-4 border-b border-hair flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <SparkleMark className="w-3.5 h-3.5 text-amber-accent" />
                    <h2 className="font-display font-semibold text-lg text-charcoal">
                      {t.drawerTitle}
                    </h2>
                    {totalItems > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-sage text-white text-[11px] font-mono font-medium tabular-nums">
                        {totalItems}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted leading-relaxed">
                    {t.drawerSubtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeDrawer}
                  aria-label="Close"
                  className="w-8 h-8 rounded-full bg-white/85 border border-hair text-charcoal hover:border-sage/40 inline-flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {/* Scrollable Items */}
              <div
                data-lenis-prevent
                className="flex-1 overflow-y-auto px-5 py-4 space-y-3"
              >
                {items.length === 0 ? (
                  <div className="h-full min-h-[280px] flex flex-col items-center justify-center text-center px-4 space-y-3">
                    <div className="w-14 h-14 rounded-2xl bg-pastel-mint text-sage flex items-center justify-center">
                      <ClipboardList className="w-7 h-7" aria-hidden="true" />
                    </div>
                    <div className="font-display font-semibold text-base text-charcoal">
                      {t.emptyTitle}
                    </div>
                    <p className="text-xs text-muted max-w-xs leading-relaxed">
                      {t.emptySubtitle}
                    </p>
                    <Link
                      href="/san-pham"
                      onClick={closeDrawer}
                      className="mt-2 inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-sage hover:bg-sage-hover text-white text-xs font-medium transition-colors"
                    >
                      {t.browseCatalog}
                    </Link>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between text-xs text-muted pb-1">
                      <span className="tabular-nums">
                        {t.itemsCountLabel}:{" "}
                        <strong className="text-charcoal">{totalItems}</strong> ·{" "}
                        {t.totalUnitsLabel}:{" "}
                        <strong className="text-charcoal">{totalUnits}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={clearCart}
                        className="text-[#B42318] hover:underline font-medium cursor-pointer"
                      >
                        {t.clearAll}
                      </button>
                    </div>

                    {items.map((item) => {
                      return (
                        <div
                          key={item.id}
                          className="bg-white rounded-2xl border border-hair p-3.5 card-warm-shadow space-y-3"
                        >
                          <div className="flex gap-3">
                            <Link
                              href={`/san-pham/${item.slug}`}
                              onClick={closeDrawer}
                              className="w-16 h-14 rounded-xl bg-porcelain border border-hair overflow-hidden flex items-center justify-center shrink-0"
                            >
                              {item.thumbnail_url ? (
                                <img
                                  src={item.thumbnail_url}
                                  alt={item.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <ProductArtwork
                                  sku={item.sku}
                                  categorySlug={item.category_slug}
                                  className="w-12 h-10"
                                />
                              )}
                            </Link>

                            <div className="flex-1 min-w-0 space-y-1">
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-[11px] font-mono text-muted tabular-nums">
                                  {item.sku}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => removeItem(item.id)}
                                  aria-label={t.removeItem}
                                  title={t.removeItem}
                                  className="text-muted hover:text-[#B42318] transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              </div>
                              <Link
                                href={`/san-pham/${item.slug}`}
                                onClick={closeDrawer}
                                className="block text-xs sm:text-[13px] font-medium text-charcoal hover:text-sage line-clamp-2 leading-snug"
                              >
                                {item.name}
                              </Link>
                              <div className="text-[11px] text-muted tabular-nums">
                                {item.wholesale_price !== null
                                  ? `${formatVND(item.wholesale_price)} / ${item.unit}`
                                  : tProduct.contactForPrice}{" "}
                                · {t.moqHint} {item.moq}
                              </div>
                            </div>
                          </div>

                          <div className="pt-2.5 border-t border-hair flex items-center justify-between gap-2 tabular-nums">
                            <div className="inline-flex items-center rounded-full border border-hair bg-porcelain p-0.5">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.id, item.quantity - 1)
                                }
                                aria-label="Decrease quantity"
                                className="w-7 h-7 rounded-full hover:bg-white text-charcoal inline-flex items-center justify-center cursor-pointer transition-colors"
                              >
                                <Minus className="w-3 h-3" aria-hidden="true" />
                              </button>
                              <input
                                type="number"
                                min={1}
                                value={item.quantity}
                                onChange={(e) =>
                                  updateQuantity(
                                    item.id,
                                    Number(e.target.value) || 1
                                  )
                                }
                                aria-label={t.quantityLabel}
                                className="w-12 text-center text-xs font-semibold text-charcoal bg-transparent focus:outline-none tabular-nums"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.id, item.quantity + 1)
                                }
                                aria-label="Increase quantity"
                                className="w-7 h-7 rounded-full hover:bg-white text-charcoal inline-flex items-center justify-center cursor-pointer transition-colors"
                              >
                                <Plus className="w-3 h-3" aria-hidden="true" />
                              </button>
                            </div>

                            <span className="text-xs font-medium text-muted">
                              {item.unit}
                            </span>
                          </div>
                        </div>
                      );
                    })}

                    {/* Optional dealer note */}
                    <div className="pt-1 space-y-1.5">
                      <label
                        htmlFor="quote-note"
                        className="block text-xs font-medium text-charcoal"
                      >
                        {t.noteLabel}
                      </label>
                      <input
                        id="quote-note"
                        type="text"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder={t.notePlaceholder}
                        className="w-full px-3.5 py-2 text-xs rounded-xl bg-white border border-hair text-charcoal placeholder:text-muted/70 focus:outline-none focus:border-sage/60"
                      />
                    </div>
                  </>
                )}
              </div>

              {/* Drawer Footer */}
              {items.length > 0 && (
                <div className="bg-white border-t border-hair px-5 py-4 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-muted tabular-nums">
                    <span>
                      {t.itemsCountLabel}:{" "}
                      <strong className="text-charcoal">{totalItems}</strong>
                    </span>
                    <span>
                      {t.totalUnitsLabel}:{" "}
                      <strong className="text-charcoal">{totalUnits}</strong>
                    </span>
                  </div>

                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={handleCopyAndOpenZalo}
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-sage hover:bg-sage-hover active:scale-[0.98] text-white text-sm font-medium transition-all cursor-pointer shadow-[0_10px_22px_-8px_rgba(52,135,59,0.6)]"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      <span>{t.copyAndZaloButton}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCopyOnly}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-porcelain border border-hair hover:border-sage/45 text-charcoal text-xs font-medium transition-colors cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-sage" aria-hidden="true" />
                          <span>{t.copiedButton}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.copyOnlyButton}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
