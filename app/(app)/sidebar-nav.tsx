"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Calendar,
  ChartColumn,
  Package,
  Settings,
  SquareKanban,
  Tag,
  type LucideIcon,
} from "lucide-react";

type Item = { href: string; label: string; icon: LucideIcon; match: (path: string) => boolean };

const NAV_ITEMS: Item[] = [
  {
    href: "/dashboard",
    label: "Início",
    icon: LayoutDashboard,
    match: (path) => path === "/dashboard",
  },
  {
    href: "/conversas",
    label: "Conversas",
    icon: SquareKanban,
    match: (path) => path.startsWith("/conversas"),
  },
  {
    href: "/performance",
    label: "Performance",
    icon: ChartColumn,
    match: (path) => path.startsWith("/performance"),
  },
  {
    href: "/agendamentos",
    label: "Agendamentos",
    icon: Calendar,
    match: (path) => path.startsWith("/agendamentos"),
  },
  {
    href: "/ofertas",
    label: "Ofertas de retorno",
    icon: Tag,
    match: (path) => path.startsWith("/ofertas"),
  },
  {
    href: "/produtos",
    label: "Produtos e serviços",
    icon: Package,
    match: (path) => path.startsWith("/produtos") || path.startsWith("/filtros") || path.startsWith("/servicos"),
  },
];

const ADMIN_ITEM: Item = {
  href: "/admin",
  label: "Configurações",
  icon: Settings,
  match: (path) => path.startsWith("/admin"),
};

/**
 * Menu do painel. "lateral" = barra da esquerda (computador); "topo" = faixa rolável abaixo do
 * cabeçalho (celular), para o menu não sumir em telas pequenas.
 */
export default function SidebarNav({
  isAdmin,
  variante = "lateral",
}: {
  isAdmin: boolean;
  variante?: "lateral" | "topo";
}) {
  const pathname = usePathname();
  const items = isAdmin ? [...NAV_ITEMS, ADMIN_ITEM] : NAV_ITEMS;

  if (variante === "topo") {
    return (
      <nav className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-white px-3 py-2 sm:hidden">
        {items.map((item) => {
          const ativo = item.match(pathname);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                ativo ? "bg-brand-600 text-white" : "text-slate-600 hover:bg-brand-50"
              }`}
            >
              <Icon className="h-4 w-4" strokeWidth={2} />
              {item.label}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <nav className="space-y-1 px-3">
      <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Menu</p>
      {items.map((item) => {
        const ativo = item.match(pathname);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors ${
              ativo
                ? "bg-brand-50 font-semibold text-brand-700"
                : "font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            {ativo && <span className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-brand-600" />}
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                ativo ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-500 group-hover:bg-white"
              }`}
            >
              <Icon className="h-4 w-4" strokeWidth={2} />
            </span>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
