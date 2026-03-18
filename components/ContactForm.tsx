"use client";

import { useMemo, useState } from "react";

type FormState = {
  name: string;
  email: string;
  phone: string;
  sector: string;
  subject: string;
  message: string;
};

const SECTORS = ["SAC", "Marketing"];

export default function ContactForm() {
  const [form, setForm] = useState<FormState>({
    name: "",
    email: "",
    phone: "",
    sector: SECTORS[0],
    subject: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [ok, setOk] = useState<null | boolean>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const messageCount = useMemo(() => form.message.length, [form.message]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setOk(null);
    setErrorMsg("");

    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        sector: form.sector.trim(),
        subject: `[${form.sector}] ${form.subject.trim()}`,
        message: form.phone
          ? `Telefone: ${form.phone}\n\n${form.message.trim()}`
          : form.message.trim(),
      };

      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      let data: unknown = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      const obj = (data && typeof data === "object") ? (data as { ok?: boolean; error?: unknown }) : null;

      if (!res.ok || (obj && obj.ok === false)) {
        setOk(false);
        setErrorMsg(
          obj && typeof obj.error === "string"
            ? obj.error
            : `Falha (${res.status})`
        );
        return;
      }

      setOk(true);
      setForm({
        name: "",
        email: "",
        phone: "",
        sector: SECTORS[0],
        subject: "",
        message: "",
      });
    } catch {
      setOk(false);
      setErrorMsg("Erro de rede");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* Seção: instruções */}
      <div className="space-y-1">
        <h2 className="text-lg italic font-extrabold text-[#0C266E]">
          Envie uma mensagem
        </h2>
        <p className="text-xs text-slate-500">
          Campos marcados com <span className="text-red-500">*</span> são
          obrigatórios.
        </p>
      </div>

      {/* Seção: dados pessoais */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-slate-800">Seus dados</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="name"
              className="text-xs font-medium text-slate-700"
            >
              Nome <span className="text-red-500">*</span>
            </label>
            <input
              id="name"
              required
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              placeholder="Seu nome completo"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="email"
              className="text-xs font-medium text-slate-700"
            >
              E-mail <span className="text-red-500">*</span>
            </label>
            <input
              id="email"
              type="email"
              required
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              placeholder="voce@email.com"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="phone"
              className="text-xs font-medium text-slate-700"
            >
              Telefone / WhatsApp
            </label>
            <input
              id="phone"
              value={form.phone}
              onChange={(e) => update("phone", e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              placeholder="(85) 00000-0000"
            />
            <span className="text-[11px] text-slate-400">
              Opcional, mas ajuda se precisarmos falar com você.
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="sector"
              className="text-xs font-medium text-slate-700"
            >
              Setor <span className="text-red-500">*</span>
            </label>
            <select
              id="sector"
              value={form.sector}
              onChange={(e) => update("sector", e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              {SECTORS.map((sector) => (
                <option key={sector} value={sector}>
                  {sector}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Seção: mensagem */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-slate-800">Mensagem</h3>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="subject"
            className="text-xs font-medium text-slate-700"
          >
            Assunto <span className="text-red-500">*</span>
          </label>
          <input
            id="subject"
            required
            value={form.subject}
            onChange={(e) => update("subject", e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            placeholder="Sobre o que é a mensagem?"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="message"
            className="text-xs font-medium text-slate-700"
          >
            Mensagem <span className="text-red-500">*</span>
          </label>
          <textarea
            id="message"
            required
            rows={5}
            value={form.message}
            onChange={(e) => update("message", e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 resize-y"
            placeholder="Conte com detalhes o que aconteceu ou como podemos ajudar."
          />
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>{messageCount} caracteres</span>
            <span>Você receberá a resposta por e-mail.</span>
          </div>
        </div>
      </div>

      {/* Ações */}
      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center rounded-full bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? "Enviando..." : "Enviar mensagem"}
        </button>

        {ok === true && (
          <span className="text-sm text-green-700">
            Mensagem enviada com sucesso.
          </span>
        )}
        {ok === false && (
          <span className="text-sm text-red-600">
            Não foi possível enviar. {errorMsg ? `(${errorMsg})` : "Tente novamente."}
          </span>
        )}
      </div>
    </form>
  );
}
