"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { LOCALE_COOKIE_NAME, type Locale } from "@/lib/i18n/dictionaries";

const OPTIONS: { code: Locale; label: string }[] = [
  { code: "vi", label: "VI" },
  { code: "en", label: "EN" },
  { code: "zh", label: "中文" },
];

function persistLocaleCookie(next: Locale) {
  document.cookie = `${LOCALE_COOKIE_NAME}=${next}; path=/; max-age=31536000; samesite=lax`;
}

export function LanguageSwitcher({ locale }: { locale: Locale }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function selectLocale(next: Locale) {
    if (next === locale) return;
    persistLocaleCookie(next);
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <div
      role="group"
      aria-label="Language"
      className={`inline-flex items-center rounded-full bg-porcelain/90 border border-hair p-0.5 shrink-0 ${
        isPending ? "opacity-70" : ""
      }`}
    >
      {OPTIONS.map((opt) => {
        const active = opt.code === locale;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => selectLocale(opt.code)}
            className={`px-2.5 h-7 inline-flex items-center justify-center rounded-full text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
              active
                ? "bg-white text-charcoal shadow-[0_1px_3px_rgba(21,43,30,0.08)] border border-hair"
                : "text-muted hover:text-charcoal border border-transparent"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
