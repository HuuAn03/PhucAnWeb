"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ProductArtwork } from "./ProductArtwork";
import { EDITORIAL_EASE } from "./MotionPrimitives";

interface ProductGalleryProps {
  name: string;
  sku: string;
  categorySlug?: string | null;
  thumbnailUrl: string | null;
  galleryUrls: string[];
  placeholderNote: string;
  zoomHint: string;
  closeLightboxLabel: string;
}

export function ProductGallery({
  name,
  sku,
  categorySlug,
  thumbnailUrl,
  galleryUrls,
  placeholderNote,
  zoomHint,
  closeLightboxLabel,
}: ProductGalleryProps) {
  const images = [
    ...(thumbnailUrl ? [thumbnailUrl] : []),
    ...galleryUrls.filter((u) => u && u !== thumbnailUrl),
  ];

  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    if (!lightboxOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight" && images.length > 1) {
        setActiveIndex((prev) => (prev + 1) % images.length);
      }
      if (e.key === "ArrowLeft" && images.length > 1) {
        setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, images.length]);

  if (images.length === 0) {
    return (
      <div className="aspect-[4/3] bg-white rounded-3xl border border-hair card-warm-shadow flex flex-col items-center justify-center p-10 gap-4">
        <div className="p-6 rounded-3xl bg-gradient-to-b from-porcelain to-linen/70">
          <ProductArtwork
            sku={sku}
            categorySlug={categorySlug}
            className="w-44 h-34"
          />
        </div>
        <span className="text-xs text-muted text-center max-w-xs">
          {placeholderNote}
        </span>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3.5">
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="group relative block w-full aspect-[4/3] bg-white rounded-3xl border border-hair overflow-hidden card-warm-shadow cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-sage"
          aria-label={zoomHint}
        >
          <img
            src={images[activeIndex]}
            alt={name}
            className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
          />
          <span className="absolute right-3.5 bottom-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-bar border border-white/70 text-xs font-medium text-charcoal opacity-90 group-hover:opacity-100 transition-opacity">
            <ZoomIn className="w-3.5 h-3.5 text-sage" aria-hidden="true" />
            <span>{zoomHint}</span>
          </span>
        </button>

        {images.length > 1 && (
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
            {images.map((url, idx) => (
              <button
                key={`${url}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`aspect-[4/3] rounded-2xl overflow-hidden border bg-white transition-all cursor-pointer ${
                  idx === activeIndex
                    ? "border-sage ring-2 ring-sage/25 shadow-xs"
                    : "border-hair hover:border-sage/40 opacity-80 hover:opacity-100"
                }`}
                aria-label={`Image ${idx + 1}`}
              >
                <img
                  src={url}
                  alt={`${name} - ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Smooth Frosted Lightbox Modal */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 bg-forest/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={name}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label={closeLightboxLabel}
              className="absolute top-4 right-4 sm:top-6 sm:right-6 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIndex(
                      (prev) => (prev - 1 + images.length) % images.length
                    );
                  }}
                  aria-label="Previous image"
                  className="absolute left-3 sm:left-6 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIndex((prev) => (prev + 1) % images.length);
                  }}
                  aria-label="Next image"
                  className="absolute right-3 sm:right-6 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </>
            )}

            <motion.img
              key={images[activeIndex]}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
              onClick={(e) => e.stopPropagation()}
              src={images[activeIndex]}
              alt={name}
              className="max-h-[85vh] max-w-[92vw] rounded-2xl object-contain shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
