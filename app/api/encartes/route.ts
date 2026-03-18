import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
import fs from "fs";
import path from "path";

const filePath = path.join(process.cwd(), "data", "encartes.json");

export async function GET() {
    try {
        const token = process.env.ENCARTES_API_TOKEN;
        const base = process.env.NEXT_PUBLIC_CMS_BASE_URL;
        if (!token) {
            return NextResponse.json(
                { error: "Token de API ausente." },
                { status: 500 }
            );
        }
        if (!base) {
            return NextResponse.json(
                { error: "Base da API (CMS) ausente." },
                { status: 500 }
            );
        }

        const res = await fetch(
            new URL("/api/encartes?populate=*&sort=publishedAt:desc", base),
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                cache: "no-store",
            }
        );

        if (!res.ok) {
            const details = await res.text();
            return NextResponse.json(
                {
                    error: "Falha ao consultar API de encartes",
                    status: res.status,
                    details,
                },
                { status: res.status }
            );
        }

        const json = await res.json();
        return NextResponse.json(json, { status: 200 });
    } catch (error) {
        console.error("Erro ao consultar API de encartes:", error);
        return NextResponse.json(
            { error: "Erro ao consultar API de encartes" },
            { status: 500 }
        );
    }
}

export async function PUT(req: Request) {
    try {
        const body = await req.json();

        // Validação mínima
        if (
            !body.title ||
            !body.description ||
            !body.buttonText ||
            !body.imageSrc ||
            !body.imageAlt
        ) {
            return NextResponse.json(
                { error: "Campos obrigatórios ausentes." },
                { status: 400 }
            );
        }

        fs.writeFileSync(filePath, JSON.stringify(body, null, 2), "utf-8");

        return NextResponse.json({ success: true, data: body });
    } catch (error) {
        console.error("Erro ao atualizar encartes.json:", error);
        return NextResponse.json(
            { error: "Erro ao atualizar encartes.json" },
            { status: 500 }
        );
    }
}
