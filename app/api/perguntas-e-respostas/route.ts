import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
type StrapiQA = { question?: string; answer?: string };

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
      new URL("/api/perguntas-e-respostas", base),
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      }
    );

    if (!res.ok) {
      const details = await res.text();
      return NextResponse.json(
        { error: "Falha ao consultar API de perguntas e respostas", status: res.status, details },
        { status: res.status }
      );
    }

    const json = await res.json();
    const data: StrapiQA[] = Array.isArray(json?.data) ? (json.data as StrapiQA[]) : [];
    const mapped = data.map((item) => ({
      q: String(item?.question ?? ""),
      a: String(item?.answer ?? ""),
    }));
    return NextResponse.json(mapped, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Erro ao consultar API de perguntas e respostas" },
      { status: 500 }
    );
  }
}
