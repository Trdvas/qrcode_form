import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SquareKanban } from "lucide-react";
import { requireContext } from "@/lib/supabase/context";
import { createClient } from "@/lib/supabase/server";
import type { Conversa, ConversaEvento, KanbanCartao } from "@/types/database";
import { formatarDataHora } from "@/lib/datas";
import { NOME_ETAPA, NOME_ORIGEM, nomeMotivo, nomeServico } from "@/lib/kanban";
import PageHeader from "@/components/page-header";
import DevolverButton from "../devolver-button";

export const dynamic = "force-dynamic";

const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

function Info({ rotulo, valor }: { rotulo: string; valor: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase text-slate-500">{rotulo}</dt>
      <dd className="mt-1 text-sm font-medium text-slate-900">{valor || "—"}</dd>
    </div>
  );
}

export default async function ConversaPage({ params }: { params: { id: string } }) {
  await requireContext();
  const supabase = createClient();

  const { data: conversaData } = await supabase.from("conversas").select("*").eq("id", params.id).maybeSingle();
  const conversa = conversaData as Conversa | null;
  if (!conversa) notFound();

  const [{ data: eventosData }, { data: cartaoData }, { data: orcData }, { data: agData }] = await Promise.all([
    supabase.from("conversa_eventos").select("*").eq("conversa_id", conversa.id).order("criado_em").order("id"),
    supabase.from("kanban_quadro").select("cliente_nome, veiculo, valor_total").eq("id", conversa.id).maybeSingle(),
    conversa.orcamento_id
      ? supabase.from("orcamentos").select("veiculo, valor_total").eq("id", conversa.orcamento_id).maybeSingle()
      : Promise.resolve({ data: null }),
    conversa.agendamento_id
      ? supabase.from("agendamentos").select("data_hora_inicio, status").eq("id", conversa.agendamento_id).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);
  const eventos = (eventosData as ConversaEvento[] | null) ?? [];
  const cartao = cartaoData as Pick<KanbanCartao, "cliente_nome" | "veiculo" | "valor_total"> | null;
  const orc = orcData as { veiculo: string | null; valor_total: number | null } | null;
  const ag = agData as { data_hora_inicio: string; status: string } | null;
  const veiculo = orc?.veiculo ?? cartao?.veiculo ?? null;
  const valor = orc?.valor_total ?? cartao?.valor_total ?? null;

  return (
    <div className="space-y-6">
      <PageHeader
        icone={SquareKanban}
        titulo={cartao?.cliente_nome || "Conversa"}
        descricao={`Etapa atual: ${NOME_ETAPA[conversa.etapa]}${
          conversa.motivo_saida ? ` (${nomeMotivo(conversa.motivo_saida)})` : ""
        }`}
        voltar={{ href: "/conversas", texto: "Voltar ao quadro" }}
        acoes={conversa.etapa === "precisa_humano" ? <DevolverButton id={conversa.id} /> : undefined}
      />

      <dl className="card grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
        <Info rotulo="Carro" valor={veiculo} />
        <Info rotulo="Serviço" valor={nomeServico(conversa.servico)} />
        <Info rotulo="Valor cotado (cartão)" valor={valor != null ? moeda.format(Number(valor)) : null} />
        <Info
          rotulo="Agendamento"
          valor={
            ag && conversa.agendamento_id ? (
              <Link href={`/agendamentos/${conversa.agendamento_id}`} className="text-brand-600 hover:underline">
                {formatarDataHora(ag.data_hora_inicio)} ({ag.status})
              </Link>
            ) : null
          }
        />
        <Info rotulo="Aberta em" valor={formatarDataHora(conversa.aberta_em)} />
        <Info rotulo="Última mensagem do cliente" valor={formatarDataHora(conversa.ultima_atividade)} />
        <Info rotulo="Encerrada em" valor={conversa.encerrada_em ? formatarDataHora(conversa.encerrada_em) : null} />
        <Info rotulo="Versão do prompt" valor={conversa.versao_prompt} />
      </dl>

      <section className="card p-5">
        <h2 className="mb-4 text-sm font-semibold text-slate-800">Linha do tempo</h2>
        <ol className="relative space-y-4 border-l border-slate-200 pl-5">
          {eventos.map((e) => (
            <li key={e.id} className="relative">
              <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full bg-brand-500" />
              <p className="text-sm font-medium text-slate-900">
                {NOME_ETAPA[e.para]}
                {e.motivo && <span className="font-normal text-slate-500"> — {nomeMotivo(e.motivo)}</span>}
              </p>
              <p className="text-xs text-slate-500">
                {formatarDataHora(e.criado_em)} · por {NOME_ORIGEM[e.origem] ?? e.origem}
              </p>
            </li>
          ))}
          {eventos.length === 0 && <li className="text-sm text-slate-400">Sem eventos.</li>}
        </ol>
      </section>
    </div>
  );
}
