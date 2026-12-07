"use client";

import { useState } from "react";
import { DIAS_CURTOS, DIAS_SEMANA, diaCurto, lojaAberta, type PerformanceDia, type PerformanceMapa } from "@/lib/performance";

// Cores dos gráficos: a mesma escala roxa do painel (tailwind brand-*), validada para leitura
// (escala ordenada clara → escura; o tom mais claro ainda aparece sobre o fundo branco).
const ROXO = "#673de6"; // brand-600
const ESCALA = ["#f4f0ff", "#d5c8ff", "#b9a3ff", "#9671f5", "#673de6", "#3c1aa3"]; // brand-50/200/300/400/600/800

/** Ticks redondos para o eixo: 0, passo, 2·passo… cobrindo o máximo. */
function ticks(max: number): number[] {
  if (max <= 0) return [0, 1];
  const bruto = max / 4;
  const mag = Math.pow(10, Math.floor(Math.log10(bruto)));
  const passo = [1, 2, 5, 10].map((m) => m * mag).find((p) => p >= bruto) ?? bruto;
  const out: number[] = [];
  for (let v = 0; v <= max + passo * 0.001; v += passo) out.push(Math.round(v));
  if (out[out.length - 1] < max) out.push(out[out.length - 1] + Math.round(passo));
  return out;
}

/** Colunas: clientes que conversaram com o Carter por dia. Passar o mouse mostra o dia completo. */
export function GraficoDiario({ dias }: { dias: PerformanceDia[] }) {
  const [ativo, setAtivo] = useState<number | null>(null);
  const W = 720;
  const H = 220;
  const m = { top: 12, right: 8, bottom: 26, left: 30 };
  const iw = W - m.left - m.right;
  const ih = H - m.top - m.bottom;
  const max = Math.max(...dias.map((d) => d.conversas), 0);
  const eixo = ticks(max);
  const topo = eixo[eixo.length - 1] || 1;
  const banda = iw / Math.max(dias.length, 1);
  const larg = Math.max(Math.min(banda - 2, 22), 2); // 2px de folga entre colunas
  const y = (v: number) => m.top + ih - (v / topo) * ih;
  const passoRotulo = Math.ceil(dias.length / 10);

  const sel = ativo !== null ? dias[ativo] : null;
  const xSel = ativo !== null ? ((m.left + banda * ativo + banda / 2) / W) * 100 : 0;

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Conversas por dia">
        {eixo.map((t) => (
          <g key={t}>
            <line x1={m.left} x2={W - m.right} y1={y(t)} y2={y(t)} stroke="#e2e8f0" strokeWidth={1} />
            <text x={m.left - 6} y={y(t) + 3} textAnchor="end" fontSize={10} fill="#64748b">
              {t}
            </text>
          </g>
        ))}
        {dias.map((d, i) => {
          const cx = m.left + banda * i + banda / 2;
          const h = Math.max(y(0) - y(d.conversas), 0);
          const x0 = cx - larg / 2;
          const r = Math.min(4, larg / 2, h);
          const caminho =
            h > 0
              ? `M${x0},${y(0)} V${y(0) - h + r} Q${x0},${y(0) - h} ${x0 + r},${y(0) - h} H${x0 + larg - r} Q${x0 + larg},${y(0) - h} ${x0 + larg},${y(0) - h + r} V${y(0)} Z`
              : "";
          return (
            <g key={d.dia}>
              {h > 0 && <path d={caminho} fill={ROXO} opacity={ativo === null || ativo === i ? 1 : 0.45} />}
              {i % passoRotulo === 0 && (
                <text x={cx} y={H - 8} textAnchor="middle" fontSize={10} fill="#64748b">
                  {diaCurto(d.dia)}
                </text>
              )}
              {/* área de toque maior que a coluna */}
              <rect
                x={m.left + banda * i}
                y={m.top}
                width={banda}
                height={ih}
                fill="transparent"
                onMouseEnter={() => setAtivo(i)}
                onMouseLeave={() => setAtivo(null)}
              />
            </g>
          );
        })}
        <line x1={m.left} x2={W - m.right} y1={y(0)} y2={y(0)} stroke="#94a3b8" strokeWidth={1} />
      </svg>
      {sel && (
        <div
          className="pointer-events-none absolute top-0 z-20 -translate-x-1/2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg"
          style={{ left: `${xSel}%` }}
        >
          <p className="font-semibold text-slate-900">{diaCurto(sel.dia)}</p>
          <p className="text-slate-600">
            <span className="mr-1.5 inline-block h-2 w-2 rounded-sm" style={{ background: ROXO }} />
            {sel.conversas} {sel.conversas === 1 ? "conversa" : "conversas"}
          </p>
          <p className="text-slate-600">{sel.cotaram} receberam orçamento</p>
          <p className="text-slate-600">{sel.agendaram} marcaram serviço</p>
        </div>
      )}
    </div>
  );
}

