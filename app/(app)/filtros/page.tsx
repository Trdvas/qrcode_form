import { requireContext } from "@/lib/supabase/context";
import { createClient } from "@/lib/supabase/server";
import type { Filtro } from "@/types/database";
import ProdutosServicosTabs from "../produtos-servicos-tabs";
import FiltrosLista, { type Aplicacao, type FiltroComCarros } from "./filtros-lista";
import { Package } from "lucide-react";
import PageHeader from "@/components/page-header";
import Link from "next/link";

type VeiculoMotor = {
  modelo: string;
  montadora: string;
  motor_descricao: string | null;
  ano_inicio: number | null;
  ano_fim: number | null;
};
type Linha = Filtro & { veiculos_motor: VeiculoMotor[] | null };

/** Carro do catálogo de câmbio (tabela `veiculos`): uma linha por modelo + ano + motor. */
type VeiculoCambio = { modelo: string; montadora: string; motor: string | null; ano: number | null };
type LinhaCambio = Filtro & { internos: VeiculoCambio[] | null; externos: VeiculoCambio[] | null };

/**
 * Junta os anos de cada carro em faixas (ex.: 2017, 2018, 2019 → 2017 a 2019) e marca se o filtro
 * é interno ou externo naquele câmbio.
 */
function montarAplicacaoCambio(internos: VeiculoCambio[], externos: VeiculoCambio[]): Aplicacao[] {
  const grupos = new Map<string, { base: Omit<Aplicacao, "anoInicio" | "anoFim">; anos: number[] }>();
  const juntar = (lista: VeiculoCambio[], posicao: string) => {
    for (const v of lista) {
      const base = {
        montadora: v.montadora.trim(),
        modelo: v.modelo.trim(),
        motor: (v.motor ?? "").trim(),
        posicao,
      };
      const chave = [base.montadora, base.modelo, base.motor, posicao].join("|").toLowerCase();
      const g = grupos.get(chave) ?? { base, anos: [] };
      if (v.ano != null) g.anos.push(v.ano);
      grupos.set(chave, g);
    }
  };
  juntar(internos, "Interno");
  juntar(externos, "Externo");

  const saida: Aplicacao[] = [];
  for (const { base, anos } of Array.from(grupos.values())) {
    const ordenados = Array.from(new Set(anos)).sort((a, b) => a - b);
    if (ordenados.length === 0) {
      saida.push({ ...base, anoInicio: null, anoFim: null });
      continue;
    }
    let inicio = ordenados[0];
    let anterior = ordenados[0];
    for (const ano of ordenados.slice(1).concat([Number.NaN])) {
      if (ano === anterior + 1) {
        anterior = ano;
        continue;
      }
      saida.push({ ...base, anoInicio: inicio, anoFim: anterior });
      inicio = ano;
      anterior = ano;
    }
  }
  return saida.sort(
    (x, y) =>
      x.montadora.localeCompare(y.montadora, "pt-BR") ||
      x.modelo.localeCompare(y.modelo, "pt-BR") ||
      x.motor.localeCompare(y.motor, "pt-BR") ||
      (x.anoInicio ?? 0) - (y.anoInicio ?? 0),
  );
}

/** Remove linhas repetidas (mesmo carro/motor/anos) e ordena por montadora, modelo, motor e ano. */
function montarAplicacao(veiculos: VeiculoMotor[]): Aplicacao[] {
  const vistos = new Map<string, Aplicacao>();
  for (const v of veiculos) {
    const a: Aplicacao = {
      montadora: v.montadora.trim(),
      modelo: v.modelo.trim(),
      motor: (v.motor_descricao ?? "").trim(),
      anoInicio: v.ano_inicio,
      anoFim: v.ano_fim,
    };
    const chave = [a.montadora, a.modelo, a.motor, a.anoInicio, a.anoFim].join("|").toLowerCase();
    if (!vistos.has(chave)) vistos.set(chave, a);
  }
  return Array.from(vistos.values()).sort(
    (x, y) =>
      x.montadora.localeCompare(y.montadora, "pt-BR") ||
      x.modelo.localeCompare(y.modelo, "pt-BR") ||
      x.motor.localeCompare(y.motor, "pt-BR") ||
      (x.anoInicio ?? 0) - (y.anoInicio ?? 0),
  );
}

