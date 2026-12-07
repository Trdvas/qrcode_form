import { Tag, TicketPercent } from "lucide-react";
import { requireContext } from "@/lib/supabase/context";
import { createClient } from "@/lib/supabase/server";
import type { OfertaRetornoPainel } from "@/types/database";
import { badgeClass } from "@/lib/ui/badge";
import { formatarDataHora } from "@/lib/datas";
import { servicoOferta, textoOferta } from "@/lib/ofertas";
import PageHeader from "@/components/page-header";
import EmptyState from "@/components/empty-state";
import Callout from "@/components/callout";

const FILTROS = [
  { value: "", label: "Ativas" },
  { value: "todas", label: "Todas" },
];

function Resultado({ o }: { o: OfertaRetornoPainel }) {
  if (o.agendamento_id) {
    return (
      <a href={`/agendamentos/${o.agendamento_id}`} className={`${badgeClass("success")} hover:underline`}>
        Agendou {formatarDataHora(o.agendamento_inicio)}
      </a>
    );
  }
  if (o.orcamento_id) return <span className={badgeClass("info")}>Fechou (sem agendar)</span>;
  return <span className="text-sm text-slate-400">Aguardando</span>;
}

export default async function OfertasPage({ searchParams }: { searchParams: { ver?: string } }) {
  await requireContext();
  const supabase = createClient();
  const todas = searchParams.ver === "todas";

  let query = supabase
    .from("ofertas_retorno_painel")
    .select("*")
    .order("enviado_em", { ascending: false })
    .limit(200);
  if (!todas) query = query.eq("ativa", true);

  const { data, error } = await query;
  const ofertas = (data as OfertaRetornoPainel[] | null) ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        icone={Tag}
        titulo="Ofertas de retorno"
        descricao="Clientes que cotaram e não marcaram recebem um desconto para voltar, 3h depois do orçamento, no horário da loja."
      />

      <Callout titulo="Como funciona a oferta">
        20% de desconto no óleo à vista ou 10% no óleo no cartão, válida por 48h. Filtro e mão de obra sem
        desconto. Se o cliente fechar enquanto a oferta vale, cobre o preço desta tela.
      </Callout>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="tabs">
          {FILTROS.map((opt) => {
            const ativo = (opt.value === "todas") === todas;
            return (
              <a
                key={opt.value}
                href={opt.value ? `/ofertas?ver=${opt.value}` : "/ofertas"}
                className={`tab ${ativo ? "tab-ativa" : ""}`}
              >
                {opt.label}
              </a>
            );
          })}
        </div>
        <p className="text-sm text-slate-500">
          {ofertas.length} {ofertas.length === 1 ? "oferta" : "ofertas"}
        </p>
      </div>

      {error && <p className="text-sm text-red-600">{error.message}</p>}

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[720px]">
          <thead>
            <tr className="thead-row">
              <th className="px-4 py-3">Carro</th>
              <th className="px-4 py-3">Preço da oferta</th>
              <th className="px-4 py-3">Enviada em</th>
              <th className="px-4 py-3">Válida até</th>
              <th className="px-4 py-3">Resultado</th>
            </tr>
          </thead>
          <tbody>
            {ofertas.map((o) => (
              <tr key={o.id} className="tbody-row">
                <td className="px-4 py-3 text-sm">
                  <p className="font-semibold text-slate-900">{o.carro || "—"}</p>
                  <p className="text-xs text-slate-500">
                    {servicoOferta(o)} · {o.origem === "cotacao" ? "só tinha cotado" : "tinha escolhido opção"}
                  </p>
                </td>
                <td className="px-4 py-3 text-sm font-semibold text-green-700">{textoOferta(o)}</td>
                <td className="px-4 py-3 text-sm text-slate-600">{formatarDataHora(o.enviado_em)}</td>
                <td className="px-4 py-3 text-sm">
                  <p className="text-slate-600">{formatarDataHora(o.valido_ate)}</p>
                  <span className={badgeClass(o.ativa ? "success" : "neutral")}>{o.ativa ? "Ativa" : "Vencida"}</span>
                </td>
                <td className="px-4 py-3 text-sm">
                  <Resultado o={o} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {ofertas.length === 0 && (
          <EmptyState
            icone={TicketPercent}
            titulo={todas ? "Nenhuma oferta enviada ainda" : "Nenhuma oferta ativa agora"}
            texto="O Carter envia as ofertas automaticamente 3h depois do orçamento (se a conversa parou), no horário da loja, para quem cotou e não marcou."
            acao={
              !todas && (
                <a href="/ofertas?ver=todas" className="btn-secondary">
                  Ver todas as ofertas
                </a>
              )
            }
          />
        )}
      </div>
    </div>
  );
}
