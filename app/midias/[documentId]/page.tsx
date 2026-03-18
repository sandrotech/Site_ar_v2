"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";
import Link from "next/link";

const TITLE = "#0C266E";
const TEXT = "#5C6882";

function isYouTubeUrl(text: string) {
  if (!text) return false;
  const s = text.trim();
  try {
    const u = new URL(s);
    const host = u.hostname.toLowerCase();
    if (host.includes("youtube.com") || host.includes("youtu.be")) return true;
  } catch { }
  const pattern = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\//i;
  return pattern.test(s);
}

function toYouTubeEmbed(url: string) {
  try {
    const u = new URL(url.trim());
    const host = u.hostname.toLowerCase();
    // youtu.be/<id>
    if (host.includes("youtu.be")) {
      const segments = u.pathname.split("/").filter(Boolean);
      const id = segments[0] || "";
      const t = u.searchParams.get("t") || u.searchParams.get("start");
      const start = t ? t.replace(/[^\d]/g, "") : "";
      return `https://www.youtube.com/embed/${id}${start ? `?start=${start}` : ""}`;
    }
    // youtube.com/watch?v=<id>
    if (host.includes("youtube.com")) {
      const vid = u.searchParams.get("v") || "";
      if (vid) {
        const t = u.searchParams.get("t") || u.searchParams.get("start");
        const start = t ? t.replace(/[^\d]/g, "") : "";
        return `https://www.youtube.com/embed/${vid}${start ? `?start=${start}` : ""}`;
      }
      // already embed or shorts
      const path = u.pathname;
      const parts = path.split("/").filter(Boolean);
      if (parts[0] === "embed" && parts[1]) {
        return `https://www.youtube.com/embed/${parts[1]}`;
      }
      if (parts[0] === "shorts" && parts[1]) {
        return `https://www.youtube.com/embed/${parts[1]}`;
      }
    }
  } catch { }
  return url.trim();
}

type Card = {
  image: string;
  title: string;
  description: string;
  content?: string;
  docId?: string;
};

type ImgFormats = {
  large?: { url?: string };
  medium?: { url?: string };
};

type ImgObj = {
  url?: string;
  formats?: ImgFormats;
};

type SubMidiaItem = {
  title?: string;
  description?: string;
  cover?: ImgObj;
  attributes?: {
    title?: string;
    description?: string;
    content?: string;
    cover?: ImgObj;
    midia?: {
      title?: string;
      banner?: ImgObj;
      description?: string;
    };
  };
  midia?: {
    title?: string;
    banner?: ImgObj;
    description?: string;
  };
};

