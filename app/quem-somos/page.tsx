import { Metadata } from "next";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";

const TITLE = "#0C266E";

export const metadata: Metadata = {
  title: "Quem Somos | Cometa Supermercados",
  description: "Há décadas, o Cometa Supermercados faz parte do dia a dia das famílias cearenses. Atuamos com o propósito de estar perto de você, oferecendo atendimento atencioso.",
};

export default function QuemSomosPage() {
  return (
    <main>
      <Navbar />
      <div className="h-20" />

      <section className="w-full bg-white px-6 max-w-7xl mx-auto py-10 lg:py-14">
        <div className="grid grid-cols-1 gap-10 items-start">
          <div>
            <h1
              className="italic font-extrabold leading-tight text-[2rem] md:text-[2.75rem]"
              style={{ color: TITLE }}
            >
              Sobre o Cometa
            </h1>
            <div className="mt-4 space-y-3 text-[#2D3B73] text-[15px] lg:text-base leading-relaxed max-w-3xl">
              <p>
                Há décadas, o Cometa Supermercados faz parte do dia a dia das famílias cearenses. Com uma presença cada vez mais
                ampla e diversificada, atuamos em quase todos os bairros de Fortaleza, sempre com o mesmo propósito:
                estar perto de você. Crescemos, evoluímos e nos modernizamos, mas sem perder aquilo que sempre nos definiu:
                o relacionamento próximo, o atendimento atencioso e o cuidado com cada cliente.
              </p>
              <p>
                Nosso compromisso é oferecer uma experiência de compra acessível, com atendimento de excelência, em ambientes
                modernos e acolhedores. Acreditamos que crescer também é gerar impacto positivo, promovendo desenvolvimento
                socioeconômico com responsabilidade, ética e inovação, respeitando as comunidades onde estamos presentes.
              </p>
              <p>
                Seguiremos com o mesmo cuidado com a nossa seleção de produtos, ofertas atraentes e uma experiência de compra que
                melhora a cada dia.
              </p>
              <p>Venha nos conhecer!</p>
            </div>

            <div className="mt-10">
              <div className="grid gap-6 md:grid-cols-3">
                <div className="space-y-2 rounded-[28px] bg-[#1067FF] text-white p-6 md:p-8 text-center">
                  <div className="text-2xl font-bold">Missão</div>
                  <p className="text-sm md:text-base leading-relaxed">
                    Priorizar a satisfação do cliente, oferecendo um atendimento de excelência em um ambiente moderno e acolhedor, enquanto promovemos o crescimento socioeconômico com responsabilidade e inovação.
                  </p>
                </div>
                <div className="space-y-2 rounded-[28px] bg-[#1067FF] text-white p-6 md:p-8 text-center">
                  <div className="text-2xl font-bold">Visão</div>
                  <p className="text-sm md:text-base leading-relaxed">
                    Expandir-se em Fortaleza e outras regiões, melhorando o bem-estar da sociedade e sendo reconhecida pela ética e responsabilidade social.
                  </p>
                </div>
                <div className="space-y-2 rounded-[28px] bg-[#1067FF] text-white p-6 md:p-8 text-center">
                  <div className="text-2xl font-bold">Valores</div>
                  <p className="text-sm md:text-base leading-relaxed">
                    Ética, humildade, respeito, melhoria contínua e comprometimento.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FooterSection />
    </main>
  );
}

