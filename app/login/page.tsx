import { Suspense } from "react";
import { CalendarCheck, CircleCheck, Tag, Wrench } from "lucide-react";
import LoginForm from "./login-form";

const DESTAQUES = [
  { icone: CalendarCheck, texto: "Agenda do dia e próximos serviços marcados pelo Carter" },
  { icone: Tag, texto: "Ofertas de retorno e valores aprovados por cliente" },
  { icone: CircleCheck, texto: "Preços de óleo, filtro e mão de obra usados nos orçamentos" },
];

export default function LoginPage() {
  return (
    <div className="flex min-h-screen">
      {/* Lado roxo (só no computador) */}
      <div className="relative hidden w-1/2 overflow-hidden bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-32 left-10 h-72 w-72 rounded-full bg-white/5" />
        <div className="relative flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
            <Wrench className="h-6 w-6" />
          </span>
          <p className="text-lg font-bold">Painel de Gestão</p>
        </div>
        <div className="relative max-w-md">
          <h2 className="text-3xl font-bold leading-tight">Tudo o que o Carter fez no WhatsApp, num só lugar.</h2>
          <ul className="mt-8 space-y-4">
            {DESTAQUES.map(({ icone: Icone, texto }) => (
              <li key={texto} className="flex items-start gap-3 text-brand-100">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/15 text-white">
                  <Icone className="h-4 w-4" />
                </span>
                <span className="pt-1.5 text-sm">{texto}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-brand-200">Auto Peças Cardoso</p>
      </div>

      {/* Formulário */}
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-[380px]">
          <div className="mb-8 flex flex-col items-center text-center">
            <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm shadow-brand-600/30 lg:hidden">
              <Wrench className="h-6 w-6" strokeWidth={2} />
            </span>
            <h1 className="text-2xl font-bold text-slate-900">Bem-vindo de volta 👋</h1>
            <p className="mt-1 text-sm text-slate-500">Entre com seu e-mail e senha para continuar</p>
          </div>
          <Suspense fallback={null}>
            <LoginForm />
          </Suspense>
          <p className="mt-6 text-center text-xs text-slate-500">
            Problemas para acessar? Fale com o administrador do painel.
          </p>
        </div>
      </div>
    </div>
  );
}
