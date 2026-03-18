// components/EventCard.tsx
import Image from "next/image";

const cards = [
  {
    image: "/churrascada.png",
    title: "Workshop de churrasco",
    description:
      "Evento realizado em nossas lojas que oferece dicas e trocas de conhecimentos para você compartilhar momentos ainda mais saborosos no churrasco em família.",
  },
  {
    image: "/receita.png",
    title: "Receitas rápidas",
    description:
      "Dicas em receitas para você aproveitar as melhores ofertas e fazer aquela receita prática e saborosa.",
  },
  {
    image: "/movimento.png",
    title: "São João",
    description:
      "Comemoramos as festas Juninas de um jeito muito especial. Um mês de festas e muita alegria no São João de Maracanaú.",
  },
];

export function EventCard() {
  return (
    <section className="w-full bg-white py-12 px-6">
      <div className="max-w-7xl mx-auto flex flex-col gap-8">
        {cards.map((card, index) => (
          <div
            key={index}
            className="relative w-full h-[220px] rounded-[10px] overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.15)]"
          >
            {/* Imagem de fundo */}
            <Image
              src={card.image}
              alt={card.title}
              fill
              className="object-cover"
              priority={index === 0}
            />

            {/* Gradiente escuro para contraste */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent z-10" />

            {/* Texto sobre a imagem */}
            <div className="absolute inset-y-0 left-0 z-20 flex flex-col justify-center px-8 max-w-[65%]">
              <h3 className="text-white font-semibold text-[22px] md:text-[24px] leading-snug mb-2">
                {card.title}
              </h3>
              <p className="text-white/90 text-[14px] leading-relaxed font-normal">
                {card.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
