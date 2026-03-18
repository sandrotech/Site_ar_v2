"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useMemo } from "react";
import { useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { renderToStaticMarkup } from "react-dom/server";
import { lojas } from "@/types/lojas.types";
import { MdLocalGroceryStore } from "react-icons/md";
import type { Map as LeafletMap } from "leaflet";

const MapContainer = dynamic(
  () => import("react-leaflet").then((m) => m.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import("react-leaflet").then((m) => m.TileLayer),
  { ssr: false }
);
const Marker = dynamic(() => import("react-leaflet").then((m) => m.Marker), {
  ssr: false,
});
const Popup = dynamic(() => import("react-leaflet").then((m) => m.Popup), {
  ssr: false,
});

function ChangeMapView({ coords }: { coords: [number, number] }) {
  const map = useMap();

  const changeCoords =
    coords[0] !== -3.7931394 && coords[1] !== -38.6020163 ? 18 : 13;
  useEffect(() => {
    map.flyTo(coords, changeCoords);
  }, [coords, map, changeCoords]);

  return null;
}

interface MapProps {
  position: [number, number];
}

export default function MapComponent({ position }: MapProps) {
  const [isClient, setIsClient] = useState(false);
  const [L, setLeaflet] = useState<typeof import("leaflet") | null>(null);
  const [ctrl, setCtrl] = useState(false);
  const [hover, setHover] = useState(false);
  const [map, setMap] = useState<LeafletMap | null>(null);

  useEffect(() => {
    setIsClient(true);
    import("leaflet").then(setLeaflet);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => setCtrl(e.ctrlKey || e.metaKey);
    const onKeyUp = () => setCtrl(false);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  const calcularDistancia = (
    [lat1, lon1]: [number, number],
    [lat2, lon2]: [number, number]
  ) => {
    const toRad = (v: number) => (v * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  };

  const lojasOrdenadas = useMemo(() => {
    if (!position || !L) return [];
    return lojas
      .map((loja) => ({
        ...loja,
        distancia: calcularDistancia(position, loja.coordenadas),
      }))
      .sort((a, b) => a.distancia - b.distancia);
  }, [position, L]);

  useEffect(() => {
    if (!map) return;
    if (hover && ctrl) map.scrollWheelZoom.enable();
    else map.scrollWheelZoom.disable();
  }, [map, hover, ctrl]);

  if (!isClient || !L) return null;

  const customIcon = new L.Icon({
    iconUrl: "/marker.svg",
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -40],
  });

  const customStoreIcon = (nome: string) =>
    new L.DivIcon({
      html: renderToStaticMarkup(
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            background: "white",
            padding: "6px 12px",
            borderRadius: "9999px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
            fontSize: "13px",
            fontWeight: 500,
            color: "#111",
            gap: "2px",
            whiteSpace: "nowrap",
          }}
        >
          <MdLocalGroceryStore
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#0070f3",
              fontSize: "20px",
            }}
          />
          <span>{nome}</span>
        </div>
      ),
      className: "",
      iconAnchor: [0, 20],
      popupAnchor: [0, -20],
    });

  const onWheelCapture: React.WheelEventHandler<HTMLDivElement> = (e) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const mX = Math.max(24, Math.min(rect.width * 0.06, 48));
    const mY = Math.max(24, Math.min(rect.height * 0.06, 48));
    if (x < mX || x > rect.width - mX || y < mY || y > rect.height - mY) {
      e.stopPropagation();
    }
  };

  return (
    <div
      className="relative w-full h-full"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onWheelCapture={onWheelCapture}
    >
      <MapContainer
        center={position}
        zoom={13}
        scrollWheelZoom={false}
        zoomControl={false}
        maxZoom={18}
        minZoom={13}
        className="w-full h-full z-10"
        ref={(m) => setMap(m)}
        doubleClickZoom={false}
        keyboard={false}
        boxZoom={false}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          attribution=""
          subdomains={["a", "b", "c", "d"]}
        />
        <ChangeMapView coords={position} />
        {position[0] !== -3.7931394 && position[1] !== -38.6020163 && (
          <Marker position={position} icon={customIcon}>
            <Popup>📍 Sua localização</Popup>
          </Marker>
        )}
        {lojasOrdenadas.map((loja) => (
          <Marker
            key={loja.id}
            position={loja.coordenadas}
            icon={customStoreIcon(loja.nome)}
          >
            <Popup>
              🏬 {loja.nome}
              {position[0] !== -3.7931394 && position[1] !== -38.6020163 && (
                <>
                  <br />
                  📏 {loja.distancia.toFixed(2)} km de você
                </>
              )}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      {!ctrl && (
        <div className="absolute bottom-3 right-3 pointer-events-none">
          <div className="px-3 py-2 rounded-lg bg-black/60 text-white text-xs shadow">
            Pressione Ctrl e role para dar zoom
          </div>
        </div>
      )}
      {ctrl && (
        <div className="absolute bottom-3 right-3 pointer-events-none">
          <div className="px-3 py-2 rounded-lg bg-blue-600 text-white text-xs shadow">
            Zoom ativado (Ctrl)
          </div>
        </div>
      )}
      <div className="absolute inset-y-0 left-0 w-6 md:w-8 lg:w-10 z-20 pointer-events-auto" />
      <div className="absolute inset-y-0 right-0 w-6 md:w-8 lg:w-10 z-20 pointer-events-auto" />
      <div className="absolute inset-x-0 top-0 h-6 md:h-8 lg:h-10 z-20 pointer-events-auto" />
      <div className="absolute inset-x-0 bottom-0 h-6 md:h-8 lg:h-10 z-20 pointer-events-auto" />
    </div>
  );
}
