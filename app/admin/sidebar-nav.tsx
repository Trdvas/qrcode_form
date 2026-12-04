"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Settings, type LucideIcon } from "lucide-react";

const NAV_ITEMS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/admin", label: "Configurações do negócio", icon: Settings },
];

export default function AdminSidebarNav() {
  const pathname = usePathname();

  return (
    <nav className="space-y-1 px-3">
      <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Administração</p>
      {NAV_ITEMS.map((item) => {
        const ativo = pathname === item.href || pathname.startsWith(`${item.href}/`);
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
              className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                ativo ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-500"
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
