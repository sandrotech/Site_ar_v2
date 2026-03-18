import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
import fs from "fs";
import path from "path";

export async function GET() {
    try {
        const filePath = path.join(process.cwd(), "public/data/eventssection.json");
        const data = fs.readFileSync(filePath, "utf-8");
        const json = JSON.parse(data);
        return NextResponse.json(json);
    } catch (error) {
        console.error("Erro ao ler eventssection.json:", error);
        return NextResponse.json({ error: "Erro ao ler o arquivo." }, { status: 500 });
    }
}
