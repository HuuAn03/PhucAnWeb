"use client";

import { useState } from "react";
import { Factory, PackageCheck, Play, ShieldCheck, Truck, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  EDITORIAL_EASE,
  Reveal,
  SparkleMark,
  StaggerGrid,
  StaggerItem,
} from "./MotionPrimitives";
import type { StorefrontDictionary } from "@/lib/i18n/dictionaries";

interface FactoryProcessBandProps {
  t: StorefrontDictionary["factory"];
}

const STEP_ICONS = [Factory, ShieldCheck, PackageCheck, Truck];
const STEP_VIDEOS = [
  "/video/vid1.mp4",
  "/video/vid2.mp4",
  "/video/vid3.mp4",
  "/video/vid4.mp4",
];

export function FactoryProcessBand({ t }: FactoryProcessBandProps) {
  const [playingMap, setPlayingMap] = useState<Record<number, boolean>>({});

  function toggleCard(idx: number) {
    setPlayingMap((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  }

  return (
    <section
      id="quy-trinh"
      className="forest-aurora text-white py-16 sm:py-20 scroll-mt-24 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/8 border border-white/12 text-xs font-medium text-amber-accent">
              <SparkleMark className="w-3.5 h-3.5" />
              <span>{t.sectionEyebrow}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-white">
              {t.sectionTitle}
            </h2>
          </div>
          <p className="text-sm sm:text-[15px] text-white/70 leading-relaxed max-w-md">
            {t.sectionSubtitle}
          </p>
        </Reveal>

        <StaggerGrid
          immediate
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5"
        >
          {t.slides.map((step, idx) => {
            const Icon = STEP_ICONS[idx % STEP_ICONS.length];
            const videoSrc = STEP_VIDEOS[idx % STEP_VIDEOS.length];
            const stepNumber = String(idx + 1).padStart(2, "0");
            const isPlaying = Boolean(playingMap[idx]);

            return (
              <StaggerItem key={step.title}>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => toggleCard(idx)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggleCard(idx);
                    }
                  }}
                  aria-pressed={isPlaying}
                  aria-label={`${stepNumber} - ${step.title}`}
                  className={`group relative h-full min-h-[272px] rounded-2xl border overflow-hidden transition-all duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-accent ${
                    isPlaying
                      ? "border-amber-accent/60 bg-porcelain shadow-xl"
                      : "bg-white/[0.06] hover:bg-white/[0.1] border-white/10 hover:border-amber-accent/40 backdrop-blur-sm"
                  }`}
                >
                  {/* In-flow text layer keeps card height locked at all times */}
                  <div
                    className={`h-full p-6 flex flex-col justify-between gap-5 transition-opacity duration-200 ${
                      isPlaying ? "opacity-0 pointer-events-none" : "opacity-100"
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-2xl font-semibold text-amber-accent tabular-nums">
                          {stepNumber}
                        </span>
                        <div className="flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 group-hover:bg-amber-accent text-white/85 group-hover:text-forest text-[11px] font-medium transition-colors"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            <span>Video</span>
                          </span>
                          <span className="w-10 h-10 rounded-xl bg-white/8 border border-white/10 text-white/90 inline-flex items-center justify-center group-hover:bg-sage group-hover:border-sage transition-colors">
                            <Icon className="w-5 h-5" aria-hidden="true" />
                          </span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h3 className="font-display font-semibold text-lg text-white leading-snug">
                          {step.title}
                        </h3>
                        <p className="text-sm text-white/70 leading-relaxed">
                          {step.caption}
                        </p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] sm:text-xs">
                      <span className="text-white/55">{step.tag}</span>
                      <span className="text-amber-accent/95 font-medium">
                        {step.metric}
                      </span>
                    </div>
                  </div>

                  {/* In-place Video Overlay */}
                  <AnimatePresence>
                    {isPlaying && (
                      <motion.div
                        key="video"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.26, ease: EDITORIAL_EASE }}
                        className="absolute inset-0 w-full h-full bg-porcelain"
                      >
                        <video
                          src={videoSrc}
                          autoPlay
                          loop
                          muted
                          playsInline
                          className="w-full h-full object-cover object-center"
                        />

                        {/* Close / Return to text button */}
                        <span
                          aria-hidden="true"
                          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-forest/75 hover:bg-forest text-white backdrop-blur-md border border-white/20 inline-flex items-center justify-center shadow-md transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </span>

                        {/* Subtle bottom caption bar */}
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest/90 via-forest/55 to-transparent px-4 pt-8 pb-3.5 flex items-center gap-2 text-xs text-white">
                          <span className="font-mono font-semibold text-amber-accent tabular-nums">
                            {stepNumber}
                          </span>
                          <span className="font-medium truncate">
                            {step.title}
                          </span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </div>
    </section>
  );
}
