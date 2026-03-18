import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";
import ContactForm from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contato | Cometa Supermercados",
  description: "Entre em contato com a equipe Cometa.",
};

const TITLE = "#0C266E";
const TEXT = "#5C6882";
const PHONE_1 = "85 33046575";
const EMAIL = "sac@cometasupermercados.com.br";
const WHATSAPP_INTL = "5585987369342";

export default function ContatoPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <div className="bg-slate-50 pt-24 md:pt-28 flex-1" style={{ color: TEXT }}>
        {/* Hero */}
        <section className="border-b bg-white/80">
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 sm:px-6 lg:px-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
                Atendimento ao cliente
              </p>
              <h1
                className="text-[2.2rem] font-extrabold leading-tight sm:text-[2.6rem] md:text-[3rem]"
                style={{ color: TITLE }}
              >
                Fale com a gente
              </h1>
              <p className="text-sm sm:text-base">
                Tem alguma dúvida, sugestão ou deseja registrar um elogio ou ocorrência? Escolha um dos canais abaixo ou preencha o formulário ao lado, e nossa equipe retornará para você.
              </p>
            </div>

            <div className="mt-2 flex flex-col items-start gap-2 text-xs text-slate-500 lg:items-end">
              <span className="rounded-full bg-blue-50 px-3 py-1 text-[11px] font-medium text-blue-800">
                Atendimento de segunda a sexta, 8h às 12h e 13h às 18h.
              </span>

            </div>
          </div>
        </section>

        {/* Conteúdo principal */}
        <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            {/* Coluna esquerda: canais rápidos */}
            <section className="flex flex-col gap-6">
              <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
                <h2 className="text-base italic font-extrabold" style={{ color: TITLE }}>
                  Canais de atendimento
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Se preferir falar com a gente por telefone, e-mail ou
                  WhatsApp, use um dos canais abaixo.
                </p>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <a
                    href={`tel:+55${PHONE_1.replace(/\D/g, "")}`}
                    className="flex flex-col gap-1 rounded-2xl border border-blue-100 bg-blue-50/60 p-4 text-sm font-medium text-blue-900 shadow-sm transition hover:border-blue-300 hover:bg-blue-50"
                  >
                    <span className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                      SAC por telefone
                    </span>
                    <span className="text-lg font-bold">{PHONE_1}</span>
                    <span className="text-xs text-blue-900/80">
                      Ligue para falar direto com nossa equipe.
                    </span>
                  </a>

                  <a
                    href={`https://wa.me/${WHATSAPP_INTL}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col gap-1 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 text-sm font-medium text-emerald-900 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50"
                  >
                    <span className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                      WhatsApp
                    </span>
                    <span className="text-lg font-bold">Converse pelo app</span>
                    <span className="text-xs text-emerald-900/80">
                      Ideal para dúvidas rápidas e informações de loja.
                    </span>
                  </a>
                </div>

                <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm">
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                      E-mail
                    </span>
                    <a
                      href={`mailto:${EMAIL}`}
                      className="text-sm font-medium text-slate-900 underline-offset-2 hover:underline"
                    >
                      {EMAIL}
                    </a>
                    <span className="text-xs text-slate-500">
                      Use o formulário ao lado ou envie um e-mail direto para o
                      nosso SAC.
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* Coluna direita: formulário */}
            <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
              <ContactForm />
            </section>
          </div>
        </main>

        <div className="h-16" />
      </div>

      <FooterSection />
    </div>
  );
}
