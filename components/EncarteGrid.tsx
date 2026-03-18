"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { ENCARTE_LIST, type Encarte } from "@/data/encartes";
import { lojas as LOJAS } from "@/types/lojas.types";

type Tab = "ativos" | "encerrados";

function isActive(e: Encarte, today = new Date()) {
  const de = new Date(e.validadeDe);
  const ate = new Date(e.validadeAte);
  // considera ativo se hoje está dentro (inclusive)
  return today >= new Date(de.setHours(0, 0, 0, 0)) &&
         today <= new Date(ate.setHours(23, 59, 59, 999));
}
function fmt(d: string) {
  return new Date(d).toLocaleDateString("pt-BR");
}
function lojaNomeById(id: number) {
  const l = LOJAS.find((x) => x.id === id);
  return l ? l.nome : `Loja ${id}`;
}

export default function EncarteGrid() {
  const [tab, setTab] = useState<Tab>("ativos");
  const [q, setQ] = useState("");
  const [lojaId, setLojaId] = useState<number | "todas">("todas");

  const filtered = useMemo(() => {
    return ENCARTE_LIST.filter((e) => {
      const matchTab = tab === "ativos" ? isActive(e) : !isActive(e);
      const matchText =
        !q ||
        e.titulo.toLowerCase().includes(q.toLowerCase());
      const matchLoja =
        lojaId === "todas" || !e.lojas || e.lojas.includes(lojaId as number);
      return matchTab && matchText && matchLoja;
    }).sort((a, b) => b.validadeDe.localeCompare(a.validadeDe));
  }, [tab, q, lojaId]);

  return (
    <div className="space-y-6">
      {/* Controles */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="inline-flex overflow-hidden rounded-xl border bg-white">
          <button
            onClick={() => setTab("ativos")}
            className={`px-4 py-2 text-sm font-semibold ${
              tab === "ativos" ? "bg-blue-600 text-white" : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            Ativos
          </button>
          <button
            onClick={() => setTab("encerrados")}
            className={`px-4 py-2 text-sm font-semibold ${
              tab === "encerrados" ? "bg-blue-600 text-white" : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            Encerrados
          </button>
        </div>

        <div className="flex gap-3">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar encarte…"
            className="w-full md:w-72 rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-400"
          />
          <select
            value={lojaId}
            onChange={(e) => {
              const v = e.target.value;
              setLojaId(v === "todas" ? "todas" : Number(v));
            }}
            className="rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-400"
          >
            <option value="todas">Todas as lojas</option>
            {LOJAS.map((l) => (
              <option key={l.id} value={l.id}>
                {l.nome}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((e) => (
          <article key={e.id} className="rounded-2xl border bg-white shadow-sm overflow-hidden flex flex-col">
            <div className="relative aspect-[4/5] w-full bg-slate-100">
              <Image
                src={e.imagem}
                alt={e.titulo}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover"
                priority={false}
              />
            </div>

            <div className="p-5 flex-1 flex flex-col">
              <h3 className="text-lg font-semibold text-slate-900">{e.titulo}</h3>
              <p className="mt-1 text-sm text-slate-600">
                Válido de <strong>{fmt(e.validadeDe)}</strong> até{" "}
                <strong>{fmt(e.validadeAte)}</strong>
              </p>
              {e.lojas && (
                <p className="mt-1 text-sm text-slate-500">
                  Lojas: {e.lojas.map(lojaNomeById).join(", ")}
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={e.pdf}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-white text-sm font-semibold hover:bg-blue-700"
                >
                  Abrir PDF
                </a>
                <a
                  href={e.pdf}
                  download
                  className="rounded-lg border border-blue-600 px-4 py-2 text-blue-700 text-sm font-semibold hover:bg-blue-50"
                >
                  Baixar
                </a>
              </div>

              {!isActive(e) && (
                <span className="mt-3 inline-block w-fit rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                  Encerrado
                </span>
              )}
            </div>
          </article>
        ))}
      </div>

      {/* Vazio */}
      {filtered.length === 0 && (
        <div className="rounded-2xl border bg-white p-8 text-center text-slate-600">
          Nenhum encarte encontrado para os filtros selecionados.
        </div>
      )}
    </div>
  );
}
