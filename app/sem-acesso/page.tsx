import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function SemAcessoPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="card w-full max-w-md p-8 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
          <ShieldAlert className="h-7 w-7" />
        </span>
        <h1 className="mt-4 text-xl font-bold text-slate-900">Conta sem acesso configurado</h1>
        <p className="mt-2 text-sm text-slate-500">
          Seu login foi criado, mas ainda não há um perfil de acesso configurado. Peça ao administrador do
          negócio para liberar seu acesso.
        </p>
        <Link href="/login" className="btn-primary mt-6 w-full">
          Voltar para o login
        </Link>
      </div>
    </div>
  );
}
