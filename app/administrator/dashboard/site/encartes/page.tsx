"use client";

import { useEffect, useState } from "react";

type CrudItem = {
    title: string;
    description: string;
    buttonText: string;
    imageSrc: string;
    imageAlt: string;
};

type EncartesData = {
    title: string;
    description: string;
    buttonText: string;
    imageSrc: string;
    imageAlt: string;
};

export default function EncartesEditPage() {
    const [encartes, setEncartes] = useState<EncartesData | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);
    const [crudItems, setCrudItems] = useState<CrudItem[]>([]);
    const cmsSrc = process.env.NEXT_PUBLIC_CMS_URL || process.env.NEXT_PUBLIC_CMS_BASE_URL || "";

    // Carrega dados
    useEffect(() => {
        async function loadData() {
            try {
                const [resA, resB] = await Promise.all([
                    fetch("/api/encartes"),
                    fetch("/api/encartes-crud"),
                ]);
                if (!resA.ok) throw new Error("Erro ao carregar encartes");
                const dataA = await resA.json();
                setEncartes(dataA);
                if (resB.ok) {
                    const dataB = await resB.json();
                    setCrudItems(Array.isArray(dataB) ? dataB : []);
                } else {
                    setCrudItems([]);
                }
            } catch (err) {
                console.error("Erro ao carregar encartes:", err);
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, []);

    // Atualiza campo
    function updateField<K extends keyof EncartesData>(
        field: K,
        value: EncartesData[K]
    ) {
        setEncartes((prev) => (prev ? { ...prev, [field]: value } : prev));
    }

    function updateCrudItem(index: number, partial: Partial<CrudItem>) {
        setCrudItems((prev) => {
            const next = [...prev];
            next[index] = { ...next[index], ...partial };
            return next;
        });
    }

    function addCrudItem() {
        setCrudItems((prev) => [
            ...prev,
            { title: "", description: "", buttonText: "", imageSrc: "", imageAlt: "" },
        ]);
    }

    function removeCrudItem(index: number) {
        setCrudItems((prev) => prev.filter((_, i) => i !== index));
    }

    // Upload + atualização automática
    async function uploadImage(file: File) {
        const form = new FormData();
        form.append("file", file);

        const res = await fetch("/api/upload", { method: "POST", body: form });
        if (!res.ok) {
            alert("Erro ao enviar imagem");
            return;
        }

        const json = await res.json();
        const url = json.url as string;

        // Atualiza localmente
        updateField("imageSrc", url);

        // Atualiza na API imediatamente
        try {
            // 🔧 Corrigido: forçar tipo parcial e garantir que não é nulo
            const updated: EncartesData = {
                ...(encartes ?? {
                    title: "",
                    description: "",
                    buttonText: "",
                    imageSrc: "",
                    imageAlt: "",
                }),
                imageSrc: url,
            };

            const saveRes = await fetch("/api/encartes", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(updated),
            });
            if (!saveRes.ok) throw new Error("Erro ao atualizar encartes.json");

            // 🔧 Cast seguro: sempre envia objeto completo
            setEncartes(updated as EncartesData);
            setRefreshKey((k) => k + 1);
            alert("Imagem atualizada com sucesso!");
        } catch (err) {
            console.error("Falha ao atualizar imagem:", err);
        }
    }

    async function handleSaveCrud() {
        const res = await fetch("/api/encartes-crud", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(crudItems),
        });
        if (!res.ok) alert("Falha ao salvar CRUD");
        else alert("CRUD salvo com sucesso!");
    }

    // Salvar manualmente (outros campos)
    async function handleSave() {
        if (!encartes) return;
        setSaving(true);
        try {
            const res = await fetch("/api/encartes", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(encartes),
            });
            if (!res.ok) throw new Error("Erro ao salvar");
            alert("Encartes salvos com sucesso!");
            setRefreshKey((k) => k + 1);
        } catch (err) {
            console.error(err);
            alert("Falha ao salvar encartes.");
        } finally {
            setSaving(false);
        }
    }

    if (loading)
        return <div className="p-6 text-[#0C266E]">Carregando encartes...</div>;

    if (!encartes)
        return <div className="p-6 text-[#0C266E]">Nenhum dado encontrado.</div>;

    return (
        <div className="flex flex-col lg:flex-row w-full p-6 gap-8">
            {/* Painel de edição */}
            <div className="flex-1 space-y-6">
                <h1 className="text-2xl font-semibold text-[#0C266E]">
                    Gerenciar Seção de Encartes
                </h1>

                <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 space-y-6">
                    {/* Título */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700">
                            Título
                        </label>
                        <input
                            type="text"
                            value={encartes.title}
                            onChange={(e) => updateField("title", e.target.value)}
                            className="w-full border rounded-md px-3 py-2 text-sm"
                        />
                    </div>

                    {/* Descrição */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700">
                            Descrição
                        </label>
                        <textarea
                            value={encartes.description}
                            onChange={(e) => updateField("description", e.target.value)}
                            className="w-full border rounded-md px-3 py-2 text-sm"
                            rows={3}
                        />
                    </div>

                    {/* Botão */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700">
                            Texto do botão
                        </label>
                        <input
                            type="text"
                            value={encartes.buttonText}
                            onChange={(e) => updateField("buttonText", e.target.value)}
                            className="w-full border rounded-md px-3 py-2 text-sm"
                        />
                    </div>

                    {/* Imagem */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700">
                            Imagem
                        </label>

                        {/* Campo URL manual */}
                        <input
                            type="text"
                            value={encartes.imageSrc}
                            onChange={(e) => updateField("imageSrc", e.target.value)}
                            className="w-full border rounded-md px-3 py-2 text-sm"
                            placeholder="/insert.png"
                        />

                        {/* Upload automático */}
                        <input
                            type="file"
                            accept="image/*"
                            className="block w-full text-sm mt-2"
                            onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (file) await uploadImage(file);
                            }}
                        />

                        {/* Preview */}
                        {encartes.imageSrc && (
                            <img
                                src={encartes.imageSrc}
                                alt="Preview"
                                className="mt-3 h-28 rounded border object-contain bg-slate-50"
                            />
                        )}
                    </div>

                    {/* Alt da imagem */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700">
                            Texto alternativo da imagem (alt)
                        </label>
                        <input
                            type="text"
                            value={encartes.imageAlt}
                            onChange={(e) => updateField("imageAlt", e.target.value)}
                            className="w-full border rounded-md px-3 py-2 text-sm"
                        />
                    </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 space-y-6">
                    <h2 className="text-lg font-semibold text-[#0C266E]">CRUD de Encartes</h2>
                    <div className="flex justify-end">
                        <button onClick={addCrudItem} className="px-4 py-2 text-sm rounded-md bg-[#FFB800] text-[#0C266E]">Adicionar</button>
                    </div>
                    <div className="space-y-6">
                        {crudItems.map((item, i) => (
                            <div key={i} className="border border-slate-200 rounded-lg p-4 space-y-3">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700">Título</label>
                                    <input type="text" value={item.title} onChange={(e) => updateCrudItem(i, { title: e.target.value })} className="w-full border rounded-md px-3 py-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700">Descrição</label>
                                    <textarea value={item.description} onChange={(e) => updateCrudItem(i, { description: e.target.value })} className="w-full border rounded-md px-3 py-2 text-sm" rows={3} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700">Texto do botão</label>
                                    <input type="text" value={item.buttonText} onChange={(e) => updateCrudItem(i, { buttonText: e.target.value })} className="w-full border rounded-md px-3 py-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700">Imagem</label>
                                    <input type="text" value={item.imageSrc} onChange={(e) => updateCrudItem(i, { imageSrc: e.target.value })} className="w-full border rounded-md px-3 py-2 text-sm" placeholder="/insert.png" />
                                    {item.imageSrc && (
                                        <img src={item.imageSrc} alt="Preview" className="mt-3 h-28 rounded border object-contain bg-slate-50" />
                                    )}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700">Alt da imagem</label>
                                    <input type="text" value={item.imageAlt} onChange={(e) => updateCrudItem(i, { imageAlt: e.target.value })} className="w-full border rounded-md px-3 py-2 text-sm" />
                                </div>
                                <div className="flex justify-end">
                                    <button onClick={() => removeCrudItem(i)} className="px-4 py-2 text-sm rounded-md bg-red-500 text-white">Remover</button>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="flex justify-end">
                        <button onClick={handleSaveCrud} className="px-6 py-2 text-sm rounded-md bg-[#FFB800] text-[#0C266E]">Salvar CRUD</button>
                    </div>
                </div>

                {/* Botão salvar */}
                <div className="flex justify-end">
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center gap-2 bg-[#FFB800] hover:bg-[#FFD14D] text-[#0C266E] font-medium px-6 py-2 rounded-md text-sm transition"
                    >
                        {saving ? "Salvando..." : "Salvar Alterações"}
                    </button>
                </div>
            </div>

            {/* Preview */}
            <div className="flex-1 bg-[#F8F9FA] border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-200">
                    <h2 className="text-xl font-semibold text-[#0C266E]">
                        Visualização ao vivo
                    </h2>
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
