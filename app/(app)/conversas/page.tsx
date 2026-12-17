import Link from "next/link";
import { CalendarCheck, Car, Clock, Droplet, MessagesSquare, SquareKanban, Wrench } from "lucide-react";
import { requireContext } from "@/lib/supabase/context";
import { createClient } from "@/lib/supabase/server";
import type { EtapaConversa, KanbanCartao } from "@/types/database";
import { formatarDataHora } from "@/lib/datas";
import {
  COR_ETAPA,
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

const SELO_TEMPO: Record<KanbanCartao["cor"], string> = {
  ok: "bg-slate-100 text-slate-600",
  atencao: "bg-amber-100 text-amber-800 ring-1 ring-amber-300",
  atrasado: "bg-red-100 text-red-700 ring-1 ring-red-300",
};

const SELO_SERVICO: Record<string, string> = {
  motor: "bg-blue-100 text-blue-800",
  cambio: "bg-purple-100 text-purple-800",
};

const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const real = (v: number | string | null | undefined) => (v == null ? "" : moeda.format(Number(v)));

function Cartao({ c, agora }: { c: KanbanCartao; agora: number }) {
  const encerrada = !!c.encerrada_em;
  const escolhido = c.valor_total != null;
  const faixa =
    c.preco_min != null && c.preco_max != null
      ? Number(c.preco_min) === Number(c.preco_max)
        ? real(c.preco_min)
        : `${real(c.preco_min)} a ${real(c.preco_max)}`
      : "";
  const semDados = !c.veiculo && !c.servico && !faixa;
  return (
    <div className={`rounded-xl border border-l-[6px] border-slate-200 bg-white p-3 shadow-sm ${COR_ETAPA[c.etapa].borda}`}>
      <Link href={`/conversas/${c.id}`} className="block space-y-1.5 hover:opacity-80">
        <p className="truncate text-[15px] font-bold text-slate-900">{c.cliente_nome || "Cliente sem nome"}</p>

        {c.veiculo && (
          <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
            <Car className="h-4 w-4 shrink-0 text-slate-500" />
            <span className="truncate">{c.veiculo}</span>
          </p>
        )}

        {c.servico && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ${SELO_SERVICO[c.servico] ?? "bg-slate-100 text-slate-700"}`}
          >
            <Wrench className="h-3 w-3" />
            {nomeServico(c.servico)}
          </span>
        )}

        {c.produto ? (
          <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
            <Droplet className="h-4 w-4 shrink-0 text-amber-600" />
            <span className="truncate">{c.produto}</span>
          </p>
        ) : (
          c.produtos &&
          !escolhido && (
            <p className="line-clamp-2 text-xs text-slate-600">
              <span className="font-bold text-slate-700">Cotou: </span>
              {c.produtos}
            </p>
          )
        )}

        {escolhido ? (
          <p className="text-base font-extrabold text-green-700">{real(c.valor_total)}</p>
        ) : (
          faixa && (
            <p className="text-sm font-bold text-slate-900">
              {faixa}
              {(c.opcoes_qtd ?? 0) > 1 && (
                <span className="ml-1 text-xs font-medium text-slate-500">({c.opcoes_qtd} opções)</span>
              )}
            </p>
          )
        )}

        {semDados && !encerrada && <p className="text-xs italic text-slate-400">Ainda sem carro informado</p>}

        {c.agendado_para && (
          <p className="flex items-center gap-1.5 rounded-lg bg-green-50 px-2 py-1 text-xs font-bold text-green-800">
            <CalendarCheck className="h-3.5 w-3.5" />
            {formatarDataHora(c.agendado_para)}
          </p>
        )}

        {c.motivo_saida && (encerrada || c.etapa === "precisa_humano" || c.etapa === "fora_do_escopo") && (
          <p className="text-xs font-semibold text-slate-600">Motivo: {nomeMotivo(c.motivo_saida)}</p>
        )}

        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${SELO_TEMPO[c.cor]}`}>
          <Clock className="h-3 w-3" />
          {encerrada ? `encerrada há ${tempoDesde(c.encerrada_em!, agora)}` : `há ${tempoDesde(c.etapa_desde, agora)} nesta etapa`}
        </span>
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
    <section
      className={`flex w-72 shrink-0 flex-col rounded-2xl p-2 ${COR_ETAPA[etapa].fundo} ${saida ? "opacity-90" : ""}`}
    >
      <header className="px-1.5 pb-2 pt-1" title={DICA_ETAPA[etapa]}>
        <div className="flex items-center justify-between gap-2">
          <h2 className={`text-base font-extrabold uppercase tracking-wide ${COR_ETAPA[etapa].titulo}`}>
            {NOME_ETAPA[etapa]}
          </h2>
          <span
            className={`rounded-full px-2.5 py-0.5 text-sm font-bold ${
              estourou ? "bg-red-600 text-white ring-2 ring-red-300" : COR_ETAPA[etapa].contador
            }`}
          >
            {cartoes.length}
            {limite != null && ` / ${limite}`}
          </span>
        </div>
        <p className="mt-0.5 text-[11px] leading-tight text-slate-600">{DICA_ETAPA[etapa]}</p>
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
          <span className={`rounded-full px-2 py-0.5 font-bold ${SELO_TEMPO.atencao}`}>passou do tempo combinado</span>
          <span className={`rounded-full px-2 py-0.5 font-bold ${SELO_TEMPO.atrasado}`}>passou do dobro</span>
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
