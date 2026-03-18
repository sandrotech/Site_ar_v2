"use client";

import { useEffect, useMemo, useState } from "react";

/* =======================
   Tipos do JSON do Footer
   ======================= */
type FooterLink = { label: string; url: string };
type FooterSection = { title: string; links: FooterLink[] };
type Branding = { logoUrl: string; logoAlt: string; width: number; height: number };

type FooterData = {
    branding: Branding;
    sections: FooterSection[];
    paymentInfo: string;
    contact: { phone: string; email: string };
    social: { instagram: string; facebook: string; linkedin: string; youtube: string };
    copyright: string;
};

/* =======================
   Fallback (se API falhar)
   ======================= */
const FALLBACK: FooterData = {
    branding: {
        logoUrl: "/logo_navbar.png",
        logoAlt: "Supermercados Cometa",
        width: 180,
        height: 60,
    },
    sections: [
        {
            title: "Institucional",
            links: [
                { label: "Quem somos", url: "/quem-somos" },
                { label: "Aviso de Cookies", url: "/Aviso-de-Cookies.pdf" },
                { label: "App clube Tem Mais pra você", url: "#" },
                { label: "Relatório de Transparência de salários", url: "/transparencia-salarial" },
            ],
        },
        {
            title: "Sobre serviços",
            links: [
                { label: "Trabalhe conosco", url: "#" },
                { label: "Aviso de Privacidade", url: "/Aviso-de-Privacidade.pdf" },
                { label: "Política de proteção de dados", url: "#" },
            ],
        },
    ],
    paymentInfo: "Cartão de crédito, débito e vale alimentação",
    contact: { phone: "85 987369342", email: "sac@cometasupermercados.com.br" },
    social: {
        instagram: "https://www.instagram.com/cometasupermercados/",
        facebook: "https://www.facebook.com/cometasupermercados/",
        linkedin: "https://www.linkedin.com/company/cometasupermercados/",
        youtube: "https://www.youtube.com/channel/UCx52qqhAsF_dHRK5CkaTtJg",
    },
    copyright: "Cometa Supermercados – Todos os Direitos reservados",
};

/* =======================
   Upload helper (mesmo padrão do Slides)
   ======================= */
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

/* =======================
   Página do Editor do Footer
   ======================= */
