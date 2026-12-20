"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAuthenticatedAdmin } from "@/lib/supabase/server";
import { slugifyVietnamese } from "@/lib/format";
import {
  productFormSchema,
  type ProductFormInput,
  type ValidatedExcelRow,
} from "@/lib/validations/product";

export interface ActionResult<T = undefined> {
  ok: boolean;
  message: string;
  data?: T;
}

async function requireAdmin() {
  const { supabase, user, isAdmin } = await getAuthenticatedAdmin();
  if (!supabase) {
    throw new Error("Chưa cấu hình Supabase trong .env.local.");
  }
  if (!user || !isAdmin) {
    throw new Error("Tài khoản chưa được cấp quyền quản trị (admin_users).");
  }
  return { supabase, user };
}

export async function signOutAdmin() {
  const { supabase } = await getAuthenticatedAdmin();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}

export async function saveProductAction(
  input: ProductFormInput,
  productId?: string
): Promise<ActionResult<{ id: string }>> {
  try {
    const { supabase } = await requireAdmin();
    const parsed = productFormSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        message: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ.",
      };
    }

    const v = parsed.data;
    const baseSlug = slugifyVietnamese(`${v.name}-${v.sku}`) || slugifyVietnamese(v.sku);

    const payload = {
      sku: v.sku.trim().toUpperCase(),
      name: v.name.trim(),
      slug: baseSlug,
      category_id: v.category_id || null,
      wholesale_price: v.wholesale_price ?? null,
      retail_price: v.retail_price ?? null,
      moq: v.moq,
      unit: v.unit.trim(),
      packing_spec: v.packing_spec || null,
      short_description: v.short_description || null,
      description: v.description || null,
      specs: v.specs,
      thumbnail_url: v.thumbnail_url || v.gallery_urls[0] || null,
      gallery_urls: v.gallery_urls,
      status: v.status,
    };

    if (productId) {
      const { data, error } = await supabase
        .from("products")
        .update(payload)
        .eq("id", productId)
        .select("id")
        .single();

      if (error) {
        return {
          ok: false,
          message:
            error.code === "23505"
              ? `Mã SKU "${payload.sku}" hoặc đường dẫn đã tồn tại.`
              : `Không thể cập nhật sản phẩm: ${error.message}`,
        };
      }

      revalidatePath("/");
      revalidatePath("/san-pham");
      revalidatePath("/admin");
      revalidatePath("/admin/products");
      return { ok: true, message: "Đã lưu thay đổi sản phẩm.", data: { id: data.id } };
    }

    const { data, error } = await supabase
      .from("products")
      .insert(payload)
      .select("id")
      .single();

    if (error) {
      return {
        ok: false,
        message:
          error.code === "23505"
            ? `Mã SKU "${payload.sku}" đã tồn tại trong kho.`
            : `Không thể tạo sản phẩm: ${error.message}`,
      };
    }

    revalidatePath("/");
    revalidatePath("/san-pham");
    revalidatePath("/admin");
    revalidatePath("/admin/products");
    return { ok: true, message: "Đã tạo sản phẩm mới.", data: { id: data.id } };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Đã xảy ra lỗi không xác định.",
    };
  }
}

export async function deleteProductAction(productId: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase.from("products").delete().eq("id", productId);
    if (error) {
      return { ok: false, message: `Không thể xóa sản phẩm: ${error.message}` };
    }
    revalidatePath("/");
    revalidatePath("/san-pham");
    revalidatePath("/admin");
    revalidatePath("/admin/products");
    return { ok: true, message: "Đã xóa sản phẩm." };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Lỗi khi xóa sản phẩm.",
    };
  }
}

export async function toggleProductStatusAction(
  productId: string,
  nextStatus: "active" | "hidden"
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase
      .from("products")
      .update({ status: nextStatus })
      .eq("id", productId);

    if (error) {
      return { ok: false, message: `Không thể đổi trạng thái: ${error.message}` };
    }

    revalidatePath("/");
    revalidatePath("/san-pham");
    revalidatePath("/admin");
    revalidatePath("/admin/products");
    return {
      ok: true,
      message: nextStatus === "active" ? "Đã hiển thị sản phẩm." : "Đã tạm ẩn sản phẩm.",
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Lỗi cập nhật trạng thái.",
    };
  }
}

export async function importExcelProductsAction(
  rows: ValidatedExcelRow[],
  duplicateMode: "skip" | "update"
): Promise<
  ActionResult<{ inserted: number; updated: number; skipped: number }>
