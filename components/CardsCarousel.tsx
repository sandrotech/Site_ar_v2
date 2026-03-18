"use client";

import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import "swiper/css";

type Card = {
    title: string;
    url: string;
    imageUrl: string;
    external: boolean;
};

export default function CardsCarousel({ cards }: { cards: Card[] }) {
    return (
        <>
            {/* Mobile: Swiper com Loop */}
            <div className="md:hidden w-full">
                <Swiper
                    modules={[Autoplay]}
                    spaceBetween={12}
                    slidesPerView={2.2}
                    loop={true}
                    autoplay={{
                        delay: 3000,
                        disableOnInteraction: false,
                        pauseOnMouseEnter: true
                    }}
                    className="w-full px-1"
                >
                    {cards.map((card, index) => (
                        <SwiperSlide key={index}>
                            <a
                                href={card.url}
                                target={card.external ? "_blank" : "_self"}
                                rel="noopener noreferrer"
                                className="relative block w-full aspect-square rounded-[10px] overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.08)]"
                            >
                                <Image
                                    src={card.imageUrl}
                                    alt={card.title}
                                    fill
                                    className="object-cover"
                                    sizes="(max-width: 768px) 50vw, 33vw"
                                />
                                <div
                                    className="absolute bottom-0 left-0 right-0 text-center py-1.5 text-[#0C266E] text-[11px] font-semibold leading-tight flex items-center justify-center min-h-[2.5em] px-1"
                                    style={{ backgroundColor: "#C3D8FF" }}
                                >
                                    {card.title}
                                </div>
                            </a>
                        </SwiperSlide>
                    ))}
                </Swiper>
            </div>

            {/* Desktop: Grid Original */}
            <div className="hidden md:grid grid-cols-3 gap-6 justify-items-center">
                {cards.map((card, index) => (
                    <a
                        key={index}
                        href={card.url}
                        target={card.external ? "_blank" : "_self"}
                        rel="noopener noreferrer"
                        className="relative w-full aspect-square rounded-[10px] overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.08)] hover:scale-[1.02] transition-transform duration-300"
                    >
                        <Image
                            src={card.imageUrl}
                            alt={card.title}
                            fill
                            className="object-cover"
                            sizes="33vw"
                            priority={index === 0}
                        />
                        <div
                            className="absolute bottom-0 left-0 right-0 text-center py-3 text-[#0C266E] text-[17px] font-semibold leading-tight flex items-center justify-center min-h-[2.5em] px-1"
                            style={{ backgroundColor: "#C3D8FF" }}
                        >
                            {card.title}
                        </div>
                    </a>
                ))}
            </div>
        </>
    );
}
