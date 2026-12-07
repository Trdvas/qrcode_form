import { NextResponse, type NextRequest } from "next/server";
import { getRequestContext } from "@/lib/supabase/context";
import { createClient } from "@/lib/supabase/server";
import { lerDias, relatorioCsv, type PerformanceDados } from "@/lib/performance";
import { hojeLocal } from "@/lib/datas";

/** GET /performance/relatorio?dias=30 → relatório semanal em CSV (abre no Excel). */
export async function GET(request: NextRequest) {
  const ctx = await getRequestContext();
  if (!ctx) return NextResponse.json({ erro: "não autenticado" }, { status: 401 });

  const dias = lerDias(request.nextUrl.searchParams.get("dias") ?? undefined);
  const supabase = createClient();
  const { data, error } = await supabase.rpc("painel_performance", { p_dias: dias });
  if (error || !data) return NextResponse.json({ erro: error?.message ?? "sem dados" }, { status: 500 });

  return new NextResponse(relatorioCsv(data as PerformanceDados), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="relatorio-performance-${dias}dias-${hojeLocal()}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
