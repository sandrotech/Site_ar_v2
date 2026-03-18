import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

function getCardsPath() {
    return path.join(process.cwd(), "data", "cards.json");
}

export async function GET() {
    try {
        const filePath = getCardsPath();
        if (!fs.existsSync(filePath)) return NextResponse.json([]);
        const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
        return NextResponse.json(data);
    } catch (error) {
        console.error("Erro ao ler cards:", error);
        return NextResponse.json([], { status: 500 });
    }
}
