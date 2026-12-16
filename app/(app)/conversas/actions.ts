"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireContext } from "@/lib/supabase/context";

/**
 * "Devolver ao Carter": a conversa que estava com a equipe volta para a etapa em que estava antes
 * e a pausa do bot para esse cliente termina na hora (o Carter volta a responder a próxima mensagem).
 */
export async function devolverAoCarter(conversaId: string) {
  await requireContext();
  const supabase = createClient();

  const { error } = await supabase.rpc("devolver_ao_carter", { p_conversa_id: conversaId });
  if (error) throw new Error(error.message);

  revalidatePath("/conversas");
  revalidatePath(`/conversas/${conversaId}`);
}
