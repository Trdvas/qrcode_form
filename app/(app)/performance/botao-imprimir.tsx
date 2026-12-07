"use client";

import { Printer } from "lucide-react";

/** Abre a janela de impressão do navegador (dá para salvar como PDF). O menu e o cabeçalho somem na impressão. */
export default function BotaoImprimir() {
  return (
    <button type="button" onClick={() => window.print()} className="btn-secondary">
      <Printer className="h-4 w-4" /> Imprimir / PDF
    </button>
  );
}
