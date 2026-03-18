"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Save, RefreshCcw, Upload } from "lucide-react";

// Tipos
type NavItem = {
    text: string;
    route: string;
    icon?: string;
    external?: boolean;
};

type NavbarConfig = {
    useIcons: boolean;
    navbarColor: string;
    logoUrl: string;
    logoSize: number;
    height: number;
    linkSpacing: number;
    items: NavItem[];
};

export default function EditNavbarPage() {
    const [config, setConfig] = useState<NavbarConfig>({
        useIcons: false,
        navbarColor: "#ffffff",
        logoUrl: "/logo.png",
        logoSize: 50,
        height: 70,
        linkSpacing: 24,
        items: [],
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);
    const cmsSrc = process.env.NEXT_PUBLIC_CMS_URL || process.env.NEXT_PUBLIC_CMS_BASE_URL || "";

    useEffect(() => {
        async function loadNavbar() {
            try {
                const res = await fetch("/api/navbar");
                const data = await res.json();

                // Compatibilidade retroativa
                if (Array.isArray(data)) {
                    setConfig((prev) => ({ ...prev, items: data as NavItem[] }));
                } else {
                    setConfig((prev) => ({ ...prev, ...data }));
                }
            } catch (err) {
                console.error("Erro ao carregar navbar:", err);
            } finally {
                setLoading(false);
            }
        }
        loadNavbar();
    }, []);

    // ✅ Tipagem corrigida
    const handleChangeGlobal = <K extends keyof NavbarConfig>(
        field: K,
        value: NavbarConfig[K]
    ) => {
        setConfig((prev) => ({ ...prev, [field]: value }));
    };

    const handleItemChange = <K extends keyof NavItem>(
        index: number,
        field: K,
        value: NavItem[K]
    ) => {
        const updated = [...config.items];
        updated[index] = { ...updated[index], [field]: value };
        setConfig((prev) => ({ ...prev, items: updated }));
    };

    const handleAdd = () => {
        setConfig((prev) => ({
            ...prev,
            items: [
                ...prev.items,
                { text: "Novo item", route: "/", icon: "link", external: false },
            ],
        }));
    };

    const handleRemove = (index: number) => {
        setConfig((prev) => ({
            ...prev,
            items: prev.items.filter((_, i) => i !== index),
        }));
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const res = await fetch("/api/navbar/save", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(config),
            });
            if (!res.ok) throw new Error("Erro ao salvar");
            alert("Navbar salva com sucesso!");
            setRefreshKey((prev) => prev + 1);
        } catch (err) {
            console.error(err);
            alert("Falha ao salvar alterações.");
        } finally {
            setSaving(false);
        }
    };

    if (loading)
        return (
            <div className="p-6 text-[#0C266E]">Carregando configurações...</div>
        );

    return (
        <div className="flex flex-col lg:flex-row w-full p-6 gap-8">
            {/* Painel de edição */}
            <div className="flex-1 space-y-6">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-semibold text-[#0C266E]">
                        Configurações da Navbar
                    </h1>
                    <button
                        onClick={handleAdd}
                        className="flex items-center gap-2 bg-[#0C266E] hover:bg-[#2D7BFF] text-white px-4 py-2 rounded-md transition"
                    >
                        <Plus className="h-4 w-4" />
                        Adicionar Item
                    </button>
                </div>

                {/* Seções globais */}
                <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-4">
                    <h2 className="font-semibold text-[#0C266E] mb-2">
                        Aparência da Navbar
                    </h2>

                    {/* Cor */}
                    <div>
                        <label className="block text-sm text-slate-600 mb-1">
                            Cor de fundo
                        </label>
                        <input
                            type="color"
                            value={config.navbarColor}
                            onChange={(e) =>
                                handleChangeGlobal("navbarColor", e.target.value)
                            }
                            className="w-20 h-10 border rounded-md"
                        />
                    </div>

                    {/* Logo */}
                    <div>
                        <label className="block text-sm text-slate-600 mb-1">
                            URL da Logo
                        </label>
                        <div className="flex items-center gap-3">
                            <input
                                type="text"
                                value={config.logoUrl}
                                onChange={(e) => handleChangeGlobal("logoUrl", e.target.value)}
                                className="flex-1 border border-slate-300 rounded-md px-3 py-2"
                            />
                            <Upload className="text-[#0C266E]" />
                        </div>
                    </div>

                    {/* Ajustes */}
                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm text-slate-600 mb-1">
                                Tamanho da logo
                            </label>
                            <input
                                type="number"
                                min={20}
                                max={200}
                                value={config.logoSize}
                                onChange={(e) =>
                                    handleChangeGlobal("logoSize", Number(e.target.value))
                                }
                                className="w-full border border-slate-300 rounded-md px-3 py-2"
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-slate-600 mb-1">
                                Altura da Navbar
                            </label>
                            <input
                                type="number"
                                min={40}
                                max={200}
                                value={config.height}
                                onChange={(e) =>
                                    handleChangeGlobal("height", Number(e.target.value))
                                }
                                className="w-full border border-slate-300 rounded-md px-3 py-2"
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-slate-600 mb-1">
                                Espaçamento dos links
                            </label>
                            <input
                                type="number"
                                min={8}
                                max={100}
                                value={config.linkSpacing}
                                onChange={(e) =>
                                    handleChangeGlobal("linkSpacing", Number(e.target.value))
                                }
                                className="w-full border border-slate-300 rounded-md px-3 py-2"
                            />
                        </div>
                    </div>

                    <label className="flex items-center gap-2 mt-3">
                        <input
                            type="checkbox"
                            checked={config.useIcons}
                            onChange={(e) =>
                                handleChangeGlobal("useIcons", e.target.checked)
                            }
                        />
                        <span className="text-sm text-slate-600">
                            Usar ícones nos links
                        </span>
                    </label>
                </div>

                {/* Itens */}
                <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-4">
                    <h2 className="font-semibold text-[#0C266E] mb-2">Itens do Menu</h2>

                    {config.items.length === 0 && (
                        <p className="text-slate-500">Nenhum item encontrado.</p>
                    )}

                    {config.items.map((item, index) => (
                        <div
                            key={index}
                            className="border border-slate-200 rounded-lg p-4 flex flex-col md:flex-row md:items-center gap-4"
                        >
                            <div className="flex-1 space-y-2">
                                <div>
                                    <label className="block text-sm text-slate-600">Texto</label>
                                    <input
                                        type="text"
                                        value={item.text}
                                        onChange={(e) =>
                                            handleItemChange(index, "text", e.target.value)
                                        }
                                        className="w-full border border-slate-300 rounded-md px-3 py-2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-600">URL</label>
                                    <input
                                        type="text"
                                        value={item.route}
                                        onChange={(e) =>
                                            handleItemChange(index, "route", e.target.value)
                                        }
                                        className="w-full border border-slate-300 rounded-md px-3 py-2"
                                    />
                                </div>
                            </div>

                            {config.useIcons && (
                                <div>
                                    <label className="block text-sm text-slate-600">Ícone</label>
                                    <input
                                        type="text"
                                        value={item.icon || ""}
                                        onChange={(e) =>
                                            handleItemChange(index, "icon", e.target.value)
                                        }
                                        className="w-full border border-slate-300 rounded-md px-3 py-2"
                                    />
                                </div>
                            )}

                            <div>
                                <label className="flex items-center gap-2 text-sm text-slate-600 mt-2">
                                    <input
                                        type="checkbox"
                                        checked={item.external || false}
                                        onChange={(e) =>
                                            handleItemChange(index, "external", e.target.checked)
                                        }
                                    />
                                    Link externo
                                </label>
                            </div>

                            <button
                                onClick={() => handleRemove(index)}
                                className="text-red-500 hover:text-red-700 transition p-2"
                                title="Remover item"
                            >
                                <Trash2 className="h-5 w-5" />
                            </button>
                        </div>
                    ))}
                </div>

                {/* Botões */}
                <div className="flex justify-end gap-3">
                    <button
                        onClick={() => setRefreshKey((prev) => prev + 1)}
                        className="flex items-center gap-2 bg-[#E2E8F0] hover:bg-[#CBD5E1] text-[#0C266E] font-medium px-4 py-2 rounded-md transition"
                    >
                        <RefreshCcw className="h-4 w-4" />
                        Recarregar preview
                    </button>

                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center gap-2 bg-[#FFB800] hover:bg-[#FFD14D] text-[#0C266E] font-medium px-6 py-2 rounded-md transition"
                    >
                        <Save className="h-4 w-4" />
                        {saving ? "Salvando..." : "Salvar Alterações"}
                    </button>
                </div>
            </div>

            {/* Preview */}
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
