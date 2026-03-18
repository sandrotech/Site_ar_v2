"use client";

import Link from "next/link";
import { LayoutDashboard, FileText, Users, Settings } from "lucide-react";

export default function Sidebar() {
    const links = [
        { href: "/administrator/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { href: "#", label: "Posts", icon: FileText },
        { href: "#", label: "Usuários", icon: Users },
        { href: "#", label: "Configurações", icon: Settings },
    ];

    return (
        <aside className="w-64 bg-[#0C266E] text-white shadow-lg flex flex-col">
            <div className="p-5 border-b border-white/10">
                <h2 className="text-lg font-bold tracking-wide">Painel Cometa</h2>
                <p className="text-xs text-white/60">Tem mais pra você!</p>
            </div>

            <nav className="flex-1 p-4 space-y-1">
                {links.map(({ href, label, icon: Icon }) => (
                    <Link
                        key={href}
                        href={href}
                        className="flex items-center gap-3 p-2 rounded-md text-white/90 hover:bg-[#2D7BFF]/30 transition"
                    >
                        <Icon className="h-5 w-5 text-[#FFB800]" />
                        <span>{label}</span>
                    </Link>
                ))}
            </nav>

            <div className="p-4 border-t border-white/10 text-center text-xs text-white/60">
                © {new Date().getFullYear()} Supermercados Cometa
            </div>
        </aside>
    );
}