> {
  try {
    const { supabase } = await requireAdmin();
    if (!rows.length) {
      return { ok: false, message: "Không có dòng hợp lệ nào để nhập." };
    }

    // 1. Load existing categories and create any missing categories by name
    const { data: existingCats } = await supabase
      .from("categories")
      .select("id, name, slug");

    const catBySlug = new Map<string, string>();
    (existingCats ?? []).forEach((c) => {
      catBySlug.set(c.slug, c.id);
    });

    const uniqueNewCategoryNames = new Map<string, string>();
    rows.forEach((row) => {
      if (row.category) {
        const slug = slugifyVietnamese(row.category);
        if (slug && !catBySlug.has(slug)) {
          uniqueNewCategoryNames.set(slug, row.category.trim());
        }
      }
    });

    if (uniqueNewCategoryNames.size > 0) {
      const toInsertCats = Array.from(uniqueNewCategoryNames.entries()).map(
        ([slug, name], idx) => ({
          name,
          slug,
          sort_order: (existingCats?.length ?? 0) + idx + 1,
        })
      );

      const { data: createdCats, error: catErr } = await supabase
        .from("categories")
        .upsert(toInsertCats, { onConflict: "slug" })
        .select("id, slug");

      if (catErr) {
        return {
          ok: false,
          message: `Lỗi khi tạo danh mục mới từ Excel: ${catErr.message}`,
        };
      }

      (createdCats ?? []).forEach((c) => {
        catBySlug.set(c.slug, c.id);
      });
    }

    // 2. Check existing SKUs
    const normalizedSkus = rows.map((r) => r.sku.trim().toUpperCase());
    const { data: existingProds } = await supabase
      .from("products")
      .select("sku")
      .in("sku", normalizedSkus);

    const existingSkuSet = new Set(
      (existingProds ?? []).map((p) => String(p.sku).toUpperCase())
    );

    let inserted = 0;
    let updated = 0;
    let skipped = 0;

    const payloads = rows
      .filter((row) => {
        const sku = row.sku.trim().toUpperCase();
        const exists = existingSkuSet.has(sku);
        if (exists && duplicateMode === "skip") {
          skipped += 1;
          return false;
        }
        if (exists) {
          updated += 1;
        } else {
          inserted += 1;
        }
        return true;
      })
      .map((row) => {
        const sku = row.sku.trim().toUpperCase();
        const catSlug = row.category ? slugifyVietnamese(row.category) : "";
        const category_id = catSlug ? (catBySlug.get(catSlug) ?? null) : null;

        return {
          sku,
          name: row.name.trim(),
          slug: slugifyVietnamese(`${row.name}-${sku}`) || slugifyVietnamese(sku),
          category_id,
          wholesale_price: row.wholesale_price,
          retail_price: row.retail_price,
          moq: row.moq,
          unit: row.unit.trim() || "Cái",
          packing_spec: row.packing_spec,
          short_description: row.short_description,
          description: row.description,
          specs: row.specs,
          thumbnail_url: row.image_urls[0] ?? null,
          gallery_urls: row.image_urls,
          status: row.status,
        };
      });

    if (payloads.length > 0) {
      const { error } = await supabase
        .from("products")
        .upsert(payloads, { onConflict: "sku" });

      if (error) {
        return {
          ok: false,
          message: `Lỗi khi lưu dữ liệu Excel vào kho: ${error.message}`,
        };
      }
    }

    revalidatePath("/");
    revalidatePath("/san-pham");
    revalidatePath("/admin");
    revalidatePath("/admin/products");
    revalidatePath("/admin/categories");

    return {
      ok: true,
      message: `Hoàn tất nhập Excel: thêm mới ${inserted}, cập nhật ${updated}, bỏ qua ${skipped}.`,
      data: { inserted, updated, skipped },
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Lỗi khi nhập Excel.",
    };
  }
}

export async function createCategoryAction(
  name: string,
  sortOrder: number
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdmin();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      return { ok: false, message: "Tên danh mục tối thiểu 2 ký tự." };
    }
    const slug = slugifyVietnamese(trimmed);
    const { error } = await supabase
      .from("categories")
      .insert({ name: trimmed, slug, sort_order: sortOrder });

    if (error) {
      return {
        ok: false,
        message:
          error.code === "23505"
            ? "Danh mục này đã tồn tại."
            : `Không thể thêm danh mục: ${error.message}`,
      };
    }

    revalidatePath("/");
    revalidatePath("/san-pham");
    revalidatePath("/admin/products");
    revalidatePath("/admin/categories");
    return { ok: true, message: "Đã thêm danh mục mới." };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Lỗi thêm danh mục.",
    };
  }
}

export async function updateCategoryAction(
  id: string,
  name: string,
  sortOrder: number
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdmin();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      return { ok: false, message: "Tên danh mục tối thiểu 2 ký tự." };
    }
    const slug = slugifyVietnamese(trimmed);
    const { error } = await supabase
      .from("categories")
      .update({ name: trimmed, slug, sort_order: sortOrder })
      .eq("id", id);

    if (error) {
      return {
        ok: false,
        message:
          error.code === "23505"
            ? "Tên hoặc đường dẫn danh mục này đã tồn tại."
            : `Không thể cập nhật danh mục: ${error.message}`,
      };
    }

    revalidatePath("/");
    revalidatePath("/san-pham");
    revalidatePath("/admin/products");
    revalidatePath("/admin/categories");
    return { ok: true, message: "Đã cập nhật thông tin danh mục." };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Lỗi cập nhật danh mục.",
    };
  }
}

