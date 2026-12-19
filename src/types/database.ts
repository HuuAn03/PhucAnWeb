export interface ProductSpec {
  label: string;
  value: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
  created_at?: string;
}

export type ProductStatus = "active" | "hidden";

export interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  category_id: string | null;
  wholesale_price: number | null;
  retail_price: number | null;
  moq: number;
  unit: string;
  packing_spec: string | null;
  short_description: string | null;
  description: string | null;
  specs: ProductSpec[];
  thumbnail_url: string | null;
  gallery_urls: string[];
  status: ProductStatus;
  created_at: string;
  updated_at?: string;
}

export interface ProductWithCategory extends Product {
  category: Category | null;
}

export interface SiteSettings {
  id: number;
  company_name: string;
  hotline: string;
  zalo_phone: string;
  messenger_url: string;
  address: string;
  working_hours: string;
  google_maps_url?: string;
}
