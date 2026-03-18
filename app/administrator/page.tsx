"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Eye, EyeOff } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const COLOR_TITLE = "#0C266E";

export default function AdminLoginPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [user, setUser] = useState("");
    const [pass, setPass] = useState("");
    const [error, setError] = useState("");
    const [showPass, setShowPass] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        try {
            const res = await fetch("/api/accounts", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "login", user, pass }),
            });
            const json = await res.json();
            if (!res.ok || !json.ok) {
                setError("Usuário ou senha inválidos ou sem acesso");
                setLoading(false);
                return;
            }
            localStorage.setItem("cms_auth", (json.user as string) || user.trim());
            if (json.role) localStorage.setItem("cms_role", json.role as string);
            router.push("/administrator/dashboard");
        } catch (err) {
            console.error(err);
            setError("Falha ao autenticar");
            setLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[#0C266E] via-[#183A90] to-[#0C266E]" />
            <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-blue-500/30 blur-3xl" />
            <div className="absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-indigo-500/25 blur-3xl" />

            <div className="relative">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20 md:pt-28">
                    <div className="flex flex-col items-center gap-4 text-white text-center">
                        <div className="rounded-2xl bg-white/10 backdrop-blur-md ring-1 ring-white/20 p-3 shadow-lg">
                            <Image src="/logo_navbar.png" alt="Supermercados Cometa" width={150} height={50} priority />
                        </div>
                        <h1 className="font-serif italic font-extrabold leading-tight text-xl sm:text-2xl md:text-3xl">Painel Administrativo Cometa</h1>
                    </div>
                    <p className="mt-2 max-w-3xl text-white/80 text-center mx-auto">Acesso seguro ao painel de conteúdo.</p>
                </div>

                <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
                    <form onSubmit={handleLogin} className="mx-auto w-full max-w-md">
                        <div className="rounded-2xl bg-white/90 backdrop-blur-xl ring-1 ring-slate-200 shadow-xl p-6 md:p-7">
                            <div className="space-y-5">
                                <div>
                                    <label className="text-sm font-medium" style={{ color: COLOR_TITLE }}>Usuário</label>
                                    <input
                                        type="text"
                                        placeholder="Digite seu usuário"
                                        required
                                        value={user}
                                        onChange={(e) => setUser(e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#0C266E] placeholder:text-slate-500 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                                    />
                                </div>

                                <div>
                                    <label className="text-sm font-medium" style={{ color: COLOR_TITLE }}>Senha</label>
                                    <div className="mt-1 relative">
                                        <input
                                            type={showPass ? "text" : "password"}
                                            placeholder="••••••••"
                                            required
                                            value={pass}
                                            onChange={(e) => setPass(e.target.value)}
                                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 pr-10 text-sm text-[#0C266E] placeholder:text-slate-500 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPass((v) => !v)}
                                            className="absolute inset-y-0 right-2 inline-flex items-center justify-center rounded-md p-1.5 text-slate-500 hover:text-[#0C266E]"
                                            aria-label="Mostrar senha"
                                        >
                                            {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                        </button>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-2.5 font-semibold shadow-sm"
                                >
                                    {loading ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            Entrando...
                                        </span>
                                    ) : (
                                        "Entrar"
                                    )}
                                </button>

                                {error && (
                                    <div className="text-center text-sm text-red-600">{error}</div>
                                )}

                                <div className="text-center text-sm">
                                    <Link href="/administrator/register" className="text-blue-700 hover:underline">Criar acesso</Link>
                                </div>
                            </div>
                        </div>
                    </form>
                </main>
                <div className="h-10" />
            </div>
        </div>
    );
}
