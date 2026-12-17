import Link from "next/link";
import { getCategories } from "@/lib/data/storefront";
import { ProductForm } from "@/components/admin/ProductForm";

export default async function NewProductPage() {
  const categories = await getCategories();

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
          Thêm sản phẩm mới
        </h1>
      </div>

      <ProductForm categories={categories} />
    </div>
  );
}
