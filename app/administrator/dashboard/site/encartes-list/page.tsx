"use client";

import { useEffect, useState } from "react";

type EncarteItem = {
  id: string;
  titulo: string;
  imagem: string;
  pdf: string;
  validadeDe: string;
  validadeAte: string;
  lojas?: number[];
  pages?: string[];
};

type PdfViewport = { width: number; height: number };
type PdfPage = {
  getViewport: (opts: { scale: number }) => PdfViewport;
  render: (opts: { canvasContext: CanvasRenderingContext2D; viewport: PdfViewport }) => { promise: Promise<void> };
};
type PdfDoc = { numPages: number; getPage: (n: number) => Promise<PdfPage> };
type PdfJsLib = {
  GlobalWorkerOptions: { workerSrc: string };
  getDocument: (src: string | { data: ArrayBuffer }) => { promise: Promise<PdfDoc> };
};

async function uploadImage(file: File): Promise<string | null> {
  const data = new FormData();
  data.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body: data });
  if (!res.ok) {
    alert("Erro ao enviar imagem");
    return null;
  }
  const json = await res.json();
  return json.url as string;
}

async function uploadPdf(file: File): Promise<string | null> {
  if (!file || !file.type.includes("pdf")) {
    alert("Selecione um arquivo PDF válido");
    return null;
  }
  const data = new FormData();
  data.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body: data });
  if (!res.ok) {
    alert("Erro ao enviar PDF");
    return null;
  }
  const json = await res.json();
  return json.url as string;
}

async function ensurePdfJs(): Promise<PdfJsLib> {
  if ((window as unknown as { pdfjsLib?: PdfJsLib }).pdfjsLib)
    return (window as unknown as { pdfjsLib: PdfJsLib }).pdfjsLib;
  const s1 = document.createElement("script");
  s1.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
  const s2 = document.createElement("script");
  s2.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  await new Promise<void>((res) => { s1.onload = () => res(); document.body.appendChild(s1); });
  await new Promise<void>((res) => { s2.onload = () => res(); document.body.appendChild(s2); });
  return (window as unknown as { pdfjsLib: PdfJsLib }).pdfjsLib;
}

async function uploadDataUrlAsImage(dataUrl: string, baseName: string): Promise<string | null> {
  try {
    const blob = await (await fetch(dataUrl)).blob();
    const file = new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
    return await uploadImage(file);
  } catch {
    return null;
  }
}

async function createPdfPagesDataUrls(file: File): Promise<string[]> {
  try {
    const buf = await file.arrayBuffer();
    const pdfjsLib = await ensurePdfJs();
    pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    const doc = await pdfjsLib.getDocument({ data: buf }).promise;
    const urls: string[] = [];
    for (let p = 1; p <= doc.numPages; p++) {
      const page = await doc.getPage(p);
      const viewport = page.getViewport({ scale: 1 });
      const targetWidth = 1200;
      const scale = targetWidth / viewport.width;
      const v2 = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      canvas.width = Math.floor(v2.width);
      canvas.height = Math.floor(v2.height);
      const ctx = canvas.getContext("2d");
      if (!ctx) continue;
      await page.render({ canvasContext: ctx, viewport: v2 }).promise;
      urls.push(canvas.toDataURL("image/jpeg", 0.9));
    }
    return urls;
  } catch {
    return [];
  }
}

