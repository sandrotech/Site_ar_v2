"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Play } from "lucide-react";

type EventCard = {
    id: number;
    images: string[]; // Desktop images (slideshow)
    mobileImage: string; // Mobile image (cover)
    title: string;
    description: string;
    href?: string;
    isVideo?: boolean;
};

type CmsMediaFormat = {
    url: string;
};

type CmsMediaObj = {
    url?: string;
    formats?: {
        large?: CmsMediaFormat;
        medium?: CmsMediaFormat;
        small?: CmsMediaFormat;
        loading?: CmsMediaFormat;
    };
};

type CmsMediaInput = CmsMediaObj | CmsMediaObj[] | null;

type CmsMediaItem = {
    id: number;
    cover_stretched?: CmsMediaInput;
    cover?: CmsMediaObj;
    description: string;
    title?: string;
    name?: string;
    documentId?: string;
};

type EventsSectionData = {
    title: string;
    cards: EventCard[];
};

function isYouTubeUrl(text: string) {
    if (!text) return false;
    const s = text.trim();
    const pattern = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\//i;
    return pattern.test(s);
}

function getUrlFromMediaObj(mediaObj: CmsMediaObj, host: string): string {
    if (!mediaObj) return "";
    // Use original URL to prevent quality loss (avoid formats)
    const urlRaw = mediaObj.url;

    if (!urlRaw) return "";
    return urlRaw.startsWith("http") ? urlRaw : `${host}${urlRaw}`;
}

const Card = ({ card, index }: { card: EventCard; index: number }) => {
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    // Auto-play slideshow (Desktop only)
    useEffect(() => {
        if (card.images.length <= 1) return;
        const interval = setInterval(() => {
            setCurrentImageIndex((prev) => (prev + 1) % card.images.length);
        }, 5000);
        return () => clearInterval(interval);
    }, [card.images.length]);

    const currentDesktopImage = card.images[currentImageIndex] || "/placeholder.jpg";
    // Fallback: if mobile image missing, use first desktop image
    const mobileSource = card.mobileImage || currentDesktopImage;

    return (
        <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-10%" }}
            transition={{ duration: 0.6, delay: index * 0.1, ease: "easeOut" }}
            className="group relative w-full h-[350px] md:h-[350px] overflow-hidden rounded-none md:rounded-lg shadow-lg cursor-pointer bg-gray-900"
        >
            <Link href={card.href || "#"} target={card.isVideo ? "_blank" : "_self"} className="block w-full h-full relative">

                {/* Background Container with Hover Scale */}
                <motion.div
                    className="absolute inset-0 w-full h-full"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.7, ease: "circOut" }}
                >
                    {/* MOBILE IMAGE (Visible < md) */}
                    <div className="md:hidden absolute inset-0 w-full h-full">
                        <Image
                            src={mobileSource}
                            alt={card.title}
                            fill
                            className="object-cover"
                            sizes="(max-width: 768px) 100vw, 1px"
                        />
                    </div>

                    {/* DESKTOP SLIDESHOW (Visible >= md) */}
                    <div className="hidden md:block absolute inset-0 w-full h-full">
                        <AnimatePresence initial={false}>
                            <motion.div
                                key={currentImageIndex}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 1.5, ease: "easeInOut" }}
                                className="absolute inset-0 w-full h-full"
                            >
                                <Image
                                    src={currentDesktopImage}
                                    alt={card.title}
                                    fill
                                    className="object-cover"
                                    sizes="(min-width: 769px) 1200px, 1px"
                                    priority={index === 0}
                                />
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </motion.div>

                {/* Dark Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent z-10 transition-opacity duration-500 group-hover:via-black/50" />

                {/* Content */}
                <div className="absolute inset-y-0 left-0 z-20 flex flex-col justify-center px-8 md:px-16 max-w-full md:max-w-[70%] text-white">
                    {/* Badge */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 + (index * 0.1) }}
                        className="mb-3 flex items-center gap-2"
                    >
                        <span className="h-[2px] w-8 bg-[#FDCD00] block" />
                        <span className="text-xs md:text-sm uppercase tracking-widest font-semibold text-[#FDCD00]">
                            {card.isVideo ? "Vídeo" : "Destaque"}
                        </span>
                    </motion.div>

                    {/* Title */}
                    <h3 className="font-bold text-3xl md:text-5xl leading-tight mb-4 drop-shadow-md">
                        {card.title}
                    </h3>

                    {/* Description */}
                    <p className="text-gray-200 text-sm md:text-lg max-w-[90%] line-clamp-2 md:line-clamp-3 leading-relaxed mb-6 font-light">
                        {card.description}
                    </p>

                    {/* CTA */}
                    <div className="flex items-center gap-2 text-white font-medium group-hover:gap-4 transition-all duration-300">
                        {card.isVideo ? (
                            <>
                                <span className="flex items-center justify-center w-10 h-10 rounded-full bg-[#FDCD00] group-hover:bg-[#e6bb00] transition-colors text-[#0C266E]">
                                    <Play className="w-4 h-4 fill-current ml-0.5" />
                                </span>
                                <span>Assistir Agora</span>
                            </>
                        ) : (
                            <>
                                <span className="uppercase tracking-wide text-sm border-b-2 border-transparent group-hover:border-[#FDCD00] pb-0.5">Saiba Mais</span>
                                <ArrowRight className="w-5 h-5 text-[#FDCD00]" />
                            </>
                        )}
                    </div>
                </div>

                {/* Dots (Desktop Only) */}
                <div className="hidden md:flex absolute bottom-4 right-4 z-30 gap-2">
                    {card.images.length > 1 && card.images.map((_, i) => (
                        <div
                            key={i}
                            onClick={(e) => {
                                e.preventDefault();
                                setCurrentImageIndex(i);
                            }}
                            className={`h-1.5 rounded-full transition-all duration-500 cursor-pointer ${i === currentImageIndex ? "w-6 bg-[#FDCD00]" : "w-1.5 bg-white/30 hover:bg-white/60"
                                }`}
                        />
                    ))}
                </div>
            </Link>
        </motion.div>
    );
};

