"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveSiteSettingsAction } from "@/app/admin/actions";
import type { SiteSettings } from "@/types/database";

export function SettingsForm({ initial }: { initial: SiteSettings }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [form, setForm] = useState({
    company_name: initial.company_name,
    hotline: initial.hotline,
    zalo_phone: initial.zalo_phone,
    messenger_url: initial.messenger_url,
    address: initial.address,
    working_hours: initial.working_hours,
    google_maps_url: initial.google_maps_url ?? "",
  });
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await saveSiteSettingsAction(form);
      setFeedback({ type: res.ok ? "success" : "error", text: res.message });
      if (res.ok) router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-2xl">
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

      <div className="bg-white border border-hair rounded-xl p-5 space-y-4">
        <div className="space-y-1">
          <label className="block text-xs font-medium text-charcoal">
            Tên thương hiệu / Kho sỉ
          </label>
          <input
            type="text"
            required
            value={form.company_name}
            onChange={(e) =>
              setForm((p) => ({ ...p, company_name: e.target.value }))
            }
            className="w-full px-3 py-2 text-sm rounded-lg border border-hair bg-porcelain focus:outline-none focus:border-sage"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-charcoal">
              Số Hotline hiển thị
            </label>
            <input
              type="text"
              required
              value={form.hotline}
              onChange={(e) =>
                setForm((p) => ({ ...p, hotline: e.target.value }))
              }
              className="w-full px-3 py-2 text-sm rounded-lg border border-hair bg-porcelain tabular-nums focus:outline-none focus:border-sage"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-charcoal">
              Số điện thoại Zalo nhận báo giá
            </label>
            <input
              type="text"
              required
              value={form.zalo_phone}
              onChange={(e) =>
                setForm((p) => ({ ...p, zalo_phone: e.target.value }))
              }
              className="w-full px-3 py-2 text-sm rounded-lg border border-hair bg-porcelain tabular-nums focus:outline-none focus:border-sage"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium text-charcoal">
            Đường dẫn Messenger (để trống nếu không dùng)
          </label>
          <input
            type="url"
            value={form.messenger_url}
            onChange={(e) =>
              setForm((p) => ({ ...p, messenger_url: e.target.value }))
            }
            placeholder="https://m.me/phucanhouse"
            className="w-full px-3 py-2 text-sm rounded-lg border border-hair bg-porcelain focus:outline-none focus:border-sage"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium text-charcoal">
            Địa chỉ kho hàng
          </label>
          <input
            type="text"
            value={form.address}
            onChange={(e) =>
              setForm((p) => ({ ...p, address: e.target.value }))
            }
            className="w-full px-3 py-2 text-sm rounded-lg border border-hair bg-porcelain focus:outline-none focus:border-sage"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium text-charcoal">
            Giờ làm việc
          </label>
          <input
            type="text"
            value={form.working_hours}
            onChange={(e) =>
              setForm((p) => ({ ...p, working_hours: e.target.value }))
            }
            className="w-full px-3 py-2 text-sm rounded-lg border border-hair bg-porcelain focus:outline-none focus:border-sage"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium text-charcoal">
            Link Google Maps kho hàng (tùy chọn — để trống sẽ tự tìm theo địa chỉ kho)
          </label>
          <input
            type="url"
            value={form.google_maps_url}
            onChange={(e) =>
              setForm((p) => ({ ...p, google_maps_url: e.target.value }))
            }
            placeholder="https://maps.app.goo.gl/... hoặc link nhúng Google Maps"
            className="w-full px-3 py-2 text-sm rounded-lg border border-hair bg-porcelain focus:outline-none focus:border-sage"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="px-5 py-2.5 rounded-lg bg-sage hover:bg-sage-hover disabled:opacity-60 text-white text-sm font-medium cursor-pointer"
      >
        {isPending ? "Đang lưu..." : "Lưu thông tin liên hệ"}
      </button>
    </form>
  );
}
