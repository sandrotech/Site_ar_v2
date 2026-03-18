import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";

type StrapiImageFormat = { url?: string };
type StrapiImage = {
  url?: string;
  formats?: {
    large?: StrapiImageFormat;
    medium?: StrapiImageFormat;
    small?: StrapiImageFormat;
    thumbnail?: StrapiImageFormat;
  };
};
type StrapiLoja = {
  id: number | string;
  name?: string;
  address?: string;
  phonenumber?: string;
  time?: string;
  coordinates?: string;
  picture?: StrapiImage;
  parking?: boolean | string;
  estacionamento?: boolean | string;
  hasParking?: boolean;
};

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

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
      new URL("/api/lojas?populate=picture", base),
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
    const host = base;
    const arr: StrapiLoja[] = Array.isArray(json?.data) ? json.data : [];
    const mapped = arr.map((item) => {
      const pic = item?.picture ?? {};
      const fmts = pic?.formats ?? {};
      const imagePath = fmts?.large?.url || fmts?.medium?.url || fmts?.small?.url || pic?.url || "";
      const coords = String(item?.coordinates ?? "");
      let maps = "";
      if (coords) {
        const parts = coords.split(",");
        if (parts.length >= 2) {
          const lat = parts[0].trim();
          const lng = parts[1].trim();
          if (lat && lng) maps = `https://www.google.com/maps?q=${lat},${lng}`;
        }
      }
      const nome = String(item?.name ?? "");
      const rawParking =
        item?.parking ??
        item?.estacionamento ??
        item?.hasParking ??
        "";
      const estacionamento =
        typeof rawParking === "boolean"
          ? rawParking
            ? "Estacionamento disponível para clientes"
            : "Sem estacionamento"
          : String(rawParking ?? "");
      return {
        slug: slugify(nome) || String(item?.id ?? ""),
        nome,
        endereco: String(item?.address ?? ""),
        telefone: String(item?.phonenumber ?? ""),
        horario: String(item?.time ?? ""),
        estacionamento,
        img: imagePath ? host + imagePath : "",
        maps,
      };
    });
    return NextResponse.json(mapped, { status: 200 });
  } catch (error) {
    console.error("Erro ao consultar API de lojas:", error);
    return NextResponse.json(
      { error: "Erro ao consultar API de lojas" },
      { status: 500 }
    );
  }
}
