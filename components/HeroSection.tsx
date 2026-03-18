"use client";

import Slider, { Slide } from "./Slider";
import { useRef, useState, useEffect } from "react";
import { SwiperClass } from "swiper/react";
import { BsChevronCompactLeft, BsChevronCompactRight } from "react-icons/bs";
import { motion } from "framer-motion";

// Importa dados do CMS
import slidesData from "@/data/slides.json";

export default function HeroSection() {
  const swiperRef = useRef<SwiperClass>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  // estado local pros slides que serão exibidos
  const [slides, setSlides] = useState<Slide[]>([]);

  type ImageObj = { url?: string; alternativeText?: string };
  type BannerItem = {
    id?: number | string;
    title?: string;
    image?: ImageObj;
    image_mobile?: ImageObj | null;
    redirect_url?: string;
    attributes?: {
      title?: string;
      image?: ImageObj;
      image_mobile?: ImageObj | null;
      redirect_url?: string;
    };
  };

  useEffect(() => {
    const host = process.env.NEXT_PUBLIC_CMS_BASE_URL || "";
    fetch("/api/banners")
      .then((res) => res.json())
      .then((json) => {
        if (json && json.error) {
          console.error("API de banners erro:", json);
          const fallback = Array.isArray(slidesData)
            ? slidesData
              .filter((s) => s.active !== false)
              .map((s) => ({
                title: s.title,
                desktopSrc: s.image,
                mobileSrc: s.image,
                alt: s.title,
                active: true,
              }))
            : [];
          setSlides(fallback);
          return;
        }
        const arr = Array.isArray(json?.data) ? json.data : [];
        const mapped: Slide[] = arr.map((item: BannerItem) => {
          const attrs = item?.attributes || item;
          const title = String(attrs?.title ?? "");
          const desktopPath = attrs?.image?.url || "";
          const mobilePath = attrs?.image_mobile?.url || desktopPath || "";
          const alt = attrs?.image?.alternativeText ?? title;
          const redirect_url = attrs?.redirect_url || "";
          const desktopSrc = desktopPath ? host + desktopPath : "";
          const mobileSrc = mobilePath ? host + mobilePath : desktopSrc;
          return { title, desktopSrc, mobileSrc, alt, active: true, redirect_url };
        });
        if (mapped.length > 0) {
          setSlides(mapped);
        } else {
          const fallback = Array.isArray(slidesData)
            ? slidesData
              .filter((s) => s.active !== false)
              .map((s) => ({
                title: s.title,
                desktopSrc: s.image,
                mobileSrc: s.image,
                alt: s.title,
                active: true,
              }))
            : [];
          setSlides(fallback);
        }
      })
      .catch((err) => {
        console.error("Erro ao carregar banners:", err);
        const fallback = Array.isArray(slidesData)
          ? slidesData
            .filter((s) => s.active !== false)
            .map((s) => ({
              title: s.title,
              desktopSrc: s.image,
              mobileSrc: s.image,
              alt: s.title,
              active: true,
            }))
          : [];
        setSlides(fallback);
      });
  }, []);

  return (
    <section id="home" className="w-full flex flex-col">
      {/* Banner Container: Perfect balance between impact and navigation visibility */}
      {/* Mobile: 4:5 (Standard Social/Mobile) | Desktop: 1920:790 (Optimal banner height with full dots visibility) */}
      <div className="relative w-full aspect-[4/5] md:aspect-[1920/800]">
        <Slider
          slides={slides}
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
            setActiveIndex(swiper.realIndex);
            swiper.on("slideChange", () => {
              setActiveIndex(swiper.realIndex);
            });
          }}
        />

        {/* Buttons Controls */}
        {slides.length > 1 && (
          <>
            <button
              onClick={() => swiperRef.current?.slidePrev()}
              className="absolute top-1/2 -translate-y-1/2 left-2 md:left-10 z-20 text-white/70 hover:text-white transition-colors text-4xl md:text-8xl drop-shadow-lg"
            >
              <BsChevronCompactLeft />
            </button>
            <button
              onClick={() => swiperRef.current?.slideNext()}
              className="absolute top-1/2 -translate-y-1/2 right-2 md:right-10 z-20 text-white/70 hover:text-white transition-colors text-4xl md:text-8xl drop-shadow-lg"
            >
              <BsChevronCompactRight />
            </button>
          </>
        )}
      </div>

      {/* Bullets/Dots Navigation - Outside below banner */}
      {slides.length > 1 && (
        <div className="w-full bg-white py-4 flex justify-center items-center gap-4 shrink-0 z-20">
          {slides.map((_, index) => (
            <motion.button
              key={index}
              onClick={() => swiperRef.current?.slideToLoop(index)}
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.95 }}
              animate={{
                scale: activeIndex === index ? 1.3 : 1,
                backgroundColor:
                  activeIndex === index
                    ? "#0C266E" // Active: Corporate Blue
                    : "rgba(12, 38, 110, 0.3)", // Inactive: Transparent Blue
                boxShadow: activeIndex === index ? "0px 0px 8px rgba(12, 38, 110, 0.5)" : "none",
              }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="w-3 h-3 md:w-4 md:h-4 rounded-full transition-colors duration-300 cursor-pointer"
            />
          ))}
        </div>
      )}
    </section>
  );
}
