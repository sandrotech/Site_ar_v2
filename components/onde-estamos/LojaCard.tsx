// components/onde-estamos/LojaCard.tsx
"use client";

import Image from "next/image";
import { MapPin, Phone, Clock, Car } from "lucide-react";

type LojaCardItem = {
    nome: string;
    endereco?: string;
    telefone?: string;
    horario?: string;
    estacionamento?: string;
    img?: string;
    maps?: string;
    lat?: number;
    lng?: number;
};

export default function LojaCard({ loja }: { loja: LojaCardItem }) {
    const imgSrc = loja.img || "/lojas/placeholder.jpg";
    const mapsHref = loja.maps || (typeof loja.lat === "number" && typeof loja.lng === "number"
        ? `https://www.google.com/maps?q=${loja.lat},${loja.lng}`
        : "#");

    return (
        <article className="group h-full flex flex-col overflow-hidden rounded-2xl border border-black/5 bg-white shadow-sm transition duration-200 will-change-transform hover:shadow-lg hover:scale-[1.02] focus-within:shadow-lg">
            <div className="relative h-40 w-full">
                <Image
                    src={imgSrc}
                    alt={loja.nome}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                    priority={false}
                    loading="lazy"
                />
            </div>

            <div className="space-y-3 p-4 flex-1 flex flex-col">
                <h3 className="text-lg font-semibold text-[#0C266E]">{loja.nome}</h3>

                <div className="space-y-2 text-sm text-[var(--muted-foreground)]">
                    {(loja.endereco || (typeof loja.lat === "number" && typeof loja.lng === "number")) && (
                        <p className="flex items-start gap-2">
                            <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>
                                {loja.endereco
                                    ? loja.endereco
                                    : `Lat: ${Number(loja.lat).toFixed(5)}, Lng: ${Number(loja.lng).toFixed(5)}`}
                            </span>
                        </p>
                    )}

                    {loja.telefone && (
                        <p className="flex items-start gap-2">
                            <Phone className="mt-0.5 h-4 w-4 shrink-0" />
                            <a href={`tel:${loja.telefone}`} className="hover:underline">
                                {loja.telefone}
                            </a>
                        </p>
                    )}

                    {loja.horario && (
                        <p className="flex items-start gap-2">
                            <Clock className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>{loja.horario}</span>
                        </p>
                    )}

                    <p className="flex items-start gap-2">
                        <Car className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{loja.estacionamento && loja.estacionamento.trim() ? loja.estacionamento : "Sem estacionamento"}</span>
                    </p>
                </div>

                <div className="pt-2 mt-auto">
                    <a
                        href={mapsHref}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Abrir ${loja.nome} no mapa`}
                        className="inline-flex h-10 items-center justify-center rounded-xl px-4 text-sm font-medium text-[#0C266E] hover:opacity-90"
                        style={{ backgroundColor: "#C3D8FF" }}
                    >
                        Ver no mapa
                    </a>
                </div>
            </div>
        </article>
    );
}
