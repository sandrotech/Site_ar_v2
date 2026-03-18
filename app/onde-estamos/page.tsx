"use client";

import { useEffect, useRef, useState } from "react";
import LojaCard from "@/components/onde-estamos/LojaCard";

// 🔹 Importações dos componentes globais
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";

// 🔹 Importação do JSON de lojas
type Loja = {
  slug: string;
  nome: string;
  endereco: string;
  telefone: string;
  horario: string;
  estacionamento?: string;
  img: string;
  maps: string;
};

const COLOR_TITLE = "#0C266E";
const COLOR_TEXT = "#5C6882";

export default function OndeEstamos() {
  const [lojas, setLojas] = useState<Loja[]>([]);
  const total = lojas.length;
  const initialLoad = 10;
  const pageSize = 5;
  const [visible, setVisible] = useState(0);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  type StrapiImageFormat = { url?: string };
  type StrapiImage = {
    url?: string;
    formats?: {
      large?: StrapiImageFormat;
      medium?: StrapiImageFormat;
      small?: StrapiImageFormat;
      thumbnail?: StrapiImageFormat;
    };
  };
  type StrapiLoja = {
    id: number | string;
    name?: string;
    address?: string;
    phonenumber?: string;
    time?: string;
    coordinates?: string;
    picture?: StrapiImage;
    parking?: boolean | string;
    estacionamento?: boolean | string;
    hasParking?: boolean;
  };

  function slugify(input: string): string {
    return input
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/onde-estamos", { cache: "no-store" });
        const json = await res.json();
        const host = process.env.NEXT_PUBLIC_CMS_BASE_URL || "";
        const arr = Array.isArray(json?.data) ? (json.data as StrapiLoja[]) : [];
        const mapped: Loja[] = arr.map((item) => {
          const pic = item?.picture ?? {};
          const fmts = pic?.formats ?? {};
          const imagePath = fmts?.large?.url || fmts?.medium?.url || fmts?.small?.url || pic?.url || "";
          const coords = String(item?.coordinates ?? "");
          let maps = "";
          if (coords) {
            const parts = coords.split(",");
            if (parts.length >= 2) {
              const lat = parts[0].trim();
              const lng = parts[1].trim();
              if (lat && lng) maps = `https://www.google.com/maps?q=${lat},${lng}`;
            }
          }
          const nome = String(item?.name ?? "");
          const rawParking =
            item?.parking ??
            item?.estacionamento ??
            item?.hasParking ??
            "";
          const estacionamento =
            typeof rawParking === "boolean"
              ? rawParking
                ? "Estacionamento disponível para clientes"
                : "Sem estacionamento"
              : String(rawParking ?? "");
          return {
            slug: slugify(nome) || String(item?.id ?? ""),
            nome,
            endereco: String(item?.address ?? ""),
            telefone: String(item?.phonenumber ?? ""),
            horario: String(item?.time ?? ""),
            estacionamento,
            img: imagePath ? host + imagePath : "",
            maps,
          };
        });
        setLojas(mapped);
        setVisible(Math.min(initialLoad, mapped.length));
      } catch {
        setLojas([]);
        setVisible(0);
      }
    })();
  }, []);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting) {
          setVisible((v) => Math.min(v + pageSize, total));
        }
      },
      { rootMargin: "200px 0px", threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [total]);

  if (total === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="bg-white flex-1">
          <section className="w-full bg-white/80">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 grid place-items-center">
              <div className="flex items-center gap-3 text-[#0C266E]">
                <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                <span className="text-sm">Carregando lojas…</span>
              </div>
            </div>
          </section>
        </div>
        <FooterSection />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Componentes fixos do site */}
      <Navbar />

      <div className="bg-white pt-24 md:pt-28 flex-1" style={{ color: COLOR_TEXT }}>
        <section className="w-full bg-white/80 border-b">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
            <h1 className="italic font-extrabold leading-tight text-[2rem] sm:text-[2.5rem] md:text-[3rem]" style={{ color: COLOR_TITLE }}>
              Onde estamos
            </h1>
            <p className="mt-2 max-w-3xl" style={{ color: COLOR_TEXT }}>
              Conheça nossas lojas e encontre a mais próxima de você
            </p>
          </div>
        </section>

        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid auto-rows-fr gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {lojas.slice(0, visible).map((l, i) => (
              <div
                key={l.slug + "-" + i}
                className="h-full animate-fade-in animate-duration-300 animate-ease-out"
              >
                <LojaCard loja={l} />
              </div>
            ))}
          </div>

          {visible < total && (
            <div ref={sentinelRef} className="mt-8 grid place-items-center">
              <div className="flex items-center gap-3 text-[#0C266E]">
                <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                <span className="text-sm">Carregando mais lojas…</span>
              </div>
            </div>
          )}
        </main>
      </div>

      <FooterSection />
    </div>
  );
}
