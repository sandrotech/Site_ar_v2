import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";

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
      new URL("/api/lojas?populate=picture&sort=store_number&pagination[pageSize]=100", base),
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
          error: "Falha ao consultar API de lojas",
          status: res.status,
          details,
        },
        { status: res.status }
      );
    }

    const json = await res.json();
    return NextResponse.json(json, { status: 200 });
  } catch (error) {
    console.error("Erro ao consultar API de lojas:", error);
    return NextResponse.json(
      { error: "Erro ao consultar API de lojas" },
      { status: 500 }
    );
  }
}

