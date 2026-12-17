"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Eye,
  EyeOff,
  FolderInput,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  bulkDeleteProductsAction,
  bulkUpdateProductCategoryAction,
  bulkUpdateProductStatusAction,
} from "@/app/admin/actions";
import { formatVND } from "@/lib/format";
import { ProductRowActions } from "./ProductRowActions";
import type { Category } from "@/types/database";

export interface AdminProductRow {
  id: string;
  sku: string;
  name: string;
  wholesale_price: number | null;
  moq: number;
  unit: string;
  status: string;
  thumbnail_url: string | null;
  category_name: string | null;
}

interface AdminProductsTableProps {
  products: AdminProductRow[];
  categories: Category[];
  totalCount: number;
  page: number;
  pageSize: number;
  isCompact: boolean;
  currentQuery: string;
  currentCategory: string;
  currentStatus: string;
}

export function AdminProductsTable({
  products,
  categories,
  totalCount,
  page,
  pageSize,
  isCompact,
  currentQuery,
  currentCategory,
  currentStatus,
}: AdminProductsTableProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [queryText, setQueryText] = useState(currentQuery);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [targetCategoryId, setTargetCategoryId] = useState<string>(
    categories[0]?.id ?? ""
  );
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  const visibleIds = products.map((p) => p.id);
  const allOnPageSelected =
    visibleIds.length > 0 &&
    visibleIds.every((id) => selectedIds.includes(id));

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const startItem = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(totalCount, page * pageSize);

  function pushParams(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (!value || value === "all") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });
    const qs = params.toString();
    router.push(qs ? `/admin/products?${qs}` : "/admin/products");
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    pushParams({ q: queryText.trim() || null, page: null });
  }

  function toggleSelectAll() {
    if (allOnPageSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  }

  function toggleRow(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleBulkCategory() {
    if (selectedIds.length === 0) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await bulkUpdateProductCategoryAction(
        selectedIds,
        targetCategoryId || null
      );
      setFeedback({
        type: res.ok ? "success" : "error",
        text: res.message,
      });
      if (res.ok) {
        setSelectedIds([]);
        router.refresh();
      }
    });
  }

  function handleBulkStatus(nextStatus: "active" | "hidden") {
    if (selectedIds.length === 0) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await bulkUpdateProductStatusAction(selectedIds, nextStatus);
      setFeedback({
        type: res.ok ? "success" : "error",
        text: res.message,
      });
      if (res.ok) {
        setSelectedIds([]);
        router.refresh();
      }
    });
  }

  function handleBulkDelete() {
    if (selectedIds.length === 0) return;
    if (
      !window.confirm(
        `Xác nhận xóa vĩnh viễn ${selectedIds.length} sản phẩm đã chọn? Thao tác này không thể hoàn tác.`
      )
    ) {
      return;
    }
    setFeedback(null);
    startTransition(async () => {
      const res = await bulkDeleteProductsAction(selectedIds);
      setFeedback({
        type: res.ok ? "success" : "error",
        text: res.message,
      });
      if (res.ok) {
        setSelectedIds([]);
        router.refresh();
      }
    });
  }

  const hasActiveFilters = Boolean(
    currentQuery ||
      (currentCategory && currentCategory !== "all") ||
      (currentStatus && currentStatus !== "all")
  );

  return (
    <section className="space-y-4">
      {/* Top Toolbar: Search + Filters + Compact/Full Toggle */}
      <div className="bg-white border border-hair rounded-xl p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-wrap items-center gap-2 flex-1"
        >
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search
              className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Tìm theo tên hoặc mã SKU..."
              className="w-full pl-9 pr-3 py-1.5 text-sm rounded-lg bg-porcelain border border-hair focus:outline-none focus:bg-white focus:border-sage"
            />
          </div>

          <select
            aria-label="Lọc theo danh mục"
            value={currentCategory || "all"}
            onChange={(e) =>
              pushParams({ category: e.target.value, page: null })
            }
            className="text-sm rounded-lg border border-hair bg-porcelain px-3 py-1.5 text-charcoal focus:outline-none focus:border-sage"
          >
            <option value="all">Tất cả danh mục</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Lọc theo trạng thái"
            value={currentStatus || "all"}
            onChange={(e) => pushParams({ status: e.target.value, page: null })}
            className="text-sm rounded-lg border border-hair bg-porcelain px-3 py-1.5 text-charcoal focus:outline-none focus:border-sage"
          >
            <option value="all">Mọi trạng thái</option>
            <option value="active">Đang hiển thị</option>
            <option value="hidden">Đang tạm ẩn</option>
          </select>

          <button
            type="submit"
            className="px-3.5 py-1.5 rounded-lg bg-linen border border-hair hover:border-sage text-sm font-medium text-charcoal cursor-pointer"
          >
            Tìm
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setQueryText("");
                router.push("/admin/products");
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-muted hover:text-charcoal cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              Xóa lọc
            </button>
          )}
        </form>

        <div className="flex items-center justify-between lg:justify-end gap-2.5 shrink-0">
          <span className="text-xs text-muted tabular-nums">
            Tổng: <strong className="text-charcoal">{totalCount}</strong> SP
          </span>
          <button
            type="button"
            onClick={() =>
              pushParams({
                view: isCompact ? null : "compact",
                page: null,
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-linen hover:bg-porcelain border border-hair text-xs font-medium text-charcoal cursor-pointer transition-colors"
          >
            {isCompact ? (
              <>
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Xem đầy đủ (Phân trang)</span>
              </>
            ) : (
              <>
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Thu gọn (6 mới nhất)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`rounded-xl px-4 py-3 text-sm border flex items-center justify-between gap-2 ${
            feedback.type === "error"
              ? "bg-[#FEF3F2] border-[#FECDCA] text-[#B42318]"
              : "bg-[#ECFDF3] border-[#ABEFC6] text-[#067647]"
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="opacity-70 hover:opacity-100 cursor-pointer"
            aria-label="Đóng thông báo"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Bulk Action Bar (appears when rows are checked) */}
      {selectedIds.length > 0 && (
        <div className="bg-[#EEF5EC] border border-sage/35 rounded-xl p-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm">
            <span className="px-2.5 py-0.5 rounded-full bg-sage text-white text-xs font-semibold tabular-nums">
              {selectedIds.length}
            </span>
            <span className="font-medium text-charcoal">
              sản phẩm đang chọn
            </span>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="text-xs text-muted hover:text-charcoal underline cursor-pointer ml-1"
            >
              Bỏ chọn
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Bulk Change Category */}
            <div className="inline-flex items-center gap-1.5 bg-white border border-hair rounded-lg p-1">
              <FolderInput
                className="w-3.5 h-3.5 text-sage ml-1.5 shrink-0"
                aria-hidden="true"
              />
              <select
                aria-label="Chọn danh mục chuyển đến"
                value={targetCategoryId}
                onChange={(e) => setTargetCategoryId(e.target.value)}
                className="text-xs bg-transparent text-charcoal focus:outline-none pr-1"
              >
                <option value="">-- Không phân loại --</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={isPending}
                onClick={handleBulkCategory}
                className="px-2.5 py-1 rounded-md bg-sage hover:bg-sage-hover disabled:opacity-50 text-white text-xs font-medium cursor-pointer"
              >
                Đổi danh mục
              </button>
            </div>

            {/* Bulk Show / Hide */}
            <button
              type="button"
              disabled={isPending}
              onClick={() => handleBulkStatus("active")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-hair hover:border-sage text-xs font-medium text-charcoal cursor-pointer disabled:opacity-50"
            >
              <Eye className="w-3.5 h-3.5 text-sage" aria-hidden="true" />
              <span>Hiển thị</span>
            </button>

            <button
              type="button"
              disabled={isPending}
              onClick={() => handleBulkStatus("hidden")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-hair hover:border-sage text-xs font-medium text-charcoal cursor-pointer disabled:opacity-50"
            >
              <EyeOff className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
              <span>Tạm ẩn</span>
            </button>

            {/* Bulk Delete */}
            <button
              type="button"
              disabled={isPending}
              onClick={handleBulkDelete}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FEF3F2] border border-[#FECDCA] hover:bg-[#FEE4E2] text-xs font-medium text-[#B42318] cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Xóa đã chọn</span>
            </button>
          </div>
        </div>
      )}

      {/* Products Data Table */}
      <div className="overflow-x-auto bg-white border border-hair rounded-xl">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="bg-linen border-b border-hair text-xs text-muted">
              <th className="py-2.5 px-3 w-10">
                <input
                  type="checkbox"
                  checked={allOnPageSelected}
                  onChange={toggleSelectAll}
                  aria-label="Chọn tất cả sản phẩm trên trang"
                  className="w-4 h-4 accent-[#34873B] rounded cursor-pointer align-middle"
                />
              </th>
              <th className="py-2.5 px-3 font-medium">Mã SKU</th>
              <th className="py-2.5 px-3 font-medium">Sản phẩm</th>
              <th className="hidden xl:table-cell py-2.5 px-3 font-medium">
                Danh mục
              </th>
              <th className="py-2.5 px-3 font-medium">Giá sỉ</th>
              <th className="py-2.5 px-3 font-medium">MOQ</th>
              <th className="py-2.5 px-3 font-medium">Trạng thái</th>
              <th className="py-2.5 px-3 font-medium text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hair tabular-nums">
            {products.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="py-10 px-4 text-center text-sm text-muted"
                >
                  Không tìm thấy sản phẩm nào phù hợp. Hãy thử xóa bộ lọc hoặc
                  thêm sản phẩm mới.
                </td>
              </tr>
            ) : (
              products.map((p) => {
                const checked = selectedIds.includes(p.id);
                return (
                  <tr
                    key={p.id}
                    className={
                      checked ? "bg-[#EEF5EC]/55" : "hover:bg-porcelain/60"
                    }
                  >
                    <td className="py-2.5 px-3">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleRow(p.id)}
                        aria-label={`Chọn ${p.sku}`}
                        className="w-4 h-4 accent-[#34873B] rounded cursor-pointer align-middle"
                      />
                    </td>
                    <td className="py-2.5 px-3 font-medium text-charcoal whitespace-nowrap text-xs sm:text-sm">
                      {p.sku}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2.5 min-w-[160px] max-w-[260px]">
                        {p.thumbnail_url ? (
                          <img
                            src={p.thumbnail_url}
                            alt={p.name}
                            className="w-9 h-7 rounded object-cover border border-hair shrink-0"
                          />
                        ) : (
                          <div className="w-9 h-7 rounded bg-linen border border-hair shrink-0" />
                        )}
                        <div className="min-w-0">
                          <div className="font-medium text-charcoal line-clamp-1">
                            {p.name}
                          </div>
                          <div className="xl:hidden text-[11px] text-muted truncate">
                            {p.category_name ?? "—"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="hidden xl:table-cell py-2.5 px-3 text-muted whitespace-nowrap">
                      {p.category_name ?? "—"}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-charcoal whitespace-nowrap">
                      {formatVND(
                        p.wholesale_price !== null
                          ? Number(p.wholesale_price)
                          : null
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-muted whitespace-nowrap">
                      {p.moq} {p.unit}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
                          p.status === "active"
                            ? "bg-[#ECFDF3] text-[#067647]"
                            : "bg-linen text-muted"
                        }`}
                      >
                        {p.status === "active" ? "Hiển thị" : "Tạm ẩn"}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <ProductRowActions
                        id={p.id}
                        name={p.name}
                        status={p.status === "hidden" ? "hidden" : "active"}
                      />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Bar (Full Mode) */}
      {!isCompact && totalPages > 1 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-muted pt-1">
          <span className="tabular-nums">
            Hiển thị{" "}
            <strong className="text-charcoal">
              {startItem}–{endItem}
            </strong>{" "}
            trên tổng <strong className="text-charcoal">{totalCount}</strong>{" "}
            sản phẩm
          </span>

          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => pushParams({ page: String(page - 1) })}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-hair bg-white hover:border-sage disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed text-charcoal"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Trước</span>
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
                    <span key={pNum} className="px-1.5">
                      …
                    </span>
                  );
                }
                return null;
              }

              return (
                <button
                  key={pNum}
                  type="button"
                  onClick={() => pushParams({ page: String(pNum) })}
                  className={`min-w-[30px] h-7 px-2 rounded-lg text-xs font-medium tabular-nums cursor-pointer ${
                    pNum === page
                      ? "bg-sage text-white"
                      : "bg-white border border-hair text-charcoal hover:border-sage"
                  }`}
                >
                  {pNum}
                </button>
              );
            })}

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => pushParams({ page: String(page + 1) })}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-hair bg-white hover:border-sage disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed text-charcoal"
            >
              <span>Sau</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
