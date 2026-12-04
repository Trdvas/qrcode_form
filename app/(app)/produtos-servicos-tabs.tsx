import Link from "next/link";
import { Droplet, Filter, Wrench, type LucideIcon } from "lucide-react";

type Aba = "produtos" | "filtros" | "servicos";

const ABAS: { id: Aba; href: string; label: string; icone: LucideIcon }[] = [
  { id: "produtos", href: "/produtos", label: "Óleos", icone: Droplet },
  { id: "filtros", href: "/filtros", label: "Filtros", icone: Filter },
  { id: "servicos", href: "/servicos", label: "Mão de obra", icone: Wrench },
];

/**
 * Navegação em formato de abas entre /produtos, /filtros e /servicos. Continuam sendo
 * rotas independentes — isto é só o visual de "abas".
 */
export default function ProdutosServicosTabs({ ativa }: { ativa: Aba }) {
  return (
    <div className="tabs">
      {ABAS.map(({ id, href, label, icone: Icone }) => (
        <Link key={id} href={href} className={`tab ${ativa === id ? "tab-ativa" : ""}`}>
          <Icone className="h-4 w-4" />
          {label}
        </Link>
      ))}
    </div>
  );
}
