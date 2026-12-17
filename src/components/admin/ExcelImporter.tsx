"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Download, FileSpreadsheet, Upload } from "lucide-react";
import {
  downloadExcelTemplate,
  parseProductsExcelBuffer,
  type ParsedExcelRow,
} from "@/lib/excel/products-excel";
import { formatVND } from "@/lib/format";
import { importExcelProductsAction } from "@/app/admin/actions";

interface ExcelImporterProps {
  existingSkus: string[];
}

export function ExcelImporter({ existingSkus }: ExcelImporterProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isPending, startTransition] = useTransition();

  const [fileName, setFileName] = useState<string | null>(null);
  const [rows, setRows] = useState<ParsedExcelRow[]>([]);
  const [duplicateMode, setDuplicateMode] = useState<"skip" | "update">("skip");
  const [isDragging, setIsDragging] = useState(false);
  const [resultMessage, setResultMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const validRows = rows.filter((r) => r.data !== null);
  const errorRows = rows.filter((r) => r.data === null);
  const duplicateInDbCount = validRows.filter((r) => r.existsInDb).length;
  const actionableCount = validRows.filter(
    (r) => !r.existsInDb || duplicateMode === "update"
  ).length;

  async function processFile(file: File) {
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!["xlsx", "xls", "csv"].includes(ext)) {
      setResultMessage({
        type: "error",
        text: "Định dạng chưa hỗ trợ. Vui lòng chọn hoặc kéo thả file .xlsx, .xls hoặc .csv.",
      });
      return;
    }

    setResultMessage(null);
    setFileName(file.name);

    try {
      const buffer = await file.arrayBuffer();
      const existingSet = new Set(existingSkus.map((s) => s.toUpperCase()));
      const parsed = parseProductsExcelBuffer(buffer, existingSet);
      setRows(parsed);
      if (parsed.length === 0) {
        setResultMessage({
          type: "error",
          text: "File Excel không có dòng dữ liệu nào bên dưới hàng tiêu đề.",
        });
      }
    } catch {
      setResultMessage({
        type: "error",
        text: "Không thể đọc file Excel. Vui lòng dùng đúng định dạng .xlsx từ file mẫu.",
      });
      setRows([]);
    }
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    await processFile(file);
    e.target.value = "";
  }

  function handleDragOver(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  }

  function handleDragLeave(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }

  async function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await processFile(file);
    }
  }

  function handleConfirmImport() {
    const payloads = validRows
      .map((r) => r.data)
      .filter((d): d is NonNullable<typeof d> => d !== null);

    if (payloads.length === 0 || actionableCount === 0) return;

    startTransition(async () => {
      const res = await importExcelProductsAction(payloads, duplicateMode);
      if (!res.ok) {
        setResultMessage({ type: "error", text: res.message });
        return;
      }
      setResultMessage({ type: "success", text: res.message });
      setRows([]);
      setFileName(null);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-hair pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold text-charcoal">
            Nhập sản phẩm từ file Excel
          </h1>
          <p className="text-sm text-muted">
            Tải file mẫu chuẩn, điền danh sách sản phẩm rồi kéo thả hoặc chọn
            file để kiểm tra lỗi từng dòng trước khi lưu.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={downloadExcelTemplate}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-hair hover:border-sage text-sm font-medium text-charcoal cursor-pointer"
          >
            <Download className="w-4 h-4 text-sage" aria-hidden="true" />
            Tải file Excel mẫu (.xlsx)
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sage hover:bg-sage-hover text-white text-sm font-medium cursor-pointer"
          >
            <Upload className="w-4 h-4" aria-hidden="true" />
            <span>Chọn file Excel</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </div>

      {resultMessage && (
        <div
          className={`rounded-xl px-4 py-3 text-sm border ${
            resultMessage.type === "error"
              ? "bg-[#FEF3F2] border-[#FECDCA] text-[#B42318]"
              : "bg-[#ECFDF3] border-[#ABEFC6] text-[#067647]"
          }`}
        >
          {resultMessage.text}
        </div>
      )}

      {/* Drag & Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => {
          if (rows.length === 0) fileInputRef.current?.click();
        }}
        className={`rounded-xl border-2 border-dashed transition-colors ${
          isDragging
            ? "border-sage bg-sage/5"
            : "border-hair bg-linen hover:border-sage/70"
        } ${rows.length === 0 ? "p-10 text-center cursor-pointer" : "p-4 flex flex-wrap items-center justify-between gap-3"}`}
      >
        {rows.length === 0 ? (
          <div className="space-y-3">
            <FileSpreadsheet
              className={`w-10 h-10 mx-auto transition-transform ${
                isDragging ? "text-sage scale-110" : "text-sage"
              }`}
              aria-hidden="true"
            />
            <div className="space-y-1">
              <div className="text-sm font-medium text-charcoal">
                {isDragging
                  ? "Thả file Excel vào đây để kiểm tra ngay"
                  : "Kéo thả file Excel (.xlsx, .xls, .csv) vào đây hoặc bấm để chọn file"}
              </div>
              <p className="text-xs text-muted max-w-md mx-auto leading-relaxed">
                Hỗ trợ cột <code className="font-medium">sku</code>,{" "}
                <code className="font-medium">name</code>,{" "}
                <code className="font-medium">category</code>,{" "}
                <code className="font-medium">wholesale_price</code>,{" "}
                <code className="font-medium">moq</code>,{" "}
                <code className="font-medium">packing_spec</code>,{" "}
                <code className="font-medium">specs</code> và{" "}
                <code className="font-medium">image_urls</code>.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2.5 text-xs text-muted">
              <FileSpreadsheet className="w-4 h-4 text-sage shrink-0" aria-hidden="true" />
              <span>
                Bạn có thể kéo thả file Excel khác vào khung này để thay thế{" "}
                <strong className="text-charcoal">{fileName}</strong>.
              </span>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              className="text-xs font-medium text-sage hover:underline cursor-pointer"
            >
              Đổi file khác
            </button>
          </>
        )}
      </div>

      {rows.length > 0 && (
        <div className="space-y-4">
          <div className="bg-white border border-hair rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4 text-sm tabular-nums">
              <span>
                Tệp: <strong className="text-charcoal">{fileName}</strong>
              </span>
              <span className="text-sage font-medium">
                {actionableCount} dòng sẽ nhập
              </span>
              {errorRows.length > 0 && (
                <span className="text-[#B42318] font-medium">
                  {errorRows.length} dòng lỗi
                </span>
              )}
              {duplicateInDbCount > 0 && (
                <span className="text-[#9A5E14] font-medium">
                  {duplicateInDbCount} mã SKU đã có trong kho
                </span>
              )}
            </div>

            <label className="flex items-center gap-2 text-xs text-muted">
              Khi trùng SKU trong kho:
              <select
                value={duplicateMode}
                onChange={(e) =>
                  setDuplicateMode(e.target.value as "skip" | "update")
                }
                className="bg-porcelain border border-hair rounded-md px-2.5 py-1.5 text-charcoal"
              >
                <option value="skip">Bỏ qua SKU đã có</option>
                <option value="update">Cập nhật đè theo SKU</option>
              </select>
            </label>
          </div>

          <div className="overflow-x-auto bg-white border border-hair rounded-xl">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-linen border-b border-hair text-xs text-muted">
                  <th className="py-2.5 px-3 font-medium">Dòng</th>
                  <th className="py-2.5 px-3 font-medium">Mã SKU</th>
                  <th className="py-2.5 px-3 font-medium">Tên sản phẩm</th>
                  <th className="py-2.5 px-3 font-medium">Danh mục</th>
                  <th className="py-2.5 px-3 font-medium">Giá sỉ</th>
                  <th className="py-2.5 px-3 font-medium">MOQ</th>
                  <th className="py-2.5 px-3 font-medium">Kết quả kiểm tra</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hair tabular-nums">
                {rows.map((row) => {
                  const hasErr = row.data === null;
                  const numericRawPrice = Number(row.rawWholesalePrice);
                  const displayPrice = row.data
                    ? formatVND(row.data.wholesale_price)
                    : row.rawWholesalePrice && Number.isFinite(numericRawPrice)
                      ? formatVND(numericRawPrice)
                      : row.rawWholesalePrice || "—";

                  return (
                    <tr
                      key={row.rowNumber}
                      className={hasErr ? "bg-[#FEF3F2]" : ""}
                    >
                      <td className="py-2.5 px-3 text-muted">
                        #{row.rowNumber}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-charcoal">
                        {row.rawSku || (
                          <span className="text-[#B42318]">(Trống)</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-charcoal">
                        {row.rawName || (
                          <span className="text-[#B42318]">(Trống)</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-muted">
                        {row.rawCategory || "—"}
                      </td>
                      <td className="py-2.5 px-3 text-charcoal">
                        {displayPrice}
                      </td>
                      <td className="py-2.5 px-3 text-charcoal">
                        {row.rawMoq || "1"}
                      </td>
                      <td className="py-2.5 px-3 text-xs font-medium">
                        {hasErr ? (
                          <span className="text-[#B42318]">
                            {row.errors.join("; ")}
                          </span>
                        ) : row.existsInDb ? (
                          <span className="text-[#9A5E14]">
                            SKU đã có —{" "}
                            {duplicateMode === "skip"
                              ? "Sẽ bỏ qua"
                              : "Sẽ cập nhật đè"}
                          </span>
                        ) : (
                          <span className="text-sage">Hợp lệ — Thêm mới</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                setRows([]);
                setFileName(null);
              }}
              className="px-4 py-2 rounded-lg bg-white border border-hair text-sm text-muted hover:text-charcoal cursor-pointer"
            >
              Hủy bỏ
            </button>
            <button
              type="button"
              disabled={isPending || actionableCount === 0}
              onClick={handleConfirmImport}
              className="px-5 py-2 rounded-lg bg-sage hover:bg-sage-hover disabled:opacity-60 text-white text-sm font-medium cursor-pointer"
            >
              {isPending
                ? "Đang nhập vào kho..."
                : `Xác nhận nhập ${actionableCount} sản phẩm vào kho`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
