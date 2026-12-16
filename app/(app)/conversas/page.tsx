import Link from "next/link";
import { MessagesSquare, SquareKanban } from "lucide-react";
import { requireContext } from "@/lib/supabase/context";
import { createClient } from "@/lib/supabase/server";
import type { EtapaConversa, KanbanCartao } from "@/types/database";
import { formatarDataHora } from "@/lib/datas";
import {
  DICA_ETAPA,
  ETAPAS_FLUXO,
  ETAPAS_SAIDA,
  NOME_ETAPA,
  nomeMotivo,
  nomeServico,
  tempoDesde,
} from "@/lib/kanban";
import PageHeader from "@/components/page-header";
import EmptyState from "@/components/empty-state";
import Callout from "@/components/callout";
import DevolverButton from "./devolver-button";

export const dynamic = "force-dynamic";

const BORDA_COR: Record<KanbanCartao["cor"], string> = {
  ok: "border-l-slate-200",
  atencao: "border-l-amber-400",
  atrasado: "border-l-red-500",
};

const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

function Cartao({ c, agora }: { c: KanbanCartao; agora: number }) {
  const encerrada = !!c.encerrada_em;
  return (
    <div className={`rounded-xl border border-l-4 border-slate-200 bg-white p-3 shadow-sm ${BORDA_COR[c.cor]}`}>
      <Link href={`/conversas/${c.id}`} className="block space-y-1 hover:opacity-80">
        <p className="truncate text-sm font-semibold text-slate-900">{c.cliente_nome || "Cliente sem nome"}</p>
        {c.veiculo && <p className="truncate text-xs text-slate-600">{c.veiculo}</p>}
        <p className="text-xs text-slate-500">
          {[nomeServico(c.servico), c.valor_total != null ? moeda.format(Number(c.valor_total)) : ""]
            .filter(Boolean)
            .join(" · ")}
        </p>
        {c.agendado_para && <p className="text-xs text-green-700">Agendado {formatarDataHora(c.agendado_para)}</p>}
        {encerrada && c.motivo_saida && <p className="text-xs text-slate-500">{nomeMotivo(c.motivo_saida)}</p>}
        <p
          className={`text-xs font-medium ${
            c.cor === "atrasado" ? "text-red-600" : c.cor === "atencao" ? "text-amber-600" : "text-slate-400"
          }`}
        >
          {encerrada ? `encerrada há ${tempoDesde(c.encerrada_em!, agora)}` : `há ${tempoDesde(c.etapa_desde, agora)} nesta etapa`}
        </p>
      </Link>
      {c.etapa === "precisa_humano" && (
        <div className="mt-2">
          <DevolverButton id={c.id} compacto />
        </div>
      )}
    </div>
  );
}

function Coluna({
  etapa,
  cartoes,
  agora,
  saida = false,
}: {
  etapa: EtapaConversa;
  cartoes: KanbanCartao[];
  agora: number;
  saida?: boolean;
}) {
  const limite = cartoes[0]?.limite_wip ?? null;
  const estourou = limite != null && cartoes.length > limite;
  return (
    <section className={`flex w-64 shrink-0 flex-col rounded-2xl p-2 ${saida ? "bg-slate-50" : "bg-slate-100"}`}>
      <header className="px-1.5 pb-2 pt-1" title={DICA_ETAPA[etapa]}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-800">{NOME_ETAPA[etapa]}</h2>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
              estourou ? "bg-red-100 text-red-700" : "bg-white text-slate-600"
            }`}
          >
            {cartoes.length}
            {limite != null && ` / ${limite}`}
          </span>
        </div>
        <p className="mt-0.5 text-[11px] leading-tight text-slate-500">{DICA_ETAPA[etapa]}</p>
      </header>
      <div className="flex flex-col gap-2">
        {cartoes.map((c) => (
          <Cartao key={c.id} c={c} agora={agora} />
        ))}
        {cartoes.length === 0 && <p className="px-1.5 py-3 text-xs text-slate-400">Nenhuma conversa.</p>}
      </div>
    </section>
  );
}

export default async function ConversasPage() {
  await requireContext();
  const supabase = createClient();
  const { data, error } = await supabase
    .from("kanban_quadro")
    .select("*")
    .order("etapa_desde", { ascending: true });
  const cartoes = (data as KanbanCartao[] | null) ?? [];
  const agora = Date.now();

  const porEtapa = (etapa: EtapaConversa) => cartoes.filter((c) => c.etapa === etapa);
  const abertas = cartoes.filter((c) => !c.encerrada_em).length;
  const comEquipe = porEtapa("precisa_humano");
  const limiteEquipe = comEquipe[0]?.limite_wip ?? 3;

  return (
    <div className="space-y-6">
      <PageHeader
        icone={SquareKanban}
        titulo="Conversas"
        descricao="Cada conversa do Carter é um cartão. Ele anda sozinho conforme o atendimento avança."
      />

      {comEquipe.length > limiteEquipe && (
        <Callout tipo="atencao" titulo="Muitas conversas com a equipe">
          {comEquipe.length} clientes estão esperando alguém da equipe (o limite combinado é {limiteEquipe}). Responda
          pelo celular ou devolva ao Carter as que ele pode seguir sozinho.
        </Callout>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
        <p>
          {abertas} {abertas === 1 ? "conversa aberta" : "conversas abertas"} · encerradas das últimas 24h à direita
        </p>
        <p className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1">
            <span className="h-3 w-1 rounded bg-amber-400" /> passou do tempo combinado
          </span>
          <span className="flex items-center gap-1">
            <span className="h-3 w-1 rounded bg-red-500" /> passou do dobro
          </span>
        </p>
      </div>

      {error && <p className="text-sm text-red-600">{error.message}</p>}

      {cartoes.length === 0 && !error ? (
        <div className="card">
          <EmptyState
            icone={MessagesSquare}
            titulo="Nenhuma conversa aberta"
            texto="Os cartões aparecem aqui assim que um cliente manda mensagem para o Carter."
          />
        </div>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-4">
          {ETAPAS_FLUXO.map((e) => (
            <Coluna key={e} etapa={e} cartoes={porEtapa(e)} agora={agora} />
          ))}
          <div className="w-px shrink-0 bg-slate-200" />
          {ETAPAS_SAIDA.map((e) => (
            <Coluna key={e} etapa={e} cartoes={porEtapa(e)} agora={agora} saida />
          ))}
        </div>
      )}
    </div>
  );
}
