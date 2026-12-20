import Link from "next/link";
import { ArrowUpRight, Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { buildZaloUrl, cleanPhoneDigits } from "@/lib/format";
import { SparkleMark } from "./MotionPrimitives";
import type { SiteSettings } from "@/types/database";
import type { StorefrontDictionary } from "@/lib/i18n/dictionaries";

interface FooterProps {
  settings: SiteSettings;
  t: StorefrontDictionary["footer"];
  tNav: StorefrontDictionary["nav"];
  mapEmbedSrc?: string;
}

function buildFooterDirectionsUrl(settings: SiteSettings) {
  const customUrl = settings.google_maps_url?.trim() || "";
  const queryAddress = encodeURIComponent(
    settings.address?.trim() || settings.company_name || "TP. Hồ Chí Minh"
  );

  const isEmbedUrl =
    customUrl.includes("/maps/embed") || customUrl.includes("output=embed");

  return customUrl && !isEmbedUrl
    ? customUrl
    : `https://www.google.com/maps/search/?api=1&query=${queryAddress}`;
}

export function Footer({ settings, t, tNav, mapEmbedSrc }: FooterProps) {
  const queryAddress = encodeURIComponent(
    settings.address?.trim() || settings.company_name || "TP. Hồ Chí Minh"
  );
  const embedSrc =
    mapEmbedSrc ||
    `https://maps.google.com/maps?q=${queryAddress}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  const directionsHref = buildFooterDirectionsUrl(settings);

  return (
    <footer
      id="lien-he"
      className="mt-auto forest-aurora text-white/90 border-t border-white/10 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-7 text-sm">
          {/* Col 1: Brand (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/95 p-1.5 flex items-center justify-center shadow-sm">
                <img
                  src="/logo.png"
                  alt={settings.company_name}
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="font-display font-semibold text-xl tracking-tight text-white">
                {settings.company_name}
              </span>
            </div>
            <p className="text-white/70 leading-relaxed max-w-sm">{t.about}</p>
            <div className="inline-flex items-center gap-2 text-xs text-amber-accent/90 bg-white/6 border border-white/10 rounded-full px-3.5 py-1.5">
              <SparkleMark className="w-3.5 h-3.5 shrink-0" />
              <span>{t.moqNote}</span>
            </div>
          </div>

          {/* Col 2: Quick links (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <div className="font-display font-medium text-white text-sm tracking-wide">
              {t.quickLinksTitle}
            </div>
            <ul className="space-y-2.5 text-white/70">
              <li>
                <Link
                  href="/"
                  className="hover:text-white transition-colors inline-flex items-center gap-1"
                >
                  {tNav.home}
                </Link>
              </li>
              <li>
                <Link
                  href="/san-pham"
                  className="hover:text-white transition-colors inline-flex items-center gap-1"
                >
                  {tNav.catalog}
                </Link>
              </li>
              <li>
                <Link
                  href="/#quy-trinh"
                  className="hover:text-white transition-colors inline-flex items-center gap-1"
                >
                  {tNav.aboutFactory}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Contact (3 cols) */}
          <div className="lg:col-span-3 space-y-3 text-white/75">
            <div className="font-display font-medium text-white text-sm tracking-wide">
              {t.contactTitle}
            </div>
            <div className="space-y-2.5">
              <p className="flex items-start gap-2.5">
                <MapPin
                  className="w-4 h-4 text-amber-accent shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{settings.address}</span>
              </p>
              <p className="flex items-start gap-2.5">
                <Clock
                  className="w-4 h-4 text-amber-accent shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{settings.working_hours}</span>
              </p>
              <p className="flex items-center gap-2.5 tabular-nums">
                <Phone
                  className="w-4 h-4 text-amber-accent shrink-0"
                  aria-hidden="true"
                />
                <span>
                  {t.hotlinePrefix}:{" "}
                  <a
                    href={`tel:${cleanPhoneDigits(settings.hotline)}`}
                    className="text-white font-semibold hover:text-amber-accent transition-colors"
                  >
                    {settings.hotline}
                  </a>
                </span>
              </p>
            </div>

            <div className="pt-2">
              <a
                href={buildZaloUrl(settings.zalo_phone)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-sage hover:bg-sage-hover text-white text-xs sm:text-sm font-medium transition-all shadow-[0_10px_24px_-8px_rgba(52,135,59,0.65)]"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>{t.zaloLink}</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Col 4: Harmonized Mini Map Card (3 cols) */}
          <div className="lg:col-span-3">
            <div className="rounded-2xl overflow-hidden border border-white/15 bg-white/[0.06] backdrop-blur-sm shadow-lg">
              <div className="px-3.5 py-2.5 flex items-center justify-between gap-2 border-b border-white/10 text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-white">
                  <MapPin
                    className="w-3.5 h-3.5 text-amber-accent shrink-0"
                    aria-hidden="true"
                  />
                  <span>{t.mapTitle}</span>
                </span>
                <a
                  href={directionsHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-accent hover:text-white transition-colors whitespace-nowrap"
                >
                  <span>{t.mapDirections}</span>
                  <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
              <div className="relative w-full h-44 lg:h-40 bg-forest-soft">
                <iframe
                  src={embedSrc}
                  title={t.mapTitle}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-full border-0 filter brightness-95 contrast-105"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar + Subtle Editorial Brand Wordmark */}
        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/55">
          <span>
            © {new Date().getFullYear()} {settings.company_name}. All rights
            reserved.
          </span>
          <span className="font-mono tracking-wider uppercase text-[11px] text-white/40">
            Wholesale Home Studio
          </span>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="select-none pointer-events-none text-center font-display font-bold tracking-[-0.04em] text-white/[0.045] leading-[0.82] text-[clamp(2.1rem,11.2vw,10.5rem)] pb-2 -mb-2 px-2"
      >
        PHUCANHOUSE
      </div>
    </footer>
  );
}
