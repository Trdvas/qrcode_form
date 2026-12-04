import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { requireContext } from "@/lib/supabase/context";
import { createClient } from "@/lib/supabase/server";
import type { AgendamentoPainel } from "@/types/database";
import { badgeClass, statusAgendamentoTone } from "@/lib/ui/badge";
import { FUSO, formatarDataHora } from "@/lib/datas";
import { formatBRL } from "@/lib/ofertas";
import {
  avistaCobrar,
  cartaoCobrar,
  nomeServico,
  temOferta,
  textoCartao,
  textoDuracao,
} from "@/lib/agendamentos";
import CancelarAgendamentoButton from "./cancelar-button";
import { CalendarClock, Car, Receipt, Wallet } from "lucide-react";
import PageHeader from "@/components/page-header";
import Callout from "@/components/callout";

function dia(iso: string): string {
  return new Date(iso).toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: FUSO,
  });
}

function hora(iso: string): string {
  return new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: FUSO });
}

function litros(v: number | string | null): string {
  if (v === null || v === undefined) return "";
  return `${Number(v).toLocaleString("pt-BR", { maximumFractionDigits: 2 })} L`;
}

function Info({ rotulo, valor }: { rotulo: string; valor: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase text-slate-500">{rotulo}</dt>
      <dd className="mt-1 text-sm font-medium text-slate-900">{valor || "—"}</dd>
    </div>
  );
}

interface Item {
  nome: string;
  detalhe: string;
  valor: string;
}

function itensDoServico(a: AgendamentoPainel): Item[] {
  const comValor = a.tem_detalhe;
  const itens: Item[] = [];

  // Óleo do motor / fluido do câmbio
  const oleo = [a.oleo_marca, a.oleo_especificacao].filter(Boolean).join(" ");
  itens.push({
    nome: a.tipo === "cambio" ? "Fluido do câmbio" : "Óleo do motor",
    detalhe: [oleo, litros(a.oleo_litros)].filter(Boolean).join(" · ") || "—",
    valor: comValor ? formatBRL(a.valor_oleo) : "",
  });

  // Filtro(s)
  const codigos = [a.filtro_codigo, a.filtro2_codigo].filter(Boolean) as string[];
  const valorFiltro = Number(a.valor_filtro ?? 0);
  if (codigos.length || valorFiltro > 0) {
    itens.push({
      nome: a.tipo === "cambio" ? (codigos.length > 1 ? "Filtros do câmbio" : "Filtro do câmbio") : "Filtro de óleo",
      detalhe: codigos.length ? codigos.join(" + ") : "—",
      valor: comValor ? formatBRL(a.valor_filtro) : "",
    });
  } else if (a.tipo === "motor") {
    itens.push({ nome: "Filtro de óleo", detalhe: "Não incluso no orçamento", valor: comValor ? "—" : "" });
  }

  // Mão de obra
  const maoObra = Number(a.valor_mao_obra ?? 0);
  itens.push({
    nome: "Mão de obra",
    detalhe: a.servico_nome || nomeServico(a),
    valor: comValor ? (maoObra > 0 ? formatBRL(maoObra) : "Por nossa conta") : "",
  });

  return itens;
}

