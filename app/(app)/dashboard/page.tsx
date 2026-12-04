import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRight,
  CalendarClock,
  CalendarDays,
  Car,
  ChevronRight,
  Clock,
  Droplet,
  FileText,
  Filter,
  Tag,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { getNegocioNome, requireContext } from "@/lib/supabase/context";
import { createClient } from "@/lib/supabase/server";
import type { AgendamentoPainel } from "@/types/database";
import { badgeClass } from "@/lib/ui/badge";
import { FUSO, hojeLocal, limitesDoDia } from "@/lib/datas";
import { formatBRL } from "@/lib/ofertas";
import { avistaCobrar, cartaoCobrar, nomeServico, temOferta, textoDuracao } from "@/lib/agendamentos";

// ---------- datas no fuso da oficina ----------

function horaLocal(iso: string): string {
  return new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: FUSO });
}

function diaLongo(d: Date | string): string {
  const s = new Date(d).toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    timeZone: FUSO,
  });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function chaveDia(iso: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: FUSO }).format(new Date(iso));
}

function saudacao(): string {
  const h = Number(
    new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: FUSO }).format(new Date())
  );
  if (h < 12) return "Bom dia";
  if (h < 18) return "Boa tarde";
  return "Boa noite";
}

function plural(n: number, um: string, varios: string): string {
  return `${n} ${n === 1 ? um : varios}`;
}

/** Valor que a equipe vai cobrar à vista (ou, sem esse dado, o do cartão). */
function valorPrevisto(a: AgendamentoPainel): number {
  return Number(avistaCobrar(a) ?? cartaoCobrar(a) ?? 0);
}

// ---------- blocos visuais ----------

const CORES = {
  brand: "bg-brand-50 text-brand-600",
  green: "bg-green-50 text-green-600",
  sky: "bg-sky-50 text-sky-600",
  amber: "bg-amber-50 text-amber-600",
};

