// components/onde-estamos/LojaHero.tsx
"use client";

import { ChangeEvent } from "react";
import { MapPin } from "lucide-react";
import { Input } from "@/components/ui/input";


type Props = {
    value: string;
    onChange: (v: string) => void;
    total?: number;
};

export default function LojaHero({ value, onChange, total = 0 }: Props) {
    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        onChange(e.target.value);
    };

    return (
        <div className="rounded-2xl bg-[var(--card)] p-6 shadow-sm ring-1 ring-black/5">
            <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary)] text-white">
                    <MapPin className="h-5 w-5" />
                </span>
                <div>
                    <h1 className="text-xl font-bold text-[var(--foreground)]">
                        Onde estamos
                    </h1>
                    <p className="text-sm text-[var(--muted-foreground)]">
                        Encontre a loja Cometa mais próxima de você.
                    </p>
                </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_auto]">
                <Input
                    placeholder="Busque por nome da loja…"
                    value={value}
                    onChange={handleChange}
                    aria-label="Buscar lojas"
                />
                <button
                    type="button"
                    className="h-10 rounded-xl bg-[var(--primary)] px-4 font-medium text-white hover:opacity-90"
                >
                    Buscar
                </button>
            </div>

            <div className="mt-3 text-sm text-[var(--muted-foreground)]">
                {total} {total === 1 ? "loja encontrada" : "lojas encontradas"}
            </div>
        </div>
    );
}
