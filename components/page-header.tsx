import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeft, type LucideIcon } from "lucide-react";

/**
 * Cabeçalho padrão das telas do painel: ícone em bloco roxo, título, uma frase curta explicando a tela
 * e, à direita, as ações principais (botões). Opcionalmente, um link "voltar".
 */
export default function PageHeader({
  icone: Icone,
  titulo,
  descricao,
  acoes,
  voltar,
}: {
  icone: LucideIcon;
  titulo: ReactNode;
  descricao?: ReactNode;
  acoes?: ReactNode;
  voltar?: { href: string; texto: string };
}) {
  return (
    <div className="space-y-3">
      {voltar && (
        <Link
          href={voltar.href}
          className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700"
        >
          <ChevronLeft className="h-4 w-4" /> {voltar.texto}
        </Link>
      )}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-sm shadow-brand-600/30">
            <Icone className="h-6 w-6" strokeWidth={2} />
          </span>
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{titulo}</h1>
            {descricao && <div className="mt-0.5 max-w-2xl text-sm text-slate-500">{descricao}</div>}
          </div>
        </div>
        {acoes && <div className="flex flex-wrap items-center gap-3">{acoes}</div>}
      </div>
    </div>
  );
}
