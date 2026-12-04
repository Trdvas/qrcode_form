import { requireContext } from "@/lib/supabase/context";
import { createClient } from "@/lib/supabase/server";
import type { Servico } from "@/types/database";
import ProdutosServicosTabs from "../produtos-servicos-tabs";
import ServicoRow from "./servico-row";
import NovoServicoForm from "./novo-servico-form";
import { Package, Wrench } from "lucide-react";
import PageHeader from "@/components/page-header";
import EmptyState from "@/components/empty-state";

export default async function ServicosPage() {
  await requireContext();
  const supabase = createClient();

  const { data: servicos, error } = await supabase
    .from("servicos")
    .select("*")
    .order("nome", { ascending: true });

  return (
    <div className="space-y-6">
      <PageHeader
        icone={Package}
        titulo="Produtos e serviços"
        descricao="Os preços daqui são os que o Carter usa nos orçamentos do WhatsApp."
      />

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2">
          <ProdutosServicosTabs ativa="servicos" />
          <p className="text-sm text-slate-500">
            Mão de obra da troca de óleo. Clique no status para ativar ou desativar um serviço.
          </p>
        </div>
        <NovoServicoForm />
      </div>

      {error && <p className="text-sm text-red-600">{error.message}</p>}

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[560px]">
          <thead>
            <tr className="thead-row">
              <th className="px-4 py-3">Nome</th>
              <th className="px-4 py-3">Mão de obra</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {(servicos as Servico[] | null)?.map((servico) => (
              <ServicoRow key={servico.id} servico={servico} />
            ))}
          </tbody>
        </table>
        {(!servicos || servicos.length === 0) && (
          <EmptyState
            icone={Wrench}
            titulo="Nenhum serviço cadastrado ainda"
            texto='Use o botão "Adicionar serviço" para cadastrar o primeiro.'
          />
        )}
      </div>
    </div>
  );
}
