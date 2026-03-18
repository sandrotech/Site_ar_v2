import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
import fs from "fs";
import path from "path";

const filePath = path.join(process.cwd(), "data", "encartes.json");

export async function GET() {
  try {
    const fileData = fs.readFileSync(filePath, "utf-8");
    const json = JSON.parse(fileData);
    return NextResponse.json(json, { status: 200 });
  } catch (error) {
    console.error("Erro ao ler encartes.json:", error);
    return NextResponse.json(
      { error: "Erro ao ler encartes.json" },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();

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

