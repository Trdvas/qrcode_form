"use client";

import { useState, useTransition } from "react";
import { devolverAoCarter } from "./actions";

export default function DevolverButton({ id, compacto = false }: { id: string; compacto?: boolean }) {
  const [pending, startTransition] = useTransition();
  const [erro, setErro] = useState<string | null>(null);

  function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (
      !confirm(
        "Devolver esta conversa ao Carter?\n\n" +
          "A pausa do bot termina agora: a próxima mensagem do cliente será respondida pelo Carter."
      )
    )
      return;
    setErro(null);
    startTransition(async () => {
      try {
        await devolverAoCarter(id);
      } catch (err) {
        setErro(err instanceof Error ? err.message : "Erro ao devolver.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        className={compacto ? "btn-secondary px-2.5 py-1 text-xs" : "btn-primary"}
      >
        {pending ? "Devolvendo..." : "Devolver ao Carter"}
      </button>
      {erro && <p className="text-xs text-red-600">{erro}</p>}
    </div>
  );
}
