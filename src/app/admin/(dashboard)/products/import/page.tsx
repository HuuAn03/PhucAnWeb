import { createServerSupabaseClient } from "@/lib/supabase/server";
import { ExcelImporter } from "@/components/admin/ExcelImporter";

export default async function AdminImportPage() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const { data } = await supabase.from("products").select("sku");
  const existingSkus = (data ?? []).map((row) => String(row.sku));

  return (
    <div className="max-w-6xl">
      <ExcelImporter existingSkus={existingSkus} />
    </div>
  );
}