export default function EncartesListPage() {
  const [items, setItems] = useState<EncarteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const cmsSrc = process.env.NEXT_PUBLIC_CMS_URL || process.env.NEXT_PUBLIC_CMS_BASE_URL || "";
  const [savingIndex, setSavingIndex] = useState<number | null>(null);

  const filteredItems = items;

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/encartes-list");
        const json = await res.json();
        setItems(Array.isArray(json) ? json : []);
      } catch (err) {
        console.error(err);
        setItems([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function updateItem(index: number, partial: Partial<EncarteItem>) {
    setItems(prev => {
      const next = [...prev];
      next[index] = { ...next[index], ...partial } as EncarteItem;
      return next;
    });
  }

  async function persist(nextItems: EncarteItem[]) {
    try {
      const res = await fetch("/api/encartes-list", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextItems),
      });
      if (!res.ok) throw new Error("Falha ao salvar encartes");
      setRefreshKey(k => k + 1);
    } catch {
      alert("Erro ao salvar a lista de encartes.");
    }
  }

  function updateItemAndSave(index: number, partial: Partial<EncarteItem>) {
    setItems(prev => {
      const next = [...prev];
      next[index] = { ...next[index], ...partial } as EncarteItem;
      // salva imediatamente
      void persist(next);
      return next;
    });
  }

  async function handleSaveItem(index: number) {
    setSavingIndex(index);
    await persist(items);
    setSavingIndex(null);
    alert("Encarte salvo com sucesso!");
  }

  function addItem() {
    setItems(prev => [
      ...prev,
      {
        id: `encarte-${Math.random().toString(36).slice(2, 7)}`,
        titulo: `Novo Encarte ${prev.length + 1}`,
        imagem: "",
        pdf: "",
        validadeDe: "",
        validadeAte: "",
        lojas: [],
      },
    ]);
  }

  function removeItem(index: number) {
    if (!confirm("Remover este encarte?")) return;
    setItems(prev => prev.filter((_, i) => i !== index));
  }

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch("/api/encartes-list", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(items),
      });
      if (!res.ok) throw new Error("Falha ao salvar encartes");
      alert("Lista de encartes salva com sucesso!");
      setRefreshKey(k => k + 1);
    } catch (err) {
      console.error(err);
      alert("Erro ao salvar a lista de encartes.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="p-6 text-[#0C266E]">Carregando encartes...</div>;

  return (
    <div className="flex flex-col lg:flex-row w-full p-6 gap-8">
      <div className="flex-1 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-[#0C266E]">Gerenciar Lista de Encartes</h1>
          <button
            onClick={addItem}
            className="flex items-center gap-2 bg-[#0C266E] hover:bg-[#2D7BFF] text-white px-4 py-2 rounded-md text-sm"
          >
            + Adicionar Encarte
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 space-y-6">
          {filteredItems.map((item, i) => (
            <div key={item.id} className="border border-slate-200 rounded-lg p-4 shadow-sm">
              <div className="flex justify-between items-start mb-2">
                <span className="font-semibold text-slate-700">{item.titulo || `Encarte ${i + 1}`}</span>
                <button className="text-red-600 text-sm hover:text-red-700" onClick={() => removeItem(i)}>🗑 Remover</button>
              </div>

              <label className="block text-sm font-medium text-slate-700">Imagem</label>
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const url = await uploadImage(file);
                    if (url) updateItemAndSave(i, { imagem: url });
                  }
                }}
                className="mt-1 text-sm"
              />
              {item.imagem ? (
                <img src={item.imagem} alt="" className="mt-2 h-24 rounded border object-cover" />
              ) : (
                <div className="mt-2 h-24 w-40 rounded border grid place-items-center text-xs text-slate-500">Sem capa</div>
              )}

              <div className="grid sm:grid-cols-2 gap-4 mt-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Título</label>
                  <input
                    value={item.titulo}
                    onChange={(e) => updateItem(i, { titulo: e.target.value })}
                    className="w-full border rounded-md px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">PDF</label>
                  <input
                    type="file"
                    accept="application/pdf"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const url = await uploadPdf(file);
                      if (url) {
                        updateItemAndSave(i, { pdf: url });
                        const dataUrls = await createPdfPagesDataUrls(file);
                        if (dataUrls.length > 0) {
                          const base = file.name.replace(/\.pdf$/i, "encarte");
                          const uploaded: string[] = [];
                          for (let idx = 0; idx < dataUrls.length; idx++) {
                            const u = await uploadDataUrlAsImage(dataUrls[idx], `${base}-p${idx + 1}`);
                            if (u) uploaded.push(u);
                          }
                          if (uploaded.length > 0) {
                            updateItemAndSave(i, { imagem: uploaded[0], pages: uploaded });
                          }
                        }
                      }
                    }
                  }}
                  className="w-full text-sm"
                />
                {item.pdf && (
                  <div className="mt-2 text-sm">
                    <a href={item.pdf} target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:underline">Abrir PDF</a>
                  </div>
                )}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 mt-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Validade (de)</label>
                  <input
                    type="date"
                    value={item.validadeDe}
                    onChange={(e) => updateItem(i, { validadeDe: e.target.value })}
                    className="w-full border rounded-md px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Validade (até)</label>
                  <input
                    type="date"
                    value={item.validadeAte}
                    onChange={(e) => updateItem(i, { validadeAte: e.target.value })}
                    className="w-full border rounded-md px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <label className="block text-sm font-medium text-slate-700 mt-4">Lojas (IDs separados por vírgula)</label>
              <input
                value={Array.isArray(item.lojas) ? item.lojas.join(",") : ""}
                onChange={(e) => {
                  const raw = e.target.value;
                  const parsed = raw
                    .split(",")
                    .map(s => s.trim())
                    .filter(Boolean)
                    .map(n => Number(n))
                    .filter(n => !Number.isNaN(n));
                  updateItem(i, { lojas: parsed });
                }}
                className="w-full border rounded-md px-3 py-2 text-sm"
              />

              <div className="mt-3 flex justify-end">
                <button
                  onClick={() => handleSaveItem(i)}
                  className="px-4 py-2 rounded-md bg-[#FFB800] text-[#0C266E] text-sm"
                  disabled={savingIndex === i}
                >
                  {savingIndex === i ? "Salvando..." : "Salvar este encarte"}
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 bg-[#FFB800] hover:bg-[#FFD14D] text-[#0C266E] font-medium px-6 py-2 rounded-md text-sm"
          >
            {saving ? "Salvando..." : "Salvar Lista"}
          </button>
        </div>
      </div>

      <div className="flex-1 bg-[#F8F9FA] border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <h2 className="text-xl font-semibold text-[#0C266E]">Visualização ao vivo</h2>
        </div>
        {cmsSrc ? (
          <iframe
            key={refreshKey}
            src={cmsSrc}
            className="w-full h-[800px] border-0"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <div className="p-4 text-[#0C266E]">Configure NEXT_PUBLIC_CMS_URL ou NEXT_PUBLIC_CMS_BASE_URL</div>
        )}
      </div>
    </div>
  );
}
