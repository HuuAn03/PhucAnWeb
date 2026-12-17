"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  FolderTree,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "@/app/admin/actions";
import type { Category } from "@/types/database";

export interface CategoryWithCount extends Category {
  productCount: number;
}

interface CollapsibleCategoryPanelProps {
  categories: CategoryWithCount[];
  activeCategorySlug: string;
}

const CAT_PAGE_SIZE = 6;

export function CollapsibleCategoryPanel({
  categories,
  activeCategorySlug,
}: CollapsibleCategoryPanelProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [expanded, setExpanded] = useState(false);
  const [catPage, setCatPage] = useState(1);
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [sortOrder, setSortOrder] = useState(String(categories.length + 1));

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editSortOrder, setEditSortOrder] = useState("0");

  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  const totalCatPages = Math.max(
    1,
    Math.ceil(categories.length / CAT_PAGE_SIZE)
  );
  const safeCatPage = Math.min(catPage, totalCatPages);
  const pagedCategories = categories.slice(
    (safeCatPage - 1) * CAT_PAGE_SIZE,
    safeCatPage * CAT_PAGE_SIZE
  );

  const collapsedPreview = categories.slice(0, 6);
  const remainingCount = Math.max(0, categories.length - 6);

  function selectCategoryFilter(slug: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (!slug || slug === "all") {
      params.delete("category");
    } else {
      params.set("category", slug);
    }
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `/admin/products?${qs}` : "/admin/products");
  }

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await createCategoryAction(name, Number(sortOrder) || 0);
      if (!res.ok) {
        setFeedback({ type: "error", text: res.message });
        return;
      }
      setName("");
      setSortOrder(String(categories.length + 2));
      setFeedback({ type: "success", text: res.message });
      router.refresh();
    });
  }

  function startEdit(cat: CategoryWithCount) {
    setFeedback(null);
    setEditingId(cat.id);
    setEditName(cat.name);
    setEditSortOrder(String(cat.sort_order));
  }

  function cancelEdit() {
    setEditingId(null);
    setEditName("");
    setEditSortOrder("0");
  }

  function handleSaveEdit(id: string) {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateCategoryAction(
        id,
        editName,
        Number(editSortOrder) || 0
      );
      setFeedback({
        type: res.ok ? "success" : "error",
        text: res.message,
      });
      if (res.ok) {
        setEditingId(null);
        router.refresh();
      }
    });
  }

  function handleDelete(id: string, catName: string) {
    if (
      !window.confirm(
        `Xóa danh mục "${catName}"? Các sản phẩm thuộc danh mục này vẫn được giữ nguyên (chuyển về chưa phân loại).`
      )
    ) {
      return;
    }
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteCategoryAction(id);
      setFeedback({
        type: res.ok ? "success" : "error",
        text: res.message,
      });
      router.refresh();
    });
  }

  return (
    <section className="bg-white border border-hair rounded-xl p-4 space-y-3.5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <FolderTree className="w-4 h-4 text-sage" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-charcoal">
            Danh mục ngành hàng
          </h2>
          <span className="px-2 py-0.5 rounded-full bg-linen text-xs font-medium text-muted tabular-nums">
            {categories.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-linen hover:bg-porcelain border border-hair text-xs font-medium text-charcoal cursor-pointer transition-colors"
        >
          {expanded ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Thu gọn danh mục</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Mở rộng &amp; Quản lý danh mục</span>
            </>
          )}
        </button>
      </div>

      {/* Collapsed Mode: Clean Filter Pills (up to 6 preview) */}
      {!expanded && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => selectCategoryFilter("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              !activeCategorySlug || activeCategorySlug === "all"
                ? "bg-sage text-white"
                : "bg-porcelain border border-hair text-charcoal hover:border-sage"
            }`}
          >
            Tất cả
          </button>

          {collapsedPreview.map((cat) => {
            const active = activeCategorySlug === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => selectCategoryFilter(cat.slug)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-sage text-white"
                    : "bg-porcelain border border-hair text-charcoal hover:border-sage"
                }`}
              >
                <span>{cat.name}</span>
                <span
                  className={`px-1.5 py-0.2 rounded text-[11px] tabular-nums ${
                    active ? "bg-white/20 text-white" : "bg-linen text-muted"
                  }`}
                >
                  {cat.productCount}
                </span>
              </button>
            );
          })}

          {remainingCount > 0 && (
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-linen text-sage hover:underline cursor-pointer"
            >
              +{remainingCount} danh mục khác
            </button>
          )}
        </div>
      )}

      {/* Expanded Mode: Create Form + Paginated Category Table with Inline Edit */}
      {expanded && (
        <div className="space-y-4 pt-2 border-t border-hair">
          {feedback && (
            <div
              className={`rounded-lg px-3.5 py-2.5 text-xs border ${
                feedback.type === "error"
                  ? "bg-[#FEF3F2] border-[#FECDCA] text-[#B42318]"
                  : "bg-[#ECFDF3] border-[#ABEFC6] text-[#067647]"
              }`}
            >
              {feedback.text}
            </div>
          )}

          <form
            onSubmit={handleCreate}
            className="bg-porcelain border border-hair rounded-xl p-3 flex flex-col sm:flex-row gap-2.5 items-end"
          >
            <div className="flex-1 w-full space-y-1">
              <label className="block text-xs font-medium text-charcoal">
                Tên danh mục mới
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="VD: Thiết bị nhà tắm"
                className="w-full px-3 py-1.5 text-sm rounded-lg border border-hair bg-white focus:outline-none focus:border-sage"
              />
            </div>
            <div className="w-full sm:w-24 space-y-1">
              <label className="block text-xs font-medium text-charcoal">
                Thứ tự
              </label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="w-full px-3 py-1.5 text-sm rounded-lg border border-hair bg-white tabular-nums focus:outline-none focus:border-sage"
              />
            </div>
            <button
              type="submit"
              disabled={isPending}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-lg bg-sage hover:bg-sage-hover disabled:opacity-60 text-white text-sm font-medium cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Thêm danh mục</span>
            </button>
          </form>

          <div className="border border-hair rounded-xl overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-linen border-b border-hair text-xs text-muted">
                  <th className="py-2 px-3 font-medium w-20">Thứ tự</th>
                  <th className="py-2 px-3 font-medium">Tên danh mục</th>
                  <th className="hidden sm:table-cell py-2 px-3 font-medium">
                    Đường dẫn (slug)
                  </th>
                  <th className="py-2 px-3 font-medium text-right">Sản phẩm</th>
                  <th className="py-2 px-3 font-medium text-right w-36">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hair">
                {pagedCategories.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-6 text-center text-xs text-muted"
                    >
                      Chưa có danh mục nào.
                    </td>
                  </tr>
                ) : (
                  pagedCategories.map((cat) => {
                    const isEditing = editingId === cat.id;

                    return (
                      <tr key={cat.id} className="hover:bg-porcelain/60">
                        <td className="py-2.5 px-3 tabular-nums text-muted text-xs">
                          {isEditing ? (
                            <input
                              type="number"
                              value={editSortOrder}
                              onChange={(e) => setEditSortOrder(e.target.value)}
                              aria-label="Sửa thứ tự"
                              className="w-16 px-2 py-1 text-xs rounded border border-sage bg-white text-charcoal tabular-nums focus:outline-none"
                            />
                          ) : (
                            cat.sort_order
                          )}
                        </td>

                        <td className="py-2.5 px-3 font-medium text-charcoal">
                          {isEditing ? (
                            <input
                              type="text"
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              aria-label="Sửa tên danh mục"
                              className="w-full min-w-[160px] px-2.5 py-1 text-sm rounded border border-sage bg-white text-charcoal focus:outline-none"
                            />
                          ) : (
                            <button
                              type="button"
                              onClick={() => selectCategoryFilter(cat.slug)}
                              className={`hover:text-sage cursor-pointer text-left ${
                                activeCategorySlug === cat.slug
                                  ? "text-sage underline"
                                  : ""
                              }`}
                            >
                              {cat.name}
                            </button>
                          )}
                        </td>

                        <td className="hidden sm:table-cell py-2.5 px-3 text-xs text-muted">
                          {cat.slug}
                        </td>

                        <td className="py-2.5 px-3 text-right tabular-nums text-xs text-charcoal">
                          {cat.productCount}
                        </td>

                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          {isEditing ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() => handleSaveEdit(cat.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-sage hover:bg-sage-hover text-white text-xs font-medium cursor-pointer disabled:opacity-60"
                              >
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                Lưu
                              </button>
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={cancelEdit}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded border border-hair bg-white text-muted hover:text-charcoal text-xs cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" aria-hidden="true" />
                                Hủy
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-2.5">
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() => startEdit(cat)}
                                className="inline-flex items-center gap-1 text-xs text-charcoal hover:text-sage cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                                Sửa
                              </button>
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() => handleDelete(cat.id, cat.name)}
                                className="inline-flex items-center gap-1 text-xs text-[#B42318] hover:underline cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                Xóa
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {totalCatPages > 1 && (
            <div className="flex items-center justify-between text-xs text-muted">
              <span className="tabular-nums">
                Trang {safeCatPage} / {totalCatPages}
              </span>
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safeCatPage <= 1}
                  onClick={() => setCatPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 rounded-lg border border-hair bg-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  aria-label="Trang trước"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={safeCatPage >= totalCatPages}
                  onClick={() =>
                    setCatPage((p) => Math.min(totalCatPages, p + 1))
                  }
                  className="p-1.5 rounded-lg border border-hair bg-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  aria-label="Trang sau"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
