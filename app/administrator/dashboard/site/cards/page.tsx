"use client";

import { useEffect, useState } from "react";

// Tipo dos cards
type CardItem = {
    imageUrl: string;
    title: string;
    url: string;
    external?: boolean;
    active?: boolean;
};

// Função de upload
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

export default function CardsEditPage() {
    const [cards, setCards] = useState<CardItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);
    const cmsSrc = process.env.NEXT_PUBLIC_CMS_URL || process.env.NEXT_PUBLIC_CMS_BASE_URL || "";
    const [draggingIndex, setDraggingIndex] = useState<number | null>(null);

    // Carregar cards
    useEffect(() => {
        async function loadCards() {
            try {
                const res = await fetch("/api/cards");
                if (!res.ok) throw new Error("Erro ao carregar cards");
                const data = await res.json();
                setCards(Array.isArray(data) ? data : []);
            } catch (e) {
                console.error(e);
                setCards([]);
            } finally {
                setLoading(false);
            }
        }
        loadCards();
    }, []);

    // Atualiza um card
    function updateCard(index: number, partial: Partial<CardItem>) {
        setCards(prev => {
            const updated = [...prev];
            updated[index] = { ...updated[index], ...partial };
            return updated;
        });
    }

    function reorder(from: number, to: number) {
        if (from === to) return;
        setCards(prev => {
            const next = [...prev];
            const [moved] = next.splice(from, 1);
            next.splice(to, 0, moved);
            return next;
        });
    }

    // Adiciona novo
    function handleAddCard() {
        setCards(prev => [
            ...prev,
            { imageUrl: "", title: `Card ${prev.length + 1}`, url: "", external: false, active: true },
        ]);
    }

    // Remove
    function handleRemoveCard(index: number) {
        if (!confirm("Remover este card?")) return;
        setCards(prev => prev.filter((_, i) => i !== index));
    }

    // Salvar
    async function handleSave() {
        setSaving(true);
        try {
            const res = await fetch("/api/cards/save", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(cards),
            });
            if (!res.ok) throw new Error("Erro ao salvar");
            alert("Cards salvos com sucesso!");
            setRefreshKey(k => k + 1);
        } catch (err) {
            console.error(err);
            alert("Falha ao salvar cards.");
        } finally {
            setSaving(false);
        }
    }

    if (loading) return <div className="p-6 text-[#0C266E]">Carregando cards...</div>;

    return (
        <div className="flex flex-col lg:flex-row w-full p-6 gap-8">
            {/* Painel esquerdo */}
            <div className="flex-1 space-y-6">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-semibold text-[#0C266E]">Gerenciar Cards</h1>
                    <button
                        onClick={handleAddCard}
                        className="flex items-center gap-2 bg-[#0C266E] hover:bg-[#2D7BFF] text-white px-4 py-2 rounded-md text-sm"
                    >
                        + Adicionar Card
                    </button>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 space-y-6">
                    {cards.map((card, i) => (
                        <div
                            key={i}
                            className={[
                                "border border-slate-200 rounded-lg p-4 shadow-sm",
                                draggingIndex === i ? "ring-2 ring-blue-400" : ""
                            ].join(" ")}
                            draggable
                            onDragStart={() => setDraggingIndex(i)}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={() => {
                                if (draggingIndex !== null) reorder(draggingIndex, i);
                                setDraggingIndex(null);
                            }}
                            onDragEnd={() => setDraggingIndex(null)}
                        >
                            <div className="flex justify-between items-start mb-2">
                                <span className="font-semibold text-slate-700 cursor-move">Card {i + 1}</span>
                                <button
                                    className="text-red-600 text-sm hover:text-red-700"
                                    onClick={() => handleRemoveCard(i)}
                                >
                                    🗑 Remover
                                </button>
                            </div>

                            <label className="block text-sm font-medium text-slate-700">Imagem</label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                        const url = await uploadImage(file);
                                        if (url) updateCard(i, { imageUrl: url });
                                    }
                                }}
                                className="mt-1 text-sm"
                            />
                            {card.imageUrl && (
                                <img src={card.imageUrl} alt="" className="mt-2 h-24 rounded border object-cover" />
                            )}

                            <label className="block text-sm font-medium text-slate-700 mt-4">Título</label>
                            <input
                                value={card.title}
                                onChange={(e) => updateCard(i, { title: e.target.value })}
                                className="w-full border rounded-md px-3 py-2 text-sm"
                            />

                            <label className="block text-sm font-medium text-slate-700 mt-4">URL</label>
                            <input
                                value={card.url}
                                onChange={(e) => updateCard(i, { url: e.target.value })}
                                className="w-full border rounded-md px-3 py-2 text-sm"
                            />

                            <div className="flex gap-4 mt-3 text-sm">
                                <label className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={card.external}
                                        onChange={(e) => updateCard(i, { external: e.target.checked })}
                                    />
                                    Link externo
                                </label>
                                <label className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={card.active}
                                        onChange={(e) => updateCard(i, { active: e.target.checked })}
                                    />
                                    Ativo
                                </label>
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
                        {saving ? "Salvando..." : "Salvar Alterações"}
                    </button>
                </div>
            </div>

            {/* Preview do site */}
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
