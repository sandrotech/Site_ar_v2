"use client";

import { useEffect, useState } from "react";

type EventCard = {
    image: string;
    title: string;
    description: string;
};

type StyleOptions = {
    titleSize: number;
    titleColor: string;
    cardTitleSize: number;
    cardTextSize: number;
    textColor: string;
};

type EventsSectionData = {
    title: string;
    style: StyleOptions;
    cards: EventCard[];
};

async function uploadImage(file: File): Promise<string | null> {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: form });
    if (!res.ok) {
        alert("Erro ao enviar imagem.");
        return null;
    }
    const json = await res.json();
    return json.url;
}

export default function EventsSectionEditPage() {
    const [data, setData] = useState<EventsSectionData | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);
    const cmsSrc = process.env.NEXT_PUBLIC_CMS_URL || process.env.NEXT_PUBLIC_CMS_BASE_URL || "";

    useEffect(() => {
        async function load() {
            try {
                const res = await fetch("/api/eventssection");
                const json = await res.json();
                setData(json);
            } catch {
                setData({
                    title: "",
                    style: {
                        titleSize: 3,
                        titleColor: "#0C266E",
                        cardTitleSize: 50,
                        cardTextSize: 15,
                        textColor: "#FFFFFF",
                    },
                    cards: [],
                });
            } finally {
                setLoading(false);
            }
        }
        load();
    }, []);

    function update<K extends keyof EventsSectionData>(
        key: K,
        value: EventsSectionData[K]
    ) {
        if (!data) return;
        setData({ ...data, [key]: value });
    }

    function updateStyle<K extends keyof StyleOptions>(
        key: K,
        value: StyleOptions[K]
    ) {
        if (!data) return;
        setData({ ...data, style: { ...data.style, [key]: value } });
    }

    async function save() {
        if (!data) return;
        setSaving(true);
        await fetch("/api/eventssection/save", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });
        setSaving(false);
        alert("Alterações salvas com sucesso!");
        setRefreshKey((k) => k + 1);
    }

    if (loading)
        return <div className="p-6 text-[#0C266E]">Carregando...</div>;

    return (
        <div className="flex flex-col lg:flex-row w-full p-6 gap-8">
            {/* Editor */}
            <div className="flex-1 space-y-6">
                <h1 className="text-2xl font-semibold text-[#0C266E]">
                    Editar Eventos e Dicas
                </h1>

                {/* Título e estilos */}
                <div className="bg-white border rounded-xl shadow-sm p-4 space-y-3">
                    <label className="block text-sm font-medium text-slate-700">
                        Título principal
                    </label>
                    <input
                        type="text"
                        value={data?.title || ""}
                        onChange={(e) => update("title", e.target.value)}
                        className="w-full border rounded-md px-3 py-2 text-sm"
                    />

                    <div className="grid grid-cols-2 gap-4 mt-3">
                        <div>
                            <label className="block text-sm font-medium text-slate-700">
                                Tamanho título (rem)
                            </label>
                            <input
                                type="number"
                                step="0.1"
                                value={data?.style.titleSize}
                                onChange={(e) =>
                                    updateStyle(
                                        "titleSize",
                                        parseFloat(e.target.value)
                                    )
                                }
                                className="w-full border rounded-md px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700">
                                Cor do título
                            </label>
                            <input
                                type="color"
                                value={data?.style.titleColor}
                                onChange={(e) =>
                                    updateStyle("titleColor", e.target.value)
                                }
                                className="w-16 h-8 cursor-pointer"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4 mt-3">
                        <div>
                            <label className="block text-sm font-medium text-slate-700">
                                Tamanho título card (px)
                            </label>
                            <input
                                type="number"
                                value={data?.style.cardTitleSize}
                                onChange={(e) =>
                                    updateStyle(
                                        "cardTitleSize",
                                        parseInt(e.target.value)
                                    )
                                }
                                className="w-full border rounded-md px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700">
                                Tamanho texto card (px)
                            </label>
                            <input
                                type="number"
                                value={data?.style.cardTextSize}
                                onChange={(e) =>
                                    updateStyle(
                                        "cardTextSize",
                                        parseInt(e.target.value)
                                    )
                                }
                                className="w-full border rounded-md px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700">
                                Cor do texto
                            </label>
                            <input
                                type="color"
                                value={data?.style.textColor}
                                onChange={(e) =>
                                    updateStyle("textColor", e.target.value)
                                }
                                className="w-16 h-8 cursor-pointer"
                            />
                        </div>
                    </div>
                </div>

                {/* Cards */}
                <div className="bg-white border rounded-xl shadow-sm p-4 space-y-6">
                    {data?.cards.map((card, i) => (
                        <div
                            key={i}
                            className="border border-slate-200 rounded-lg p-4 shadow-sm bg-white"
                        >
                            <div className="flex justify-between items-center mb-2">
                                <span className="font-semibold text-slate-700">
                                    Evento {i + 1}
                                </span>
                                <button
                                    onClick={() =>
                                        update(
                                            "cards",
                                            data.cards.filter(
                                                (_, x) => x !== i
                                            )
                                        )
                                    }
                                    className="text-red-600 text-sm hover:text-red-700"
                                >
                                    🗑 Remover
                                </button>
                            </div>

                            <label className="block text-sm font-medium text-slate-700">
                                Imagem
                            </label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                        const url = await uploadImage(file);
                                        if (url) {
                                            const newCards = [...data.cards];
                                            newCards[i].image = url;
                                            update("cards", newCards);
                                        }
                                    }
                                }}
                                className="block w-full text-sm mt-1"
                            />
                            {card.image && (
                                <img
                                    src={card.image}
                                    alt=""
                                    className="mt-2 h-28 rounded-md border object-cover"
                                />
                            )}

                            <label className="block text-sm font-medium text-slate-700 mt-4">
                                Título
                            </label>
                            <input
                                type="text"
                                value={card.title}
                                onChange={(e) => {
                                    const newCards = [...data.cards];
                                    newCards[i].title = e.target.value;
                                    update("cards", newCards);
                                }}
                                className="w-full border rounded-md px-3 py-2 text-sm"
                            />

                            <label className="block text-sm font-medium text-slate-700 mt-4">
                                Descrição
                            </label>
                            <textarea
                                value={card.description}
                                onChange={(e) => {
                                    const newCards = [...data.cards];
                                    newCards[i].description = e.target.value;
                                    update("cards", newCards);
                                }}
                                className="w-full border rounded-md px-3 py-2 text-sm min-h-[80px]"
                            />
                        </div>
                    ))}

                    <button
                        onClick={() =>
                            update("cards", [
                                ...((data?.cards ?? []) as EventCard[]),
                                {
                                    image: "",
                                    title: "Novo Evento",
                                    description: "",
                                },
                            ])
                        }
                        className="bg-[#0C266E] text-white px-4 py-2 rounded-md text-sm hover:bg-[#2D7BFF]"
                    >
                        + Adicionar Evento
                    </button>
                </div>

                {/* Salvar */}
                <div className="flex justify-end">
                    <button
                        onClick={save}
                        disabled={saving}
                        className="flex items-center gap-2 bg-[#FFB800] hover:bg-[#FFD14D] text-[#0C266E] font-medium px-6 py-2 rounded-md text-sm"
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
