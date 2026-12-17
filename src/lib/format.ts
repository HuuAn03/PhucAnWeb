export function formatVND(price: number | null | undefined): string {
  if (price === null || price === undefined || Number.isNaN(price)) {
    return "Liên hệ báo giá";
  }
  return `${Math.round(price).toLocaleString("vi-VN")}đ`;
}

export function slugifyVietnamese(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

export function cleanPhoneDigits(phone: string): string {
  return phone.replace(/[^\d]/g, "");
}

export function buildZaloInquiryMessage(product: {
  sku: string;
  name: string;
  moq: number;
  unit: string;
}): string {
  return `Chào PhucAnHouse, tôi muốn hỏi giá sỉ mã ${product.sku} - ${product.name} (MOQ ${product.moq} ${product.unit.toLowerCase()}).`;
}

export function buildZaloUrl(zaloPhone: string): string {
  const digits = cleanPhoneDigits(zaloPhone);
  return `https://zalo.me/${digits || "0901234567"}`;
}
