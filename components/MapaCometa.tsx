"use client";

import { useEffect, useState, useRef } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Search, Navigation, Clock, ChevronRight, Map as MapIcon, List } from "lucide-react";
import { motion } from "framer-motion";

// === Dynamic Import of the Map (No SSR) ===
const StoreLocatorMap = dynamic(
    () => import("./StoreLocatorMap"),
    {
        loading: () => <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-400">Carregando mapa...</div>,
        ssr: false
    }
);

// === Types ===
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

type CmsStoreItem = {
    id: number;
    name: string;
    address: string;
    coordinates?: string;
    phonenumber: string;
    time: string;
    parking: string;
    picture?: {
        url?: string;
        formats?: {
            medium?: { url: string };
            small?: { url: string };
        };
    };
};

// === Helper Functions ===
function getDistanceFromLatLonInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
    const R = 6371;
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

function deg2rad(deg: number) {
    return deg * (Math.PI / 180);
}

export default function MapaCometa() {
    // --- State ---
    const [stores, setStores] = useState<Store[]>([]);
    const [filteredStores, setFilteredStores] = useState<Store[]>([]);
    const [selectedStore, setSelectedStore] = useState<Store | null>(null);
    const [userPosition, setUserPosition] = useState<[number, number] | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);
    const [mobileView, setMobileView] = useState<'map' | 'list'>('list'); // Mobile State
    const [isMapInteractive, setMapInteractive] = useState(false); // Map Lock State

    // --- Refs ---
    const listRef = useRef<HTMLDivElement>(null);

    // --- Geolocation ---
    useEffect(() => {
        if (typeof navigator !== "undefined" && navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    setUserPosition([pos.coords.latitude, pos.coords.longitude]);
                },
                (err) => console.warn("Geolocation denied or error:", err)
            );
        }
    }, []);

    // --- Fetch Stores ---
    useEffect(() => {
        async function fetchStores() {
            try {
                const res = await fetch("/api/onde-estamos", { cache: "no-store" });
                const json = await res.json();

                const rawData = Array.isArray(json?.data) ? json.data : [];
                const host = process.env.NEXT_PUBLIC_CMS_BASE_URL || "https://adminx.cometasupermercados.com.br";

                const parsedStores: Store[] = rawData.map((item: CmsStoreItem) => {
                    const coords = item.coordinates ? item.coordinates.split(",") : [];
                    if (coords.length < 2) return null;

                    const lat = parseFloat(coords[0].trim());
                    const lng = parseFloat(coords[1].trim());

                    const imgObj = item.picture?.formats?.medium || item.picture?.formats?.small || item.picture;
                    const imgUrl = imgObj?.url ? `${host}${imgObj.url}` : "/placeholder_store.jpg";

                    return {
                        id: item.id,
                        name: item.name,
                        address: item.address,
                        phonenumber: item.phonenumber,
                        time: item.time,
                        parking: item.parking,
                        image: imgUrl,
                        lat,
                        lng
                    };
                }).filter(Boolean);

                setStores(parsedStores);
                setFilteredStores(parsedStores);
                setLoading(false);
            } catch (err) {
                console.error("Failed to load stores", err);
                setLoading(false);
            }
        }
        fetchStores();
    }, []);

    // --- Filter & Sort Logic ---
    useEffect(() => {
        let result = [...stores];

        if (searchTerm.trim()) {
            const term = searchTerm.toLowerCase();
            result = result.filter(s =>
                s.name.toLowerCase().includes(term) ||
                s.address.toLowerCase().includes(term)
            );
        }

        if (userPosition) {
            result = result.map(s => ({
                ...s,
                distance: getDistanceFromLatLonInKm(userPosition[0], userPosition[1], s.lat, s.lng)
            })).sort((a, b) => (a.distance || 0) - (b.distance || 0));
        }

        setFilteredStores(result);
    }, [searchTerm, stores, userPosition]);

    const handleSelectStore = (store: Store) => {
        setSelectedStore(store);
        // On mobile, interacting with a store in the list should probably switch to map view
        if (window.innerWidth < 768) {
            setMobileView('map');
        }
    };

    if (loading) {
        return (
            <div className="w-full h-[600px] bg-slate-100 animate-pulse flex items-center justify-center text-slate-400">
                <span className="flex items-center gap-2"><Navigation className="animate-spin" /> Carregando lojas...</span>
            </div>
        );
    }

    const defaultCenter: [number, number] = userPosition || [-3.7408333, -38.5161111];

    return (
        <section className="w-full h-[90vh] md:h-[85vh] relative flex flex-col md:flex-row overflow-hidden bg-white">

            {/* 1. Sidebar (List & Search) */}
            <div className={`
                w-full md:w-[400px] lg:w-[480px] bg-white flex flex-col border-r border-slate-200 z-20 shadow-xl
                absolute md:relative bottom-0 top-0 transition-transform duration-300 transform
                ${mobileView === 'list' ? 'translate-y-0' : 'translate-y-[100%] md:translate-y-0'}
                md:translate-y-0 h-full
            `}>
                {/* Header Area */}
                <div className="p-6 md:p-8 bg-white border-b border-slate-100 shrink-0">
                    <div className="mb-6">
                        <h2 className="text-[#0C266E] italic font-black text-3xl md:text-5xl tracking-tight mb-2">
                            Nossas Lojas
                        </h2>
                    </div>

                    <div className="relative shadow-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Buscar por bairro..."
                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0C266E] text-slate-700 placeholder:text-slate-400"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>
                    {userPosition && (
                        <div className="mt-3 flex items-center gap-2 text-green-600 text-xs font-bold uppercase tracking-wide">
                            <Navigation className="w-3 h-3 fill-current" />
                            <span>Proximidade Ativada</span>
                        </div>
                    )}
                </div>

                {/* List Area */}
                <div
                    ref={listRef}
                    className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth bg-slate-50 pb-24 md:pb-4"
                >
                    {filteredStores.length === 0 ? (
                        <div className="text-center py-10 text-slate-400">
                            <p>Nenhuma loja encontrada.</p>
                        </div>
                    ) : (
                        filteredStores.map((store) => (
                            <motion.div
                                key={store.id}
                                layoutId={`store-${store.id}`}
                                onClick={() => handleSelectStore(store)}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`relative bg-white rounded-xl p-4 cursor-pointer transition-all duration-200 border group ${selectedStore?.id === store.id ? 'border-[#0C266E] ring-1 ring-[#0C266E] shadow-lg bg-blue-50/10' : 'border-transparent hover:border-slate-300 hover:shadow-md'}`}
                            >
                                <div className="flex gap-4">
                                    <div className="w-20 h-20 md:w-24 md:h-24 relative rounded-lg overflow-hidden shrink-0 bg-slate-200 shadow-sm">
                                        {store.image && (
                                            <Image
                                                src={store.image}
                                                alt={store.name}
                                                fill
                                                className="object-cover group-hover:scale-110 transition-transform duration-500"
                                                sizes="(max-width: 768px) 100px, 150px"
                                            />
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0 flex flex-col justify-center">
                                        <h3 className={`font-bold text-base md:text-lg leading-tight mb-1 truncate ${selectedStore?.id === store.id ? 'text-[#0C266E]' : 'text-slate-800'}`}>
                                            {store.name}
                                        </h3>
                                        <p className="text-xs md:text-sm text-slate-500 line-clamp-2 mb-2">
                                            {store.address}
                                        </p>
                                        <div className="flex flex-wrap gap-2 text-[10px] md:text-xs text-slate-400 font-medium">
                                            {store.distance && (
                                                <span className="flex items-center gap-1 text-[#0C266E] bg-blue-50 px-2 py-1 rounded-md">
                                                    <Navigation className="w-3 h-3" />
                                                    {store.distance.toFixed(1)} km
                                                </span>
                                            )}
                                            <span className={`flex items-center gap-1 px-2 py-1 rounded-md bg-green-50 text-green-700`}>
                                                <Clock className="w-3 h-3" />
                                                Aberto
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <ChevronRight className="w-5 h-5 text-[#0C266E]" />
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>
            </div>

            {/* 2. Map Area (Full Width/Full Height Background) */}
            <div
                className="flex-1 h-full w-full relative z-0 bg-slate-100"
                onMouseLeave={() => setMapInteractive(false)}
            >
                <StoreLocatorMap
                    center={defaultCenter}
                    zoom={13}
                    userPosition={userPosition}
                    filteredStores={filteredStores}
                    selectedStore={selectedStore}
                    onSelectStore={handleSelectStore}
                    isInteractive={isMapInteractive}
                />

                {/* Interaction Lock Overlay */}
                {!isMapInteractive && (
                    <div
                        className="absolute inset-0 z-[500] bg-black/10 flex items-center justify-center cursor-pointer hover:bg-black/20 transition-colors"
                        onClick={() => setMapInteractive(true)}
                        title="Clique para interagir com o mapa"
                    >
                        <div className="bg-white/90 backdrop-blur px-6 py-3 rounded-full shadow-xl flex items-center gap-3 animate-in fade-in zoom-in duration-300">
                            <span className="relative flex h-3 w-3">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-orange-500"></span>
                            </span>
                            <span className="text-slate-800 font-bold text-sm">
                                {window.innerWidth < 768 ? "Toque para navegar no mapa" : "Clique para interagir com o mapa"}
                            </span>
                        </div>
                    </div>
                )}

                {/* Floating Info (Desktop) */}
                <div className="hidden md:flex absolute top-6 right-6 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg z-[400] items-center gap-2 text-sm font-medium text-[#0C266E] pointer-events-none">
                    <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
                    {filteredStores.length} Lojas encontradas
                </div>
            </div>

            {/* 3. Mobile Navigation Dock */}
            <div className="md:hidden absolute bottom-6 left-1/2 -translate-x-1/2 z-50 flex gap-2 p-1.5 bg-white/80 backdrop-blur-md rounded-full shadow-2xl border border-white/20">
                <button
                    onClick={() => setMobileView('list')}
                    className={`flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold transition-all ${mobileView === 'list' ? 'bg-[#0C266E] text-white shadow-lg' : 'text-slate-600 hover:bg-slate-100'}`}
                >
                    <List className="w-4 h-4" />
                    Lista
                </button>
                <button
                    onClick={() => setMobileView('map')}
                    className={`flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold transition-all ${mobileView === 'map' ? 'bg-[#0C266E] text-white shadow-lg' : 'text-slate-600 hover:bg-slate-100'}`}
                >
                    <MapIcon className="w-4 h-4" />
                    Mapa
                </button>
            </div>

        </section>
    );
}
