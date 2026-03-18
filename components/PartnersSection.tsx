"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";

type PartnerItem = {
    id: number;
    alt: string;
    desktopUrl: string;
    mobileUrl: string;
    list?: string;
    link?: string;
};

function PartnerColumn({ items, delay = 4500 }: { items: PartnerItem[]; delay?: number }) {
    if (!items || items.length === 0) return null;

    return (
        <div className="w-full">
            <Swiper
                modules={[Autoplay, Pagination]}
                autoplay={{ delay, disableOnInteraction: true }}
                loop
                pagination={{ clickable: true }}
                spaceBetween={16}
            >
                {items.map((partner, index) => (
                    <SwiperSlide key={index}>
                        <div className="relative w-full aspect-[1344/768] overflow-hidden rounded-xl bg-gray-100">
                            <div
                                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 hover:scale-105"
                                style={{ backgroundImage: `url(${partner.desktopUrl})` }}
                                role="img"
                                aria-label={partner.alt}
                            />
                            {partner.link && (
                                <a
                                    href={partner.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="absolute inset-0 z-10"
                                >
                                    <span className="sr-only">Saiba mais sobre {partner.alt}</span>
                                </a>
                            )}
                        </div>
                    </SwiperSlide>
                ))}
            </Swiper>
        </div>
    );
}

interface PartnersSectionProps {
    primeiraColuna: PartnerItem[];
    segundaColuna: PartnerItem[];
}

export default function PartnersSection({ primeiraColuna, segundaColuna }: PartnersSectionProps) {
    const hasFirst = primeiraColuna && primeiraColuna.length > 0;
    const hasSecond = segundaColuna && segundaColuna.length > 0;

    // Se não tiver nenhuma coluna, não renderiza a seção (evita o "vão")
    if (!hasFirst && !hasSecond) return null;

    // Se tiver apenas uma das colunas, usa grid-cols-1 para ocupar largura total
    const gridColsClass = (hasFirst && hasSecond) ? "lg:grid-cols-2" : "grid-cols-1";

    return (
        <section
            id="parceiros"
            className="w-full bg-white py-10 px-6 flex flex-col items-center"
        >
            <div className={`w-full max-w-7xl grid grid-cols-1 ${gridColsClass} gap-6`}>
                {hasFirst && <PartnerColumn items={primeiraColuna} delay={4500} />}
                {hasSecond && <PartnerColumn items={segundaColuna} delay={6000} />}
            </div>
        </section>
    );
}
