// Tipos manuais espelhando o schema Supabase definido em supabase/migrations/0001_init.sql.
// Se preferir, substitua por tipos gerados via `supabase gen types typescript`.

export type Role = "admin" | "operador";

export type StatusAgendamento = "confirmado" | "concluido" | "cancelado";

export type StatusOrcamento = "enviado" | "em_negociacao" | "aprovado" | "recusado" | "expirado";

/** Dados do único negócio administrado por este painel (tabela singleton). */
export interface Negocio {
  id: true;
  nome: string;
  email_contato: string;
  criado_em: string;
}

export interface UsuarioPerfil {
  id: string;
  role: Role;
  criado_em: string;
}

export interface Produto {
  id: string;
  marca: string;
  especificacao: string;
  preco_litro: number;
  criado_em: string;
}

/** Filtro (tabela `filtros`). O preço é lido pelo bot na hora de orçar a troca de óleo. */
export interface Filtro {
  id: string;
  codigo: string;
  descricao: string | null;
  preco: number;
  criado_em: string;
}

export interface Servico {
  id: string;
  nome: string;
  preco_mao_obra: number;
  ativo: boolean;
  criado_em: string;
}

export interface Agendamento {
  id: string;
  session_id: string;
  veiculo: string | null;
  data_hora_inicio: string;
  data_hora_fim: string;
  status: StatusAgendamento | string;
  criado_em: string;
}

export interface Orcamento {
  id: string;
  session_id: string;
  veiculo: string | null;
  valor_total: number | null;
  status: StatusOrcamento | string;
  data_criacao: string;
  data_ultimo_contato: string | null;
}

/**
 * Agendamento com tudo o que foi aprovado (view `agendamentos_painel`).
 * Valores = "foto" da opção que o cliente escolheu no WhatsApp; valor_total = preço no cartão.
 * tem_detalhe = false em agendamentos antigos: só há orcamento_total, e os itens vêm do catálogo atual.
 * oferta_* preenchido quando o cliente fechou durante uma oferta de retorno (cobrar o preço da oferta).
 */
export interface AgendamentoPainel {
  id: string;
  session_id: string;
  status: StatusAgendamento | string;
  data_hora_inicio: string;
  data_hora_fim: string;
  duracao_horas: number;
  criado_em: string;
  lembrete_enviado_em: string | null;
  veiculo: string | null;
  tipo: "motor" | "cambio" | null;
  ano: string | null;
  motor: string | null;
  tipo_cambio: string | null;
  servico_nome: string | null;
  oleo_marca: string | null;
  oleo_especificacao: string | null;
  oleo_litros: number | null;
  filtro_codigo: string | null;
  filtro2_codigo: string | null;
  orcamento_id: string | null;
  orcamento_total: number | null;
  tem_detalhe: boolean;
  valor_oleo: number | null;
  valor_filtro: number | null;
  valor_mao_obra: number | null;
  valor_total: number | null;
  valor_avista: number | null;
  parcelas_max: number | null;
  valor_parcela: number | null;
  oferta_pct_avista: number | null;
  oferta_pct_cartao: number | null;
  oferta_avista: number | null;
  oferta_cartao: number | null;
  oferta_parcelas: number | null;
  oferta_parcela: number | null;
  oferta_valida_ate: string | null;
  /** Nome do WhatsApp do cliente (tabela clientes_whatsapp); null se o bot ainda não guardou. */
  cliente_nome: string | null;
}

/**
 * Oferta de retorno enviada pelo bot no follow-up de orçamento (view `ofertas_retorno_painel`).
 * 20% de desconto no óleo à vista ou 10% no óleo no cartão, válida ~48h.
 * "base_*" = opção citada na mensagem; "fechou_*" = opção que o cliente fechou durante a oferta (preço já com a oferta).
 */
export interface OfertaRetornoPainel {
  id: string;
  session_id: string;
  origem: "orcamento" | "cotacao";
  enviado_em: string;
  valido_ate: string;
  ativa: boolean;
  pct_avista: number;
  pct_cartao: number;
  tipo: "motor" | "cambio";
  carro: string;
  base_marca: string | null;
  base_avista: number | null;
  base_cartao: number | null;
  base_parcelas: number | null;
  base_parcela: number | null;
  orcamento_id: string | null;
  fechou_marca: string | null;
  fechou_avista: number | null;
  fechou_cartao: number | null;
  fechou_parcelas: number | null;
  fechou_parcela: number | null;
  agendamento_id: string | null;
  agendamento_inicio: string | null;
  agendamento_status: string | null;
}

