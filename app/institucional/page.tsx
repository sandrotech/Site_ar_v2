import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";

export const metadata: Metadata = {
  title: "Institucional | Cometa Supermercados",
  description:
    "Nossa história, missão, visão e valores. Responsabilidade social e compromisso com a melhor experiência de compra.",
};

const COLOR_TITLE = "#0C266E";
const COLOR_TEXT = "#5C6882";

const stats = [
  { label: "Anos de história", value: "20+" },
  { label: "Lojas", value: "39+" },
  { label: "Colaboradores", value: "800+" },
  { label: "Clientes/mês", value: "100k+" },
];

const values = [
  {
    title: "Missão",
    text: "Priorizar a satisfação do cliente, oferecendo um atendimento de excelência em um ambiente moderno e acolhedor, enquanto promovemos o crescimento socioeconômico com responsabilidade e inovação.",
  },
  {
    title: "Visão",
    text: "Expandir-se em Fortaleza e outras regiões, melhorando o bem-estar da sociedade e sendo reconhecida pela ética e responsabilidade social.",
  },
  {
    title: "Valores",
    text: "Ética, humildade, respeito, melhoria contínua e comprometimento.",
  },
];

const timeline = [
  {
    year: "2004",
    title: "Primeira loja",
    text: "Início da nossa trajetória com foco em proximidade e bom atendimento.",
  },
  {
    year: "2012",
    title: "Expansão",
    text: "Novas unidades e modernização dos processos internos.",
  },
  {
    year: "2018",
    title: "Transformação digital",
    text: "Investimentos em sistemas, logística e relacionamento com o cliente.",
  },
  {
    year: "2024",
    title: "Omnichannel",
    text: "Integração de canais e experiência aprimorada para nossos clientes.",
  },
];

export default function InstitucionalPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="bg-white pt-24 md:pt-28 flex-1" style={{ color: COLOR_TEXT }}>
        <section className="w-full bg-white/80 border-b">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
            <h1 className="font-serif italic font-extrabold leading-tight text-[2rem] sm:text-[2.5rem] md:text-[3rem]" style={{ color: COLOR_TITLE }}>
              Sobre o Cometa
            </h1>
            <p className="mt-2 max-w-3xl">
              Uma história construída com trabalho, respeito e foco no cliente — evoluindo constantemente para entregar a melhor experiência de compra.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/onde-estamos" className="rounded-lg bg-blue-600 px-5 py-2.5 text-white font-semibold hover:bg-blue-700">Onde estamos</Link>
              <Link href="/contato" className="rounded-lg border border-blue-600 px-5 py-2.5 text-blue-700 font-semibold hover:bg-blue-50">Fale com a gente</Link>
            </div>
          </div>
        </section>

        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-10">
          <section>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {stats.map((s) => (
                <div key={s.label} className="rounded-2xl border bg-white p-6 text-center shadow-sm">
                  <div className="text-3xl md:text-4xl font-extrabold" style={{ color: COLOR_TITLE }}>{s.value}</div>
                  <div className="mt-1 text-sm">{s.label}</div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-2xl md:text-3xl font-bold" style={{ color: COLOR_TITLE }}>Nossa essência</h2>
            <p className="mt-2 max-w-3xl">Desde o início, buscamos servir com simplicidade, eficiência e acolhimento — colocando o cliente no centro de tudo.</p>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {values.map((v) => (
                <div key={v.title} className="rounded-2xl border p-6 bg-white shadow-sm">
                  <h3 className="text-lg font-semibold" style={{ color: COLOR_TITLE }}>{v.title}</h3>
                  <p className="mt-2">{v.text}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-slate-50 rounded-2xl border p-6">
            <h2 className="text-2xl md:text-3xl font-bold" style={{ color: COLOR_TITLE }}>Nossa história</h2>
            <div className="mt-6 relative">
              <div className="absolute left-4 md:left-1/2 md:-translate-x-px top-0 bottom-0 w-0.5 bg-slate-200" />
              <div className="space-y-8">
                {timeline.map((t, idx) => (
                  <div key={t.year} className={`relative grid md:grid-cols-2 gap-6 ${idx % 2 ? "md:text-left" : "md:text-right"}`}>
                    <div className={`absolute left-4 md:left-1/2 md:-translate-x-1/2 top-2 h-3 w-3 rounded-full bg-blue-600 ring-4 ring-white`} />
                    <div className={`md:col-start-${idx % 2 ? 2 : 1} md:pr-6 md:pl-6`}>
                      <div className="rounded-2xl border bg-white p-6 shadow-sm">
                        <span className="text-sm font-semibold text-blue-700">{t.year}</span>
                        <h3 className="mt-1 text-lg font-semibold" style={{ color: COLOR_TITLE }}>{t.title}</h3>
                        <p className="mt-2">{t.text}</p>
                      </div>
                    </div>
                    <div />
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl md:text-3xl italic font-extrabold" style={{ color: COLOR_TITLE }}>Responsabilidade social e sustentabilidade</h2>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              <div className="rounded-2xl border bg-white p-6 shadow-sm">
                <h3 className="text-lg font-semibold" style={{ color: COLOR_TITLE }}>Comunidade</h3>
                <p className="mt-2">Apoio a ações locais e projetos sociais voltados à educação e segurança alimentar.</p>
              </div>
              <div className="rounded-2xl border bg-white p-6 shadow-sm">
                <h3 className="text-lg font-semibold" style={{ color: COLOR_TITLE }}>Meio ambiente</h3>
                <p className="mt-2">Iniciativas de redução de desperdício, uso consciente de energia e reciclagem.</p>
              </div>
              <div className="rounded-2xl border bg-white p-6 shadow-sm">
                <h3 className="text-lg font-semibold" style={{ color: COLOR_TITLE }}>Pessoas</h3>
                <p className="mt-2">Desenvolvimento contínuo, ambiente inclusivo e acolhedor para colaboradores e clientes.</p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl bg-blue-600 text-white p-5 md:p-6">
            <div className="flex flex-col md:flex-row md:items-center gap-4">
              <div className="flex-1">
                <h3 className="text-xl md:text-2xl font-extrabold">Vamos crescer juntos?</h3>
                <p className="mt-1">Conheça nossas vagas ou fale com a nossa equipe.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a href="https://trabalheconosco.cometasupermercados.com.br/fortesrh/externo/login?empresaId=14" target="_blank" rel="noopener noreferrer" className="rounded-lg bg-white text-blue-700 px-5 py-2.5 font-semibold">Trabalhe conosco</a>
                <Link href="/contato" className="rounded-lg bg-white text-blue-700 px-5 py-2.5 font-semibold">Contato</Link>
              </div>
            </div>
          </section>
        </main>
        <div className="h-16" />
      </div>
      <FooterSection />
    </div>
  );
}
