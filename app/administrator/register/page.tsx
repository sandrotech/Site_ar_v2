"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminRegisterPage() {
  const router = useRouter();
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [confirm, setConfirm] = useState("");
  const [accessKey, setAccessKey] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!user.trim() || !pass.trim()) {
      setError("Preencha usuário e senha");
      return;
    }
    if (pass !== confirm) {
      setError("As senhas não conferem");
      return;
    }
    if (!accessKey.trim()) {
      setError("Informe o código de acesso");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "register", user, pass, accessKey }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError((json.error as string) || "Falha ao cadastrar");
        setLoading(false);
        return;
      }
      localStorage.setItem("cms_auth", (json.user as string) || user.trim());
      if (json.role) localStorage.setItem("cms_role", json.role as string);
      router.push("/administrator/dashboard");
    } catch (err) {
      console.error(err);
      setError("Erro no cadastro");
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700 text-white">
      <form onSubmit={submit} className="bg-white/10 backdrop-blur-md p-8 rounded-2xl shadow-xl w-full max-w-sm border border-white/20">
        <h1 className="text-center text-2xl font-semibold mb-6">Cadastro de Acesso</h1>
        <div className="space-y-4">
          <div>
            <label className="text-sm text-gray-200">Usuário</label>
            <input type="text" value={user} onChange={(e) => setUser(e.target.value)} placeholder="Escolha um usuário" required className="w-full h-10 rounded-md border border-white/20 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-white/40" />
          </div>
          <div>
            <label className="text-sm text-gray-200">Senha</label>
            <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder="••••••••" required className="w-full h-10 rounded-md border border-white/20 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-white/40" />
          </div>
          <div>
            <label className="text-sm text-gray-200">Confirmar senha</label>
            <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="••••••••" required className="w-full h-10 rounded-md border border-white/20 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-white/40" />
          </div>
          <div>
            <label className="text-sm text-gray-200">Código de acesso</label>
            <input type="text" value={accessKey} onChange={(e) => setAccessKey(e.target.value)} placeholder="Informe o código fornecido" required className="w-full h-10 rounded-md border border-white/20 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-white/40" />
          </div>
          <button type="submit" disabled={loading} className="w-full bg-amber-500 hover:bg-amber-600 text-white rounded-md py-2 mt-2 font-medium transition">{loading ? "Cadastrando..." : "Cadastrar"}</button>
          {error && <div className="mt-3 text-center text-sm text-red-300">{error}</div>}
          <div className="mt-4 text-center text-sm">
            <a href="/administrator" className="text-white/80 hover:text-white">Já tenho acesso</a>
          </div>
        </div>
      </form>
    </main>
  );
}