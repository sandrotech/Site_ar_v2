"use client";

import { Swiper, SwiperClass, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";

export type Slide = {
  title: string;
  desktopSrc: string;
  mobileSrc: string;
  alt?: string;
  active?: boolean;
  redirect_url?: string;
};

type SliderProps = {
  slides: Slide[];
  onSwiper?: (swiper: SwiperClass) => void;
};

export default function Slider({ slides, onSwiper }: SliderProps) {
  return (
    <Swiper
      onSwiper={onSwiper}
      modules={[Autoplay, Pagination]}
      autoplay={{ delay: 5000, disableOnInteraction: true }}
      loop={true}
      className="w-full h-full"
    >
      {slides.map((slide, i) => {
        const content = (
          <>
            <picture>
              <source media="(max-width: 767px)" srcSet={slide.mobileSrc || slide.desktopSrc} />
              <img
                src={slide.desktopSrc || "/fallback-slide.png"}
                alt={slide.alt || slide.title}
                style={{ position: "absolute", height: "100%", width: "100%", inset: 0, color: "transparent" }}
                className="object-cover"
              />
            </picture>
          </>
        );

        return (
          <SwiperSlide key={i} className="relative w-full h-full">
            {slide.redirect_url ? (
              <a
                href={slide.redirect_url}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full h-full"
              >
                {content}
              </a>
            ) : (
              content
            )}
          </SwiperSlide>
        );
      })}
    </Swiper>
  );
}
