import Link from "next/link";
import { notFound } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getCategories } from "@/lib/data/storefront";
import { ProductForm } from "@/components/admin/ProductForm";
import type { Product, ProductSpec } from "@/types/database";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const [{ data: rawProduct }, categories] = await Promise.all([
    supabase.from("products").select("*").eq("id", id).maybeSingle(),
    getCategories(),
  ]);

  if (!rawProduct) {
    notFound();
  }

  const product: Product = {
    id: String(rawProduct.id),
    sku: String(rawProduct.sku),
    name: String(rawProduct.name),
    slug: String(rawProduct.slug),
    category_id: rawProduct.category_id ? String(rawProduct.category_id) : null,
    wholesale_price:
      rawProduct.wholesale_price !== null
        ? Number(rawProduct.wholesale_price)
        : null,
    retail_price:
      rawProduct.retail_price !== null ? Number(rawProduct.retail_price) : null,
    moq: Number(rawProduct.moq ?? 1),
    unit: String(rawProduct.unit ?? "Cái"),
    packing_spec: rawProduct.packing_spec ? String(rawProduct.packing_spec) : null,
    short_description: rawProduct.short_description
      ? String(rawProduct.short_description)
      : null,
    description: rawProduct.description ? String(rawProduct.description) : null,
    specs: Array.isArray(rawProduct.specs)
      ? (rawProduct.specs as ProductSpec[])
      : [],
    thumbnail_url: rawProduct.thumbnail_url
      ? String(rawProduct.thumbnail_url)
      : null,
    gallery_urls: Array.isArray(rawProduct.gallery_urls)
      ? rawProduct.gallery_urls.map(String)
      : [],
    status: rawProduct.status === "hidden" ? "hidden" : "active",
    created_at: String(rawProduct.created_at),
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1 border-b border-hair pb-4">
        <Link
          href="/admin/products"
          className="text-xs text-muted hover:text-charcoal"
        >
          Quay lại danh sách sản phẩm
        </Link>
        <h1 className="text-2xl font-semibold text-charcoal">
          Chỉnh sửa sản phẩm ({product.sku})
        </h1>
      </div>

      <ProductForm categories={categories} initialProduct={product} />
    </div>
  );
}