function CartaoNumero({
  href,
  icone: Icone,
  titulo,
  valor,
  dica,
  cor,
}: {
  href?: string;
  icone: LucideIcon;
  titulo: string;
  valor: ReactNode;
  dica: string;
  cor: keyof typeof CORES;
}) {
  const conteudo = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-600">{titulo}</p>
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${CORES[cor]}`}>
          <Icone className="h-5 w-5" strokeWidth={2} />
        </span>
      </div>
      <div>
        <p className="text-3xl font-bold tracking-tight text-slate-900">{valor}</p>
        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
          {dica}
          {href && <ChevronRight className="h-3.5 w-3.5 text-brand-600 transition group-hover:translate-x-0.5" />}
        </p>
      </div>
    </>
  );
  const base = "card flex flex-col justify-between gap-4 p-5";
  if (!href) return <div className={base}>{conteudo}</div>;
  return (
    <Link href={href} className={`${base} group transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md`}>
      {conteudo}
    </Link>
  );
}

function LinhaAgendamento({ a }: { a: AgendamentoPainel }) {
  const valor = valorPrevisto(a);
  return (
    <li>
      <Link
        href={`/agendamentos/${a.id}`}
        className="group flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-brand-50/60"
      >
        <div className="flex w-14 shrink-0 flex-col items-center rounded-lg bg-brand-50 py-1.5 text-brand-700">
          <span className="text-sm font-bold">{horaLocal(a.data_hora_inicio)}</span>
          <span className="text-[11px] text-brand-600">{textoDuracao(a.duracao_horas)}</span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-900">
            {a.veiculo || "Veículo não informado"}
            {a.cliente_nome && <span className="font-normal text-slate-500"> · {a.cliente_nome}</span>}
          </p>
          <p className="truncate text-xs text-slate-500">
            {nomeServico(a)}
            {a.oleo_marca && <> · {a.oleo_marca}</>}
          </p>
        </div>
        <div className="hidden shrink-0 text-right sm:block">
          {valor > 0 && <p className="text-sm font-semibold text-slate-900">{formatBRL(valor)}</p>}
          {temOferta(a) ? (
            <span className={badgeClass("success")}>Oferta</span>
          ) : (
            valor > 0 && <p className="text-[11px] text-slate-400">à vista</p>
          )}
        </div>
        <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-brand-600" />
      </Link>
    </li>
  );
}

const ATALHOS: { href: string; icone: LucideIcon; titulo: string; texto: string }[] = [
  {
    href: "/agendamentos",
    icone: CalendarDays,
    titulo: "Agendamentos",
    texto: "Serviços marcados, valores aprovados e cancelamento.",
  },
  {
    href: "/ofertas",
    icone: Tag,
    titulo: "Ofertas de retorno",
    texto: "Quem recebeu desconto para voltar e quem já fechou.",
  },
  {
    href: "/produtos",
    icone: Droplet,
    titulo: "Óleos e preços",
    texto: "Preço do litro de cada óleo usado nos orçamentos.",
  },
  {
    href: "/filtros",
    icone: Filter,
    titulo: "Filtros",
    texto: "Preço dos filtros de óleo e os carros que usam cada um.",
  },
  {
    href: "/servicos",
    icone: Wrench,
    titulo: "Mão de obra",
    texto: "Valores da mão de obra da troca de óleo.",
  },
];

// ---------- página ----------

export default async function DashboardPage() {
  await requireContext();
  const supabase = createClient();
  const negocioNome = await getNegocioNome();

  const hoje = limitesDoDia(hojeLocal());
  const daquiSeteDias = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  const seteDiasAtras = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const [hojeRes, proximosRes, orcamentosRes, ofertasRes] = await Promise.all([
    supabase
      .from("agendamentos_painel")
      .select("*")
      .eq("status", "confirmado")
      .gte("data_hora_inicio", hoje.inicio)
      .lte("data_hora_inicio", hoje.fim)
      .order("data_hora_inicio", { ascending: true }),
    supabase
      .from("agendamentos_painel")
      .select("*")
      .eq("status", "confirmado")
      .gt("data_hora_inicio", hoje.fim)
      .lte("data_hora_inicio", daquiSeteDias)
      .order("data_hora_inicio", { ascending: true }),
    supabase.from("orcamentos").select("id", { count: "exact", head: true }).gte("data_criacao", seteDiasAtras),
    supabase.from("ofertas_retorno_painel").select("id", { count: "exact", head: true }).eq("ativa", true),
  ]);

  const deHoje = (hojeRes.data as AgendamentoPainel[] | null) ?? [];
  const proximos = (proximosRes.data as AgendamentoPainel[] | null) ?? [];
  const orcamentos = orcamentosRes.count ?? 0;
  const ofertasAtivas = ofertasRes.count ?? 0;
  const erro = hojeRes.error?.message || proximosRes.error?.message;

  const previstoHoje = deHoje.reduce((s, a) => s + valorPrevisto(a), 0);
  const previstoSemana = proximos.reduce((s, a) => s + valorPrevisto(a), 0);

  // próximos dias agrupados por data
  const porDia = new Map<string, AgendamentoPainel[]>();
  for (const a of proximos) {
    const k = chaveDia(a.data_hora_inicio);
    porDia.set(k, [...(porDia.get(k) ?? []), a]);
  }

  const resumoHoje =
    deHoje.length === 0
      ? "Nenhum serviço na agenda de hoje. Os próximos aparecem logo abaixo."
      : `Hoje tem ${plural(deHoje.length, "serviço", "serviços")} na agenda` +
        (previstoHoje > 0 ? `, com previsão de ${formatBRL(previstoHoje)} à vista.` : ".");

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Boas-vindas */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 p-6 text-white shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-20 right-24 h-40 w-40 rounded-full bg-white/5" />
        <div className="relative">
          <p className="text-sm font-medium text-brand-100">
            {diaLongo(new Date())} · {negocioNome}
          </p>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{saudacao()}! 👋</h1>
          <p className="mt-2 max-w-xl text-sm text-brand-100 sm:text-base">{resumoHoje}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href="#agenda-hoje"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
            >
              <CalendarClock className="h-4 w-4" /> Ver agenda de hoje
            </a>
            <Link
              href="/agendamentos"
              className="inline-flex items-center gap-2 rounded-lg border border-white/30 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Todos os agendamentos <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {erro && <p className="text-sm text-red-600">{erro}</p>}

      {/* Números principais */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <CartaoNumero
          href={`/agendamentos?status=confirmado&data=${hojeLocal()}`}
          icone={CalendarClock}
          titulo="Serviços hoje"
          valor={deHoje.length}
          dica={previstoHoje > 0 ? `${formatBRL(previstoHoje)} previstos à vista` : "Ver a agenda do dia"}
          cor="brand"
        />
        <CartaoNumero
          href="/agendamentos?status=confirmado"
          icone={CalendarDays}
          titulo="Próximos 7 dias"
          valor={proximos.length}
          dica={previstoSemana > 0 ? `${formatBRL(previstoSemana)} previstos à vista` : "Ver próximos agendamentos"}
          cor="sky"
        />
        <CartaoNumero
          icone={FileText}
          titulo="Orçamentos (7 dias)"
          valor={orcamentos}
          dica="Opções escolhidas pelos clientes no WhatsApp"
          cor="green"
        />
        <CartaoNumero
          href="/ofertas"
          icone={Tag}
          titulo="Ofertas ativas"
          valor={ofertasAtivas}
          dica="Clientes com desconto de retorno valendo"
          cor="amber"
        />
      </section>

      {/* Agenda */}
      <section className="grid gap-6 lg:grid-cols-5">
        <div id="agenda-hoje" className="card scroll-mt-6 lg:col-span-3">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="font-semibold text-slate-900">Agenda de hoje</h2>
              <p className="text-xs text-slate-500">Clique em um serviço para ver produtos, valores e cancelar.</p>
            </div>
            <span className={badgeClass("info")}>{plural(deHoje.length, "serviço", "serviços")}</span>
          </div>
          {deHoje.length === 0 ? (
            <div className="flex flex-col items-center px-5 py-12 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                <Car className="h-6 w-6" />
              </span>
              <p className="mt-3 text-sm font-medium text-slate-900">Agenda livre hoje</p>
              <p className="mt-1 max-w-xs text-xs text-slate-500">
                Quando o Carter marcar um serviço no WhatsApp, ele aparece aqui.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {deHoje.map((a) => (
                <LinhaAgendamento key={a.id} a={a} />
              ))}
            </ul>
          )}
        </div>

        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="font-semibold text-slate-900">Próximos dias</h2>
              <p className="text-xs text-slate-500">Os próximos 7 dias, por data.</p>
            </div>
            <Link href="/agendamentos" className="text-sm font-medium text-brand-600 hover:underline">
              Ver todos
            </Link>
          </div>
          {proximos.length === 0 ? (
            <div className="flex flex-col items-center px-5 py-12 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <Clock className="h-6 w-6" />
              </span>
              <p className="mt-3 text-sm text-slate-500">Nenhum serviço marcado para os próximos dias.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {Array.from(porDia.entries()).map(([dia, lista]) => (
                <div key={dia}>
                  <p className="bg-slate-50 px-5 py-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {diaLongo(lista[0].data_hora_inicio)}
                  </p>
                  <ul className="divide-y divide-slate-100">
                    {lista.map((a) => (
                      <LinhaAgendamento key={a.id} a={a} />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Atalhos */}
      <section>
        <h2 className="text-lg font-semibold text-slate-900">O que você quer fazer?</h2>
        <p className="text-sm text-slate-500">Atalhos para as tarefas do dia a dia.</p>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {ATALHOS.map(({ href, icone: Icone, titulo, texto }) => (
            <Link
              key={href}
              href={href}
              className="card group flex flex-col p-5 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white">
                <Icone className="h-5 w-5" strokeWidth={2} />
              </span>
              <p className="mt-3 font-semibold text-slate-900">{titulo}</p>
              <p className="mt-1 flex-1 text-xs leading-relaxed text-slate-500">{texto}</p>
              <p className="mt-3 flex items-center gap-1 text-sm font-semibold text-brand-600">
                Abrir <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
