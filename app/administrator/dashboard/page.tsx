"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    LayoutDashboard,
    Menu,
    Image as ImageIcon,
    CreditCard,
    Settings,
    BookOpen,
    Smartphone,
    CalendarDays,
    MapPin,
} from "lucide-react";

export default function DashboardPage() {
    const router = useRouter();
    const [ready, setReady] = useState(false);
    useEffect(() => {
        const a = localStorage.getItem("cms_auth");
        if (!a) {
            router.replace("/administrator");
            return;
        }
        setReady(true);
    }, [router]);
    if (!ready) return null;
    return (
        <main className="w-full min-h-screen p-8 md:p-12 bg-slate-50 text-[#0C266E]">
            <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-10">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
                        <LayoutDashboard className="h-7 w-7 text-[#0C266E]" />
                        Painel de Controle
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">Selecione uma seção para editar.</p>
                </div>
                <div className="text-sm text-slate-400">Interface minimalista para produtividade.</div>
            </header>

            {/* Categoria: Geral do Site */}
            <section className="mb-10">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Settings className="h-5 w-5 text-[#0C266E]" />
                    Geral do Site
                </h2>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {/* Navbar */}
                    <Link
                        href="/administrator/dashboard/site/navbar"
                        className="group block rounded-xl border border-slate-200 bg-white p-5 hover:border-slate-300 hover:shadow-md transition"
                    >
                        <div className="flex items-start justify-between">
                            <div>
                                <span className="text-lg font-semibold flex items-center gap-2">
                                    <Menu className="h-5 w-5 text-[#0C266E]" />
                                    Navbar
                                </span>
                                <p className="text-sm text-slate-500 mt-1 leading-snug">
                                    Gerencie os links e a ordem do menu superior.
                                </p>
                            </div>
                            <span className="hidden" />
                        </div>
                    </Link>

                    {/* Footer */}
                    <Link
                        href="/administrator/dashboard/site/footer"
                        className="group block rounded-xl border border-slate-200 bg-white p-5 hover:border-slate-300 hover:shadow-md transition"
                    >
                        <div className="flex items-start justify-between">
                            <div>
                                <span className="text-lg font-semibold flex items-center gap-2">
                                    <LayoutDashboard className="h-5 w-5 text-[#0C266E]" />
                                    Footer
                                </span>
                                <p className="text-sm text-slate-500 mt-1 leading-snug">
                                    Edite as informações e links do rodapé exibido em todas as
                                    páginas.
                                </p>
                            </div>
                            <span className="hidden" />
                        </div>
                    </Link>
                </div>
            </section>

            {/* Categoria: Página Inicial */}
            <section>
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <ImageIcon className="h-5 w-5 text-[#0C266E]" />
                    Página Inicial
                </h2>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {/* Slides */}
                    <Link
                        href="/administrator/dashboard/site/slides"
                        className="group block rounded-xl border border-slate-200 bg-white p-5 hover:border-slate-300 hover:shadow-md transition"
                    >
                        <div className="flex items-start justify-between">
                            <div>
                                <span className="text-lg font-semibold flex items-center gap-2">
                                    <ImageIcon className="h-5 w-5 text-[#0C266E]" />
                                    Slides / Banner inicial
                                </span>
                                <p className="text-sm text-slate-500 mt-1 leading-snug">
                                    Edite os banners principais da Home.
                                </p>
                            </div>
                            <span className="hidden" />
                        </div>
                    </Link>

                    {/* Cards */}
                    <Link
                        href="/administrator/dashboard/site/cards"
                        className="group block rounded-xl border border-slate-200 bg-white p-5 hover:border-slate-300 hover:shadow-md transition"
                    >
                        <div className="flex items-start justify-between">
                            <div>
                                <span className="text-lg font-semibold flex items-center gap-2">
                                    <CreditCard className="h-5 w-5 text-[#0C266E]" />
                                    Cards institucionais
                                </span>
                                <p className="text-sm text-slate-500 mt-1 leading-snug">
                                    Edite as seções de destaque da Home (imagem + link).
                                </p>
                            </div>
                            <span className="hidden" />
                        </div>
                    </Link>

                    {/* Encartes */}
                    <Link
                        href="/administrator/dashboard/site/encartes"
                        className="group block rounded-xl border border-slate-200 bg-white p-5 hover:border-slate-300 hover:shadow-md transition"
                    >
                        <div className="flex items-start justify-between">
                            <div>
                                <span className="text-lg font-semibold flex items-center gap-2">
                                    <BookOpen className="h-5 w-5 text-[#0C266E]" />
                                    Encartes
                                </span>
                                <p className="text-sm text-slate-500 mt-1 leading-snug">
                                    Edite o título, texto e imagem da seção “Encartes” da Home.
                                </p>
                            </div>
                            <span className="hidden" />
                        </div>
                    </Link>

                    {/* Lista de Encartes (JSON) */}
                    <Link
                        href="/administrator/dashboard/site/encartes-list"
                        className="group block rounded-xl border border-slate-200 bg-white p-5 hover:border-slate-300 hover:shadow-md transition"
                    >
                        <div className="flex items-start justify-between">
                            <div>
                                <span className="text-lg font-semibold flex items-center gap-2">
                                    <BookOpen className="h-5 w-5 text-[#0C266E]" />
                                    Lista de Encartes
                                </span>
                                <p className="text-sm text-slate-500 mt-1 leading-snug">
                                    Gerencie o arquivo em data/encartes-list.json (encartes exibidos em /encartes).
                                </p>
                            </div>
                            <span className="hidden" />
                        </div>
                    </Link>

                    {/* App Section */}
                    <Link
                        href="/administrator/dashboard/site/appsection"
                        className="group block rounded-xl border border-slate-200 bg-white p-5 hover:border-slate-300 hover:shadow-md transition"
                    >
                        <div className="flex items-start justify-between">
                            <div>
                                <span className="text-lg font-semibold flex items-center gap-2">
                                    <Smartphone className="h-5 w-5 text-[#0C266E]" />
                                    App Section
                                </span>
                                <p className="text-sm text-slate-500 mt-1 leading-snug">
                                    Gerencie o título, imagens e QR Code da seção “Nosso App” da Home.
                                </p>
                            </div>
                            <span className="hidden" />
                        </div>
                    </Link>

                    {/* Events Section */}
                    <Link
                        href="/administrator/dashboard/site/eventssection"
                        className="group block rounded-xl border border-slate-200 bg-white p-5 hover:border-slate-300 hover:shadow-md transition"
                    >
                        <div className="flex items-start justify-between">
                            <div>
                                <span className="text-lg font-semibold flex items-center gap-2">
                                    <CalendarDays className="h-5 w-5 text-[#0C266E]" />
                                    Eventos e Dicas
                                </span>
                                <p className="text-sm text-slate-500 mt-1 leading-snug">
                                    Edite as imagens e textos da seção “Dicas, Novidades e Eventos”.
                                </p>
                            </div>
                            <span className="hidden" />
                        </div>
                    </Link>

                    {/* Cadastro de Lojas */}
                    <Link
                        href="/administrator/dashboard/site/lojas"
                        className="group block rounded-xl border border-slate-200 bg-white p-5 hover:border-slate-300 hover:shadow-md transition"
                    >
                        <div className="flex items-start justify-between">
                            <div>
                                <span className="text-lg font-semibold flex items-center gap-2">
                                    <MapPin className="h-5 w-5 text-[#0C266E]" />
                                    Cadastro de Lojas
                                </span>
                                <p className="text-sm text-slate-500 mt-1 leading-snug">
                                    Gerencie as lojas e salve em data/lojas.json.
                                </p>
                            </div>
                            <span className="hidden" />
                        </div>
                    </Link>
                </div>
            </section>
        </main>
    );
}
