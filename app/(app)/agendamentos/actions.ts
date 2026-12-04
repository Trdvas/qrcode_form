"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireContext } from "@/lib/supabase/context";

/**
 * Cancela um agendamento confirmado. Status "cancelado":
 * libera o horário para o bot, o lembrete não é enviado e o bot não o considera mais.
 * O cliente NÃO é avisado pelo WhatsApp automaticamente.
 */
export async function cancelarAgendamento(agendamentoId: string) {
  await requireContext();
  const supabase = createClient();

  const { data, error } = await supabase
    .from("agendamentos")
    .update({ status: "cancelado" })
    .eq("id", agendamentoId)
    .eq("status", "confirmado")
    .select("id");

  if (error) throw new Error(error.message);
  if (!data || data.length === 0) throw new Error("Este agendamento não está mais confirmado.");

  revalidatePath("/agendamentos");
  revalidatePath(`/agendamentos/${agendamentoId}`);
  revalidatePath("/dashboard");
}
