import { formatBRL } from "@/lib/ofertas";
import { NOME_ETAPA } from "@/lib/kanban";

// Dados devolvidos pela função painel_performance(p_dias) do banco (só totais, nada de mensagens ou telefones).

export type PerformanceKpi = {
  conversas: number;
  conversas_ant: number;
  mensagens: number;
  cotaram: number;
  cotaram_ant: number;
  escolheram: number;
  agendaram: number;
  agendaram_ant: number;
  agendamentos: number;
  cancelados: number;
  valor_agendado: number;
  valor_agendado_ant: number;
  passadas_equipe: number;
  passadas_equipe_ant: number;
  verificacoes_abertas: number;
  horas_resposta_equipe: number | null;
  assumidas_celular: number;
  ofertas_enviadas: number;
  ofertas_fecharam: number;
  ofertas_agendaram: number;
  respostas: number;
  respostas_com_alerta: number;
};

export type PerformanceDia = { dia: string; conversas: number; cotaram: number; agendaram: number };
export type PerformanceMapa = { dow: number; hora: number; n: number };
export type PerformanceItem = { nome: string; n: number };
export type PerformanceSemana = {
  inicio: string;
  conversas: number;
  cotaram: number;
  agendaram: number;
  valor: number;
  equipe: number;
  ofertas: number;
};

export type PerformanceDados = {
  periodo: { dias: number; inicio: string; fim: string };
  kpi: PerformanceKpi;
  diario: PerformanceDia[];
  mapa: PerformanceMapa[];
  carros: PerformanceItem[];
  oleos: PerformanceItem[];
  semanas: PerformanceSemana[];
  /** Kanban + pesquisa de satisfação (função painel_kanban). null se a função falhar ou não existir. */
  kanban?: KanbanDados | null;
};

// Dados devolvidos pela função painel_kanban(p_dias): cartões do Kanban abertos no período e pesquisas enviadas.
export type KanbanEtapaTempo = { etapa: string; passagens: number; mediana_min: number; p90_min: number };
export type KanbanMotivo = { motivo: string; n: number };
export type KanbanDados = {
  conversas: number;
  chegaram_preco: number;
  primeiro_preco_mediana_min: number | null;
  primeiro_preco_p90_min: number | null;
  com_equipe: number;
  fora_escopo: number;
  perdidas: number;
  etapas: KanbanEtapaTempo[];
  humano_motivos: KanbanMotivo[];
  fora_motivos: KanbanMotivo[];
  abandono: { etapa: string; n: number }[];
  nota: {
    enviadas: number;
    respondidas: number;
    media: number | null;
    baixas: number;
    distribuicao: { nota: number; n: number }[];
  };
  wip_humano: { atual: number; limite: number | null };
};

/** "menos de 1 min", "12 min", "3 h 20 min", "2 dias". */
export function textoMinutos(min: number | null | undefined): string {
  if (min === null || min === undefined) return "—";
  if (min < 1) return "menos de 1 min";
  if (min < 60) return `${Math.round(min)} min`;
  if (min < 48 * 60) {
    const h = Math.floor(min / 60);
    const m = Math.round(min % 60);
    return m ? `${h} h ${m} min` : `${h} h`;
  }
  return `${Math.round(min / 1440)} dias`;
}

export const PERIODOS = [
  { dias: 7, label: "7 dias" },
  { dias: 30, label: "30 dias" },
  { dias: 90, label: "90 dias" },
];

export function lerDias(v: string | undefined): number {
  const n = Number(v);
  return PERIODOS.some((p) => p.dias === n) ? n : 30;
}

export const DIAS_SEMANA = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
export const DIAS_CURTOS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

/** Horário da loja: seg–sex 08–18h, sáb 08–14h, domingo fechado. */
export function lojaAberta(dow: number, hora: number): boolean {
  if (dow === 0) return false;
  if (dow === 6) return hora >= 8 && hora < 14;
  return hora >= 8 && hora < 18;
}

