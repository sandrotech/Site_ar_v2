import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
import fs from "fs";
import path from "path";

export async function GET() {
    try {
        const filePath = path.join(process.cwd(), "public/data/appsection.json");
        const data = fs.readFileSync(filePath, "utf-8");
        const jsonData = JSON.parse(data);
        return NextResponse.json(jsonData);
    } catch (error) {
        console.error("Erro ao ler appsection.json:", error);
        return NextResponse.json(
            { error: "Erro ao ler o arquivo appsection.json" },
            { status: 500 }
        );
    }
}
