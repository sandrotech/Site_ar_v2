"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

// O seu MapComponent (Leaflet) recebe somente { position }
type Position = [number, number];

const MapComponent = dynamic<{ position: Position }>(
  () => import("@/components/MapComponent"),
  {
    ssr: false,
    loading: () => (
      <div className="h-[380px] w-full rounded-xl border bg-white shadow-sm flex items-center justify-center">
        <span className="text-slate-500 text-sm">Carregando mapa…</span>
      </div>
    ),
  }
);

/**
 * Wrapper: tenta pegar a geolocalização do usuário e passa
 * para o MapComponent. Mantém fallback padrão de Fortaleza.
 * Obs.: esse fallback é o mesmo que seu MapComponent usa
 * para decidir zoom (13 vs 18). Não altere sem ajustar lá também.
 */
export default function StoresMap() {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fallback: Position = [-3.7931394, -38.6020163];

  const [position, setPosition] = useState<Position>(fallback);

  useEffect(() => {
    if (!("geolocation" in navigator)) return;

    const onOk = (pos: GeolocationPosition) => {
      const { latitude, longitude } = pos.coords;
      setPosition([latitude, longitude]);
    };
    const onErr = () => setPosition(fallback);

    navigator.geolocation.getCurrentPosition(onOk, onErr, {
      enableHighAccuracy: true,
      timeout: 8000,
      maximumAge: 60_000,
    });
  }, [fallback]); // adiciona fallback

  return <MapComponent position={position} />;
}
