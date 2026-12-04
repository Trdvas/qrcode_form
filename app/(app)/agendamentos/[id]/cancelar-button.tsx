"use client";

import { useState, useTransition } from "react";
import { cancelarAgendamento } from "../actions";

export default function CancelarAgendamentoButton({ id, descricao }: { id: string; descricao: string }) {
  const [pending, startTransition] = useTransition();
  const [erro, setErro] = useState<string | null>(null);

  function handleClick() {
    if (
      !confirm(
        `Cancelar o agendamento de ${descricao}?\n\n` +
          "O horário fica livre para outro cliente. O cliente NÃO é avisado pelo WhatsApp: avise-o você."
      )
    )
      return;
    setErro(null);
    startTransition(async () => {
      try {
        await cancelarAgendamento(id);
      } catch (e) {
        setErro(e instanceof Error ? e.message : "Erro ao cancelar.");
      }
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button type="button" onClick={handleClick} disabled={pending} className="btn-danger">
        {pending ? "Cancelando..." : "Cancelar agendamento"}
      </button>
      {erro && <p className="text-sm text-red-600">{erro}</p>}
    </div>
  );
}