/** Etapas do Kanban de conversas do Carter (tabela `conversas`). */
export type EtapaConversa =
  | "nova"
  | "identificando_veiculo"
  | "cotando"
  | "proposta_enviada"
  | "agendado"
  | "precisa_humano"
  | "concluida"
  | "fora_do_escopo"
  | "perdida";

/** Linha da view `kanban_quadro`: conversas abertas + encerradas nas últimas 24h (sem testes). */
export interface KanbanCartao {
  id: string;
  session_id: string;
  etapa: EtapaConversa;
  etapa_anterior: EtapaConversa | null;
  etapa_desde: string;
  servico: "motor" | "cambio" | null;
  veiculo: string | null;
  valor_total: number | null;
  agendado_para: string | null;
  motivo_saida: string | null;
  aberta_em: string;
  ultima_atividade: string;
  encerrada_em: string | null;
  tempo_na_etapa: string;
  limite_wip: number | null;
  tempo_alvo: string | null;
  cor: "ok" | "atencao" | "atrasado";
  cliente_nome: string | null;
  /** Produto da opção escolhida (marca + viscosidade), quando há orçamento registrado. */
  produto?: string | null;
  /** Produtos do último lote cotado pelo Carter (antes da escolha). */
  produtos?: string | null;
  opcoes_qtd?: number | null;
  preco_min?: number | null;
  preco_max?: number | null;
}

/** Tabela `conversas` (um cartão por conversa). */
export interface Conversa {
  id: string;
  session_id: string;
  etapa: EtapaConversa;
  etapa_anterior: EtapaConversa | null;
  etapa_desde: string;
  servico: "motor" | "cambio" | null;
  orcamento_id: string | null;
  agendamento_id: string | null;
  motivo_saida: string | null;
  versao_prompt: string | null;
  nota_satisfacao: number | null;
  aberta_em: string;
  ultima_atividade: string;
  encerrada_em: string | null;
}

/** Tabela `conversa_eventos`: linha do tempo do cartão. */
export interface ConversaEvento {
  id: number;
  conversa_id: string;
  de: EtapaConversa | null;
  para: EtapaConversa;
  origem: "agente" | "sql" | "equipe" | "cron" | "backfill";
  motivo: string | null;
  criado_em: string;
}

export interface Database {
  public: {
    Tables: {
      negocio: {
        Row: Negocio;
        Insert: Partial<Negocio>;
        Update: Partial<Negocio>;
        Relationships: [];
      };
      usuarios_perfil: {
        Row: UsuarioPerfil;
        Insert: Partial<UsuarioPerfil> & { id: string; role: Role };
        Update: Partial<UsuarioPerfil>;
        Relationships: [];
      };
      produtos: {
        Row: Produto;
        Insert: Partial<Produto> & {
          marca: string;
          especificacao: string;
          preco_litro: number;
        };
        Update: Partial<Produto>;
        Relationships: [];
      };
      servicos: {
        Row: Servico;
        Insert: Partial<Servico> & {
          nome: string;
          preco_mao_obra: number;
        };
        Update: Partial<Servico>;
        Relationships: [];
      };
      agendamentos: {
        Row: Agendamento;
        Insert: Partial<Agendamento> & {
          session_id: string;
          data_hora_inicio: string;
          data_hora_fim: string;
        };
        Update: Partial<Agendamento>;
        Relationships: [];
      };
      orcamentos: {
        Row: Orcamento;
        Insert: Partial<Orcamento> & { session_id: string };
        Update: Partial<Orcamento>;
        Relationships: [];
      };
      // Escrita só pelas funções do banco (RLS); o painel só lê.
      conversas: {
        Row: Conversa;
        Insert: never;
        Update: never;
        Relationships: [];
      };
      conversa_eventos: {
        Row: ConversaEvento;
        Insert: never;
        Update: never;
        Relationships: [];
      };
    };
    Views: {
      agendamentos_painel: {
        Row: AgendamentoPainel;
        Relationships: [];
      };
      ofertas_retorno_painel: {
        Row: OfertaRetornoPainel;
        Relationships: [];
      };
      kanban_quadro: {
        Row: KanbanCartao;
        Relationships: [];
      };
    };
    Functions: {
      painel_performance: {
        Args: { p_dias?: number };
        Returns: unknown;
      };
      painel_kanban: {
        Args: { p_dias?: number };
        Returns: unknown;
      };
      devolver_ao_carter: {
        Args: { p_conversa_id: string };
        Returns: Conversa;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
