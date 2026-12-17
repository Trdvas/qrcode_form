import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Bot,
  CalendarCheck,
  FileText,
  Headset,
  Info,
  Lightbulb,
  MessagesSquare,
  Minus,
  Star,
  TicketPercent,
  TriangleAlert,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { formatBRL } from "@/lib/ofertas";
import { NOME_ETAPA, nomeMotivo } from "@/lib/kanban";
import {
  diaCurto,
  gerarInsights,
  textoMinutos,
  pct,
  textoPct,
  variacao,
  type Insight,
  type KanbanDados,
  type PerformanceDados,
  type PerformanceItem,
} from "@/lib/performance";
import { GraficoDiario, MapaCalor } from "./graficos";

// Escala roxa do painel para o funil (clara → escura, todas visíveis sobre o branco).
const FUNIL_CORES = ["#b9a3ff", "#9671f5", "#673de6", "#3c1aa3"];
const ROXO = "#673de6";
const LARANJA = "#f47230";

// ---------- peças ----------

function Variacao({ atual, anterior, dias }: { atual: number; anterior: number; dias: number }) {
  const v = variacao(atual, anterior);
  if (v === null) return <span className="text-xs text-slate-400">sem dados dos {dias} dias anteriores</span>;
  const Icone = v > 0 ? ArrowUpRight : v < 0 ? ArrowDownRight : Minus;
  const cor = v > 0 ? "text-green-700 bg-green-50" : v < 0 ? "text-red-700 bg-red-50" : "text-slate-600 bg-slate-100";
  return (
    <span className="flex items-center gap-1.5 text-xs text-slate-500">
      <span className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold ${cor}`}>
        <Icone className="h-3 w-3" />
        {v > 0 ? "+" : ""}
        {v}%
      </span>
      vs {dias} dias antes
    </span>
  );
}

function Indicador({
  icone: Icone,
  titulo,
  valor,
  rodape,
}: {
  icone: LucideIcon;
  titulo: string;
  valor: ReactNode;
  rodape: ReactNode;
}) {
  return (
    <div className="card flex flex-col justify-between gap-3 p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-600">{titulo}</p>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <Icone className="h-[18px] w-[18px]" strokeWidth={2} />
        </span>
      </div>
      <div>
        <p className="text-3xl font-bold tracking-tight text-slate-900">{valor}</p>
        <div className="mt-1">{rodape}</div>
      </div>
    </div>
  );
}

function Cartao({
  titulo,
  descricao,
  children,
  className = "",
}: {
  titulo: string;
  descricao?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`card break-inside-avoid p-5 ${className}`}>
      <h2 className="font-semibold text-slate-900">{titulo}</h2>
      {descricao && <p className="text-xs text-slate-500">{descricao}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

const INSIGHT_ESTILO: Record<Insight["tipo"], { icone: LucideIcon; classe: string; rotulo: string }> = {
  dica: { icone: Lightbulb, classe: "bg-green-50 text-green-700", rotulo: "Ponto positivo" },
  atencao: { icone: TriangleAlert, classe: "bg-amber-50 text-amber-700", rotulo: "Atenção" },
  info: { icone: Info, classe: "bg-brand-50 text-brand-700", rotulo: "Informação" },
};

/** Lista de barras horizontais com o número no fim de cada barra. */
function ListaBarras({ itens, vazio, sufixo }: { itens: PerformanceItem[]; vazio: string; sufixo: [string, string] }) {
  if (itens.length === 0) return <p className="py-6 text-center text-sm text-slate-400">{vazio}</p>;
  const max = Math.max(...itens.map((i) => i.n), 1);
  return (
    <ul className="space-y-2.5">
      {itens.map((i) => (
        <li key={i.nome} className="grid grid-cols-[minmax(0,8rem)_1fr_4.5rem] items-center gap-3 text-sm">
          <span className="truncate text-slate-700" title={i.nome}>
            {i.nome}
          </span>
          <span className="h-3">
            <span
              className="block h-3 rounded-r-[4px]"
              style={{ width: `${Math.max((i.n / max) * 100, 2)}%`, background: ROXO }}
            />
          </span>
          <span className="text-xs font-medium text-slate-600">
            {i.n} {i.n === 1 ? sufixo[0] : sufixo[1]}
          </span>
        </li>
      ))}
    </ul>
  );
}

// ---------- Kanban e satisfação (função painel_kanban) ----------

const nomeEtapa = (e: string) => (NOME_ETAPA as Record<string, string>)[e] ?? e;

function SecaoKanban({ kb }: { kb: KanbanDados }) {
  const notaMax = Math.max(...kb.nota.distribuicao.map((x) => x.n), 1);
  const acimaLimite = kb.wip_humano.limite !== null && kb.wip_humano.atual > kb.wip_humano.limite;
  return (
    <>
      <div className="grid gap-6 lg:grid-cols-3">
        <Cartao titulo="Rapidez do Carter" descricao="Da primeira mensagem do cliente até o primeiro preço.">
          <dl className="grid grid-cols-2 gap-2 text-center">
            <div className="rounded-xl bg-slate-50 p-3">
              <dd className="text-xl font-bold text-slate-900">{textoMinutos(kb.primeiro_preco_mediana_min)}</dd>
              <dt className="text-xs text-slate-500">metade dos clientes</dt>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <dd className="text-xl font-bold text-slate-900">{textoMinutos(kb.primeiro_preco_p90_min)}</dd>
              <dt className="text-xs text-slate-500">9 em cada 10</dt>
            </div>
          </dl>
          <p className="mt-3 text-sm text-slate-600">
            {kb.chegaram_preco} de {kb.conversas} conversas chegaram ao preço.
          </p>
          <p className={`mt-1 flex items-center gap-1.5 text-sm ${acimaLimite ? "font-semibold text-red-700" : "text-slate-600"}`}>
            <Headset className="h-4 w-4" />
            Com a equipe agora: {kb.wip_humano.atual}
            {kb.wip_humano.limite !== null && ` (limite ${kb.wip_humano.limite})`}
          </p>
        </Cartao>

        <Cartao titulo="Tempo em cada etapa" descricao="Quanto o cartão fica parado em cada etapa (sem contar quem desistiu)." className="lg:col-span-2">
          {kb.etapas.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-400">Sem conversas no período.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500">
                  <th className="pb-2 font-medium">Etapa</th>
                  <th className="pb-2 text-right font-medium">Vezes</th>
                  <th className="pb-2 text-right font-medium">Normal (metade)</th>
                  <th className="pb-2 text-right font-medium">Mais demorados (9 em 10)</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {kb.etapas.map((e) => (
                  <tr key={e.etapa} className="border-t border-slate-100">
                    <td className="py-2 text-slate-700">{nomeEtapa(e.etapa)}</td>
                    <td className="py-2 text-right text-slate-500">{e.passagens}</td>
                    <td className="py-2 text-right">{textoMinutos(e.mediana_min)}</td>
                    <td className="py-2 text-right text-slate-500">{textoMinutos(e.p90_min)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Cartao>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Cartao titulo="Onde os clientes desistem" descricao="Conversas perdidas, pela etapa em que pararam.">
          <ListaBarras
            itens={kb.abandono.map((a) => ({ nome: nomeEtapa(a.etapa), n: a.n }))}
            vazio="Nenhuma conversa perdida no período."
            sufixo={["conversa", "conversas"]}
          />
        </Cartao>
        <Cartao titulo="Por que foi para a equipe" descricao="Motivo de cada conversa passada a uma pessoa.">
          <ListaBarras
            itens={kb.humano_motivos.map((m) => ({ nome: nomeMotivo(m.motivo), n: m.n }))}
            vazio="Nenhuma conversa passada para a equipe."
            sufixo={["conversa", "conversas"]}
          />
        </Cartao>
        <Cartao titulo="Fora do escopo" descricao="Pedidos que não eram troca de óleo.">
          <ListaBarras
            itens={kb.fora_motivos.map((m) => ({ nome: nomeMotivo(m.motivo), n: m.n }))}
            vazio="Nenhum pedido fora do escopo."
            sufixo={["pedido", "pedidos"]}
          />
        </Cartao>
      </div>

      <Cartao
        titulo="Nota dos clientes"
        descricao="Pesquisa enviada pelo WhatsApp 2h depois do serviço: de 1 a 5, como foi o atendimento."
      >
        {kb.nota.enviadas === 0 ? (
          <p className="py-6 text-center text-sm text-slate-400">Nenhuma pesquisa enviada no período.</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-[12rem_1fr]">
            <div className="rounded-xl bg-slate-50 p-4 text-center">
              <p className="flex items-center justify-center gap-1 text-3xl font-bold text-slate-900">
                {kb.nota.media === null ? "—" : String(kb.nota.media).replace(".", ",")}
                <Star className="h-6 w-6 fill-amber-400 text-amber-400" />
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {kb.nota.respondidas} de {kb.nota.enviadas} responderam ({textoPct(pct(kb.nota.respondidas, kb.nota.enviadas))})
              </p>
            </div>
            <ul className="space-y-2">
              {[...kb.nota.distribuicao].reverse().map((x) => (
                <li key={x.nota} className="grid grid-cols-[3rem_1fr_3rem] items-center gap-3 text-sm">
                  <span className="text-slate-700">{x.nota} ★</span>
                  <span className="h-3">
                    <span
                      className="block h-3 rounded-r-[4px]"
                      style={{ width: `${Math.max((x.n / notaMax) * 100, 2)}%`, background: x.nota <= 3 ? LARANJA : ROXO }}
                    />
                  </span>
                  <span className="text-xs font-medium text-slate-600">{x.n}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Cartao>
    </>
  );
}

// ---------- painel ----------

/** A tela inteira, a partir dos números já carregados (o cabeçalho vem pronto da página). */
export default function PainelPerformance({ d, dias, cabecalho }: { d: PerformanceDados; dias: number; cabecalho: ReactNode }) {
  const k = d.kpi;
  const insights = gerarInsights(d);
  const conversao = pct(k.agendaram, k.conversas);
  const sozinho = Math.max(k.conversas - k.passadas_equipe, 0);
  const pSozinho = pct(sozinho, k.conversas);
  const pEquipe = pSozinho === null ? null : 100 - pSozinho;

  const funil = [
    { nome: "Conversaram com o Carter", n: k.conversas },
    { nome: "Receberam orçamento", n: k.cotaram },
    { nome: "Escolheram uma opção", n: k.escolheram },
    { nome: "Marcaram serviço", n: k.agendaram },
  ];

  return (
    <div className="space-y-6">
      {cabecalho}

      <p className="text-sm text-slate-500">
        Período: <strong className="text-slate-700">{diaCurto(d.periodo.inicio)}</strong> a{" "}
        <strong className="text-slate-700">{diaCurto(d.periodo.fim)}</strong> ({d.periodo.dias} dias). Conversas de teste
        não entram na conta.
      </p>

      {/* Indicadores */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Indicador
          icone={MessagesSquare}
          titulo="Clientes atendidos"
          valor={k.conversas}
          rodape={<Variacao atual={k.conversas} anterior={k.conversas_ant} dias={dias} />}
        />
        <Indicador
          icone={FileText}
          titulo="Receberam orçamento"
          valor={k.cotaram}
          rodape={<Variacao atual={k.cotaram} anterior={k.cotaram_ant} dias={dias} />}
        />
        <Indicador
          icone={CalendarCheck}
          titulo="Marcaram serviço"
          valor={
            <>
              {k.agendaram}
              <span className="ml-2 text-base font-semibold text-slate-400">{textoPct(conversao)} das conversas</span>
            </>
          }
          rodape={<Variacao atual={k.agendaram} anterior={k.agendaram_ant} dias={dias} />}
        />
        <Indicador
          icone={Wallet}
          titulo="Valor agendado (à vista)"
          valor={formatBRL(k.valor_agendado)}
          rodape={<Variacao atual={Number(k.valor_agendado)} anterior={Number(k.valor_agendado_ant)} dias={dias} />}
        />
      </section>

      {/* Insights */}
      <section className="card break-inside-avoid p-5">
        <h2 className="font-semibold text-slate-900">O que os números dizem</h2>
        <p className="text-xs text-slate-500">Resumo automático do período, em linguagem simples.</p>
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {insights.map((i, n) => {
            const e = INSIGHT_ESTILO[i.tipo];
            const Icone = e.icone;
            return (
              <li key={n} className="flex gap-3 rounded-xl border border-slate-100 p-3 text-sm text-slate-700">
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${e.classe}`} title={e.rotulo}>
                  <Icone className="h-4 w-4" />
                </span>
                <span>
                  <span className="sr-only">{e.rotulo}: </span>
                  {i.texto}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Funil + atendimento */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Cartao titulo="Funil de vendas" descricao="Quantos clientes passaram por cada etapa (porcentagem sobre quem conversou).">
          <ul className="space-y-3">
            {funil.map((f, i) => {
              const p = pct(f.n, funil[0].n);
              return (
                <li key={f.nome}>
                  <div className="mb-1 flex items-baseline justify-between text-sm">
                    <span className="text-slate-700">{f.nome}</span>
                    <span className="font-semibold text-slate-900">
                      {f.n} <span className="text-xs font-normal text-slate-500">{i === 0 ? "" : textoPct(p)}</span>
                    </span>
                  </div>
                  <div className="h-6 rounded-md bg-slate-50">
                    <div
                      className="h-6 rounded-r-[4px]"
                      style={{ width: `${Math.max(p ?? 0, f.n > 0 ? 2 : 0)}%`, background: FUNIL_CORES[i] }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
          {k.cancelados > 0 && (
            <p className="mt-3 text-xs text-slate-500">
              Fora da conta: {k.cancelados} {k.cancelados === 1 ? "agendamento cancelado" : "agendamentos cancelados"}.
            </p>
          )}
        </Cartao>

        <Cartao titulo="Atendimento" descricao="Quanto o Carter resolve sozinho e quanto precisa da equipe.">
          {k.conversas > 0 ? (
            <>
              <div className="flex h-7 w-full gap-[2px] overflow-hidden rounded-md" role="img" aria-label={`Carter sozinho ${textoPct(pSozinho)}, com a equipe ${textoPct(pEquipe)}`}>
                {sozinho > 0 && <div style={{ flexGrow: sozinho, background: ROXO }} />}
                {k.passadas_equipe > 0 && <div style={{ flexGrow: k.passadas_equipe, background: LARANJA }} />}
              </div>
              <div className="mt-2 flex flex-wrap justify-between gap-2 text-sm">
                <span className="flex items-center gap-1.5 text-slate-700">
                  <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: ROXO }} />
                  Carter sozinho: <strong>{sozinho}</strong> ({textoPct(pSozinho)})
                </span>
                <span className="flex items-center gap-1.5 text-slate-700">
                  <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: LARANJA }} />
                  Passou para a equipe: <strong>{k.passadas_equipe}</strong> ({textoPct(pEquipe)})
                </span>
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-400">Sem conversas no período.</p>
          )}
          <dl className="mt-5 grid grid-cols-2 gap-3">
            {[
              { icone: TriangleAlert, rotulo: "Verificações sem resposta", valor: k.verificacoes_abertas, dica: "pedidos do Carter à equipe ainda abertos" },
              {
                icone: Headset,
                rotulo: "Tempo de resposta da equipe",
                valor: k.horas_resposta_equipe === null ? "—" : `${String(k.horas_resposta_equipe).replace(".", ",")} h`,
                dica: "média entre o pedido e a resposta",
              },
              { icone: Bot, rotulo: "Equipe assumiu pelo celular", valor: k.assumidas_celular, dica: "conversas em que alguém respondeu direto" },
              {
                icone: Info,
                rotulo: "Respostas com alerta",
                valor: textoPct(pct(k.respostas_com_alerta, k.respostas)),
                dica: `${k.respostas_com_alerta} de ${k.respostas} respostas marcadas pelo revisor`,
              },
            ].map(({ icone: Icone, rotulo, valor, dica }) => (
              <div key={rotulo} className="rounded-xl bg-slate-50 p-3">
                <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Icone className="h-3.5 w-3.5" /> {rotulo}
                </dt>
                <dd className="mt-1 text-xl font-bold text-slate-900">{valor}</dd>
                <dd className="text-[11px] text-slate-400">{dica}</dd>
              </div>
            ))}
          </dl>
        </Cartao>
      </div>

      {/* Conversas por dia */}
      <Cartao titulo="Conversas por dia" descricao="Clientes diferentes que mandaram mensagem em cada dia. Passe o mouse para ver orçamentos e agendamentos do dia.">
        <GraficoDiario dias={d.diario} />
      </Cartao>

      {/* Mapa de calor */}
      <Cartao
        titulo="Quando os clientes chamam"
        descricao="Mensagens recebidas por dia da semana e hora. Quanto mais escuro, mais mensagens. Quadrinhos tracejados = loja fechada."
      >
        <MapaCalor mapa={d.mapa} />
      </Cartao>

      {/* Carros, óleos, ofertas */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Cartao titulo="Carros mais orçados" descricao="Clientes diferentes por modelo." className="lg:col-span-1">
          <ListaBarras itens={d.carros} vazio="Nenhum orçamento no período." sufixo={["cliente", "clientes"]} />
        </Cartao>
        <Cartao titulo="Óleos nos agendamentos" descricao="Marca do óleo dos serviços marcados.">
          <ListaBarras itens={d.oleos} vazio="Nenhum serviço marcado no período." sufixo={["serviço", "serviços"]} />
        </Cartao>
        <Cartao titulo="Ofertas de retorno" descricao="Desconto enviado 3h depois para quem cotou e não marcou.">
          <dl className="grid grid-cols-3 gap-2 text-center">
            {[
              { rotulo: "Enviadas", valor: k.ofertas_enviadas },
              { rotulo: "Fecharam", valor: k.ofertas_fecharam },
              { rotulo: "Agendaram", valor: k.ofertas_agendaram },
            ].map((o) => (
              <div key={o.rotulo} className="rounded-xl bg-slate-50 p-3">
                <dd className="text-2xl font-bold text-slate-900">{o.valor}</dd>
                <dt className="text-xs text-slate-500">{o.rotulo}</dt>
              </div>
            ))}
          </dl>
          <p className="mt-3 flex items-center gap-1.5 text-sm text-slate-600">
            <TicketPercent className="h-4 w-4 text-brand-600" />
            Taxa de retorno: <strong>{textoPct(pct(k.ofertas_fecharam, k.ofertas_enviadas))}</strong>
          </p>
          <Link href="/ofertas?ver=todas" className="mt-2 inline-block text-sm font-medium text-brand-600 hover:underline print:hidden">
            Ver ofertas
          </Link>
        </Cartao>
      </div>

      {/* Kanban e satisfação */}
      {d.kanban && <SecaoKanban kb={d.kanban} />}

      {/* Relatório semanal */}
      <section className="card break-inside-avoid overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="font-semibold text-slate-900">Relatório semanal</h2>
            <p className="text-xs text-slate-500">Semanas de segunda a domingo. A primeira e a última podem estar incompletas.</p>
          </div>
          <a href={`/performance/relatorio?dias=${dias}`} className="text-sm font-medium text-brand-600 hover:underline print:hidden">
            Baixar planilha
          </a>
        </div>
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="thead-row">
              <th className="px-5 py-2.5">Semana</th>
              <th className="px-3 py-2.5 text-right">Conversas</th>
              <th className="px-3 py-2.5 text-right">Orçamentos</th>
              <th className="px-3 py-2.5 text-right">Agendaram</th>
              <th className="px-3 py-2.5 text-right">Conversão</th>
              <th className="px-3 py-2.5 text-right">Valor agendado</th>
              <th className="px-3 py-2.5 text-right">Para a equipe</th>
              <th className="px-5 py-2.5 text-right">Ofertas</th>
            </tr>
          </thead>
          <tbody>
            {d.semanas.map((s) => (
              <tr key={s.inicio} className="tbody-row tabular-nums">
                <td className="px-5 py-2.5 text-slate-700">{diaCurto(s.inicio)}</td>
                <td className="px-3 py-2.5 text-right">{s.conversas}</td>
                <td className="px-3 py-2.5 text-right">{s.cotaram}</td>
                <td className="px-3 py-2.5 text-right">{s.agendaram}</td>
                <td className="px-3 py-2.5 text-right text-slate-500">{textoPct(pct(s.agendaram, s.conversas))}</td>
                <td className="px-3 py-2.5 text-right">{formatBRL(s.valor)}</td>
                <td className="px-3 py-2.5 text-right">{s.equipe}</td>
                <td className="px-5 py-2.5 text-right">{s.ofertas}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <p className="text-xs text-slate-400">
        Números a partir de 18/11/2026, quando o registro das conversas começou. Valor agendado = preço à vista aprovado
        (com oferta de retorno, quando houver).
      </p>
    </div>
  );
}
