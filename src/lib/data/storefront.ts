import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  DEMO_CATEGORIES,
  DEMO_PRODUCTS,
  DEMO_SITE_SETTINGS,
} from "./demo-data";
import type {
  Category,
  ProductSpec,
  ProductWithCategory,
  SiteSettings,
} from "@/types/database";

export interface CatalogQueryParams {
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "newest" | "price-asc" | "price-desc";
  limit?: number;
  page?: number;
  pageSize?: number;
}

export interface PaginatedProductsResult {
  items: ProductWithCategory[];
  totalCount: number;
  page: number;
  pageSize: number;
}

function normalizeSpecs(raw: unknown): ProductSpec[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is { label: string; value: string } =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as Record<string, unknown>).label === "string" &&
        typeof (item as Record<string, unknown>).value === "string"
    )
    .map((item) => ({ label: item.label, value: item.value }));
}

function normalizeProductRow(row: Record<string, unknown>): ProductWithCategory {
  const rawCategory = row.categories as Category | Category[] | null | undefined;
  const category = Array.isArray(rawCategory)
    ? rawCategory[0] ?? null
    : rawCategory ?? null;

  return {
    id: String(row.id),
    sku: String(row.sku),
    name: String(row.name),
    slug: String(row.slug),
    category_id: row.category_id ? String(row.category_id) : null,
    category,
    wholesale_price:
      row.wholesale_price !== null && row.wholesale_price !== undefined
        ? Number(row.wholesale_price)
        : null,
    retail_price:
      row.retail_price !== null && row.retail_price !== undefined
        ? Number(row.retail_price)
        : null,
    moq: Number(row.moq ?? 1),
    unit: String(row.unit ?? "Cái"),
    packing_spec: row.packing_spec ? String(row.packing_spec) : null,
    short_description: row.short_description
      ? String(row.short_description)
      : null,
    description: row.description ? String(row.description) : null,
    specs: normalizeSpecs(row.specs),
    thumbnail_url: row.thumbnail_url ? String(row.thumbnail_url) : null,
    gallery_urls: Array.isArray(row.gallery_urls)
      ? row.gallery_urls.map(String)
      : [],
    status: row.status === "hidden" ? "hidden" : "active",
    created_at: String(row.created_at ?? new Date().toISOString()),
    updated_at: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return DEMO_SITE_SETTINGS;

  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error || !data) return DEMO_SITE_SETTINGS;
  return data as SiteSettings;
}

export async function getCategories(): Promise<Category[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return DEMO_CATEGORIES;

  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error || !data) return DEMO_CATEGORIES;
  return data as Category[];
}

export async function getActiveCategoryCounts(): Promise<{
  total: number;
  byCategoryId: Record<string, number>;
}> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    const byCategoryId: Record<string, number> = {};
    DEMO_PRODUCTS.forEach((p) => {
      if (p.category_id) {
        byCategoryId[p.category_id] = (byCategoryId[p.category_id] ?? 0) + 1;
      }
    });
    return { total: DEMO_PRODUCTS.length, byCategoryId };
  }

  const { data, error } = await supabase
    .from("products")
    .select("category_id")
    .eq("status", "active");

  if (error || !data) {
    return { total: 0, byCategoryId: {} };
  }

  const byCategoryId: Record<string, number> = {};
  data.forEach((row) => {
    if (row.category_id) {
      const cid = String(row.category_id);
      byCategoryId[cid] = (byCategoryId[cid] ?? 0) + 1;
    }
  });

  return { total: data.length, byCategoryId };
}

export async function getActiveProducts(
  params: CatalogQueryParams = {}
): Promise<ProductWithCategory[]> {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return filterDemoProducts(DEMO_PRODUCTS, params);
  }

  let query = supabase
    .from("products")
    .select("*, categories(*)")
    .eq("status", "active");

  if (params.q && params.q.trim()) {
    const term = params.q.trim().replace(/,/g, " ");
    query = query.or(`name.ilike.%${term}%,sku.ilike.%${term}%`);
  }

  if (params.category && params.category !== "all") {
    const { data: cat } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", params.category)
      .maybeSingle();
    if (cat?.id) {
      query = query.eq("category_id", cat.id);
    } else {
      return [];
    }
  }

  if (params.minPrice !== undefined && !Number.isNaN(params.minPrice)) {
    query = query.gte("wholesale_price", params.minPrice);
  }

  if (params.maxPrice !== undefined && !Number.isNaN(params.maxPrice)) {
    query = query.lte("wholesale_price", params.maxPrice);
  }

  if (params.sort === "price-asc") {
    query = query.order("wholesale_price", {
      ascending: true,
      nullsFirst: false,
    });
  } else if (params.sort === "price-desc") {
    query = query.order("wholesale_price", {
      ascending: false,
      nullsFirst: false,
    });
  } else {
    query = query.order("created_at", { ascending: false });
  }

  if (params.limit && params.limit > 0) {
    query = query.limit(params.limit);
  }

  const { data, error } = await query;
  if (error || !data) {
    return [];
  }

  return data.map((row) =>
    normalizeProductRow(row as Record<string, unknown>)
  );
}