/** Mapa de calor: em que dia e hora os clientes mandam mensagem. Segunda primeiro, domingo no fim. */
export function MapaCalor({ mapa }: { mapa: PerformanceMapa[] }) {
  const [ativo, setAtivo] = useState<PerformanceMapa | null>(null);
  const valor = new Map(mapa.map((c) => [`${c.dow}-${c.hora}`, c.n]));
  const max = Math.max(...mapa.map((c) => c.n), 1);
  const ordem = [1, 2, 3, 4, 5, 6, 0];
  const horas = Array.from({ length: 24 }, (_, h) => h);

  const cor = (n: number) => {
    if (!n) return "#f8fafc";
    const i = Math.min(ESCALA.length - 1, Math.max(1, Math.ceil((n / max) * (ESCALA.length - 1))));
    return ESCALA[i];
  };

  return (
    <div>
      <div className="overflow-x-auto">
        <div className="inline-grid min-w-full gap-[2px]" style={{ gridTemplateColumns: `40px repeat(24, minmax(16px, 1fr))` }}>
          <span />
          {horas.map((h) => (
            <span key={h} className="text-center text-[10px] text-slate-400">
              {h % 3 === 0 ? `${h}h` : ""}
            </span>
          ))}
          {ordem.map((dow) => (
            <div key={dow} className="contents">
              <span className="pr-2 text-right text-[11px] leading-5 text-slate-500">{DIAS_CURTOS[dow]}</span>
              {horas.map((h) => {
                const n = valor.get(`${dow}-${h}`) ?? 0;
                const aberta = lojaAberta(dow, h);
                return (
                  <span
                    key={h}
                    onMouseEnter={() => setAtivo({ dow, hora: h, n })}
                    onMouseLeave={() => setAtivo(null)}
                    className={`h-5 rounded-[3px] ${aberta ? "" : "outline outline-1 -outline-offset-1 outline-dashed outline-slate-300"} ${
                      ativo && ativo.dow === dow && ativo.hora === h ? "ring-2 ring-slate-900" : ""
                    }`}
                    style={{ background: cor(n) }}
                    title={`${DIAS_SEMANA[dow]}, ${h}h: ${n} ${n === 1 ? "mensagem" : "mensagens"}`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
        <p className="min-h-[1rem] font-medium text-slate-700">
          {ativo
            ? `${DIAS_SEMANA[ativo.dow]}, ${ativo.hora}h às ${ativo.hora + 1}h: ${ativo.n} ${ativo.n === 1 ? "mensagem" : "mensagens"}${
                lojaAberta(ativo.dow, ativo.hora) ? "" : " (loja fechada)"
              }`
            : "Passe o mouse num quadrinho para ver os números."}
        </p>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="inline-block h-3 w-3 rounded-[3px] outline outline-1 -outline-offset-1 outline-dashed outline-slate-300" />
            loja fechada
          </span>
          <span className="flex items-center gap-1">
            menos
            {ESCALA.map((c) => (
              <span key={c} className="inline-block h-3 w-3 rounded-[3px]" style={{ background: c }} />
            ))}
            mais
          </span>
        </div>
      </div>
    </div>
  );
}
