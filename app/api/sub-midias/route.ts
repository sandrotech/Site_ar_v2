import { NextRequest, NextResponse } from "next/server";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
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

    const urlReq = new URL(req.url);
    const midiaDocId = urlReq.searchParams.get("midiaDocId");
    if (!midiaDocId) {
      return NextResponse.json(
        { error: "Parâmetro 'midiaDocId' é obrigatório." },
        { status: 400 }
      );
    }

    const cmsUrl = new URL("/api/sub-midias", base);
    cmsUrl.searchParams.set("populate", "*");
    cmsUrl.searchParams.set("filters[midia][documentId][$eq]", midiaDocId);
    cmsUrl.searchParams.set("sort", "updatedAt:desc");

    const res = await fetch(cmsUrl, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (!res.ok) {
      const details = await res.text();
      return NextResponse.json(
        { error: "Falha ao consultar API de sub-midias", status: res.status, details },
        { status: res.status }
      );
    }

    const json = await res.json();
    return NextResponse.json(json, { status: 200 });
  } catch (err) {
    console.error("Erro ao consultar API de sub-midias:", err);
    return NextResponse.json(
      { error: "Erro ao consultar API de sub-midias" },
      { status: 500 }
    );
  }
}