export async function getActiveProductsPaginated(
  params: CatalogQueryParams = {}
): Promise<PaginatedProductsResult> {
  const pageSize = Math.max(1, params.pageSize ?? 24);
  const page = Math.max(1, params.page ?? 1);
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    const filtered = filterDemoProducts(DEMO_PRODUCTS, params);
    const from = (page - 1) * pageSize;
    return {
      items: filtered.slice(from, from + pageSize),
      totalCount: filtered.length,
      page,
      pageSize,
    };
  }

  let query = supabase
    .from("products")
    .select("*, categories(*)", { count: "exact" })
    .eq("status", "active");

  if (params.q && params.q.trim()) {
    const term = params.q.trim().replace(/,/g, " ");
    query = query.or(`name.ilike.%${term}%,sku.ilike.%${term}%`);
  }

  if (params.category && params.category !== "all") {
    const { data: cat } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", params.category)
      .maybeSingle();
    if (cat?.id) {
      query = query.eq("category_id", cat.id);
    } else {
      return { items: [], totalCount: 0, page, pageSize };
    }
  }

  if (params.minPrice !== undefined && !Number.isNaN(params.minPrice)) {
    query = query.gte("wholesale_price", params.minPrice);
  }

  if (params.maxPrice !== undefined && !Number.isNaN(params.maxPrice)) {
    query = query.lte("wholesale_price", params.maxPrice);
  }

  if (params.sort === "price-asc") {
    query = query.order("wholesale_price", {
      ascending: true,
      nullsFirst: false,
    });
  } else if (params.sort === "price-desc") {
    query = query.order("wholesale_price", {
      ascending: false,
      nullsFirst: false,
    });
  } else {
    query = query.order("created_at", { ascending: false });
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data, count, error } = await query;
  if (error || !data) {
    return { items: [], totalCount: 0, page, pageSize };
  }

  return {
    items: data.map((row) =>
      normalizeProductRow(row as Record<string, unknown>)
    ),
    totalCount: count ?? data.length,
    page,
    pageSize,
  };
}

export async function getProductBySlug(
  slug: string
): Promise<ProductWithCategory | null> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return DEMO_PRODUCTS.find((p) => p.slug === slug) ?? null;
  }

  const { data, error } = await supabase
    .from("products")
    .select("*, categories(*)")
    .eq("slug", slug)
    .eq("status", "active")
    .maybeSingle();

  if (error || !data) return null;
  return normalizeProductRow(data as Record<string, unknown>);
}

export async function getRelatedProducts(
  categoryId: string | null,
  excludeId: string
): Promise<ProductWithCategory[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return DEMO_PRODUCTS.filter(
      (p) => p.id !== excludeId && (!categoryId || p.category_id === categoryId)
    ).slice(0, 3);
  }

  let query = supabase
    .from("products")
    .select("*, categories(*)")
    .eq("status", "active")
    .neq("id", excludeId)
    .limit(3);

  if (categoryId) {
    query = query.eq("category_id", categoryId);
  }

  const { data } = await query.order("created_at", { ascending: false });
  if (!data) return [];
  return data.map((row) =>
    normalizeProductRow(row as Record<string, unknown>)
  );
}

function filterDemoProducts(
  list: ProductWithCategory[],
  params: CatalogQueryParams
): ProductWithCategory[] {
  let result = [...list];

  if (params.q && params.q.trim()) {
    const q = params.q.trim().toLowerCase();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
    );
  }

  if (params.category && params.category !== "all") {
    result = result.filter((p) => p.category?.slug === params.category);
  }

  if (params.minPrice !== undefined && !Number.isNaN(params.minPrice)) {
    result = result.filter(
      (p) =>
        p.wholesale_price !== null && p.wholesale_price >= params.minPrice!
    );
  }

  if (params.maxPrice !== undefined && !Number.isNaN(params.maxPrice)) {
    result = result.filter(
      (p) =>
        p.wholesale_price !== null && p.wholesale_price <= params.maxPrice!
    );
  }

  if (params.sort === "price-asc") {
    result.sort(
      (a, b) =>
        (a.wholesale_price ?? Number.POSITIVE_INFINITY) -
        (b.wholesale_price ?? Number.POSITIVE_INFINITY)
    );
  } else if (params.sort === "price-desc") {
    result.sort((a, b) => (b.wholesale_price ?? -1) - (a.wholesale_price ?? -1));
  } else {
    result.sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }

  return result;
}
