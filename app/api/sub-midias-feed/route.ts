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
    const page = urlReq.searchParams.get("page") || "1";
    const pageSize = urlReq.searchParams.get("pageSize") || "25";
    const search = urlReq.searchParams.get("search") || "";
    const category = urlReq.searchParams.get("category") || "";
    const sortParam = urlReq.searchParams.get("sort") || "desc";

    const cmsUrl = new URL("/api/sub-midias", base);
    cmsUrl.searchParams.set("populate", "*");

    const sortValue = sortParam === "asc" ? "updatedAt:asc" : "updatedAt:desc";
    cmsUrl.searchParams.set("sort", sortValue);

    // Base filter: published
    cmsUrl.searchParams.set("filters[publishedAt][$notNull]", "true");

    // Search filter (Title or Description)
    if (search) {
      cmsUrl.searchParams.set("filters[$or][0][title][$containsi]", search);
      cmsUrl.searchParams.set("filters[$or][1][description][$containsi]", search);
    }

    // Category filter (Midia Parent Title)
    if (category) {
      cmsUrl.searchParams.set("filters[midia][title][$containsi]", category);
    }

    cmsUrl.searchParams.set("pagination[page]", page);
    cmsUrl.searchParams.set("pagination[pageSize]", pageSize);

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
  } catch {
    return NextResponse.json(
      { error: "Erro ao consultar API de sub-midias" },
      { status: 500 }
    );
  }
}
