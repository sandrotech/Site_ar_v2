"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

type EncartesData = {
    title: string;
    description: string;
    buttonText: string;
    imageSrc: string;
    imageAlt: string;
};

function TiltImage({ src, alt }: { src: string; alt: string }) {
    const x = useMotionValue(0);
    const y = useMotionValue(0);

    const mouseX = useSpring(x, { stiffness: 150, damping: 15 });
    const mouseY = useSpring(y, { stiffness: 150, damping: 15 });

    const rotateX = useTransform(mouseY, [-0.5, 0.5], ["7deg", "-7deg"]);
    const rotateY = useTransform(mouseX, [-0.5, 0.5], ["-7deg", "7deg"]);

    function handleMouseMove(event: React.MouseEvent<HTMLDivElement>) {
        const rect = event.currentTarget.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        const mouseXFromCenter = event.clientX - rect.left - width / 2;
        const mouseYFromCenter = event.clientY - rect.top - height / 2;
        x.set(mouseXFromCenter / width);
        y.set(mouseYFromCenter / height);
    }

    function handleMouseLeave() {
        x.set(0);
        y.set(0);
    }

    return (
        <motion.div
            style={{
                perspective: 1000,
                rotateX,
                rotateY,
            }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="relative w-full h-auto flex justify-center cursor-pointer"
        >
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 50 }}
                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                viewport={{ once: true, margin: "-100px" }}
                className="relative w-[80%] max-w-[380px] md:max-w-[500px] lg:max-w-[550px]"
            >
                {/* Glow Effect behind */}
                <div className="absolute inset-0 bg-[#FDCD00] blur-3xl opacity-0 hover:opacity-20 transition-opacity duration-700 rounded-full" />

                <Image
                    src={src}
                    alt={alt}
                    width={600}
                    height={480}
                    sizes="(max-width: 1024px) 90vw, 600px"
                    priority
                    className="object-contain w-full h-auto drop-shadow-2xl transition-all duration-300"
                />
            </motion.div>
        </motion.div>
    );
}

export default function EncartesSection() {
    const [data, setData] = useState<EncartesData | null>(null);
    const router = useRouter();

    useEffect(() => {
        fetch("/api/encartes-section")
            .then((res) => res.json())
            .then((json) => setData(json as EncartesData))
            .catch((err) =>
                console.error("Erro ao carregar dados de encartes:", err)
            );
    }, []);

    if (!data) return null;

    return (
        <section id="encartes" className="w-full bg-white py-16 sm:py-20 md:py-24">
            <div className="px-4 sm:px-6 lg:px-10 max-w-[1300px] mx-auto">
                <div className="md:hidden flex flex-col items-center gap-8">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 50 }}
                        whileInView={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        viewport={{ once: true }}
                        className="text-center"
                    >
                        <h2 className="text-[#0C266E] italic font-extrabold leading-tight tracking-tight text-[1.8rem]">
                            {data.title}
                        </h2>
                        <p className="mt-2 text-[#5C6882] text-[14px] leading-relaxed text-center">
                            As melhores ofertas todos os dias para você.
                        </p>
                    </motion.div>
                    <div className="flex justify-center w-full">
                        <TiltImage src={data.imageSrc} alt={data.imageAlt} />
                    </div>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        viewport={{ once: true }}
                        className="text-center space-y-5"
                    >
                        <button
                            className="mt-3 inline-flex items-center justify-center w-auto min-h-[44px] px-10 py-2.5 rounded-[8px] text-[14px] font-medium text-[#0C266E] transition-all hover:scale-[1.02] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C266E] mx-auto"
                            style={{ backgroundColor: "#C3D8FF" }}
                            onClick={() => router.push("/encartes")}
                        >
                            {data.buttonText}
                        </button>
                    </motion.div>
                </div>

                <div className="hidden md:grid grid-cols-2 items-center justify-between gap-16 lg:gap-20">
                    <div className="flex flex-col items-start justify-center space-y-6">
                        <motion.div
                            initial={{ opacity: 0, x: -50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.6 }}
                            viewport={{ once: true }}
                        >
                            <h2 className="text-[#0C266E] italic font-extrabold leading-tight tracking-tight text-[2.6rem] lg:text-[3rem] xl:text-[3.2rem]">
                                {data.title}
                            </h2>
                            <p className="text-[#5C6882] text-[15px] leading-relaxed">
                                As melhores ofertas todos os dias para você.
                            </p>
                        </motion.div>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.4 }}
                            viewport={{ once: true }}
                        >
                            <button
                                className="mt-1 inline-flex items-center justify-center px-12 py-3 rounded-[8px] text-[16px] font-medium text-[#0C266E] transition-all hover:scale-[1.02] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C266E]"
                                style={{ backgroundColor: "#C3D8FF" }}
                                onClick={() => router.push("/encartes")}
                            >
                                {data.buttonText}
                            </button>
                        </motion.div>
                    </div>

                    <div className="flex justify-center lg:justify-end w-full">
                        <TiltImage src={data.imageSrc} alt={data.imageAlt} />
                    </div>
                </div>
            </div>
        </section>
    );
}
