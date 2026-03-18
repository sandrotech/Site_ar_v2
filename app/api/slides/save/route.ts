import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const filePath = path.join(process.cwd(), "data", "slides.json");
        fs.writeFileSync(filePath, JSON.stringify(body, null, 2), "utf-8");
        return NextResponse.json({ ok: true });
    } catch (err) {
        console.error("Erro ao salvar slides:", err);
        return NextResponse.json(
            { error: "Falha ao salvar slides" },
            { status: 500 }
        );
    }
}