export default function FooterEditorPage() {
    const [footer, setFooter] = useState<FooterData | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);
    const cmsSrc = process.env.NEXT_PUBLIC_CMS_URL || process.env.NEXT_PUBLIC_CMS_BASE_URL || "";

    /* Carrega dados do footer.json via API */
    useEffect(() => {
        let on = true;
        (async () => {
            try {
                const res = await fetch("/api/footer", { cache: "no-store" });
                if (!res.ok) throw new Error("GET /api/footer");
                const data = (await res.json()) as FooterData;
                if (on) setFooter(data);
            } catch (e) {
                console.error("[FooterEditor] load error:", e);
                if (on) setFooter(FALLBACK);
            } finally {
                if (on) setLoading(false);
            }
        })();
        return () => {
            on = false;
        };
    }, []);

    /* Helpers de atualização imutável */
    function updateField<K extends keyof FooterData>(field: K, value: FooterData[K]) {
        setFooter((prev) => (prev ? { ...prev, [field]: value } : prev));
    }

    function updateBranding(partial: Partial<Branding>) {
        setFooter((prev) => (prev ? { ...prev, branding: { ...prev.branding, ...partial } } : prev));
    }

    function updateSectionTitle(index: number, title: string) {
        setFooter((prev) => {
            if (!prev) return prev;
            const sections = [...prev.sections];
            sections[index] = { ...sections[index], title };
            return { ...prev, sections };
        });
    }

    function addSection() {
        setFooter((prev) => {
            if (!prev) return prev;
            return {
                ...prev,
                sections: [...prev.sections, { title: "Nova seção", links: [{ label: "Novo link", url: "#" }] }],
            };
        });
    }

    function removeSection(index: number) {
        if (!confirm("Remover esta seção e seus links?")) return;
        setFooter((prev) => {
            if (!prev) return prev;
            return { ...prev, sections: prev.sections.filter((_, i) => i !== index) };
        });
    }

    function addLink(sectionIndex: number) {
        setFooter((prev) => {
            if (!prev) return prev;
            const sections = [...prev.sections];
            const sec = { ...sections[sectionIndex] };
            sec.links = [...sec.links, { label: "Novo link", url: "#" }];
            sections[sectionIndex] = sec;
            return { ...prev, sections };
        });
    }

    function removeLink(sectionIndex: number, linkIndex: number) {
        setFooter((prev) => {
            if (!prev) return prev;
            const sections = [...prev.sections];
            const sec = { ...sections[sectionIndex] };
            sec.links = sec.links.filter((_, i) => i !== linkIndex);
            sections[sectionIndex] = sec;
            return { ...prev, sections };
        });
    }

    function updateLink(sectionIndex: number, linkIndex: number, key: "label" | "url", value: string) {
        setFooter((prev) => {
            if (!prev) return prev;
            const sections = [...prev.sections];
            const sec = { ...sections[sectionIndex] };
            const links = [...sec.links];
            links[linkIndex] = { ...links[linkIndex], [key]: value };
            sec.links = links;
            sections[sectionIndex] = sec;
            return { ...prev, sections };
        });
    }

    /* Validação mínima */
    const formErrors = useMemo(() => {
        const errs: string[] = [];
        if (!footer) return errs;
        if (!footer.contact.email.trim()) errs.push("E-mail do SAC é obrigatório.");
        if (!footer.contact.phone.trim()) errs.push("Telefone do SAC é obrigatório.");
        if (!footer.paymentInfo.trim()) errs.push("Texto de formas de pagamento é obrigatório.");
        if (!footer.branding.logoUrl.trim()) errs.push("URL da logo é obrigatória.");
        footer.sections.forEach((s, si) => {
            if (!s.title.trim()) errs.push(`Título da seção ${si + 1} é obrigatório.`);
            s.links.forEach((l, li) => {
                if (!l.label.trim()) errs.push(`Seção ${si + 1}, link ${li + 1}: label é obrigatório.`);
                if (!l.url.trim()) errs.push(`Seção ${si + 1}, link ${li + 1}: URL é obrigatória.`);
            });
        });
        return errs;
    }, [footer]);

    /* Salvar JSON do footer */
    async function handleSave() {
        if (!footer) return;
        if (formErrors.length > 0) {
            alert("Corrija antes de salvar:\n\n- " + formErrors.join("\n- "));
            return;
        }
        setSaving(true);
        try {
            const res = await fetch("/api/footer/save", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(footer),
            });
            if (!res.ok) throw new Error("POST /api/footer/save");
            alert("Rodapé salvo com sucesso!");
            setRefreshKey((k) => k + 1); // recarrega iframe
        } catch (e) {
            console.error("[FooterEditor] save error:", e);
            alert("Falha ao salvar rodapé.");
        } finally {
            setSaving(false);
        }
    }

    if (loading || !footer) {
        return <div className="p-6 text-[#0C266E]">Carregando rodapé...</div>;
    }

    return (
        <div className="flex flex-col lg:flex-row w-full p-4 sm:p-6 gap-6 lg:gap-8">
            {/* ============ Coluna esquerda: Edição ============ */}
            <div className="flex-1 space-y-6">
                {/* Header de ações */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <h1 className="text-2xl font-semibold text-[#0C266E]">Gerenciar Footer</h1>
                    <div className="flex gap-2">
                        <button
                            onClick={addSection}
                            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#0C266E] hover:bg-[#2D7BFF] text-white px-4 py-2 rounded-md transition text-sm font-medium"
                        >
                            <span className="font-bold leading-none text-lg">+</span>
                            <span>Adicionar Seção</span>
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#FFB800] hover:bg-[#FFD14D] text-[#0C266E] font-medium px-5 py-2 rounded-md transition text-sm"
                        >
                            {saving ? "Salvando..." : "Salvar Alterações"}
                        </button>
                    </div>
                </div>

                {/* Avisos de validação */}
                {formErrors.length > 0 && (
                    <div className="bg-red-50 border border-red-200 text-red-700 rounded-md p-3 text-sm">
                        <p className="font-semibold mb-1">Atenção:</p>
                        <ul className="list-disc ml-5 space-y-1">
                            {formErrors.map((e, i) => (
                                <li key={i}>{e}</li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* ====== Bloco Branding / Logo ====== */}
                <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 sm:p-5 space-y-4">
                    <h2 className="text-lg font-semibold text-[#0C266E]">Marca (Logo do rodapé)</h2>

                    {/* Preview + Upload */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                        {footer.branding.logoUrl ? (
                            <img
                                src={footer.branding.logoUrl}
                                alt={footer.branding.logoAlt || "Logo"}
                                className="h-12 w-auto rounded border border-slate-200 bg-slate-50"
                            />
                        ) : (
                            <div className="h-12 w-24 rounded border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center text-xs text-slate-400">
                                sem logo
                            </div>
                        )}

                        <label className="inline-flex items-center gap-2 text-sm text-[#0C266E]">
                            <input
                                type="file"
                                accept="image/*"
                                onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    const url = await uploadImage(file);
                                    if (url) updateBranding({ logoUrl: url });
                                }}
                            />
                        </label>
                    </div>

                    {/* Campos logo */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                        <div>
                            <label className="block text-sm font-medium text-slate-700">URL da logo</label>
                            <input
                                className="w-full border rounded-md px-3 py-2 text-sm"
                                value={footer.branding.logoUrl}
                                onChange={(e) => updateBranding({ logoUrl: e.target.value })}
                                placeholder="/logo_navbar.png"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700">ALT da logo</label>
                            <input
                                className="w-full border rounded-md px-3 py-2 text-sm"
                                value={footer.branding.logoAlt}
                                onChange={(e) => updateBranding({ logoAlt: e.target.value })}
                                placeholder="Supermercados Cometa"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700">Largura (px)</label>
                            <input
                                type="number"
                                min={16}
                                className="w-full border rounded-md px-3 py-2 text-sm"
                                value={footer.branding.width}
                                onChange={(e) => updateBranding({ width: Number(e.target.value || 0) })}
                                placeholder="180"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700">Altura (px)</label>
                            <input
                                type="number"
                                min={16}
                                className="w-full border rounded-md px-3 py-2 text-sm"
                                value={footer.branding.height}
                                onChange={(e) => updateBranding({ height: Number(e.target.value || 0) })}
                                placeholder="60"
                            />
                        </div>
                    </div>

                    <p className="text-xs text-slate-500">Dica: use PNG com fundo transparente.</p>
                </div>

                {/* ====== Seções e Links ====== */}
                <div className="bg-white border border-slate-2 00 rounded-xl shadow-sm p-4 sm:p-5 space-y-6">
                    {footer.sections.length === 0 && (
                        <p className="text-slate-500 text-sm">Nenhuma seção cadastrada.</p>
                    )}

                    {footer.sections.map((section, si) => (
                        <div key={si} className="border border-slate-200 rounded-lg p-4 shadow-sm bg-slate-50">
                            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
                                <div className="flex-1">
                                    <label className="block text-sm font-medium text-slate-700">Título da seção</label>
                                    <input
                                        className="w-full border rounded-md px-3 py-2 text-sm mt-1"
                                        value={section.title}
                                        onChange={(e) => updateSectionTitle(si, e.target.value)}
                                        placeholder="Ex.: Institucional"
                                    />
                                </div>
                                <button
                                    onClick={() => removeSection(si)}
                                    className="text-red-600 text-sm mt-1 sm:mt-0 px-3 py-1 rounded-md border border-red-200 hover:bg-red-50"
                                    title="Remover seção"
                                >
                                    Remover
                                </button>
                            </div>

                            <div className="mt-4 space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-semibold text-[#0C266E]">Links</span>
                                    <button
                                        onClick={() => addLink(si)}
                                        className="text-sm text-[#0C266E] hover:underline"
                                        title="Adicionar link"
                                    >
                                        + Adicionar link
                                    </button>
                                </div>

                                {section.links.length === 0 && (
                                    <p className="text-slate-500 text-sm">Nenhum link nesta seção.</p>
                                )}

                                {section.links.map((link, li) => (
                                    <div key={li} className="grid grid-cols-1 md:grid-cols-5 gap-2">
                                        <input
                                            className="md:col-span-2 border rounded-md px-3 py-2 text-sm"
                                            value={link.label}
                                            onChange={(e) => updateLink(si, li, "label", e.target.value)}
                                            placeholder="Texto do link"
                                        />
                                        <input
                                            className="md:col-span-3 border rounded-md px-3 py-2 text-sm"
                                            value={link.url}
                                            onChange={(e) => updateLink(si, li, "url", e.target.value)}
                                            placeholder="URL"
                                        />
                                        <div className="md:col-span-5 flex justify-end">
                                            <button
                                                onClick={() => removeLink(si, li)}
                                                className="text-red-600 text-xs px-3 py-1 rounded-md border border-red-200 hover:bg-red-50"
                                            >
                                                Remover link
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                {/* ====== Pagamento / Contato / Social / Copyright ====== */}
                <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 sm:p-5 space-y-6">
                    {/* Pagamento */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700">Formas de pagamento</label>
                        <input
                            className="w-full border rounded-md px-3 py-2 text-sm mt-1"
                            value={footer.paymentInfo}
                            onChange={(e) => updateField("paymentInfo", e.target.value)}
                            placeholder="Cartão de crédito, débito e vale alimentação"
                        />
                    </div>

                    {/* Contato */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-sm font-medium text-slate-700">Telefone SAC</label>
                            <input
                                className="w-full border rounded-md px-3 py-2 text-sm"
                                value={footer.contact.phone}
                                onChange={(e) => updateField("contact", { ...footer.contact, phone: e.target.value })}
                                placeholder="(85) 99999-0000"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700">E-mail SAC</label>
                            <input
                                className="w-full border rounded-md px-3 py-2 text-sm"
                                value={footer.contact.email}
                                onChange={(e) => updateField("contact", { ...footer.contact, email: e.target.value })}
                                placeholder="email@empresa.com.br"
                            />
                        </div>
                    </div>

                    {/* Redes sociais */}
                    <div className="space-y-3">
                        <label className="block text-sm font-medium text-slate-700">Redes Sociais</label>
                        {Object.entries(footer.social).map(([key, value]) => (
                            <div key={key} className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                                <span className="capitalize w-24 text-sm text-slate-600">{key}:</span>
                                <input
                                    className="flex-1 border rounded-md px-3 py-2 text-sm"
                                    value={value}
                                    onChange={(e) => updateField("social", { ...footer.social, [key]: e.target.value })}
                                    placeholder={`URL do ${key}`}
                                />
                            </div>
                        ))}
                    </div>

                    {/* Direitos autorais */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700">Texto de direitos autorais</label>
                        <input
                            className="w-full border rounded-md px-3 py-2 text-sm mt-1"
                            value={footer.copyright}
                            onChange={(e) => updateField("copyright", e.target.value)}
                            placeholder="© 2025 Empresa. Todos os direitos reservados."
                        />
                    </div>
                </div>
            </div>

            {/* ============ Coluna direita: Preview ============ */}
            <div className="flex-1 bg-[#F8F9FA] border border-slate-200 rounded-xl shadow-sm overflow-hidden relative">
                <div className="flex items-center justify-between p-3 sm:p-4 border-b border-slate-200">
                    <h2 className="text-lg sm:text-xl font-semibold text-[#0C266E]">Visualização ao vivo</h2>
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
