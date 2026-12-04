import { requireContext } from "@/lib/supabase/context";
import { createClient } from "@/lib/supabase/server";
import type { AgendamentoPainel } from "@/types/database";
import { badgeClass, statusAgendamentoTone } from "@/lib/ui/badge";
import { formatarDataHora, limitesDoDia } from "@/lib/datas";
import { formatBRL } from "@/lib/ofertas";
import { avistaCobrar, cartaoCobrar, nomeServico, temOferta, textoDuracao } from "@/lib/agendamentos";
import { CalendarDays, CalendarX, ChevronRight } from "lucide-react";
import PageHeader from "@/components/page-header";
import EmptyState from "@/components/empty-state";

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
      <PageHeader
        icone={CalendarDays}
        titulo="Agendamentos"
        descricao="Serviços marcados pelo Carter no WhatsApp. Clique em um deles para ver produtos, valores aprovados e cancelar."
      />

      <div className="card flex flex-wrap items-end justify-between gap-6 p-4">
        <div>
          <p className="label">Status</p>
          <div className="tabs">
            {STATUS_FILTROS.map((opt) => (
              <a
                key={opt.value}
                href={buildHref(opt.value, data)}
                className={`tab ${status === opt.value ? "tab-ativa" : ""}`}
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
            <tr className="thead-row">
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
                <tr key={ag.id} className="tbody-row">
                  <td className="px-4 py-3 text-sm font-medium text-slate-900">
                    <a href={href} className="font-semibold hover:text-brand-600">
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
                  <td className="px-4 py-3 text-sm font-medium text-slate-800">
                    {formatarDataHora(ag.data_hora_inicio)}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-500">{formatarDataHora(ag.data_hora_fim)}</td>
                  <td className="px-4 py-3 text-sm text-slate-700">
                    {avista !== null && <p className="font-medium text-green-700">{formatBRL(avista)} à vista</p>}
                    {cartao !== null && cartao !== undefined ? (
                      <p className="text-xs text-slate-500">{formatBRL(cartao)} no cartão</p>
                    ) : (
                      avista === null && "—"
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`${badgeClass(statusAgendamentoTone(ag.status))} capitalize`}>{ag.status}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <a href={href} className="btn-secondary whitespace-nowrap px-3 py-1.5 text-xs">
                      Ver detalhes <ChevronRight className="h-3.5 w-3.5" />
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {agendamentos.length === 0 && (
          <EmptyState
            icone={CalendarX}
            titulo="Nenhum agendamento encontrado"
            texto={
              status || data
                ? "Tente outra data ou status, ou limpe os filtros."
                : "Quando o Carter marcar um serviço no WhatsApp, ele aparece aqui."
            }
            acao={
              (status || data) && (
                <a href="/agendamentos" className="btn-secondary">
                  Limpar filtros
                </a>
              )
            }
          />
        )}
      </div>
    </div>
  );
}
