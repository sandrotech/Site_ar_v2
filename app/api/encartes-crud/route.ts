import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

type CrudItem = {
  title: string;
  description: string;
  buttonText: string;
  imageSrc: string;
  imageAlt: string;
};

const filePath = path.join(process.cwd(), "data", "encartes_crud.json");

function readList(): CrudItem[] {
  try {
    if (!fs.existsSync(filePath)) return [];
    const raw = fs.readFileSync(filePath, "utf-8");
    const json = JSON.parse(raw);
    if (!Array.isArray(json)) return [];
    return json as CrudItem[];
  } catch (err) {
    console.error("Erro ao ler encartes_crud.json:", err);
    return [];
  }
}

function writeList(items: CrudItem[]): boolean {
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(items, null, 2), "utf-8");
    return true;
  } catch (err) {
    console.error("Erro ao salvar encartes_crud.json:", err);
    return false;
  }
}

export async function GET() {
  const items = readList();
  return NextResponse.json(items);
}

export async function PUT(request: Request) {
  try {
    const items = (await request.json()) as CrudItem[];
    if (!Array.isArray(items)) {
      return NextResponse.json({ error: "Formato inválido" }, { status: 400 });
    }
    const ok = writeList(items);
    if (!ok) return NextResponse.json({ error: "Falha ao salvar" }, { status: 500 });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Erro ao atualizar encartes_crud.json:", err);
    return NextResponse.json({ error: "Erro ao atualizar" }, { status: 500 });
  }
}