/** Porcentagem inteira; null quando não há base. */
export function pct(parte: number, total: number): number | null {
  if (!total) return null;
  return Math.round((parte / total) * 100);
}

export function textoPct(v: number | null): string {
  return v === null ? "—" : `${v}%`;
}

/** Variação contra o período anterior, em %. null quando o período anterior não tem dados. */
export function variacao(atual: number, anterior: number): number | null {
  if (!anterior) return null;
  return Math.round(((atual - anterior) / anterior) * 100);
}

/** "07/12" a partir de "2026-12-07". */
export function diaCurto(iso: string): string {
  const [, m, d] = iso.split("-");
  return `${d}/${m}`;
}

export function plural(n: number, um: string, varios: string): string {
  return `${n.toLocaleString("pt-BR")} ${n === 1 ? um : varios}`;
}

export type Insight = { tipo: "dica" | "atencao" | "info"; texto: string };

/** Frases curtas, em português simples, tiradas dos números do período. */
export function gerarInsights(d: PerformanceDados): Insight[] {
  const k = d.kpi;
  const out: Insight[] = [];

  if (k.conversas === 0) {
    return [{ tipo: "info", texto: "Ainda não há conversas neste período. Escolha um período maior para ver os números." }];
  }

  const conv = pct(k.agendaram, k.conversas);
  const convCot = pct(k.agendaram, k.cotaram);
  if (conv !== null) {
    out.push({
      tipo: conv >= 15 ? "dica" : "info",
      texto:
        `De cada 100 clientes que falaram com o Carter, ${conv} marcaram serviço` +
        (convCot !== null && k.cotaram ? ` (entre os que receberam orçamento, ${convCot}%).` : "."),
    });
  }

  const semAgendar = Math.max(k.cotaram - k.agendaram, 0);
  if (semAgendar > 0) {
    out.push({
      tipo: "atencao",
      texto: `${plural(semAgendar, "cliente recebeu", "clientes receberam")} orçamento e ainda não marcou. Vale um contato da equipe ou acompanhar as ofertas de retorno.`,
    });
  }

  const sozinho = pct(k.conversas - k.passadas_equipe, k.conversas);
  if (sozinho !== null) {
    out.push({
      tipo: sozinho >= 70 ? "dica" : "atencao",
      texto: `O Carter conduziu ${sozinho}% das conversas sem precisar chamar a equipe.`,
    });
  }

  if (k.verificacoes_abertas > 0) {
    out.push({
      tipo: "atencao",
      texto: `${plural(k.verificacoes_abertas, "pedido de verificação está", "pedidos de verificação estão")} sem resposta da equipe. Cliente esperando costuma desistir.`,
    });
  }

  // pico de mensagens e mensagens fora do horário
  const total = d.mapa.reduce((s, c) => s + c.n, 0);
  if (total > 0) {
    const fora = d.mapa.filter((c) => !lojaAberta(c.dow, c.hora)).reduce((s, c) => s + c.n, 0);
    const pf = pct(fora, total);
    if (pf && pf >= 10) {
      out.push({
        tipo: "dica",
        texto: `${pf}% das mensagens chegaram com a loja fechada, e o Carter respondeu na hora.`,
      });
    }
    const porDia = new Map<number, number>();
    d.mapa.forEach((c) => porDia.set(c.dow, (porDia.get(c.dow) ?? 0) + c.n));
    const [diaPico] = Array.from(porDia.entries()).sort((a, b) => b[1] - a[1])[0];
    const pico = [...d.mapa].sort((a, b) => b.n - a.n)[0];
    out.push({
      tipo: "info",
      texto: `O dia com mais mensagens é ${DIAS_SEMANA[diaPico].toLowerCase()}; o horário mais movimentado foi ${DIAS_SEMANA[pico.dow].toLowerCase()} por volta das ${pico.hora}h.`,
    });
  }

  if (d.carros.length > 0) {
    out.push({
      tipo: "info",
      texto: `Carro mais orçado: ${d.carros[0].nome} (${plural(d.carros[0].n, "cliente", "clientes")}). Bom para conferir estoque do óleo e do filtro.`,
    });
  }

  if (k.ofertas_enviadas > 0) {
    out.push({
      tipo: k.ofertas_fecharam > 0 ? "dica" : "info",
      texto:
        k.ofertas_fecharam > 0
          ? `${plural(k.ofertas_fecharam, "cliente voltou", "clientes voltaram")} pela oferta de retorno (de ${k.ofertas_enviadas} enviadas).`
          : `${plural(k.ofertas_enviadas, "oferta de retorno foi enviada", "ofertas de retorno foram enviadas")} e nenhuma fechou ainda.`,
    });
  }

  if (k.cancelados > 0) {
    out.push({
      tipo: "atencao",
      texto: `${plural(k.cancelados, "agendamento foi cancelado", "agendamentos foram cancelados")} no período.`,
    });
  }

  const kb = d.kanban;
  if (kb) {
    if (kb.wip_humano.limite !== null && kb.wip_humano.atual > kb.wip_humano.limite) {
      out.push({
        tipo: "atencao",
        texto: `Agora há ${plural(kb.wip_humano.atual, "conversa", "conversas")} com a equipe, acima do limite de ${kb.wip_humano.limite}. Cliente esperando costuma desistir: veja a tela Conversas.`,
      });
    }
    if (kb.primeiro_preco_mediana_min !== null) {
      out.push({
        tipo: kb.primeiro_preco_mediana_min <= 5 ? "dica" : "info",
        texto: `Metade dos clientes recebeu o primeiro preço em até ${textoMinutos(kb.primeiro_preco_mediana_min)} depois da primeira mensagem.`,
      });
    }
    const maiorAbandono = kb.abandono[0];
    if (maiorAbandono && kb.perdidas >= 5) {
      out.push({
        tipo: "atencao",
        texto: `Das ${kb.perdidas} conversas perdidas, ${maiorAbandono.n} pararam na etapa "${(NOME_ETAPA as Record<string, string>)[maiorAbandono.etapa] ?? maiorAbandono.etapa}".`,
      });
    }
    if (kb.nota.respondidas > 0 && kb.nota.media !== null) {
      out.push({
        tipo: kb.nota.media >= 4 ? "dica" : "atencao",
        texto:
          `Nota média dos clientes: ${String(kb.nota.media).replace(".", ",")} de 5 (${plural(kb.nota.respondidas, "resposta", "respostas")})` +
          (kb.nota.baixas > 0 ? `; ${plural(kb.nota.baixas, "nota foi", "notas foram")} 3 ou menos.` : "."),
      });
    }
  }

  const vv = variacao(k.valor_agendado, k.valor_agendado_ant);
  if (vv !== null) {
    out.push({
      tipo: vv >= 0 ? "dica" : "atencao",
      texto: `Valor agendado ${vv >= 0 ? "subiu" : "caiu"} ${Math.abs(vv)}% contra o período anterior (${formatBRL(k.valor_agendado)}).`,
    });
  }

  return out;
}

/** Relatório semanal em CSV (separador ";" e vírgula decimal, que o Excel em português abre direto). */
export function relatorioCsv(d: PerformanceDados): string {
  const linhas = [
    ["Semana (segunda)", "Conversas", "Receberam orçamento", "Agendaram", "Valor agendado à vista (R$)", "Passadas para a equipe", "Ofertas de retorno"],
    ...d.semanas.map((s) => [
      s.inicio.split("-").reverse().join("/"),
      s.conversas,
      s.cotaram,
      s.agendaram,
      Number(s.valor).toFixed(2).replace(".", ","),
      s.equipe,
      s.ofertas,
    ]),
  ];
  return "﻿" + linhas.map((l) => l.join(";")).join("\r\n") + "\r\n";
}
