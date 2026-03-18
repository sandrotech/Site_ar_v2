"use client";

export default function Topbar() {
    return (
        <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 shadow-sm">
            <h1 className="font-semibold text-[#0C266E]">Dashboard</h1>
            <button className="text-sm text-[#0C266E]/70 hover:text-[#0C266E] font-medium transition">
                Sair
            </button>
        </header>
    );
}