export default async function AgendamentoDetalhePage({ params }: { params: { id: string } }) {
  await requireContext();
  const supabase = createClient();

  const { data, error } = await supabase.from("agendamentos_painel").select("*").eq("id", params.id).maybeSingle();
  if (error) {
    return <p className="text-sm text-red-600">{error.message}</p>;
  }
  if (!data) notFound();
  const a = data as AgendamentoPainel;

  const oferta = temOferta(a);
  const itens = itensDoServico(a);
  const avista = avistaCobrar(a);
  const cartao = cartaoCobrar(a);

  return (
    <div className="space-y-6">
      <PageHeader
        voltar={{ href: "/agendamentos", texto: "Voltar para agendamentos" }}
        icone={Car}
        titulo={
          <span className="flex flex-wrap items-center gap-3">
            {a.veiculo || "Veículo não informado"}
            <span className={`${badgeClass(statusAgendamentoTone(a.status))} capitalize`}>{a.status}</span>
            {oferta && <span className={badgeClass("success")}>Oferta de retorno</span>}
          </span>
        }
        descricao={
          <>
            {nomeServico(a)}
            {a.cliente_nome && (
              <>
                {" "}
                · Cliente: <span className="font-medium text-slate-700">{a.cliente_nome}</span>
              </>
            )}
          </>
        }
        acoes={
          a.status === "confirmado" && (
            <CancelarAgendamentoButton
              id={a.id}
              descricao={`${a.cliente_nome ? a.cliente_nome + " — " : ""}${a.veiculo || "veículo"}, ${formatarDataHora(a.data_hora_inicio)}`}
            />
          )
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
            <CalendarClock className="h-4 w-4 text-brand-600" /> Horário
          </h2>
          <dl className="grid grid-cols-2 gap-4">
            <Info rotulo="Dia" valor={<span className="capitalize">{dia(a.data_hora_inicio)}</span>} />
            <Info rotulo="Tempo de serviço" valor={textoDuracao(a.duracao_horas)} />
            <Info rotulo="Início" valor={hora(a.data_hora_inicio)} />
            <Info rotulo="Previsão de término" valor={hora(a.data_hora_fim)} />
            <Info rotulo="Agendado em" valor={formatarDataHora(a.criado_em)} />
            <Info
              rotulo="Lembrete ao cliente"
              valor={a.lembrete_enviado_em ? `Enviado ${formatarDataHora(a.lembrete_enviado_em)}` : "Ainda não enviado"}
            />
          </dl>
        </section>

        <section className="card p-5">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Car className="h-4 w-4 text-brand-600" /> Cliente e veículo
          </h2>
          <dl className="grid grid-cols-2 gap-4">
            <Info rotulo="Cliente (nome no WhatsApp)" valor={a.cliente_nome || "Não informado"} />
            <Info rotulo="Carro" valor={a.veiculo} />
            <Info rotulo="Ano" valor={a.ano} />
            <Info rotulo="Motor" valor={a.motor} />
            {a.tipo === "cambio" && <Info rotulo="Câmbio" valor={a.tipo_cambio} />}
          </dl>
        </section>
      </div>

      <section className="card overflow-x-auto">
        <h2 className="flex items-center gap-2 px-5 pt-5 text-sm font-semibold text-slate-900">
          <Receipt className="h-4 w-4 text-brand-600" /> Produtos e serviços
        </h2>
        {!a.tem_detalhe && (
          <div className="mx-5 mt-3">
            <Callout tipo="atencao">
              Agendamento feito antes de o bot guardar o detalhe dos valores. Os itens abaixo vêm do cadastro atual e
              podem ter mudado; o valor aprovado é só o total.
            </Callout>
          </div>
        )}
        <table className="mt-3 w-full min-w-[480px]">
          <thead>
            <tr className="thead-row">
              <th className="px-5 py-3">Item</th>
              <th className="px-5 py-3">Detalhe</th>
              {a.tem_detalhe && <th className="px-5 py-3 text-right">Valor</th>}
            </tr>
          </thead>
          <tbody>
            {itens.map((it) => (
              <tr key={it.nome} className="border-b border-slate-100">
                <td className="px-5 py-3 text-sm font-medium text-slate-900">{it.nome}</td>
                <td className="px-5 py-3 text-sm text-slate-600">{it.detalhe}</td>
                {a.tem_detalhe && <td className="px-5 py-3 text-right text-sm text-slate-900">{it.valor}</td>}
              </tr>
            ))}
            <tr className="bg-brand-50/60">
              <td className="px-5 py-3 text-sm font-semibold text-slate-900" colSpan={a.tem_detalhe ? 2 : 1}>
                Total (preço cheio)
              </td>
              <td className="px-5 py-3 text-right text-sm font-semibold text-slate-900">
                {formatBRL(a.tem_detalhe ? a.valor_total : a.orcamento_total)}
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      <section className="card p-5">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Wallet className="h-4 w-4 text-brand-600" /> Valores aprovados pelo cliente
        </h2>
        {oferta && (
          <div className="mb-4">
            <Callout tipo="dica" titulo="Cobrar o preço da oferta">
              Cliente fechou durante a oferta de retorno ({Number(a.oferta_pct_avista)}% no óleo à vista ou{" "}
              {Number(a.oferta_pct_cartao)}% no óleo no cartão).
            </Callout>
          </div>
        )}
        {a.orcamento_id === null ? (
          <p className="text-sm text-slate-500">Agendamento sem orçamento registrado.</p>
        ) : (
          <dl className="grid gap-4 sm:grid-cols-2 [&>div]:rounded-xl [&>div]:border [&>div]:border-slate-200 [&>div]:p-4">
            <Info
              rotulo={oferta ? "À vista (com a oferta)" : "À vista (10% off nos produtos)"}
              valor={<span className="text-lg text-green-700">{formatBRL(avista)}</span>}
            />
            <Info
              rotulo={oferta ? "Cartão (com a oferta)" : "Cartão"}
              valor={
                <span className="text-lg">
                  {oferta
                    ? textoCartao(a.oferta_cartao, a.oferta_parcelas, a.oferta_parcela)
                    : a.tem_detalhe
                      ? textoCartao(a.valor_total, a.parcelas_max, a.valor_parcela)
                      : formatBRL(cartao)}
                </span>
              }
            />
            {oferta && a.tem_detalhe && (
              <p className="text-xs text-slate-500 sm:col-span-2">
                Sem a oferta seria {formatBRL(a.valor_avista)} à vista ou{" "}
                {textoCartao(a.valor_total, a.parcelas_max, a.valor_parcela)}.
              </p>
            )}
          </dl>
        )}
      </section>
    </div>
  );
}