export async function deleteCategoryAction(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) {
      return { ok: false, message: `Không thể xóa danh mục: ${error.message}` };
    }
    revalidatePath("/");
    revalidatePath("/san-pham");
    revalidatePath("/admin/products");
    revalidatePath("/admin/categories");
    return { ok: true, message: "Đã xóa danh mục." };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Lỗi xóa danh mục.",
    };
  }
}

export async function saveSiteSettingsAction(input: {
  company_name: string;
  hotline: string;
  zalo_phone: string;
  messenger_url: string;
  address: string;
  working_hours: string;
  google_maps_url?: string;
}): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdmin();
    const basePayload = {
      id: 1,
      company_name: input.company_name.trim() || "PhucAnHouse",
      hotline: input.hotline.trim(),
      zalo_phone: input.zalo_phone.trim(),
      messenger_url: input.messenger_url.trim(),
      address: input.address.trim(),
      working_hours: input.working_hours.trim(),
    };
    const mapsUrl = (input.google_maps_url ?? "").trim();

    const { error } = await supabase
      .from("site_settings")
      .upsert({ ...basePayload, google_maps_url: mapsUrl }, { onConflict: "id" });

    if (error) {
      // Fallback if 002_add_google_maps_url.sql has not been applied yet
      if (error.message.includes("google_maps_url")) {
        const { error: fallbackErr } = await supabase
          .from("site_settings")
          .upsert(basePayload, { onConflict: "id" });
        if (fallbackErr) {
          return {
            ok: false,
            message: `Không thể lưu cấu hình: ${fallbackErr.message}`,
          };
        }
        revalidatePath("/");
        revalidatePath("/san-pham");
        revalidatePath("/admin/settings");
        return {
          ok: true,
          message:
            "Đã lưu thông tin liên hệ (riêng link Google Maps cần chạy thêm file 002_add_google_maps_url.sql trong Supabase SQL Editor).",
        };
      }
      return { ok: false, message: `Không thể lưu cấu hình: ${error.message}` };
    }

    revalidatePath("/", "layout");
    revalidatePath("/");
    revalidatePath("/san-pham");
    revalidatePath("/admin/settings");
    return { ok: true, message: "Đã lưu thông tin liên hệ." };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Lỗi lưu cấu hình.",
    };
  }
}

export async function bulkUpdateProductCategoryAction(
  productIds: string[],
  categoryId: string | null
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdmin();
    if (!productIds.length) {
      return { ok: false, message: "Chưa chọn sản phẩm nào." };
    }

    const { error } = await supabase
      .from("products")
      .update({ category_id: categoryId || null })
      .in("id", productIds);

    if (error) {
      return {
        ok: false,
        message: `Không thể chuyển danh mục hàng loạt: ${error.message}`,
      };
    }

    revalidatePath("/");
    revalidatePath("/san-pham");
    revalidatePath("/admin");
    revalidatePath("/admin/products");
    return {
      ok: true,
      message: `Đã cập nhật danh mục cho ${productIds.length} sản phẩm.`,
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "Lỗi cập nhật danh mục hàng loạt.",
    };
  }
}

export async function bulkUpdateProductStatusAction(
  productIds: string[],
  nextStatus: "active" | "hidden"
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdmin();
    if (!productIds.length) {
      return { ok: false, message: "Chưa chọn sản phẩm nào." };
    }

    const { error } = await supabase
      .from("products")
      .update({ status: nextStatus })
      .in("id", productIds);

    if (error) {
      return {
        ok: false,
        message: `Không thể cập nhật trạng thái hàng loạt: ${error.message}`,
      };
    }

    revalidatePath("/");
    revalidatePath("/san-pham");
    revalidatePath("/admin");
    revalidatePath("/admin/products");
    return {
      ok: true,
      message:
        nextStatus === "active"
          ? `Đã hiển thị ${productIds.length} sản phẩm.`
          : `Đã tạm ẩn ${productIds.length} sản phẩm.`,
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error
          ? err.message
          : "Lỗi cập nhật trạng thái hàng loạt.",
    };
  }
}

export async function bulkDeleteProductsAction(
  productIds: string[]
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdmin();
    if (!productIds.length) {
      return { ok: false, message: "Chưa chọn sản phẩm nào." };
    }

    const { error } = await supabase
      .from("products")
      .delete()
      .in("id", productIds);

    if (error) {
      return {
        ok: false,
        message: `Không thể xóa hàng loạt: ${error.message}`,
      };
    }

    revalidatePath("/");
    revalidatePath("/san-pham");
    revalidatePath("/admin");
    revalidatePath("/admin/products");
    return {
      ok: true,
      message: `Đã xóa vĩnh viễn ${productIds.length} sản phẩm.`,
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Lỗi xóa hàng loạt.",
    };
  }
}
