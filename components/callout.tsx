import type { ReactNode } from "react";
import { Info, Lightbulb, TriangleAlert, type LucideIcon } from "lucide-react";

const ESTILOS: Record<"info" | "dica" | "atencao", { classe: string; icone: LucideIcon }> = {
  info: { classe: "border-brand-100 bg-brand-50 text-brand-800", icone: Info },
  dica: { classe: "border-green-100 bg-green-50 text-green-800", icone: Lightbulb },
  atencao: { classe: "border-amber-200 bg-amber-50 text-amber-800", icone: TriangleAlert },
};

/** Caixa de aviso curta, com ícone, para explicar uma regra da tela sem poluir o título. */
export default function Callout({
  tipo = "info",
  titulo,
  children,
}: {
  tipo?: keyof typeof ESTILOS;
  titulo?: string;
  children: ReactNode;
}) {
  const { classe, icone: Icone } = ESTILOS[tipo];
  return (
    <div className={`flex gap-3 rounded-xl border px-4 py-3 text-sm ${classe}`}>
      <Icone className="mt-0.5 h-4 w-4 shrink-0" />
      <div>
        {titulo && <p className="font-semibold">{titulo}</p>}
        <div className={titulo ? "mt-0.5 opacity-90" : ""}>{children}</div>
      </div>
    </div>
  );
}