async function carregarMotor(supabase: ReturnType<typeof createClient>) {
  // Filtros de óleo do motor, com os carros de `veiculos_motor`.
  const { data, error } = await supabase
    .from("filtros")
    .select(
      "id, codigo, descricao, preco, criado_em, veiculos_motor(modelo, montadora, motor_descricao, ano_inicio, ano_fim)",
    )
    .ilike("descricao", "%óleo do motor%")
    .order("codigo", { ascending: true });

  const filtros: FiltroComCarros[] = ((data as Linha[] | null) ?? []).map((f) => ({
    id: f.id,
    codigo: f.codigo,
    preco: Number(f.preco),
    aplicacao: montarAplicacao(f.veiculos_motor ?? []),
  }));
  return { filtros, error };
}

async function carregarCambio(supabase: ReturnType<typeof createClient>) {
  // Filtros de câmbio: descrição "Filtro de óleo do câmbio WEGA" (cadastrados em 14/12) ou vazia (os antigos).
  // Os carros vêm de `veiculos`, que aponta para o filtro interno e/ou externo do câmbio.
  const { data, error } = await supabase
    .from("filtros")
    .select(
      "id, codigo, descricao, preco, criado_em, " +
        "internos:veiculos!veiculos_filtro_interno_id_fkey(modelo, montadora, motor, ano), " +
        "externos:veiculos!veiculos_filtro_externo_id_fkey(modelo, montadora, motor, ano)",
    )
    .or("descricao.ilike.%câmbio%,descricao.is.null")
    .order("codigo", { ascending: true });

  const filtros: FiltroComCarros[] = ((data as unknown as LinhaCambio[] | null) ?? []).map((f) => ({
    id: f.id,
    codigo: f.codigo,
    preco: Number(f.preco),
    aplicacao: montarAplicacaoCambio(f.internos ?? [], f.externos ?? []),
  }));
  return { filtros, error };
}

export default async function FiltrosPage({ searchParams }: { searchParams?: { tipo?: string } }) {
  await requireContext();
  const supabase = createClient();
  const cambio = searchParams?.tipo === "cambio";

  const { filtros, error } = cambio ? await carregarCambio(supabase) : await carregarMotor(supabase);

  return (
    <div className="space-y-6">
      <PageHeader
        icone={Package}
        titulo="Produtos e serviços"
        descricao="Os preços daqui são os que o Carter usa nos orçamentos do WhatsApp."
      />

      <div className="space-y-2">
        <ProdutosServicosTabs ativa="filtros" />
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-sm">
            <Link
              href="/filtros"
              className={`rounded-md px-3 py-1.5 font-medium ${!cambio ? "bg-brand-600 text-white" : "text-slate-600 hover:text-brand-600"}`}
            >
              Óleo do motor
            </Link>
            <Link
              href="/filtros?tipo=cambio"
              className={`rounded-md px-3 py-1.5 font-medium ${cambio ? "bg-brand-600 text-white" : "text-slate-600 hover:text-brand-600"}`}
            >
              Câmbio automático
            </Link>
          </div>
          <p className="text-sm text-slate-500">
            {cambio
              ? "Filtros do câmbio automático e os carros que usam cada um (interno ou externo). Só entram no orçamento quando são trocados junto com o óleo. A alteração vale no próximo orçamento."
              : "Filtros de óleo do motor e os carros que usam cada um. A alteração vale no próximo orçamento."}
          </p>
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error.message}</p>}

      <FiltrosLista key={cambio ? "cambio" : "motor"} filtros={filtros} />
    </div>
  );
}
