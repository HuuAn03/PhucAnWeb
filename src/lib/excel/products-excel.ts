import * as XLSX from "xlsx";
import {
  excelRowSchema,
  type ValidatedExcelRow,
} from "@/lib/validations/product";
import type { ProductSpec } from "@/types/database";

export interface ParsedExcelRow {
  rowNumber: number;
  rawSku: string;
  rawName: string;
  rawCategory: string;
  rawWholesalePrice: string;
  rawMoq: string;
  data: ValidatedExcelRow | null;
  errors: string[];
  isDuplicateInFile: boolean;
  existsInDb: boolean;
}

export const EXCEL_TEMPLATE_HEADERS = [
  "sku",
  "name",
  "category",
  "wholesale_price",
  "retail_price",
  "moq",
  "unit",
  "packing_spec",
  "short_description",
  "description",
  "specs",
  "image_urls",
  "status",
] as const;

export function downloadExcelTemplate() {
  const sampleRows = [
    {
      sku: "PAH-NB09",
      name: "Chảo chống dính đá hoa cương 26cm đáy từ",
      category: "Đồ bếp",
      wholesale_price: 125000,
      retail_price: 199000,
      moq: 12,
      unit: "Cái",
      packing_spec: "12 cái / thùng",
      short_description:
        "Phủ chống dính vân đá 5 lớp, dùng tốt trên bếp từ và bếp gas.",
      description:
        "Chảo nhôm đúc nguyên khối phủ chống dính vân đá, cán nhựa Bakelite cách nhiệt chống bỏng.",
      specs: "Chất liệu: Hợp kim nhôm đúc; Đường kính: 26cm; Đáy: Bắt từ",
      image_urls: "",
      status: "active",
    },
    {
      sku: "PAH-LT11",
      name: "Bộ 3 hũ gia vị thủy tinh kèm muỗng gỗ",
      category: "Lưu trữ thực phẩm",
      wholesale_price: "",
      retail_price: 115000,
      moq: 20,
      unit: "Bộ",
      packing_spec: "20 bộ / thùng",
      short_description:
        "Để trống cột wholesale_price nếu muốn hiển thị Liên hệ báo giá.",
      description:
        "Bộ 3 hũ thủy tinh trong suốt kèm khay đặt và muỗng gỗ tre gọn gàng cho gian bếp.",
      specs: "Chất liệu: Thủy tinh + Gỗ tre; Dung tích: 300ml x 3",
      image_urls: "",
      status: "active",
    },
  ];

  const worksheet = XLSX.utils.json_to_sheet(sampleRows, {
    header: [...EXCEL_TEMPLATE_HEADERS],
  });
  worksheet["!cols"] = [
    { wch: 14 },
    { wch: 42 },
    { wch: 20 },
    { wch: 16 },
    { wch: 14 },
    { wch: 8 },
    { wch: 10 },
    { wch: 24 },
    { wch: 36 },
    { wch: 42 },
    { wch: 40 },
    { wch: 30 },
    { wch: 10 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "SanPham");
  XLSX.writeFile(workbook, "PhucAnHouse_Mau_Import_SanPham.xlsx");
}

function parseOptionalNumber(val: unknown): {
  value: number | null;
  invalid: boolean;
} {
  if (val === undefined || val === null || String(val).trim() === "") {
    return { value: null, invalid: false };
  }
  const cleaned = String(val).replace(/[.,\sđvndVND]/g, "");
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num < 0) {
    return { value: null, invalid: true };
  }
  return { value: num, invalid: false };
}

function parseSpecsString(raw: unknown): ProductSpec[] {
  if (!raw || !String(raw).trim()) return [];
  return String(raw)
    .split(";")
    .map((pair) => pair.trim())
    .filter(Boolean)
    .map((pair) => {
      const idx = pair.indexOf(":");
      if (idx === -1) return null;
      const label = pair.slice(0, idx).trim();
      const value = pair.slice(idx + 1).trim();
      if (!label || !value) return null;
      return { label, value };
    })
    .filter((item): item is ProductSpec => item !== null);
}

function parseImageUrls(raw: unknown): string[] {
  if (!raw || !String(raw).trim()) return [];
  return String(raw)
    .split(/[,\n]/)
    .map((u) => u.trim())
    .filter((u) => /^https?:\/\//i.test(u));
}

export function parseProductsExcelBuffer(
  buffer: ArrayBuffer,
  existingSkus: Set<string>
): ParsedExcelRow[] {
  const workbook = XLSX.read(buffer, { type: "array" });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) return [];

  const worksheet = workbook.Sheets[firstSheetName];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, {
    defval: "",
  });

  const seenSkus = new Set<string>();
  const results: ParsedExcelRow[] = [];

  rawRows.forEach((raw, index) => {
    const rowNumber = index + 2; // Excel row 1 is header
    const sku = String(raw.sku ?? raw.SKU ?? "").trim();
    const name = String(raw.name ?? raw.Name ?? "").trim();
    const category = String(raw.category ?? raw.Category ?? "").trim();
    const wholesaleParsed = parseOptionalNumber(raw.wholesale_price);
    const retailParsed = parseOptionalNumber(raw.retail_price);

    const moqRaw = String(raw.moq ?? "1").trim();
    const moqNum = moqRaw === "" ? 1 : Number(moqRaw);

    const unit = String(raw.unit ?? "Cái").trim() || "Cái";
    const packingSpec = String(raw.packing_spec ?? "").trim() || null;
    const shortDesc = String(raw.short_description ?? "").trim() || null;
    const description = String(raw.description ?? "").trim() || null;
    const specs = parseSpecsString(raw.specs);
    const imageUrls = parseImageUrls(raw.image_urls);

    const statusRaw = String(raw.status ?? "active")
      .trim()
      .toLowerCase();
    const status: "active" | "hidden" =
      statusRaw === "hidden" || statusRaw === "an" || statusRaw === "ẩn"
        ? "hidden"
        : "active";

    const errors: string[] = [];
    if (wholesaleParsed.invalid) {
      errors.push("Cột wholesale_price không phải số hợp lệ");
    }
    if (retailParsed.invalid) {
      errors.push("Cột retail_price không phải số hợp lệ");
    }

    const normalizedSku = sku.toUpperCase();
    const isDuplicateInFile = Boolean(
      normalizedSku && seenSkus.has(normalizedSku)
    );
    if (normalizedSku) {
      seenSkus.add(normalizedSku);
    }
    if (isDuplicateInFile) {
      errors.push(`Trùng mã SKU "${sku}" ngay trong file Excel`);
    }

    const parsed = excelRowSchema.safeParse({
      sku,
      name,
      category,
      wholesale_price: wholesaleParsed.value,
      retail_price: retailParsed.value,
      moq: Number.isFinite(moqNum) ? moqNum : -1,
      unit,
      packing_spec: packingSpec,
      short_description: shortDesc,
      description,
      specs,
      image_urls: imageUrls,
      status,
    });

    if (!parsed.success) {
      parsed.error.issues.forEach((issue) => {
        errors.push(issue.message);
      });
    }

    results.push({
      rowNumber,
      rawSku: sku,
      rawName: name,
      rawCategory: category,
      rawWholesalePrice: String(raw.wholesale_price ?? ""),
      rawMoq: moqRaw,
      data: errors.length === 0 && parsed.success ? parsed.data : null,
      errors,
      isDuplicateInFile,
      existsInDb: Boolean(normalizedSku && existingSkus.has(normalizedSku)),
    });
  });

  return results;
}
