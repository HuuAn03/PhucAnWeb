import { z } from "zod";

export const productSpecSchema = z.object({
  label: z.string().trim().min(1, "Tên thông số không được trống"),
  value: z.string().trim().min(1, "Giá trị thông số không được trống"),
});

export const productFormSchema = z.object({
  sku: z
    .string()
    .trim()
    .min(2, "Mã SKU tối thiểu 2 ký tự")
    .max(50, "Mã SKU tối đa 50 ký tự"),
  name: z
    .string()
    .trim()
    .min(2, "Tên sản phẩm tối thiểu 2 ký tự")
    .max(200, "Tên sản phẩm tối đa 200 ký tự"),
  category_id: z.string().nullable().optional(),
  wholesale_price: z
    .number()
    .nonnegative("Giá sỉ không được âm")
    .nullable()
    .optional(),
  retail_price: z
    .number()
    .nonnegative("Giá lẻ tham khảo không được âm")
    .nullable()
    .optional(),
  moq: z.number().int("MOQ phải là số nguyên").min(1, "MOQ tối thiểu là 1"),
  unit: z.string().trim().min(1, "Vui lòng nhập đơn vị tính").max(30),
  packing_spec: z.string().trim().max(150).nullable().optional(),
  short_description: z.string().trim().max(400).nullable().optional(),
  description: z.string().trim().max(5000).nullable().optional(),
  specs: z.array(productSpecSchema).default([]),
  thumbnail_url: z.string().trim().nullable().optional(),
  gallery_urls: z.array(z.string().trim()).default([]),
  status: z.enum(["active", "hidden"]).default("active"),
});

export type ProductFormInput = z.infer<typeof productFormSchema>;

export const excelRowSchema = z.object({
  sku: z.string().trim().min(2, "Thiếu mã SKU (tối thiểu 2 ký tự)"),
  name: z.string().trim().min(2, "Thiếu tên sản phẩm"),
  category: z.string().trim().optional().default(""),
  wholesale_price: z
    .number()
    .nonnegative("Giá sỉ không hợp lệ")
    .nullable(),
  retail_price: z
    .number()
    .nonnegative("Giá lẻ không hợp lệ")
    .nullable(),
  moq: z.number().int("MOQ phải là số nguyên").min(1, "MOQ phải >= 1"),
  unit: z.string().trim().min(1, "Thiếu đơn vị tính").default("Cái"),
  packing_spec: z.string().trim().nullable(),
  short_description: z.string().trim().nullable(),
  description: z.string().trim().nullable(),
  specs: z.array(productSpecSchema),
  image_urls: z.array(z.string()),
  status: z.enum(["active", "hidden"]),
});

export type ValidatedExcelRow = z.infer<typeof excelRowSchema>;
