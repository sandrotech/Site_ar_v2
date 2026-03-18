import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

function getCardsPath() {
    return path.join(process.cwd(), "data", "cards.json");
}

export async function POST(req: Request) {
    try {
        const cards = await req.json();
        const filePath = getCardsPath();
        fs.writeFileSync(filePath, JSON.stringify(cards, null, 2), "utf8");
        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error("Erro ao salvar cards:", error);
        return NextResponse.json({ error: "Falha ao salvar" }, { status: 500 });
    }
}
