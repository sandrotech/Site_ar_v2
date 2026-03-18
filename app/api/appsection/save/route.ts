import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const filePath = path.join(process.cwd(), "public/data/appsection.json");

        // Cria o diretório se não existir
        fs.mkdirSync(path.dirname(filePath), { recursive: true });

        fs.writeFileSync(filePath, JSON.stringify(body, null, 4), "utf-8");

        return NextResponse.json({
            success: true,
            message: "Arquivo appsection.json salvo com sucesso!",
        });
    } catch (error) {
        console.error("Erro ao salvar appsection.json:", error);
        return NextResponse.json(
            { error: "Erro ao salvar o arquivo appsection.json" },
            { status: 500 }
        );
    }
}
