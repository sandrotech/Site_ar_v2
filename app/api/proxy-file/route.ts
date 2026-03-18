import { NextRequest, NextResponse } from "next/server";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const urlReq = new URL(req.url);
    const remote = urlReq.searchParams.get("url") || "";

    if (!remote || !/^https?:\/\//.test(remote)) {
      return NextResponse.json({ error: "URL inválida" }, { status: 400 });
    }

    const base =
      process.env.NEXT_PUBLIC_CMS_BASE_URL ||
      process.env.NEXT_PUBLIC_CMS_URL ||
      process.env.CMS_URL ||
      process.env.STRAPI_URL ||
      "";

    const token =
      process.env.ENCARTES_API_TOKEN ||
      process.env.CMS_TOKEN ||
      process.env.STRAPI_TOKEN ||
      process.env.NEXT_PUBLIC_CMS_TOKEN ||
      "";

    const headers: Record<string, string> = {};
    if (token && base && remote.startsWith(base)) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(remote, { headers });

    if (!res.ok) {
      const details = await res.text();
      return NextResponse.json(
        { error: "Falha ao obter arquivo", status: res.status, details },
        { status: res.status }
      );
    }

    const buffer = await res.arrayBuffer();

    return new Response(buffer, {
      status: 200,
      headers: {
        // ⛔ NÃO use application/pdf
        "Content-Type": "application/octet-stream",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });


  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Erro ao proxyficar arquivo" },
      { status: 500 }
    );
  }
}
