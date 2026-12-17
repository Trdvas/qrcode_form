import Link from "next/link";
import { ChartColumn, Download } from "lucide-react";
import { requireContext } from "@/lib/supabase/context";
import { createClient } from "@/lib/supabase/server";
import PageHeader from "@/components/page-header";
import { PERIODOS, lerDias, type KanbanDados, type PerformanceDados } from "@/lib/performance";
import BotaoImprimir from "./botao-imprimir";
import PainelPerformance from "./painel";

export default async function PerformancePage({ searchParams }: { searchParams: { dias?: string } }) {
  await requireContext();
  const dias = lerDias(searchParams.dias);
  const supabase = createClient();
  const [{ data, error }, kanban] = await Promise.all([
    supabase.rpc("painel_performance", { p_dias: dias }),
    supabase.rpc("painel_kanban", { p_dias: dias }),
  ]);

  const cabecalho = (
    <PageHeader
      icone={ChartColumn}
      titulo="Performance"
      descricao="Como o Carter e a loja estão indo no WhatsApp: conversas, orçamentos, agendamentos e o que dá para melhorar."
      acoes={
        <div className="flex flex-wrap items-center gap-3 print:hidden">
          <div className="tabs">
            {PERIODOS.map((p) => (
              <Link key={p.dias} href={`/performance?dias=${p.dias}`} className={`tab ${p.dias === dias ? "tab-ativa" : ""}`}>
                {p.label}
              </Link>
            ))}
          </div>
          <a href={`/performance/relatorio?dias=${dias}`} className="btn-secondary">
            <Download className="h-4 w-4" /> Planilha
          </a>
          <BotaoImprimir />
        </div>
      }
    />
  );

  if (error || !data) {
    return (
      <div className="space-y-6">
        {cabecalho}
        <p className="text-sm text-red-600">Não foi possível carregar os números: {error?.message ?? "sem dados"}</p>
      </div>
    );
  }

  // painel_kanban é um bloco à parte: se falhar, a tela mostra o resto normalmente.
  const dados = { ...(data as PerformanceDados), kanban: kanban.error ? null : (kanban.data as KanbanDados) };
  return <PainelPerformance d={dados} dias={dias} cabecalho={cabecalho} />;
}
