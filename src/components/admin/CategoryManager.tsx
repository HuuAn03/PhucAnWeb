"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { createCategoryAction, deleteCategoryAction } from "@/app/admin/actions";
import type { Category } from "@/types/database";

export function CategoryManager({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [sortOrder, setSortOrder] = useState(String(categories.length + 1));
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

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

  function handleDelete(id: string, catName: string) {
    if (
      !window.confirm(
        `Xóa danh mục "${catName}"? Các sản phẩm thuộc danh mục này vẫn được giữ nguyên.`
      )
    ) {
      return;
    }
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
    <div className="space-y-6 max-w-3xl">
      {feedback && (
        <div
          className={`rounded-xl px-4 py-3 text-sm border ${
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
        className="bg-white border border-hair rounded-xl p-4 flex flex-col sm:flex-row gap-3 items-end"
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
            className="w-full px-3 py-2 text-sm rounded-lg border border-hair bg-porcelain focus:outline-none focus:border-sage"
          />
        </div>
        <div className="w-full sm:w-28 space-y-1">
          <label className="block text-xs font-medium text-charcoal">
            Thứ tự
          </label>
          <input
            type="number"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-hair bg-porcelain tabular-nums focus:outline-none focus:border-sage"
          />
        </div>
        <button
          type="submit"
          disabled={isPending}
          className="w-full sm:w-auto px-4 py-2 rounded-lg bg-sage hover:bg-sage-hover disabled:opacity-60 text-white text-sm font-medium cursor-pointer"
        >
          Thêm danh mục
        </button>
      </form>

      <div className="bg-white border border-hair rounded-xl overflow-hidden">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="bg-linen border-b border-hair text-xs text-muted">
              <th className="py-2.5 px-4 font-medium">Thứ tự</th>
              <th className="py-2.5 px-4 font-medium">Tên danh mục</th>
              <th className="py-2.5 px-4 font-medium">Đường dẫn (slug)</th>
              <th className="py-2.5 px-4 font-medium text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hair">
            {categories.map((cat) => (
              <tr key={cat.id}>
                <td className="py-3 px-4 tabular-nums text-muted">
                  {cat.sort_order}
                </td>
                <td className="py-3 px-4 font-medium text-charcoal">
                  {cat.name}
                </td>
                <td className="py-3 px-4 text-xs text-muted">{cat.slug}</td>
                <td className="py-3 px-4 text-right">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleDelete(cat.id, cat.name)}
                    className="inline-flex items-center gap-1 text-xs text-[#B42318] hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
