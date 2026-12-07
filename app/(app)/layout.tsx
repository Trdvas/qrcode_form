import { Wrench, LogOut } from "lucide-react";
import { requireContext, getNegocioNome } from "@/lib/supabase/context";
import { signOut } from "@/app/auth/actions";
import { nomeFromEmail, iniciaisFromEmail } from "@/lib/ui/user-display";
import SidebarNav from "./sidebar-nav";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requireContext();
  const negocioNome = await getNegocioNome();

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden print:!hidden h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white sm:flex">
        <div className="flex items-center gap-3 px-5 py-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm shadow-brand-600/30">
            <Wrench className="h-5 w-5" strokeWidth={2} />
          </span>
          <div className="min-w-0 leading-tight">
            <p className="text-[15px] font-bold text-slate-900">Painel de Gestão</p>
            <p className="truncate text-xs text-slate-500">{negocioNome}</p>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto pt-2">
          <SidebarNav isAdmin={ctx.isAdmin} />
        </div>
        <div className="m-3 rounded-xl bg-brand-50 p-4">
          <p className="text-sm font-semibold text-brand-800">Carter no WhatsApp</p>
          <p className="mt-1 text-xs leading-relaxed text-brand-700/80">
            Orçamentos, agendamentos e ofertas feitos pelo bot aparecem aqui automaticamente.
          </p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="print:hidden sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur sm:px-8">
          <div className="flex items-center gap-2 sm:hidden">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
              <Wrench className="h-4 w-4" strokeWidth={2} />
            </span>
            <p className="text-sm font-semibold text-slate-900">{negocioNome}</p>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                {iniciaisFromEmail(ctx.email)}
              </span>
              <div className="hidden leading-tight sm:block">
                <p className="text-sm font-medium text-slate-900">{nomeFromEmail(ctx.email)}</p>
                <p className="text-xs text-slate-500">{ctx.isAdmin ? "Administrador" : "Operador"}</p>
              </div>
            </div>
            <form action={signOut}>
              <button type="submit" className="btn-secondary px-3" title="Sair do painel">
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Sair</span>
              </button>
            </form>
          </div>
        </header>
        <div className="print:hidden">
          <SidebarNav isAdmin={ctx.isAdmin} variante="topo" />
        </div>
        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
