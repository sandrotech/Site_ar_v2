import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const host = process.env.NEXT_PUBLIC_CMS_BASE_URL || process.env.NEXT_PUBLIC_CMS_URL || process.env.CMS_URL || process.env.STRAPI_URL || "";
    if (!host) return NextResponse.json({ error: "CMS host não configurado" }, { status: 500 });
    const url = `${host}/api/novidades-e-evento?populate[midias][populate]=*`;
    const token = process.env.ENCARTES_API_TOKEN || process.env.CMS_TOKEN || process.env.STRAPI_TOKEN || process.env.NEXT_PUBLIC_CMS_TOKEN || "";
    const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
    const res = await fetch(url, { cache: "no-store", headers });
    const json = await res.json();
    return NextResponse.json(json, { status: res.status });
  } catch {
    return NextResponse.json({ error: "Erro ao consultar CMS" }, { status: 500 });
  }
}
