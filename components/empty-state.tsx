import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

/** Mensagem amigável no lugar de uma lista vazia: ícone, frase principal e uma dica do que fazer. */
export default function EmptyState({
  icone: Icone,
  titulo,
  texto,
  acao,
}: {
  icone: LucideIcon;
  titulo: string;
  texto?: ReactNode;
  acao?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-5 py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
        <Icone className="h-6 w-6" />
      </span>
      <p className="mt-3 text-sm font-semibold text-slate-900">{titulo}</p>
      {texto && <p className="mt-1 max-w-sm text-xs text-slate-500">{texto}</p>}
      {acao && <div className="mt-4">{acao}</div>}
    </div>
  );
}
