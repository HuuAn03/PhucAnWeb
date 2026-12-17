import { getSiteSettings } from "@/lib/data/storefront";
import { SettingsForm } from "@/components/admin/SettingsForm";

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();

  return (
    <div className="space-y-6">
      <div className="space-y-1 border-b border-hair pb-4">
        <h1 className="text-2xl font-semibold text-charcoal">
          Thông tin liên hệ & Kho sỉ
        </h1>
        <p className="text-sm text-muted">
          Cập nhật số Hotline, Zalo và Messenger dùng cho các nút liên hệ nhanh
          trên trang sản phẩm.
        </p>
      </div>

      <SettingsForm initial={settings} />
    </div>
  );
}
