"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export default function EventsSection() {
    const [cards, setCards] = useState<{
        image: string;
        title: string;
        description: string;
    }[]>([
        {
            image: "/banner-dicas-front-site-.png",
            title: "Workshop\nde churrasco",
            description:
                "Evento realizado em nossas lojas que oferece dicas e trocas de conhecimentos para você compartilhar momentos ainda mais saborosos no churrasco em família.",
        },
        {
            image: "/banner-dicas-front-site-receita-.png",
            title: "Receitas rápidas",
            description:
                "Dicas em receitas para você aproveitar as melhores ofertas e fazer aquela receita prática e saborosa.",
        },
        {
            image: "/banner-dicas-front-site-sao-joao-.png",
            title: "São João",
            description:
                "Comemoramos as festas Juninas de um jeito muito especial. Um mês de festas e muita alegria no São João de Maracanaú.",
        },
    ]);

    type ImgFormats = { large?: { url?: string }; medium?: { url?: string } };
    type ImgObj = { url?: string; formats?: ImgFormats };
    type MidiaItem = { title?: string; description?: string; cover?: ImgObj; cover_stretched?: ImgObj };

    useEffect(() => {
        let mounted = true;
        const host = process.env.NEXT_PUBLIC_CMS_BASE_URL || "";
        async function load() {
            try {
                const res = await fetch("/api/midias", { cache: "no-store" });
                const json = await res.json();
                const arr: MidiaItem[] = Array.isArray(json?.data) ? json.data : [];
                const mapped = arr.map((item: MidiaItem) => {
                    const img = item.cover || item.cover_stretched;
                    const url = img?.formats?.large?.url || img?.formats?.medium?.url || img?.url || "";
                    return {
                        image: url ? host + url : "/banner-dicas-front-site-.png",
                        title: item.title || "",
                        description: item.description || "",
                    };
                });
                if (mounted && mapped.length) setCards(mapped);
            } catch { }
        }
        load();
        return () => {
            mounted = false;
        };
    }, []);

    return (
        <section
            id="eventos"
            className="w-full bg-white py-20 px-6 flex flex-col items-center"
        >
            <h2 className="text-[#0C266E] font-serif italic font-extrabold leading-tight text-[2.75rem] md:text-[3rem] mb-10 text-left w-full max-w-7xl mx-auto px-6 lg:px-0">
                Dicas, novidades e eventos
            </h2>

            <div className="w-full max-w-7xl flex flex-col gap-5">
                {cards.map((card, index) => (
                    <div
                        key={index}
                        className="relative w-full h-[210px] overflow-hidden"
                    >
                        <Image
                            src={card.image}
                            alt={card.title}
                            fill
                            className="object-cover"
                            priority={index === 0}
                        />
                        <div className="absolute inset-0 bg-black/40 z-10" />
                        <div className="absolute inset-y-0 left-0 z-20 flex flex-col justify-center px-8 max-w-[70%]">
                            <h3
                                className="text-white font-bold text-[28px] md:text-[50px] leading-tight mb-3 break-words whitespace-pre-line"
                            >
                                {card.title}
                            </h3>
                            <p className="text-white/95 text-[15px] leading-relaxed font-normal max-w-[95%]">
                                {card.description}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
