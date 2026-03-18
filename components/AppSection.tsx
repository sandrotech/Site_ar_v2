"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { motion, Variants } from "framer-motion";

type AppSectionData = {
    title: string;
    logo: string;
    qrcode: string;
    playstore: string;
    appstore: string;
    phones: string;
    button: {
        text: string;
        link: string;
    };
    description: string;
    buttonText?: string; // Fallback for some json structures
};

export default function AppSection() {
    const [data, setData] = useState<AppSectionData | null>(null);

    useEffect(() => {
        const loadData = async () => {
            try {
                const res = await fetch("/data/appsection.json", {
                    cache: "no-store",
                });
                if (!res.ok) throw new Error("Erro ao carregar JSON");
                const json = await res.json();
                setData(json);
            } catch (err) {
                console.error("Erro carregando appsection.json:", err);
            }
        };
        loadData();
    }, []);

    // Exibe a estrutura padrão até o JSON carregar
    const content = data || {
        title: "Descontos e vantagens com nosso Clube de Benefícios",
        logo: "/logo_clube.svg",
        qrcode: "/qrcode.png",
        playstore: "/playstore.png",
        appstore: "/appstore.png",
        phones: "/smartphone-app-clube-tem-mais-pra-voce.png",
        button: { text: "Cadastrar", link: "https://clube.cometasupermercados.com.br/home" },
        description:
            "Escaneie o QR-code, baixe o app Clube Tem Mais Pra Você e aproveite as vantagens.",
    };

    // Animation Variants
    const containerVariants: Variants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.2,
                delayChildren: 0.3
            }
        }
    };

    const itemVariants: Variants = {
        hidden: { opacity: 0, y: 20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.6, ease: "easeOut" }
        }
    };

    const floatVariants: Variants = {
        float: {
            y: [0, -15, 0],
            transition: {
                duration: 6,
                repeat: Infinity,
                ease: "easeInOut"
            }
        }
    };

    return (
        <section
            id="app"
            className="w-full bg-white py-20 overflow-hidden"
        >
            <div className="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-10">
                {/* Mobile View */}
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-100px" }}
                    variants={containerVariants}
                    className="lg:hidden flex flex-col items-center gap-6"
                >
                    <motion.h2
                        variants={itemVariants}
                        className="text-[#0C266E] italic font-extrabold leading-tight text-[clamp(1.85rem,6vw,2.5rem)] text-center mb-6"
                    >
                        {content.title}
                    </motion.h2>
                    <div className="w-full grid grid-cols-2 items-center gap-6">
                        <motion.div variants={itemVariants} className="flex justify-center">
                            <Image
                                src={content.logo}
                                alt="Logo Clube Tem mais pra você"
                                width={280}
                                height={110}
                                sizes="50vw"
                                priority
                                className="object-contain"
                                style={{ width: "100%", height: "auto" }}
                            />
                        </motion.div>
                        <motion.div
                            variants={itemVariants}
                            animate="float" // Always float
                            className="flex justify-center"
                        >
                            <motion.div variants={floatVariants}>
                                <Image
                                    src={content.phones}
                                    alt="Aplicativo Tem mais pra você"
                                    width={380}
                                    height={290}
                                    sizes="50vw"
                                    priority
                                    className="object-contain drop-shadow-2xl"
                                    style={{ width: "100%", height: "auto" }}
                                />
                            </motion.div>
                        </motion.div>
                    </div>
                    <motion.p variants={itemVariants} className="text-[#5C6882] font-normal text-[15px] leading-relaxed text-center max-w-md">
                        {content.description}
                    </motion.p>
                    <motion.a
                        variants={itemVariants}
                        href={content.button.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <button
                            className="inline-flex items-center justify-center px-14 py-2 rounded-[8px] text-[15px] font-medium text-[#0C266E] transition-all duration-300"
                            style={{
                                backgroundColor: "#C3D8FF",
                                boxShadow: "0 2px 6px rgba(12, 38, 110, 0.15)",
                            }}
                        >
                            {content.button.text}
                        </button>
                    </motion.a>
                </motion.div>

                {/* Desktop View */}
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-100px" }}
                    className="hidden lg:grid lg:grid-cols-[1fr_520px] items-start lg:items-center gap-10"
                >
                    {/* Coluna Esquerda */}
                    <motion.div variants={containerVariants} className="w-full max-w-2xl">
                        <motion.h2 variants={itemVariants} className="text-[#0C266E] italic font-extrabold leading-tight text-[2.75rem] md:text-[3rem] mb-10">
                            {content.title}
                        </motion.h2>

                        {/* Linha: Logo + (QR + lojas) */}
                        <div className="flex items-center gap-8">
                            {/* Logo */}
                            <div className="flex-shrink-0 flex flex-col items-start w-fit">
                                <motion.div variants={itemVariants}>
                                    <Image
                                        src={content.logo}
                                        alt="Logo Clube Tem mais pra você"
                                        width={400}
                                        height={160}
                                        priority
                                        className="object-contain object-left"
                                    />
                                </motion.div>
                                <motion.div variants={itemVariants} className="mt-6 flex justify-start">
                                    <motion.a
                                        href={content.button.link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                    >
                                        <button
                                            className="inline-flex items-center justify-center px-14 py-2 rounded-[8px] text-[15px] font-medium text-[#0C266E] transition-all duration-300"
                                            style={{
                                                backgroundColor: "#C3D8FF",
                                                boxShadow: "0 2px 6px rgba(12, 38, 110, 0.15)",
                                            }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.backgroundColor = "#B0CCFF";
                                                e.currentTarget.style.boxShadow = "0 4px 10px rgba(12, 38, 110, 0.25)";
                                                e.currentTarget.style.transform = "translateY(-1px)";
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.backgroundColor = "#C3D8FF";
                                                e.currentTarget.style.boxShadow = "0 2px 6px rgba(12, 38, 110, 0.15)";
                                                e.currentTarget.style.transform = "translateY(0)";
                                            }}
                                        >
                                            {content.button.text}
                                        </button>
                                    </motion.a>
                                </motion.div>
                            </div>

                            {/* QR + Lojas */}
                            <motion.div
                                variants={itemVariants}
                                className="flex flex-col items-center select-none"
                            >
                                <div className="origin-top-left flex flex-col items-center">
                                    <Image
                                        src={content.qrcode}
                                        alt="QR Code"
                                        width={170}
                                        height={170}
                                        priority
                                        className="object-contain"
                                    />

                                    <p className="text-[#0C266E] text-xs mt-3 font-medium text-center">
                                        Disponível nas plataformas:
                                    </p>

                                    <div className="flex items-center gap-2 mt-2 justify-center">
                                        <a
                                            href="https://play.google.com/store/apps/details?id=inovatech.mercafacil.clube.tem.mais.pra.voce&hl=pt_BR"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label="Abrir na Google Play"
                                            className="hover:opacity-80 transition-opacity"
                                        >
                                            <Image
                                                src={content.playstore}
                                                alt="Google Play"
                                                width={110}
                                                height={34}
                                                className="object-contain"
                                            />
                                        </a>
                                        <a
                                            href="https://apps.apple.com/us/app/clube-tem-mais-pra-voce/id6751152914"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label="Abrir na App Store"
                                            className="hover:opacity-80 transition-opacity"
                                        >
                                            <Image
                                                src={content.appstore}
                                                alt="App Store"
                                                width={110}
                                                height={34}
                                                className="object-contain"
                                            />
                                        </a>
                                    </div>
                                </div>
                            </motion.div>
                        </div>

                        {/* Texto */}
                        <motion.div variants={itemVariants} className="mt-6">
                            <p className="text-[#5C6882] font-normal text-[15px] leading-relaxed max-w-md text-left">
                                {content.description}
                            </p>
                        </motion.div>
                    </motion.div>

                    {/* Coluna Direita — Celulares */}
                    <div className="w-full flex justify-center lg:justify-end px-4 max-w-[520px] ml-auto">
                        <motion.div
                            initial={{ opacity: 0, x: 50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                            viewport={{ once: true }}
                            animate="float"
                            variants={floatVariants}
                        >
                            <Image
                                src={content.phones}
                                alt="Aplicativo Tem mais pra você"
                                width={580}
                                height={430}
                                sizes="(min-width: 1024px) 520px, 90vw"
                                style={{ width: "100%", height: "auto", maxWidth: "520px" }}
                                priority
                                className="object-contain drop-shadow-2xl"
                            />
                        </motion.div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