export default function EventsSection() {
    const [data, setData] = useState<EventsSectionData | null>(null);

    useEffect(() => {
        let mounted = true;
        const host = process.env.NEXT_PUBLIC_CMS_BASE_URL || process.env.NEXT_PUBLIC_CMS_URL || "";

        async function load() {
            try {
                const res = await fetch("/api/novidades-e-evento", { cache: "no-store" });
                const json = await res.json();
                const midias = Array.isArray(json?.data?.midias) ? json.data.midias : [];

                const cards: EventCard[] = midias.map((m: CmsMediaItem) => {
                    // 1. Desktop Images (cover_stretched)
                    const desktopImages: string[] = [];
                    if (Array.isArray(m.cover_stretched)) {
                        m.cover_stretched.forEach(item => {
                            const url = getUrlFromMediaObj(item, host);
                            if (url) desktopImages.push(url);
                        });
                    } else if (m.cover_stretched) {
                        const url = getUrlFromMediaObj(m.cover_stretched, host);
                        if (url) desktopImages.push(url);
                    }

                    // 2. Mobile Image (cover)
                    let mobileUrl = "";
                    if (m.cover) {
                        mobileUrl = getUrlFromMediaObj(m.cover, host);
                    }

                    // Fallbacks
                    if (desktopImages.length === 0 && mobileUrl) desktopImages.push(mobileUrl);
                    if (!mobileUrl && desktopImages.length > 0) mobileUrl = desktopImages[0];

                    const isYT = isYouTubeUrl(m.description);
                    const href = isYT ? m.description.trim() : (m.documentId ? `/midias/${m.documentId}` : "/midias");

                    return {
                        id: m.id,
                        images: desktopImages,
                        mobileImage: mobileUrl,
                        title: m.title || m.name || "Evento Cometa",
                        description: isYT ? "Assista ao vídeo completo em nosso canal." : (m.description || "Confira os detalhes deste evento."),
                        href,
                        isVideo: isYT
                    };
                }).filter((c: EventCard) => c.images.length > 0);

                if (mounted) {
                    setData({ title: "Dicas, novidades e eventos", cards });
                }
            } catch (err) {
                console.error("Failed to load events:", err);
                if (mounted) setData({ title: "Dicas, novidades e eventos", cards: [] });
            }
        }

        load();
        return () => { mounted = false; };
    }, []);

    if (!data || data.cards.length === 0) return null;

    return (
        <section
            id="eventos"
            className="w-full bg-white py-24 px-4 md:px-6 flex flex-col items-center overflow-hidden"
        >
            <div className="w-full max-w-7xl mx-auto flex flex-col">
                {/* Section Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="md:mb-16 w-full text-left"
                >
                    <h2 className="text-[#0C266E] italic font-black text-4xl md:text-6xl tracking-tight mb-2">
                        {data.title}
                    </h2>
                </motion.div>

                {/* Cards Stack */}
                <div className="flex flex-col gap-8 md:gap-12 w-full">
                    {data.cards.map((card, index) => (
                        <Card key={card.id || index} card={card} index={index} />
                    ))}
                </div>
            </div>
        </section>
    );
}
