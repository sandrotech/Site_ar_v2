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
    const documentId = urlReq.searchParams.get("documentId");

    const cmsUrl = new URL("/api/midias", base);
    cmsUrl.searchParams.set("populate", "*");
    if (documentId) {
      cmsUrl.searchParams.set("filters[documentId][$eq]", documentId);
    }

    const res = await fetch(cmsUrl, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (!res.ok) {
      const details = await res.text();
      return NextResponse.json(
        { error: "Falha ao consultar API de midias", status: res.status, details },
        { status: res.status }
      );
    }

    const json = await res.json();
    return NextResponse.json(json, { status: 200 });
  } catch (err) {
    console.error("Erro ao consultar API de midias:", err);
    return NextResponse.json(
      { error: "Erro ao consultar API de midias" },
      { status: 500 }
    );
  }
}
