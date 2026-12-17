"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Pencil, Trash2 } from "lucide-react";
import {
  deleteProductAction,
  toggleProductStatusAction,
} from "@/app/admin/actions";

interface ProductRowActionsProps {
  id: string;
  name: string;
  status: "active" | "hidden";
}

export function ProductRowActions({
  id,
  name,
  status,
}: ProductRowActionsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleToggle() {
    startTransition(async () => {
      await toggleProductStatusAction(
        id,
        status === "active" ? "hidden" : "active"
      );
      router.refresh();
    });
  }

  function handleDelete() {
    if (!window.confirm(`Xác nhận xóa vĩnh viễn sản phẩm "${name}"?`)) {
      return;
    }
    startTransition(async () => {
      await deleteProductAction(id);
      router.refresh();
    });
  }

  return (
    <div className="inline-flex items-center gap-1.5">
      <button
        type="button"
        disabled={isPending}
        onClick={handleToggle}
        title={status === "active" ? "Tạm ẩn sản phẩm" : "Hiển thị lại"}
        className="p-1.5 rounded-md border border-hair bg-white hover:border-sage text-muted hover:text-charcoal cursor-pointer"
      >
        {status === "active" ? (
          <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
        ) : (
          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
        )}
      </button>
      <Link
        href={`/admin/products/${id}/edit`}
        title="Chỉnh sửa"
        className="p-1.5 rounded-md border border-hair bg-white hover:border-sage text-muted hover:text-charcoal"
      >
        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
      </Link>
      <button
        type="button"
        disabled={isPending}
        onClick={handleDelete}
        title="Xóa sản phẩm"
        className="p-1.5 rounded-md border border-hair bg-white hover:border-[#B42318] text-muted hover:text-[#B42318] cursor-pointer"
      >
        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
