"use client";

import MapComponent from "./MapComponent";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function StoreSection() {
  const [position, setPosition] = useState<[number, number]>([
    -3.7931394, -38.6020163,
  ]);
  const [overlayAtivo, setOverlayAtivo] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!navigator.geolocation) return;
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          setPosition([latitude, longitude]);
          setOverlayAtivo(false);
        },
        (err) => {
          console.warn("Geolocalização negada ou falhou.", err);
          setOverlayAtivo(false);
        }
      );
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <section id="store" className="relative w-full mb-10">
      <div className="flex flex-col items-center justify-center w-full gap-8">
        <h1 className="text-black text-2xl sm:text-3xl font-extrabold font-serif italic text-center sm:text-left w-full sm:w-3/4">
          Temos uma loja perto de você.
        </h1>

        <div className="relative w-full h-[60vh] sm:h-[70vh]">
          <MapComponent position={position!} />

          {overlayAtivo && (
            <div className="absolute inset-0 z-30 bg-white/70 backdrop-blur-sm flex items-center justify-center pointer-events-none">
              <div className="flex items-center gap-3 bg-white px-6 py-3 rounded-full shadow animate-pulse">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                  className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full"
                />
                <span className="text-black text-sm font-medium">
                  Localizando sua posição...
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
