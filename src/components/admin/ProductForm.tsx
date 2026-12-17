"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { saveProductAction } from "@/app/admin/actions";
import type { Category, Product, ProductSpec } from "@/types/database";

interface ProductFormProps {
  categories: Category[];
  initialProduct?: Product | null;
}

export function ProductForm({ categories, initialProduct }: ProductFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [sku, setSku] = useState(initialProduct?.sku ?? "");
  const [name, setName] = useState(initialProduct?.name ?? "");
  const [categoryId, setCategoryId] = useState(
    initialProduct?.category_id ?? ""
  );
  const [wholesalePrice, setWholesalePrice] = useState(
    initialProduct?.wholesale_price !== null &&
      initialProduct?.wholesale_price !== undefined
      ? String(initialProduct.wholesale_price)
      : ""
  );
  const [retailPrice, setRetailPrice] = useState(
    initialProduct?.retail_price !== null &&
      initialProduct?.retail_price !== undefined
      ? String(initialProduct.retail_price)
      : ""
  );
  const [moq, setMoq] = useState(String(initialProduct?.moq ?? 10));
  const [unit, setUnit] = useState(initialProduct?.unit ?? "Cái");
  const [packingSpec, setPackingSpec] = useState(
    initialProduct?.packing_spec ?? ""
  );
  const [shortDescription, setShortDescription] = useState(
    initialProduct?.short_description ?? ""
  );
  const [description, setDescription] = useState(
    initialProduct?.description ?? ""
  );
  const [status, setStatus] = useState<"active" | "hidden">(
    initialProduct?.status ?? "active"
  );
  const [specs, setSpecs] = useState<ProductSpec[]>(
    initialProduct?.specs?.length
      ? initialProduct.specs
      : [{ label: "Chất liệu", value: "" }]
  );
  const [galleryUrls, setGalleryUrls] = useState<string[]>(
    initialProduct?.gallery_urls?.length
      ? initialProduct.gallery_urls
      : initialProduct?.thumbnail_url
        ? [initialProduct.thumbnail_url]
        : []
  );
  const [manualImageUrl, setManualImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setFeedback(null);

    try {
      const supabase = createClient();
      const uploaded: string[] = [];

      for (const file of Array.from(files)) {
        const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
        const safeSku = (sku || "product")
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "-");
        const path = `products/${safeSku}-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 7)}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from("product-images")
          .upload(path, file, { upsert: true });

        if (uploadError) {
          throw new Error(uploadError.message);
        }

        const {
          data: { publicUrl },
        } = supabase.storage.from("product-images").getPublicUrl(path);
        uploaded.push(publicUrl);
      }

      setGalleryUrls((prev) => [...prev, ...uploaded]);
      setFeedback({
        type: "success",
        text: `Đã tải lên ${uploaded.length} ảnh lên Supabase Storage.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? `Tải ảnh thất bại: ${err.message}`
            : "Không thể tải ảnh lên.",
      });
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function addManualImage() {
    const trimmed = manualImageUrl.trim();
    if (!/^https?:\/\//i.test(trimmed)) {
      setFeedback({
        type: "error",
        text: "Đường dẫn ảnh phải bắt đầu bằng http:// hoặc https://",
      });
      return;
    }
    setGalleryUrls((prev) => [...prev, trimmed]);
    setManualImageUrl("");
    setFeedback(null);
  }

  function removeImage(idx: number) {
    setGalleryUrls((prev) => prev.filter((_, i) => i !== idx));
  }

  function setAsThumbnail(idx: number) {
    setGalleryUrls((prev) => {
      const copy = [...prev];
      const [picked] = copy.splice(idx, 1);
      return [picked, ...copy];
    });
  }

  function updateSpec(idx: number, field: "label" | "value", val: string) {
    setSpecs((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: val } : item))
    );
  }

  function addSpecRow() {
    setSpecs((prev) => [...prev, { label: "", value: "" }]);
  }

  function removeSpecRow(idx: number) {
    setSpecs((prev) => prev.filter((_, i) => i !== idx));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    const cleanedSpecs = specs
      .map((s) => ({ label: s.label.trim(), value: s.value.trim() }))
      .filter((s) => s.label && s.value);

    const parsedWholesale =
      wholesalePrice.trim() === "" ? null : Number(wholesalePrice);
    const parsedRetail = retailPrice.trim() === "" ? null : Number(retailPrice);
    const parsedMoq = Number(moq);

    startTransition(async () => {
      const res = await saveProductAction(
        {
          sku,
          name,
          category_id: categoryId || null,
          wholesale_price: Number.isFinite(parsedWholesale)
            ? parsedWholesale
            : null,
          retail_price: Number.isFinite(parsedRetail) ? parsedRetail : null,
          moq: Number.isFinite(parsedMoq) ? parsedMoq : 1,
          unit,
          packing_spec: packingSpec || null,
          short_description: shortDescription || null,
          description: description || null,
          specs: cleanedSpecs,
          thumbnail_url: galleryUrls[0] ?? null,
          gallery_urls: galleryUrls,
          status,
        },
        initialProduct?.id
      );

      if (!res.ok) {
        setFeedback({ type: "error", text: res.message });
        return;
      }

      router.push("/admin/products");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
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

      {/* Basic Info */}
      <section className="bg-white border border-hair rounded-xl p-5 space-y-4">
        <h2 className="text-base font-semibold text-charcoal">
          Thông tin cơ bản & báo giá sỉ
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
          <div className="sm:col-span-4 space-y-1">
            <label className="block text-xs font-medium text-charcoal">
              Mã SKU *
            </label>
            <input
              type="text"
              required
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder="VD: PAH-NB01"
              className="w-full px-3 py-2 text-sm rounded-lg border border-hair bg-porcelain focus:outline-none focus:border-sage tabular-nums"
            />
          </div>

          <div className="sm:col-span-8 space-y-1">
            <label className="block text-xs font-medium text-charcoal">
              Tên sản phẩm *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="VD: Bộ nồi Inox 304 đáy 3 lớp nắp kính"
              className="w-full px-3 py-2 text-sm rounded-lg border border-hair bg-porcelain focus:outline-none focus:border-sage"
            />
          </div>

          <div className="sm:col-span-4 space-y-1">
            <label className="block text-xs font-medium text-charcoal">
              Danh mục
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-hair bg-porcelain focus:outline-none focus:border-sage"
            >
              <option value="">-- Chọn danh mục --</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-4 space-y-1">
            <label className="block text-xs font-medium text-charcoal">
              Giá sỉ (VNĐ — để trống thành Liên hệ)
            </label>
            <input
              type="number"
              min={0}
              step={1000}
              value={wholesalePrice}
              onChange={(e) => setWholesalePrice(e.target.value)}
              placeholder="VD: 145000"
              className="w-full px-3 py-2 text-sm rounded-lg border border-hair bg-porcelain focus:outline-none focus:border-sage tabular-nums"
            />
          </div>

          <div className="sm:col-span-4 space-y-1">
            <label className="block text-xs font-medium text-charcoal">
              Giá lẻ tham khảo (tùy chọn)
            </label>
            <input
              type="number"
              min={0}
              step={1000}
              value={retailPrice}
              onChange={(e) => setRetailPrice(e.target.value)}
              placeholder="VD: 220000"
              className="w-full px-3 py-2 text-sm rounded-lg border border-hair bg-porcelain focus:outline-none focus:border-sage tabular-nums"
            />
          </div>

          <div className="sm:col-span-3 space-y-1">
            <label className="block text-xs font-medium text-charcoal">
              MOQ tối thiểu *
            </label>
            <input
              type="number"
              required
              min={1}
              value={moq}
              onChange={(e) => setMoq(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-hair bg-porcelain focus:outline-none focus:border-sage tabular-nums"
            />
          </div>

          <div className="sm:col-span-3 space-y-1">
            <label className="block text-xs font-medium text-charcoal">
              Đơn vị tính *
            </label>
            <input
              type="text"
              required
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="Cái / Bộ / Hộp"
              className="w-full px-3 py-2 text-sm rounded-lg border border-hair bg-porcelain focus:outline-none focus:border-sage"
            />
          </div>

          <div className="sm:col-span-6 space-y-1">
            <label className="block text-xs font-medium text-charcoal">
              Quy cách đóng thùng
            </label>
            <input
              type="text"
              value={packingSpec}
              onChange={(e) => setPackingSpec(e.target.value)}
              placeholder="VD: 24 hộp / thùng carton"
              className="w-full px-3 py-2 text-sm rounded-lg border border-hair bg-porcelain focus:outline-none focus:border-sage"
            />
          </div>

          <div className="sm:col-span-12 space-y-1">
            <label className="block text-xs font-medium text-charcoal">
              Mô tả ngắn (hiển thị đầu trang chi tiết)
            </label>
            <input
              type="text"
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="1–2 câu tóm tắt điểm mạnh của sản phẩm..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-hair bg-porcelain focus:outline-none focus:border-sage"
            />
          </div>

          <div className="sm:col-span-12 space-y-1">
            <label className="block text-xs font-medium text-charcoal">
              Mô tả chi tiết
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Thông tin chi tiết về công dụng, chính sách sỉ, bảo hành..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-hair bg-porcelain focus:outline-none focus:border-sage"
            />
          </div>

          <div className="sm:col-span-4 space-y-1">
            <label className="block text-xs font-medium text-charcoal">
              Trạng thái hiển thị
            </label>
            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as "active" | "hidden")
              }
              className="w-full px-3 py-2 text-sm rounded-lg border border-hair bg-porcelain focus:outline-none focus:border-sage"
            >
              <option value="active">Đang hiển thị cho khách</option>
              <option value="hidden">Tạm ẩn khỏi website</option>
            </select>
          </div>
        </div>
      </section>

      {/* Images */}
      <section className="bg-white border border-hair rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-charcoal">
              Hình ảnh sản phẩm
            </h2>
            <p className="text-xs text-muted">
              Ảnh đầu tiên sẽ làm ảnh đại diện trên danh mục.
            </p>
          </div>

          <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-linen border border-hair hover:border-sage text-sm font-medium text-charcoal cursor-pointer">
            <Upload className="w-4 h-4 text-sage" aria-hidden="true" />
            <span>{uploading ? "Đang tải lên..." : "Tải ảnh từ máy"}</span>
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={uploading}
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>

        <div className="flex gap-2">
          <input
            type="url"
            value={manualImageUrl}
            onChange={(e) => setManualImageUrl(e.target.value)}
            placeholder="Hoặc dán đường dẫn ảnh https://..."
            className="flex-1 px-3 py-2 text-sm rounded-lg border border-hair bg-porcelain focus:outline-none focus:border-sage"
          />
          <button
            type="button"
            onClick={addManualImage}
            className="px-4 py-2 rounded-lg bg-linen border border-hair hover:border-sage text-sm font-medium text-charcoal cursor-pointer"
          >
            Thêm link
          </button>
        </div>

        {galleryUrls.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            {galleryUrls.map((url, idx) => (
              <div
                key={`${url}-${idx}`}
                className="border border-hair rounded-lg overflow-hidden bg-linen flex flex-col"
              >
                <div className="aspect-[4/3] relative">
                  <img
                    src={url}
                    alt={`Ảnh ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  {idx === 0 && (
                    <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded bg-sage text-white text-[11px] font-medium">
                      Ảnh chính
                    </span>
                  )}
                </div>
                <div className="p-2 flex items-center justify-between gap-1 text-xs bg-white border-t border-hair">
                  {idx > 0 ? (
                    <button
                      type="button"
                      onClick={() => setAsThumbnail(idx)}
                      className="text-sage hover:underline cursor-pointer"
                    >
                      Đặt làm chính
                    </button>
                  ) : (
                    <span className="text-muted">Đại diện</span>
                  )}
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="text-[#B42318] hover:underline cursor-pointer"
                  >
                    Xóa
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Specs */}
      <section className="bg-white border border-hair rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-charcoal">
              Bảng thông số kỹ thuật
            </h2>
            <p className="text-xs text-muted">
              Ví dụ: Chất liệu, Kích thước, Dung tích, Xuất xứ...
            </p>
          </div>
          <button
            type="button"
            onClick={addSpecRow}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-linen border border-hair hover:border-sage text-xs font-medium text-charcoal cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Thêm dòng
          </button>
        </div>

        <div className="space-y-2.5">
          {specs.map((spec, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2.5 items-center">
              <input
                type="text"
                value={spec.label}
                onChange={(e) => updateSpec(idx, "label", e.target.value)}
                placeholder="Tên thông số (VD: Chất liệu)"
                className="col-span-5 px-3 py-2 text-sm rounded-lg border border-hair bg-porcelain focus:outline-none focus:border-sage"
              />
              <input
                type="text"
                value={spec.value}
                onChange={(e) => updateSpec(idx, "value", e.target.value)}
                placeholder="Giá trị (VD: Inox 304)"
                className="col-span-6 px-3 py-2 text-sm rounded-lg border border-hair bg-porcelain focus:outline-none focus:border-sage"
              />
              <button
                type="button"
                onClick={() => removeSpecRow(idx)}
                className="col-span-1 inline-flex items-center justify-center p-2 text-muted hover:text-[#B42318] cursor-pointer"
                aria-label="Xóa dòng thông số"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </section>

      <div className="flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={() => router.push("/admin/products")}
          className="px-4 py-2.5 rounded-lg bg-white border border-hair text-sm font-medium text-muted hover:text-charcoal cursor-pointer"
        >
          Hủy
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="px-5 py-2.5 rounded-lg bg-sage hover:bg-sage-hover disabled:opacity-60 text-white text-sm font-medium cursor-pointer"
        >
          {isPending
            ? "Đang lưu..."
            : initialProduct
              ? "Lưu thay đổi"
              : "Tạo sản phẩm"}
        </button>
      </div>
    </form>
  );
}
