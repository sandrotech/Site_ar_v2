import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

// Caminho base onde os arquivos serão salvos
const uploadDir = path.join(process.cwd(), "public", "uploads");

// Garantir que a pasta existe
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Tipagem correta para arquivos recebidos
interface UploadFile {
    name: string;
    type: string;
    size: number;
    arrayBuffer: () => Promise<ArrayBuffer>;
}

// 📤 POST → upload de arquivo
export async function POST(request: Request) {
    try {
        const formData = await request.formData();
        const file = formData.get("file") as UploadFile | null;

        if (!file) {
            return NextResponse.json({ error: "Nenhum arquivo enviado." }, { status: 400 });
        }

        // Converter o arquivo em buffer e salvar no servidor
        const bytes = Buffer.from(await file.arrayBuffer());
        const filePath = path.join(uploadDir, file.name);
        fs.writeFileSync(filePath, bytes);

        const fileUrl = `/uploads/${file.name}`;

        return NextResponse.json({
            message: "Upload concluído com sucesso!",
            url: fileUrl,
        });
    } catch (err) {
        console.error("Erro no upload:", err);
        return NextResponse.json(
            { error: "Falha ao realizar upload." },
            { status: 500 }
        );
    }
}
