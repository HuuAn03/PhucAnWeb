"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface CatalogPaginationProps {
  totalCount: number;
  page: number;
  pageSize: number;
}

export function CatalogPagination({
  totalCount,
  page,
  pageSize,
}: CatalogPaginationProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  if (totalPages <= 1) return null;

  const start = (page - 1) * pageSize + 1;
  const end = Math.min(totalCount, page * pageSize);

  function goToPage(nextPage: number) {
    const params = new URLSearchParams(searchParams.toString());
    if (nextPage <= 1) {
      params.delete("page");
    } else {
      params.set("page", String(nextPage));
    }
    const qs = params.toString();
    router.push(qs ? `/san-pham?${qs}` : "/san-pham");
  }

  return (
    <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-muted">
      <span className="tabular-nums font-mono">
        {start}–{end} / {totalCount}
      </span>

      <div className="inline-flex items-center gap-1.5 flex-wrap">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => goToPage(page - 1)}
          aria-label="Previous page"
          className="w-9 h-9 rounded-full bg-white border border-hair hover:border-sage/50 disabled:opacity-40 text-charcoal inline-flex items-center justify-center cursor-pointer disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
        </button>

        {Array.from({ length: totalPages }).map((_, idx) => {
          const pNum = idx + 1;
          if (
            totalPages > 7 &&
            pNum !== 1 &&
            pNum !== totalPages &&
            Math.abs(pNum - page) > 1
          ) {
            if (pNum === 2 || pNum === totalPages - 1) {
              return (
                <span key={pNum} className="px-1.5 text-muted">
                  …
                </span>
              );
            }
            return null;
          }

          const active = pNum === page;
          return (
            <button
              key={pNum}
              type="button"
              onClick={() => goToPage(pNum)}
              className={`min-w-[36px] h-9 px-2.5 rounded-full text-xs font-mono font-medium tabular-nums cursor-pointer transition-all ${
                active
                  ? "bg-sage text-white shadow-[0_6px_14px_-6px_rgba(52,135,59,0.55)]"
                  : "bg-white border border-hair text-charcoal hover:border-sage/45"
              }`}
            >
              {pNum}
            </button>
          );
        })}

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => goToPage(page + 1)}
          aria-label="Next page"
          className="w-9 h-9 rounded-full bg-white border border-hair hover:border-sage/50 disabled:opacity-40 text-charcoal inline-flex items-center justify-center cursor-pointer disabled:cursor-not-allowed transition-colors"
        >
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
