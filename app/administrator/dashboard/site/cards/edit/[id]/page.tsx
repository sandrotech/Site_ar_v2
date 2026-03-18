"use client";

import { useEffect, useState } from "react";

// Tipo de cada card
type CardItem = {
    title: string;
    imageUrl: string;
    url: string;
    external: boolean;
    active: boolean;
};

// ---------- Função util de upload ----------
async function uploadImage(file: File): Promise<string | null> {
    const data = new FormData();
    data.append("file", file);

    const res = await fetch("/api/upload", { method: "POST", body: data });
    if (!res.ok) {
        alert("Falha ao enviar imagem");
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

    // Carregar cards atuais do CMS
    useEffect(() => {
        async function loadCards() {
            try {
                const res = await fetch("/api/cards");
                if (!res.ok) throw new Error("Erro ao carregar cards");
                const data = await res.json();
                if (Array.isArray(data)) setCards(data);
                else setCards([]);
            } catch (err) {
                console.error("Erro ao carregar cards:", err);
                setCards([]);
            } finally {
                setLoading(false);
            }
        }

        loadCards();
    }, []);

    function updateCard(index: number, partial: Partial<CardItem>) {
        setCards((prev) => {
            const clone = [...prev];
            clone[index] = { ...clone[index], ...partial };
            return clone;
        });
    }

    function handleAddCard() {
        setCards((prev) => [
            ...prev,
            {
                title: `Novo Card ${prev.length + 1}`,
                imageUrl: "",
                url: "",
                external: false,
                active: true,
            },
        ]);
    }

    function handleRemoveCard(index: number) {
        if (confirm("Remover este card?")) {
            setCards((prev) => prev.filter((_, i) => i !== index));
        }
    }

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
            setRefreshKey((k) => k + 1);
        } catch (err) {
            console.error(err);
            alert("Falha ao salvar cards.");
        } finally {
            setSaving(false);
        }
    }

    if (loading)
        return <div className="p-6 text-[#0C266E]">Carregando cards...</div>;

    return (
        <div className="flex flex-col lg:flex-row w-full p-6 gap-8">
            {/* Painel de edição */}
            <div className="flex-1 space-y-6">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-semibold text-[#0C266E]">
                        Gerenciar Cards
                    </h1>

                    <button
                        onClick={handleAddCard}
                        className="flex items-center gap-2 bg-[#0C266E] hover:bg-[#2D7BFF] text-white px-4 py-2 rounded-md transition text-sm font-medium"
                    >
                        <span className="text-white font-bold leading-none text-lg">+</span>
                        <span>Adicionar Card</span>
                    </button>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 space-y-6">
                    {cards.length === 0 && (
                        <p className="text-slate-500 text-sm">
                            Nenhum card encontrado.
                        </p>
                    )}

                    {cards.map((card, index) => (
                        <div
                            key={index}
                            className="border border-slate-200 rounded-lg p-4 shadow-sm bg-white"
                        >
                            <div className="flex items-start justify-between">
                                <div className="text-sm font-semibold text-slate-800">
                                    Card {index + 1}{" "}
                                    {card.active && (
                                        <span className="text-green-600 text-xs font-normal">
                                            (ativo)
                                        </span>
                                    )}
                                </div>
                                <button
                                    className="text-red-600 text-sm flex items-center gap-1 hover:text-red-700"
                                    onClick={() => handleRemoveCard(index)}
                                >
                                    <span className="text-red-600" aria-hidden="true" role="img">
                                        🗑
                                    </span>
                                    <span>Remover</span>
                                </button>
                            </div>

                            {/* Campo imagem + upload */}
                            <label className="block text-sm font-medium text-slate-700 mt-4">
                                Imagem (URL)
                            </label>
                            <input
                                className="w-full border rounded-md px-3 py-2 text-sm"
                                value={card.imageUrl || ""}
                                onChange={(e) =>
                                    updateCard(index, { imageUrl: e.target.value })
                                }
                                placeholder="/uploads/card1.png"
                            />

                            <div className="mt-3">
                                <label className="block text-sm font-medium text-slate-700">
                                    Enviar imagem
                                </label>

                                <input
                                    type="file"
                                    accept="image/*"
                                    className="block w-full text-sm mt-1"
                                    onChange={async (e) => {
                                        const file = e.target.files?.[0];
                                        if (!file) return;
                                        const uploadedUrl = await uploadImage(file);
                                        if (uploadedUrl) updateCard(index, { imageUrl: uploadedUrl });
                                    }}
                                />

                                {card.imageUrl && (
                                    <div className="mt-2">
                                        <img
                                            src={card.imageUrl}
                                            alt={`preview card ${index + 1}`}
                                            className="h-24 w-auto rounded border border-slate-200 object-cover bg-slate-50"
                                        />
                                    </div>
                                )}
                            </div>

                            {/* Campos texto e checkbox */}
                            <label className="block text-sm font-medium text-slate-700 mt-4">
                                Título
                            </label>
                            <input
                                className="w-full border rounded-md px-3 py-2 text-sm"
                                value={card.title || ""}
                                onChange={(e) =>
                                    updateCard(index, { title: e.target.value })
                                }
                            />

                            <label className="block text-sm font-medium text-slate-700 mt-4">
                                URL / Link
                            </label>
                            <input
                                className="w-full border rounded-md px-3 py-2 text-sm"
                                value={card.url || ""}
                                onChange={(e) => updateCard(index, { url: e.target.value })}
                                placeholder="/onde-estamos ou https://exemplo.com"
                            />

                            <div className="flex items-center gap-4 mt-3">
                                <label className="flex items-center gap-2 text-sm text-slate-700">
                                    <input
                                        type="checkbox"
                                        checked={card.external || false}
                                        onChange={(e) =>
                                            updateCard(index, { external: e.target.checked })
                                        }
                                    />
                                    <span>Link externo</span>
                                </label>

                                <label className="flex items-center gap-2 text-sm text-slate-700">
                                    <input
                                        type="checkbox"
                                        checked={card.active || false}
                                        onChange={(e) =>
                                            updateCard(index, { active: e.target.checked })
                                        }
                                    />
                                    <span>Card ativo</span>
                                </label>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="flex justify-end">
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center gap-2 bg-[#FFB800] hover:bg-[#FFD14D] text-[#0C266E] font-medium px-6 py-2 rounded-md transition text-sm"
                    >
                        {saving ? "Salvando..." : "Salvar Alterações"}
                    </button>
                </div>
            </div>

            {/* Preview da Home */}
            <div className="flex-1 bg-[#F8F9FA] border border-slate-200 rounded-xl shadow-sm overflow-hidden relative">
                <div className="flex items-center justify-between p-4 border-b border-slate-200">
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
