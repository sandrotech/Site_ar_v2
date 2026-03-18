import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
import fs from "fs";
import path from "path";

export async function GET() {
    try {
        const filePath = path.join(process.cwd(), "data", "slides.json");
        const json = fs.readFileSync(filePath, "utf-8");
        const slides = JSON.parse(json);
        return NextResponse.json(slides);
    } catch (err) {
        console.error("Erro ao ler slides:", err);
        return NextResponse.json(
            { error: "Falha ao ler slides" },
            { status: 500 }
        );
    }
}
