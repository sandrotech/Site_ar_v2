"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { GripVertical, ChevronDown, ChevronUp } from "lucide-react";
import Link from "next/link";

type LojaItem = {
  slug: string;
  nome: string;
  endereco: string;
  telefone: string;
  horario: string;
  estacionamento: string;
  img: string;
  maps: string;
};

export default function LojasAdminPage() {
  const [lojas, setLojas] = useState<LojaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [q, setQ] = useState("");

  async function uploadImage(file: File): Promise<string | null> {
    const data = new FormData();
    data.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: data });
    if (!res.ok) return null;
    const json = await res.json();
    return json.url as string;
  }

  useEffect(() => {
    const ac = new AbortController();
    let cancelled = false;
    const load = async () => {
      let result: LojaItem[] = [];
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const r = await fetch("/api/lojas-crud", { cache: "no-store", signal: ac.signal });
          const data: LojaItem[] = await r.json();
          result = Array.isArray(data) ? data : [];
          if (result.length > 0) break;
        } catch { }
        await new Promise((res) => setTimeout(res, 600));
      }
      if (!cancelled) {
        setLojas(result);
        setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; ac.abort(); };
  }, []);

  function reload() {
    setLoading(true);
    (async () => {
      let result: LojaItem[] = [];
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const r = await fetch("/api/lojas-crud", { cache: "no-store" });
          const data: LojaItem[] = await r.json();
          result = Array.isArray(data) ? data : [];
          if (result.length > 0) break;
        } catch { }
        await new Promise((res) => setTimeout(res, 600));
      }
      setLojas(result);
      setLoading(false);
    })();
  }

  function update(index: number, partial: Partial<LojaItem>) {
    setLojas((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], ...partial };
      return next;
    });
  }

  function add() {
    const novo: LojaItem = {
      slug: "",
      nome: "",
      endereco: "",
      telefone: "",
      horario: "",
      estacionamento: "",
      img: "",
      maps: "",
    };
    setLojas((prev) => [novo, ...prev]);
  }

  function remove(index: number) {
    setLojas((prev) => prev.filter((_, i) => i !== index));
  }

  function reorder(from: number, to: number) {
    if (from === to) return;
    setLojas((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  }

  async function save() {
    setSaving(true);
    const res = await fetch("/api/lojas-crud", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(lojas),
    });
    setSaving(false);
    if (!res.ok) alert("Falha ao salvar lojas");
    else alert("Lojas salvas com sucesso");
  }

  const SkeletonItem = () => (
    <div className="border border-slate-200 rounded-lg p-3 bg-white animate-pulse">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 flex-1">
          <div className="h-4 w-4 bg-slate-200 rounded" />
          <div className="space-y-1">
            <div className="h-3 w-40 bg-slate-200 rounded" />
            <div className="h-3 w-72 bg-slate-100 rounded" />
          </div>
        </div>
        <div className="h-5 w-16 bg-slate-200 rounded" />
      </div>
    </div>
  );

  return (
    <div className="flex flex-col lg:flex-row w-full p-6 gap-8">
      <div className="flex-1 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold text-[#0C266E]">Gerenciar Lojas</h1>
          <div className="flex items-center gap-3">
            <Link
              href="/administrator/dashboard"
              className="hidden md:inline-flex items-center gap-2 border border-slate-200 text-[#0C266E] px-4 py-2 rounded-md text-sm font-medium bg-white hover:bg-slate-50"
            >
              ← Voltar
            </Link>
            <button
              onClick={reload}
              className="hidden md:inline-flex items-center gap-2 border border-slate-200 text-[#0C266E] px-3 py-2 rounded-md text-sm bg-white hover:bg-slate-50"
            >
              Recarregar
            </button>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar loja…"
              className="hidden md:block w-64 border rounded-md px-3 py-2 text-sm"
            />
            <button
              onClick={add}
              className="flex items-center gap-2 bg-[#0C266E] hover:bg-[#2D7BFF] text-white px-4 py-2 rounded-md transition text-sm font-medium"
            >
              <span className="text-white font-bold leading-none text-lg">+</span>
              <span>Adicionar Loja</span>
            </button>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 space-y-6">
          {loading ? (
            <>
              <SkeletonItem />
              <SkeletonItem />
              <SkeletonItem />
            </>
          ) : lojas.length === 0 ? (
            <p className="text-slate-500 text-sm">Nenhuma loja cadastrada.</p>
          ) : (
            (q.trim() ? lojas.map((l, i) => ({ loja: l, i })).filter(({ loja }) =>
              (loja.nome || "").toLowerCase().includes(q.toLowerCase())
            ) : lojas.map((l, i) => ({ loja: l, i }))).map(({ loja, i }) => (
              <motion.div
                key={i}
                className={[
                  "border border-slate-200 rounded-lg p-3 bg-white",
                  draggingIndex === i ? "ring-1 ring-slate-300 cursor-grabbing" : "",
                  dragOverIndex === i ? "bg-slate-50" : ""
                ].join(" ")}
                draggable
                onDragStart={() => setDraggingIndex(i)}
                onDragOver={(e) => { e.preventDefault(); setDragOverIndex(i); }}
                onDrop={() => {
                  if (draggingIndex !== null) reorder(draggingIndex, i);
                  setDraggingIndex(null);
                  setDragOverIndex(null);
                }}
                onDragEnd={() => { setDraggingIndex(null); setDragOverIndex(null); }}
                layout
                transition={{ type: "spring", stiffness: 300, damping: 40 }}
              >
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    className="flex items-center gap-3 flex-1 text-left"
                    onClick={() => setOpenIndex(openIndex === i ? null : i)}
                  >
                    <span className="text-slate-400 cursor-move"><GripVertical size={18} /></span>
                    <div>
                      <div className="text-sm font-semibold text-slate-800">{loja.nome || "Loja"}</div>
                      <div className="text-xs text-slate-500 truncate max-w-[60ch]">{loja.endereco || "Endereço"}</div>
                    </div>
                  </button>
                  <div className="flex items-center gap-3">
                    <button
                      className="text-red-600 text-xs flex items-center gap-1 hover:text-red-700"
                      onClick={() => remove(i)}
                    >
                      <span aria-hidden="true" className="text-red-600">🗑</span>
                      <span>Remover</span>
                    </button>
                    <button
                      type="button"
                      className="text-slate-600"
                      onClick={() => setOpenIndex(openIndex === i ? null : i)}
                    >
                      {openIndex === i ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </button>
                  </div>
                </div>

                {openIndex === i && (
                  <div className="mt-3 border-t pt-3 space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="w-28 h-20 rounded border overflow-hidden bg-slate-100">
                        {loja.img ? (
                          <div className="relative w-full h-full">
                            <Image
                              src={loja.img}
                              alt={loja.nome}
                              fill
                              sizes="112px"
                              className="object-cover"
                            />
                          </div>
                        ) : (
                          <div className="w-full h-full grid place-items-center text-xs text-slate-500">Sem imagem</div>
                        )}
                      </div>
                      <div>
                        <label className="text-xs text-slate-500">Alterar imagem</label>
                        <input
                          type="file"
                          accept="image/*"
                          className="text-xs mt-1"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const url = await uploadImage(file);
                            if (url) update(i, { img: url });
                          }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <label className="flex flex-col gap-1">
                        <span className="text-xs text-slate-500">Slug</span>
                        <input
                          value={loja.slug}
                          onChange={(e) => update(i, { slug: e.target.value })}
                          className="border rounded-md px-3 py-2 text-sm"
                          placeholder="ex: ildefonso-albano"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-xs text-slate-500">Nome</span>
                        <input
                          value={loja.nome}
                          onChange={(e) => update(i, { nome: e.target.value })}
                          className="border rounded-md px-3 py-2 text-sm"
                          placeholder="Loja Ildefonso Albano"
                        />
                      </label>

                      <label className="flex flex-col gap-1 md:col-span-2">
                        <span className="text-xs text-slate-500">Endereço</span>
                        <input
                          value={loja.endereco}
                          onChange={(e) => update(i, { endereco: e.target.value })}
                          className="border rounded-md px-3 py-2 text-sm"
                          placeholder="Rua ..."
                        />
                      </label>

                      <label className="flex flex-col gap-1">
                        <span className="text-xs text-slate-500">Telefone</span>
                        <input
                          value={loja.telefone}
                          onChange={(e) => update(i, { telefone: e.target.value })}
                          className="border rounded-md px-3 py-2 text-sm"
                          placeholder="(85) 0000-0000"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-xs text-slate-500">Horário</span>
                        <input
                          value={loja.horario}
                          onChange={(e) => update(i, { horario: e.target.value })}
                          className="border rounded-md px-3 py-2 text-sm"
                          placeholder="Diariamente das ..."
                        />
                      </label>

                      <label className="flex flex-col gap-1 md:col-span-2">
                        <span className="text-xs text-slate-500">Estacionamento</span>
                        <input
                          value={loja.estacionamento}
                          onChange={(e) => update(i, { estacionamento: e.target.value })}
                          className="border rounded-md px-3 py-2 text-sm"
                          placeholder="Estacionamento disponível ..."
                        />
                      </label>

                      <label className="flex flex-col gap-1 md:col-span-2">
                        <span className="text-xs text-slate-500">Link Maps</span>
                        <input
                          value={loja.maps}
                          onChange={(e) => update(i, { maps: e.target.value })}
                          className="border rounded-md px-3 py-2 text-sm"
                          placeholder="https://www.google.com/maps?..."
                        />
                      </label>
                    </div>
                  </div>
                )}
              </motion.div>
            ))
          )}
        </div>
      </div>

      <div className="w-full lg:w-[340px] space-y-4">
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4">
          <h2 className="text-lg font-semibold text-[#0C266E] flex items-center gap-2">
            Ações
            <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
              {lojas.length} lojas
            </span>
          </h2>
          <p className="text-slate-500 text-sm mt-1">Salvar alterações em data/lojas.json.</p>
          <button
            onClick={save}
            disabled={saving}
            className="mt-3 w-full bg-[#0C266E] hover:bg-[#2D7BFF] text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-60"
          >
            {saving ? "Salvando..." : "Salvar Lojas"}
          </button>
        </div>
      </div>
    </div>
  );
}
