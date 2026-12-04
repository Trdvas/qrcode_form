import { requireContext } from "@/lib/supabase/context";
import { createClient } from "@/lib/supabase/server";
import type { Produto } from "@/types/database";
import ProdutosServicosTabs from "../produtos-servicos-tabs";
import ProdutoRow from "./produto-row";
import NovoProdutoForm from "./novo-produto-form";
import { Droplet, Package } from "lucide-react";
import PageHeader from "@/components/page-header";
import EmptyState from "@/components/empty-state";

export default async function ProdutosPage() {
  await requireContext();
  const supabase = createClient();

  const { data: produtos, error } = await supabase
    .from("produtos")
    .select("*")
    .order("marca", { ascending: true });

  return (
    <div className="space-y-6">
      <PageHeader
        icone={Package}
        titulo="Produtos e serviços"
        descricao="Os preços daqui são os que o Carter usa nos orçamentos do WhatsApp."
      />

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2">
          <ProdutosServicosTabs ativa="produtos" />
          <p className="text-sm text-slate-500">Óleos e o preço do litro. A alteração vale no próximo orçamento.</p>
        </div>
        <NovoProdutoForm />
      </div>

      {error && <p className="text-sm text-red-600">{error.message}</p>}

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[560px]">
          <thead>
            <tr className="thead-row">
              <th className="px-4 py-3">Marca</th>
              <th className="px-4 py-3">Especificação</th>
              <th className="px-4 py-3">Preço/litro</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {(produtos as Produto[] | null)?.map((produto) => (
              <ProdutoRow key={produto.id} produto={produto} />
            ))}
          </tbody>
        </table>
        {(!produtos || produtos.length === 0) && (
          <EmptyState
            icone={Droplet}
            titulo="Nenhum óleo cadastrado ainda"
            texto='Use o botão "Adicionar produto" para cadastrar o primeiro.'
          />
        )}
      </div>
    </div>
  );
}
