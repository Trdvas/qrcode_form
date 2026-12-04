import type { AgendamentoPainel } from "@/types/database";
import { formatBRL } from "@/lib/ofertas";

export function nomeServico(a: AgendamentoPainel): string {
  if (a.tipo === "motor") return "Troca de óleo do motor";
  if (a.tipo === "cambio") return "Troca de óleo do câmbio automático";
  return "Serviço não identificado";
}

/** "1h", "4h", "1h30". */
export function textoDuracao(horas: number | string | null | undefined): string {
  const h = Number(horas);
  if (!h) return "—";
  const inteiras = Math.floor(h);
  const minutos = Math.round((h - inteiras) * 60);
  return minutos ? `${inteiras}h${String(minutos).padStart(2, "0")}` : `${inteiras}h`;
}

/** "R$ 241,20" ou "R$ 268,00 em até 2x de R$ 134,00". */
export function textoCartao(total: number | null, parcelas: number | null, parcela: number | null): string {
  if (parcelas && parcelas > 1 && parcela) return `${formatBRL(total)} em até ${parcelas}x de ${formatBRL(parcela)}`;
  return `${formatBRL(total)} (1x)`;
}

export function temOferta(a: AgendamentoPainel): boolean {
  return a.oferta_avista !== null && a.oferta_avista !== undefined;
}

/** Preço à vista a cobrar: o da oferta de retorno, se houver; senão o da opção aprovada; senão o total antigo. */
export function avistaCobrar(a: AgendamentoPainel): number | null {
  if (temOferta(a)) return a.oferta_avista;
  if (a.tem_detalhe) return a.valor_avista;
  return null;
}

export function cartaoCobrar(a: AgendamentoPainel): number | null {
  if (temOferta(a)) return a.oferta_cartao;
  if (a.tem_detalhe) return a.valor_total;
  return a.orcamento_total;
}
