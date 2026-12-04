import { requireContext } from "@/lib/supabase/context";
import { createClient } from "@/lib/supabase/server";
import type { AgendamentoPainel } from "@/types/database";
import { badgeClass, statusAgendamentoTone } from "@/lib/ui/badge";
import { formatarDataHora, limitesDoDia } from "@/lib/datas";
import { formatBRL } from "@/lib/ofertas";
import { avistaCobrar, cartaoCobrar, nomeServico, temOferta, textoDuracao } from "@/lib/agendamentos";

const STATUS_FILTROS = [
  { value: "", label: "Todos" },
  { value: "confirmado", label: "Confirmado" },
  { value: "cancelado", label: "Cancelado" },
];

function buildHref(status: string, data: string) {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (data) params.set("data", data);
  const qs = params.toString();
  return qs ? `/agendamentos?${qs}` : "/agendamentos";
}

export default async function AgendamentosPage({
  searchParams,
}: {
  searchParams: { status?: string; data?: string };
}) {
  await requireContext();
  const supabase = createClient();

  const status = searchParams.status || "";
  const data = searchParams.data || "";

  let query = supabase
    .from("agendamentos_painel")
    .select("*")
    .order("data_hora_inicio", { ascending: false });

  if (status) query = query.eq("status", status);
  if (data) {
    const { inicio, fim } = limitesDoDia(data);
    query = query.gte("data_hora_inicio", inicio).lte("data_hora_inicio", fim);
  }

  const { data: linhas, error } = await query;
  const agendamentos = (linhas as AgendamentoPainel[] | null) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Agendamentos</h1>
        <p className="text-sm text-slate-500">Agendamentos criados pelo agente de IA no WhatsApp</p>
      </div>

      <div className="card flex flex-wrap items-end gap-6 p-4">
        <div>
          <p className="label">Status</p>
          <div className="inline-flex gap-1 rounded-lg bg-slate-100 p-1">
            {STATUS_FILTROS.map((opt) => (
              <a
                key={opt.value}
                href={buildHref(opt.value, data)}
                className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
                  status === opt.value
                    ? "bg-white text-brand-600 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {opt.label}
              </a>
            ))}
          </div>
        </div>

        <form method="get" className="flex items-end gap-3">
          {status && <input type="hidden" name="status" value={status} />}
          <div>
            <label className="label" htmlFor="data">
              Data
            </label>
            <input id="data" type="date" name="data" defaultValue={data} className="input" />
          </div>
          <button type="submit" className="btn-primary">
            Filtrar
          </button>
          {(status || data) && (
            <a href="/agendamentos" className="btn-secondary">
              Limpar filtros
            </a>
          )}
        </form>
      </div>

      {error && <p className="text-sm text-red-600">{error.message}</p>}

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[820px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
              <th className="px-4 py-3">Veículo / cliente</th>
              <th className="px-4 py-3">Serviço</th>
              <th className="px-4 py-3">Início</th>
              <th className="px-4 py-3">Fim</th>
              <th className="px-4 py-3">Valor aprovado</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {agendamentos.map((ag) => {
              const href = `/agendamentos/${ag.id}`;
              const avista = avistaCobrar(ag);
              const cartao = cartaoCobrar(ag);
              return (
                <tr key={ag.id} className="border-b border-slate-100 transition-colors hover:bg-slate-50">
                  <td className="px-4 py-3 text-sm font-medium text-slate-900">
                    <a href={href} className="hover:text-brand-600 hover:underline">
                      {ag.veiculo || "—"}
                    </a>
                    {ag.cliente_nome && <p className="text-xs font-normal text-slate-500">{ag.cliente_nome}</p>}
                    {temOferta(ag) && (
                      <p className="mt-1">
                        <span className={badgeClass("success")}>Oferta de retorno</span>
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-700">
                    {nomeServico(ag)}
                    <p className="text-xs text-slate-400">
                      {[ag.oleo_marca, textoDuracao(ag.duracao_horas)].filter(Boolean).join(" · ")}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-sm font-medium text-brand-600">
                    {formatarDataHora(ag.data_hora_inicio)}
                  </td>
                  <td className="px-4 py-3 text-sm font-medium text-brand-600">
                    {formatarDataHora(ag.data_hora_fim)}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-700">
                    {avista !== null && <p className="font-medium text-green-700">{formatBRL(avista)} à vista</p>}
                    {cartao !== null && cartao !== undefined ? (
                      <p className="text-xs text-slate-500">{formatBRL(cartao)} no cartão</p>
                    ) : (
                      avista === null && "—"
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <span className={badgeClass(statusAgendamentoTone(ag.status))}>{ag.status}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <a href={href} className="btn-secondary whitespace-nowrap px-3 py-1.5 text-xs">
                      Ver detalhes
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {agendamentos.length === 0 && (
          <p className="px-4 py-8 text-center text-sm text-slate-500">
            Nenhum agendamento encontrado para os filtros selecionados.
          </p>
        )}
      </div>
    </div>
  );
}
