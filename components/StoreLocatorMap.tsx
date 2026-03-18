"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import Image from "next/image";
import { MapPin, Phone, Clock, Car } from "lucide-react";

// Fix Leaflet Default Icon in Next.js
const iconUrl = "/location2.png"; // User Location
const logoUrl = "/logo.png"; // Cometa Logo
const shadowUrl = "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png";

// Custom Icons
const UserIcon = L.icon({
    iconUrl: iconUrl,
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -40],
    shadowUrl: shadowUrl,
    shadowSize: [41, 41]
});

const CometaIcon = L.icon({
    iconUrl: logoUrl,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
    className: "grayscale opacity-80 hover:grayscale-0 hover:opacity-100 transition-all duration-300"
});

const CometaActiveIcon = L.icon({
    iconUrl: logoUrl,
    iconSize: [50, 50],
    iconAnchor: [25, 50],
    popupAnchor: [0, -50],
    className: "drop-shadow-2xl z-50"
});

// Helper component to handle map movement
function MapController({ center, zoom }: { center: [number, number]; zoom: number }) {
    const map = useMap();
    useEffect(() => {
        map.flyTo(center, zoom, { duration: 1.5 });
    }, [center, zoom, map]);
    return null;
}

// Controller to manage interactions dynamically
function MapInteractionController({ active }: { active: boolean }) {
    const map = useMap();
    useEffect(() => {
        if (active) {
            map.dragging.enable();
            map.scrollWheelZoom.enable();
            map.touchZoom.enable();
            map.doubleClickZoom.enable();
            map.boxZoom.enable();
            map.keyboard.enable();
            const mapWithTap = map as L.Map & Record<string, unknown>;
            if (mapWithTap.tap) (mapWithTap.tap as { enable: () => void }).enable();
        } else {
            map.dragging.disable();
            map.scrollWheelZoom.disable();
            map.touchZoom.disable();
            map.doubleClickZoom.disable();
            map.boxZoom.disable();
            map.keyboard.disable();
            const mapWithTap = map as L.Map & Record<string, unknown>;
            if (mapWithTap.tap) (mapWithTap.tap as { disable: () => void }).disable();
        }
    }, [active, map]);
    return null;
}

type Store = {
    id: number;
    name: string;
    address: string;
    phonenumber: string;
    time: string;
    parking: string;
    image: string;
    lat: number;
    lng: number;
    distance?: number;
};

interface StoreLocatorMapProps {
    center: [number, number];
    zoom: number;
    userPosition: [number, number] | null;
    filteredStores: Store[];
    selectedStore: Store | null;
    onSelectStore: (store: Store) => void;
    isInteractive: boolean;
}

export default function StoreLocatorMap({
    center,
    zoom,
    userPosition,
    filteredStores,
    selectedStore,
    onSelectStore,
    isInteractive
}: StoreLocatorMapProps) {

    return (
        <MapContainer
            center={center}
            zoom={zoom}
            scrollWheelZoom={false}
            dragging={false}
            doubleClickZoom={false}
            touchZoom={false}
            className="w-full h-full"
            style={{ width: "100%", height: "100%" }}
        >
            <MapInteractionController active={isInteractive} />
            <TileLayer
                url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            />

            <MapController center={selectedStore ? [selectedStore.lat, selectedStore.lng] : center} zoom={selectedStore ? 16 : zoom} />

            {userPosition && (
                <Marker position={userPosition} icon={UserIcon}>
                    <Popup>Você está aqui</Popup>
                </Marker>
            )}

            {filteredStores.map(store => (
                <Marker
                    key={store.id}
                    position={[store.lat, store.lng]}
                    icon={selectedStore?.id === store.id ? CometaActiveIcon : CometaIcon}
                    eventHandlers={{
                        click: () => onSelectStore(store)
                    }}
                >
                    <Popup className="custom-popup">
                        <div className="w-[240px] p-2">
                            <div className="text-center mb-3 relative h-32 rounded-lg overflow-hidden">
                                <Image
                                    src={store.image}
                                    alt={store.name}
                                    fill
                                    className="object-cover"
                                />
                                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2">
                                    <h3 className="text-white font-bold text-sm text-left">{store.name}</h3>
                                </div>
                            </div>
                            <div className="space-y-2 text-xs text-slate-600">
                                <div className="flex items-start gap-2">
                                    <MapPin className="w-4 h-4 shrink-0 text-[#0C266E]" />
                                    <span>{store.address}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Phone className="w-4 h-4 shrink-0 text-[#0C266E]" />
                                    <span>{store.phonenumber}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Clock className="w-4 h-4 shrink-0 text-[#0C266E]" />
                                    <span>{store.time}</span>
                                </div>
                                {store.parking && (
                                    <div className="flex items-center gap-2 text-green-600 font-medium">
                                        <Car className="w-4 h-4 shrink-0" />
                                        <span>{store.parking}</span>
                                    </div>
                                )}

                                <a
                                    href={`https://www.google.com/maps/search/?api=1&query=${store.lat},${store.lng}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block mt-3 w-full bg-[#0C266E] text-white text-center py-2 rounded-lg font-bold hover:bg-blue-900 transition-colors"
                                >
                                    Traçar Rota via Google Maps
                                </a>
                            </div>
                        </div>
                    </Popup>
                </Marker>
            ))}
        </MapContainer>
    );
}
