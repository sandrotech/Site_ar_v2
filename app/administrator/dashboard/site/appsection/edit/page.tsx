"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

// ---------- Tipos ----------
type AppSectionData = {
    title: string;
    logo: string;
    qrcode: string;
    playstore: string;
    appstore: string;
    phones: string;
    button: {
        text: string;
        link: string;
    };
    description: string;
};

// ---------- Upload ----------
async function uploadImage(file: File): Promise<string | null> {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    if (!res.ok) {
        alert("Erro ao enviar imagem.");
        return null;
    }
    const json = await res.json();
    return json.url as string;
}

export default function AppSectionEditPage() {
    const [data, setData] = useState<AppSectionData | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);
    const cmsSrc = process.env.NEXT_PUBLIC_CMS_URL || process.env.NEXT_PUBLIC_CMS_BASE_URL || "";

    // ---------- Carregar dados ----------
    useEffect(() => {
        async function loadData() {
            try {
                const res = await fetch("/api/appsection");
                if (!res.ok) throw new Error("Erro ao carregar appsection.json");
                const json = await res.json();
                setData(json);
            } catch (err) {
                console.error(err);
                setData({
                    title: "",
                    logo: "",
                    qrcode: "",
                    playstore: "",
                    appstore: "",
                    phones: "",
                    button: { text: "", link: "" },
                    description: "",
                });
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, []);

    // ---------- Atualiza campos ----------
    function updateField<K extends keyof AppSectionData>(
        field: K,
        value: AppSectionData[K]
    ) {
        setData((prev) => (prev ? { ...prev, [field]: value } : prev));
    }


    // ---------- Upload helper ----------
    async function handleUploadImage(field: keyof AppSectionData, file: File) {
        const uploadedUrl = await uploadImage(file);
        if (uploadedUrl) updateField(field, uploadedUrl);
    }

    // ---------- Salvar ----------
    async function handleSave() {
        if (!data) return;
        setSaving(true);
        try {
            const res = await fetch("/api/appsection/save", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            if (!res.ok) throw new Error("Erro ao salvar JSON");
            alert("AppSection salva com sucesso!");
            setRefreshKey((k) => k + 1);
        } catch (err) {
            console.error(err);
            alert("Erro ao salvar dados.");
        } finally {
            setSaving(false);
        }
    }

    if (loading)
        return <div className="p-6 text-[#0C266E]">Carregando dados...</div>;

    if (!data)
        return <div className="p-6 text-red-600">Falha ao carregar appsection.json</div>;

    return (
        <div className="flex flex-col lg:flex-row w-full p-6 gap-8">
            {/* Painel de Edição */}
            <div className="flex-1 space-y-6">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-semibold text-[#0C266E]">
                        Editar AppSection
                    </h1>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 space-y-6">
                    {/* Título */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700">
                            Título
                        </label>
                        <input
                            type="text"
                            value={data.title}
                            onChange={(e) => updateField("title", e.target.value)}
                            className="w-full border rounded-md px-3 py-2 text-sm"
                        />
                    </div>

                    {/* Logo */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700">
                            Logo
                        </label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (file) await handleUploadImage("logo", file);
                            }}
                            className="block w-full text-sm mt-1"
                        />
                        {data.logo && (
                            <div className="mt-2 relative h-24 w-full rounded border">
                                <Image
                                    src={data.logo}
                                    alt="Logo"
                                    fill
                                    sizes="(max-width: 768px) 100vw, 400px"
                                    className="object-contain"
                                />
                            </div>
                        )}
                    </div>

                    {/* QR Code */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700">
                            QR Code
                        </label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (file) await handleUploadImage("qrcode", file);
                            }}
                            className="block w-full text-sm mt-1"
                        />
                        {data.qrcode && (
                            <div className="mt-2 relative h-24 w-full rounded border">
                                <Image
                                    src={data.qrcode}
                                    alt="QR Code"
                                    fill
                                    sizes="(max-width: 768px) 100vw, 400px"
                                    className="object-contain"
                                />
                            </div>
                        )}
                    </div>

                    {/* Imagens das lojas */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700">
                                Google Play
                            </label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (file) await handleUploadImage("playstore", file);
                                }}
                                className="block w-full text-sm mt-1"
                            />
                            {data.playstore && (
                                <div className="mt-2 relative h-16 w-full">
                                    <Image
                                        src={data.playstore}
                                        alt="Play Store"
                                        fill
                                        sizes="(max-width: 768px) 100vw, 180px"
                                        className="object-contain"
                                    />
                                </div>
                            )}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700">
                                App Store
                            </label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (file) await handleUploadImage("appstore", file);
                                }}
                                className="block w-full text-sm mt-1"
                            />
                            {data.appstore && (
                                <div className="mt-2 relative h-16 w-full">
                                    <Image
                                        src={data.appstore}
                                        alt="App Store"
                                        fill
                                        sizes="(max-width: 768px) 100vw, 180px"
                                        className="object-contain"
                                    />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Phones */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700">
                            Imagem dos Celulares
                        </label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (file) await handleUploadImage("phones", file);
                            }}
                            className="block w-full text-sm mt-1"
                        />
                        {data.phones && (
                            <div className="mt-2 relative h-32 w-full">
                                <Image
                                    src={data.phones}
                                    alt="Phones"
                                    fill
                                    sizes="(max-width: 768px) 100vw, 400px"
                                    className="object-contain"
                                />
                            </div>
                        )}
                    </div>

                    {/* Botão */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700">
                                Texto do botão
                            </label>
                            <input
                                type="text"
                                value={data.button.text}
                                onChange={(e) =>
                                    setData((prev) =>
                                        prev ? { ...prev, button: { ...prev.button, text: e.target.value } } : prev
                                    )
                                }
                                className="w-full border rounded-md px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700">
                                Link do botão
                            </label>
                            <input
                                type="text"
                                value={data.button.link}
                                onChange={(e) =>
                                    setData((prev) =>
                                        prev ? { ...prev, button: { ...prev.button, link: e.target.value } } : prev
                                    )
                                }
                                className="w-full border rounded-md px-3 py-2 text-sm"
                            />
                        </div>
                    </div>

                    {/* Descrição */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700">
                            Descrição
                        </label>
                        <textarea
                            value={data.description}
                            onChange={(e) => updateField("description", e.target.value)}
                            className="w-full border rounded-md px-3 py-2 text-sm min-h-[80px]"
                        />
                    </div>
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

            {/* Preview */}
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
