import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const filePath = path.join(process.cwd(), "public/data/eventssection.json");

        fs.mkdirSync(path.dirname(filePath), { recursive: true });
        fs.writeFileSync(filePath, JSON.stringify(body, null, 4), "utf-8");

        return NextResponse.json({
            success: true,
            message: "Arquivo eventssection.json salvo com sucesso!",
        });
    } catch (error) {
        console.error("Erro ao salvar eventssection.json:", error);
        return NextResponse.json(
            { error: "Erro ao salvar o arquivo." },
            { status: 500 }
        );
    }
}
