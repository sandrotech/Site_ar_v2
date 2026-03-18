import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
import fs from "fs";
import path from "path";

type EncarteItem = {
  id: string;
  titulo: string;
  imagem: string;
  pdf: string;
  validadeDe: string;
  validadeAte: string;
  lojas?: number[];
  pages?: string[];
};

const filePath = path.join(process.cwd(), "data", "encartes-list.json");

function readList(): EncarteItem[] {
  try {
    if (!fs.existsSync(filePath)) return [];
    const raw = fs.readFileSync(filePath, "utf-8");
    const json = JSON.parse(raw);
    if (!Array.isArray(json)) return [];
    return json as EncarteItem[];
  } catch (err) {
    console.error("Erro ao ler encartes-list.json:", err);
    return [];
  }
}

function writeList(items: EncarteItem[]): boolean {
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(items, null, 2), "utf-8");
    return true;
  } catch (err) {
    console.error("Erro ao salvar encartes-list.json:", err);
    return false;
  }
}

export async function GET() {
  const items = readList();
  return NextResponse.json(items);
}

export async function PUT(request: Request) {
  try {
    const items = (await request.json()) as EncarteItem[];
    if (!Array.isArray(items)) {
      return NextResponse.json({ error: "Formato inválido" }, { status: 400 });
    }
    const ok = writeList(items);
    if (!ok) return NextResponse.json({ error: "Falha ao salvar" }, { status: 500 });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Erro ao atualizar encartes-list.json:", err);
    return NextResponse.json({ error: "Erro ao atualizar" }, { status: 500 });
  }
}