export default function SubMidiasPage() {
  const params = useParams();
  const midiaDocId = String(params?.documentId || "");

  const [cards, setCards] = useState<Card[]>([]);
  const [midiaTitle, setMidiaTitle] = useState("");
  const [bannerSrc, setBannerSrc] = useState("");
  const [midiaDescription, setMidiaDescription] = useState("");

  useEffect(() => {
    let mounted = true;
    const host = process.env.NEXT_PUBLIC_CMS_BASE_URL || "";

    const resolveImage = (img?: ImgObj) => {
      const url =
        img?.formats?.large?.url ||
        img?.formats?.medium?.url ||
        img?.url ||
        "";
      return url.startsWith("http") ? url : url ? host + url : "";
    };

    (async () => {
      if (!midiaDocId) return;

      try {
        // 🔹 Sub-mídias (cards)
        const res = await fetch(
          `/api/sub-midias?midiaDocId=${encodeURIComponent(midiaDocId)}`,
          { cache: "no-store" }
        );
        const json = await res.json();
        const arr: SubMidiaItem[] = Array.isArray(json?.data) ? json.data : [];

        const mapped: Card[] = arr.map((item) => {
          const attrs = item.attributes || item;
          return {
            image:
              resolveImage(attrs.cover) ||
              "/banner-dicas-front-site-.png",
            title: attrs.title || "",
            description: attrs.description || "",
            content: (attrs as { content?: string })?.content || "",
            docId: String((item as unknown as { documentId?: string; id?: string | number }).documentId ?? (item as unknown as { id?: string | number }).id ?? ""),
          };
        });

        if (mounted) setCards(mapped);

        // 🔹 Banner / título via sub-mídia
        const first = arr[0];
        const base = first?.attributes || first;

        const banner = resolveImage(base?.midia?.banner);
        const title = base?.midia?.title;
        const description = (base?.midia as { description?: string } | undefined)?.description;

        if (mounted) {
          if (title) setMidiaTitle(title);
          if (banner) setBannerSrc(banner);
          if (typeof description === "string") setMidiaDescription(description);
        }

        if (!description) {
          const resMidia = await fetch(
            `/api/midias?documentId=${encodeURIComponent(midiaDocId)}`,
            { cache: "no-store" }
          );
          const jsonMidia = await resMidia.json();
          const item = jsonMidia?.data?.[0];
          const attrs = item?.attributes || item;

          if (mounted) {
            setMidiaTitle(attrs?.title || "");
            setBannerSrc(resolveImage(attrs?.banner));
            setMidiaDescription(
              typeof attrs?.description === "string" ? attrs.description : ""
            );
          }
        }
      } catch {
        if (mounted) {
          setCards([]);
          setMidiaTitle("");
          setBannerSrc("");
          setMidiaDescription("");
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, [midiaDocId]);

  // 🔹 Paginação
  const perPage = 4;
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(cards.length / perPage));

  const visible = useMemo(() => {
    const start = (page - 1) * perPage;
    return cards.slice(start, start + perPage);
  }, [cards, page]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="h-20" />

      {/* 🔹 BANNER */}
      {bannerSrc && (
        <section className="w-full">
          <div className="relative w-full h-[180px] sm:h-[220px] md:h-[260px]">
            <Image
              src={bannerSrc}
              alt={midiaTitle || "Banner"}
              fill
              className="object-cover"
              priority
            />
          </div>
        </section>
      )}

      {/* 🔹 HEADER */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
          <h1
            className="font-serif italic font-extrabold text-[2.25rem] md:text-[2.75rem]"
            style={{ color: TITLE }}
          >
            {midiaTitle || "Receitas"}
          </h1>

          {(() => {
            const headerText =
              midiaDescription ||
              cards[0]?.description ||
              "";
            if (isYouTubeUrl(headerText)) {
              const embed = toYouTubeEmbed(headerText);
              return (
                <div className="mt-6 w-full max-w-3xl">
                  <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden">
                    <iframe
                      src={embed}
                      title={midiaTitle || "Vídeo do YouTube"}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      className="absolute inset-0 w-full h-full border-0"
                    />
                  </div>
                </div>
              );
            }
            return (
              <p
                className="mt-3 max-w-xl text-sm md:text-base"
                style={{ color: TEXT }}
              >
                {headerText ||
                  "Escaneie o QR-code e baixe o app Tem mais pra você e aproveite os benefícios."}
              </p>
            );
          })()}
        </div>
      </section>

      {/* 🔹 CONTEÚDO */}
      <main className="bg-white flex-1">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-24">
          <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((c, idx) => (
              <Link
                key={idx}
                href={c.docId ? `/sub-midias/${c.docId}` : "#"}
                className="space-y-3 block group"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl">
                  <Image
                    src={c.image}
                    alt={c.title}
                    fill
                    className="object-cover transition-transform group-hover:scale-[1.02]"
                  />
                </div>
                <div>
                  <h3
                    className="text-base font-semibold leading-snug"
                    style={{ color: TITLE }}
                  >
                    {c.title}
                  </h3>
                  {isYouTubeUrl(c.description) ? (
                    <div className="mt-3">
                      <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden">
                        <iframe
                          src={toYouTubeEmbed(c.description)}
                          title={c.title || "Vídeo do YouTube"}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                          className="absolute inset-0 w-full h-full border-0"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="mt-1">
                      <p
                        className="text-sm leading-relaxed"
                        style={{ color: TEXT, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}
                      >
                        {c.description}
                      </p>
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>

          {/* 🔹 Paginação simples */}
          {page < totalPages && (
            <div className="mt-16 text-center">
              <button
                onClick={() => setPage(page + 1)}
                className="text-sm font-medium text-blue-700 hover:underline"
              >
                próxima &gt;
              </button>
            </div>
          )}
        </div>
      </main>

      <FooterSection />
    </div>
  );
}
