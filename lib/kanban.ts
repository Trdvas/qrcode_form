// Kanban de conversas do Carter: nomes das etapas e motivos em português simples para a tela "Conversas".
import type { EtapaConversa } from "@/types/database";

/** Colunas do quadro, na ordem do fluxo. */
export const ETAPAS_FLUXO: EtapaConversa[] = [
  "nova",
  "identificando_veiculo",
  "cotando",
  "proposta_enviada",
  "agendado",
  "precisa_humano",
];

/** Saídas (encerradas nas últimas 24h), à direita do quadro. */
export const ETAPAS_SAIDA: EtapaConversa[] = ["concluida", "fora_do_escopo", "perdida"];

export const NOME_ETAPA: Record<EtapaConversa, string> = {
  nova: "Nova",
  identificando_veiculo: "Identificando o carro",
  cotando: "Recebeu preço",
  proposta_enviada: "Escolheu opção",
  agendado: "Agendado",
  precisa_humano: "Com a equipe",
  concluida: "Concluída",
  fora_do_escopo: "Fora do escopo",
  perdida: "Perdida",
};

export const DICA_ETAPA: Record<EtapaConversa, string> = {
  nova: "Primeira mensagem, o Carter ainda não cotou.",
  identificando_veiculo: "O carro não foi encontrado ou ficou ambíguo.",
  cotando: "O Carter passou o preço; falta o cliente escolher.",
  proposta_enviada: "O cliente escolheu uma opção; falta marcar.",
  agendado: "Horário marcado.",
  precisa_humano: "Passada para a equipe (pausa do bot).",
  concluida: "O horário do serviço já passou.",
  fora_do_escopo: "Pediu outra peça/serviço ou era propaganda.",
  perdida: "Cancelou ou ficou 7 dias sem responder.",
};

const MOTIVOS: Record<string, string> = {
  // identificando o carro (status das funções de orçamento)
  nao_encontrado: "carro não encontrado",
  ambiguo: "carro ambíguo",
  ano_fora_faixa: "ano fora do catálogo",
  motor_nao_confere: "motor não confere",
  dados_invalidos: "dados incompletos",
  // com a equipe
  cliente_pediu: "pediu uma pessoa",
  reclamacao: "reclamação",
  servico_ja_feito: "serviço já feito",
  remarcar_cancelar: "remarcar/cancelar",
  veiculo_nao_encontrado: "carro não encontrado",
  duvida_tecnica: "dúvida técnica",
  atendente_respondeu: "equipe respondeu pelo celular",
  // fora do escopo
  freio: "freio",
  suspensao: "suspensão",
  alinhamento_pneu: "alinhamento/pneu",
  bateria: "bateria",
  revisao_completa: "revisão completa",
  outra_peca: "outra peça",
  outro_servico: "outro serviço",
  marketing: "propaganda",
  // saídas e voltas
  sem_resposta: "7 dias sem resposta",
  agendamento_cancelado: "agendamento cancelado",
  servico_realizado: "serviço realizado",
  pausa_expirou: "Carter voltou a responder",
  devolvido_ao_carter: "devolvida ao Carter pela equipe",
  primeira_mensagem: "primeira mensagem",
  outro: "outro",
};

export function nomeMotivo(motivo: string | null | undefined): string {
  if (!motivo) return "";
  return MOTIVOS[motivo] ?? motivo.replace(/_/g, " ");
}

export const NOME_ORIGEM: Record<string, string> = {
  agente: "Carter",
  sql: "automático",
  equipe: "equipe",
  cron: "rotina automática",
  backfill: "histórico",
};

/** "5 min", "3 h", "2 dias" desde a data (ISO). */
export function tempoDesde(iso: string, agora: number = Date.now()): string {
  const min = Math.max(0, Math.floor((agora - new Date(iso).getTime()) / 60000));
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  if (h < 48) return `${h} h`;
  return `${Math.floor(h / 24)} dias`;
}

export function nomeServico(servico: string | null): string {
  if (servico === "motor") return "Óleo do motor";
  if (servico === "cambio") return "Câmbio automático";
  return "";
}
