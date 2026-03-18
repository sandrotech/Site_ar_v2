"use client";

import { useEffect, useState } from "react";

// Tipo de cada slide
type SlideItem = {
    imageUrl: string;
    title: string;
    active: boolean;
};

// ---------- Função util de upload ----------
// Chama /api/upload, envia o arquivo e devolve a URL pública salva em /public/uploads
async function uploadImage(file: File): Promise<string | null> {
    const data = new FormData();
    data.append("file", file);

    const res = await fetch("/api/upload", {
        method: "POST",
        body: data,
    });

    if (!res.ok) {
        alert("Falha ao enviar imagem");
        return null;
    }

    const json = await res.json();
    return json.url as string;
}

export default function SlidesPage() {
    const [slides, setSlides] = useState<SlideItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0); // pra recarregar o preview (iframe)
    const cmsSrc = process.env.NEXT_PUBLIC_CMS_URL || process.env.NEXT_PUBLIC_CMS_BASE_URL || "";

    // Carregar slides atuais do CMS
    useEffect(() => {
        async function loadSlides() {
            try {
                // Endpoint que deve devolver seu slides.json
                // Ex: /api/slides -> retorna array de SlideItem
                const res = await fetch("/api/slides");
                if (!res.ok) throw new Error("Erro ao carregar slides");
                const data = await res.json();

                if (Array.isArray(data)) {
                    setSlides(data);
                } else {
                    // fallback seguro
                    setSlides([]);
                }
            } catch (err) {
                console.error("Erro ao carregar slides:", err);
                setSlides([]);
            } finally {
                setLoading(false);
            }
        }

        loadSlides();
    }, []);

    // Atualiza um slide específico
    function updateSlide(index: number, partial: Partial<SlideItem>) {
        setSlides((prev) => {
            const clone = [...prev];
            clone[index] = { ...clone[index], ...partial };
            return clone;
        });
    }

    // Adiciona um novo slide
    function handleAddSlide() {
        setSlides((prev) => [
            ...prev,
            {
                imageUrl: "",
                title: `slide ${prev.length + 1}`,
                active: true,
            },
        ]);
    }

    // Remove slide
    function handleRemoveSlide(index: number) {
        const confirmDelete = window.confirm("Remover este slide?");
        if (!confirmDelete) return;
        setSlides((prev) => prev.filter((_, i) => i !== index));
    }

    // Salvar alterações (grava o JSON)
    async function handleSave() {
        setSaving(true);
        try {
            // rota de salvar (você pode seguir o mesmo padrão que fez com navbar)
            // e essa rota salva em /data/slides.json
            const res = await fetch("/api/slides/save", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(slides),
            });

            if (!res.ok) throw new Error("Erro ao salvar");
            alert("Slides salvos com sucesso!");

            // atualiza preview da home
            setRefreshKey((k) => k + 1);
        } catch (err) {
            console.error(err);
            alert("Falha ao salvar slides.");
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <div className="p-6 text-[#0C266E]">
                Carregando slides...
            </div>
        );
    }

    return (
        <div className="flex flex-col lg:flex-row w-full p-6 gap-8">
            {/* Painel de edição (coluna esquerda) */}
            <div className="flex-1 space-y-6">
                {/* Header / Ações topo */}
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-semibold text-[#0C266E]">
                        Gerenciar Slides
                    </h1>

                    <button
                        onClick={handleAddSlide}
                        className="flex items-center gap-2 bg-[#0C266E] hover:bg-[#2D7BFF] text-white px-4 py-2 rounded-md transition text-sm font-medium"
                    >
                        <span className="text-white font-bold leading-none text-lg">+</span>
                        <span>Adicionar Slide</span>
                    </button>
                </div>

                {/* Lista de slides */}
                <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 space-y-6">
                    {slides.length === 0 && (
                        <p className="text-slate-500 text-sm">
                            Nenhum slide encontrado.
                        </p>
                    )}

                    {slides.map((slide, index) => (
                        <div
                            key={index}
                            className="border border-slate-200 rounded-lg p-4 shadow-sm bg-white"
                        >
                            {/* Cabeçalho do card do slide */}
                            <div className="flex items-start justify-between">
                                <div className="text-sm font-semibold text-slate-800">
                                    Slide {index + 1}{" "}
                                    {slide.active && (
                                        <span className="text-green-600 text-xs font-normal">
                                            (ativo)
                                        </span>
                                    )}
                                </div>

                                <button
                                    className="text-red-600 text-sm flex items-center gap-1 hover:text-red-700"
                                    onClick={() => handleRemoveSlide(index)}
                                >
                                    <span
                                        className="text-red-600"
                                        aria-hidden="true"
                                        role="img"
                                    >
                                        🗑
                                    </span>
                                    <span>Remover</span>
                                </button>
                            </div>

                            {/* Campo Imagem URL */}
                            <label className="block text-sm font-medium text-slate-700 mt-4">
                                Imagem (URL)
                            </label>
                            <input
                                className="w-full border rounded-md px-3 py-2 text-sm"
                                value={slide.imageUrl || ""}
                                onChange={(e) =>
                                    updateSlide(index, { imageUrl: e.target.value })
                                }
                                placeholder="/slider1.png"
                            />
                            <p className="text-[11px] text-slate-400 mt-1">
                                Ex: /slider1.png
                            </p>

                            {/* Upload de imagem */}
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

                                        // manda pra /api/upload
                                        const uploadedUrl = await uploadImage(file);
                                        if (uploadedUrl) {
                                            updateSlide(index, { imageUrl: uploadedUrl });
                                        }
                                    }}
                                />

                                {/* Preview da imagem */}
                                {slide.imageUrl && (
                                    <div className="mt-2">
                                        <img
                                            src={slide.imageUrl}
                                            alt={`preview slide ${index + 1}`}
                                            className="h-24 w-auto rounded border border-slate-200 object-cover bg-slate-50"
                                        />
                                    </div>
                                )}
                            </div>

                            {/* Campo Título interno */}
                            <label className="block text-sm font-medium text-slate-700 mt-4">
                                Título interno / referência
                            </label>
                            <input
                                className="w-full border rounded-md px-3 py-2 text-sm"
                                value={slide.title || ""}
                                onChange={(e) =>
                                    updateSlide(index, { title: e.target.value })
                                }
                                placeholder={`slide ${index + 1}`}
                            />
                            <p className="text-[11px] text-slate-400 mt-1">
                                Este texto não aparece no slide (por enquanto), mas ajuda
                                você a identificar cada banner.
                            </p>

                            {/* Checkbox ativo */}
                            <label className="flex items-center gap-2 text-sm text-slate-700 mt-3">
                                <input
                                    type="checkbox"
                                    checked={slide.active || false}
                                    onChange={(e) =>
                                        updateSlide(index, { active: e.target.checked })
                                    }
                                />
                                <span>Slide ativo</span>
                            </label>
                        </div>
                    ))}
                </div>

                {/* Botão salvar alterações */}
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

            {/* Preview do site (coluna direita) */}
            <div className="flex-1 bg-[#F8F9FA] border border-slate-200 rounded-xl shadow-sm overflow-hidden relative">
                <div className="flex items-center justify-between p-4 border-b border-slate-200">
                    <h2 className="text-xl font-semibold text-[#0C266E]">
                        Visualização ao vivo
                    </h2>
                </div>

                {/* iframe recarrega quando refreshKey muda */}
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
