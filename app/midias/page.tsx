"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";


const TITLE = "#0C266E";
const TEXT = "#5C6882";

type Card = {
  image: string;
  title: string;
  description: string;
  link?: string;
  docId?: string;
  externalUrl?: string;
};
type ImgFormats = { large?: { url?: string }; medium?: { url?: string } };
type ImgObj = { url?: string; formats?: ImgFormats };
type SubMidiaAttrs = {
  documentId?: string;
  title?: string;
  description?: string;
  content?: string;
  cover?: ImgObj;
  midia?: { title?: string; documentId?: string };
  publishedAt?: string;
};
type SubMidiaItem = { id?: number; attributes?: SubMidiaAttrs } & SubMidiaAttrs;

type MidiaAttrs = {
  documentId?: string;
  title?: string;
};
type MidiaItem = { id?: number; attributes?: MidiaAttrs } & MidiaAttrs;

export default function MidiasPage() {
  const [cards, setCards] = useState<Card[]>([]);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);

  // Filter states
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("desc");

  // Options state
  const [midiaOptions, setMidiaOptions] = useState<MidiaItem[]>([]);

  // Fetch midia options (categories)
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/midias-list", { cache: "no-store" });
        const json = await res.json();
        const arr: MidiaItem[] = Array.isArray(json?.data) ? json.data : [];
        setMidiaOptions(arr);
      } catch (err) {
        console.error("Failed to fetch midias list", err);
      }
    })();
  }, []);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // Reset page on new search
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [category, sort]);

  useEffect(() => {
    let mounted = true;
    const host = process.env.NEXT_PUBLIC_CMS_BASE_URL || "";
    (async () => {
      try {
        const queryParams = new URLSearchParams({
          page: String(page),
          search: debouncedSearch,
          category,
          sort
        });

        const res = await fetch(`/api/sub-midias-feed?${queryParams.toString()}`, { cache: "no-store" });
        const json = await res.json();
        const arr: SubMidiaItem[] = Array.isArray(json?.data) ? json.data : [];
        const mapped: Card[] = arr.map((item) => {
          const attrs = (item?.attributes as SubMidiaAttrs) || item;
          const url = attrs?.cover?.url || "";
          const src = url && /^https?:\/\//.test(url) ? url : (url ? host + url : "");
          const link = attrs?.documentId ? `/sub-midias/${attrs.documentId}` : undefined;
          return {
            image: src || "/banner-dicas-front-site-.png",
            title: attrs?.title || "",
            description: attrs?.description || "",
            link,
          };
        });
        if (mounted) {
          setCards(mapped);
          const meta = json?.meta?.pagination || {};
          setPageCount(Number(meta?.pageCount || 1));
        }
      } catch {
        if (mounted) {
          setCards([]);
          setPageCount(1);
        }
      }
    })();
    return () => { mounted = false; };
  }, [page, debouncedSearch, category, sort]);

  const go = (p: number) => setPage(Math.min(Math.max(1, p), pageCount));

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <div className="bg-white pt-24 md:pt-28 flex-1" style={{ color: TEXT }}>
        <section className="w-full bg-white/80 border-b">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
            <h1 className="italic font-extrabold leading-tight text-[2rem] sm:text-[2.5rem] md:text-[3rem]" style={{ color: TITLE }}>
              Bem-vindo ao nosso Blog
            </h1>
            <p className="mt-2 max-w-3xl" style={{ color: TEXT }}>
              Acompanhe nossas dicas, novidades e eventos.
            </p>
          </div>
        </section>

        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-10">

          {/* Toolbar: Título + Filtros */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-6">
            <h2 className="text-2xl font-bold" style={{ color: TITLE }}>Últimas postagens</h2>

            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              {/* Pesquisar */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Pesquisar..."
                  className="w-full sm:w-64 px-4 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-900 text-sm transition-all"
                  style={{ color: TEXT, borderColor: "#E2E8F0" }}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              {/* Categoria */}
              <select
                className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-900 bg-white text-sm cursor-pointer"
                style={{ color: TEXT, borderColor: "#E2E8F0" }}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">Todas as categorias</option>
                {midiaOptions.map((midia, idx) => {
                  const attrs = (midia.attributes as MidiaAttrs) || midia;
                  const title = attrs.title || "";
                  return title ? (
                    <option key={idx} value={title}>
                      {title}
                    </option>
                  ) : null;
                })}
              </select>

              {/* Ordenar */}
              <select
                className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-900 bg-white text-sm cursor-pointer"
                style={{ color: TEXT, borderColor: "#E2E8F0" }}
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="desc">Mais recentes</option>
                <option value="asc">Mais antigas</option>
              </select>
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((c, idx) => (
              c.link ? (
                <Link
                  key={idx}
                  href={c.link}
                  className="rounded-2xl border bg-white shadow-sm overflow-hidden block hover:shadow-md transition-shadow"
                >
                  <div className="relative aspect-square w-full bg-blue-600">
                    {c.image ? (
                      <Image src={c.image} alt={c.title} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover" />
                    ) : (
                      <div className="absolute inset-0 grid place-items-center text-white/80">
                        <span>Imagem</span>
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <h3 className="text-lg font-semibold" style={{ color: TITLE }}>{c.title}</h3>
                    <p className="mt-1 text-sm" style={{ color: TEXT }}>{c.description}</p>
                    <div className="mt-2">
                      <span className="text-sm font-medium text-blue-700 hover:text-blue-600">Ler mais...</span>
                    </div>
                  </div>
                </Link>
              ) : (
                <div
                  key={idx}
                  className="rounded-2xl border bg-white shadow-sm overflow-hidden block cursor-default select-none"
                >
                  <div className="relative aspect-square w-full bg-blue-600">
                    {c.image ? (
                      <Image src={c.image} alt={c.title} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover" />
                    ) : (
                      <div className="absolute inset-0 grid place-items-center text-white/80">
                        <span>Imagem</span>
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <h3 className="text-lg font-semibold" style={{ color: TITLE }}>{c.title}</h3>
                    <p className="mt-1 text-sm" style={{ color: TEXT }}>{c.description}</p>
                    <div className="mt-2">
                      <span className="text-sm font-medium text-blue-700">Ler mais...</span>
                    </div>
                  </div>
                </div>
              )
            ))}
          </div>

          {cards.length === 0 && (
            <div className="rounded-2xl border bg-white p-8 text-center" style={{ color: TEXT }}>
              Nenhum conteúdo disponível no momento.
            </div>
          )}

          {cards.length > 0 && (
            <div className="flex items-center justify-center gap-3">
              <button onClick={() => go(page - 1)} className="text-blue-700 hover:text-blue-600" aria-label="Página anterior">‹</button>
              {Array.from({ length: pageCount }).map((_, i) => (
                <button key={i} onClick={() => go(i + 1)} className={`w-6 h-6 text-sm rounded ${page === i + 1 ? "text-blue-700 font-semibold" : "text-blue-900 hover:text-blue-600"}`}>
                  {i + 1}
                </button>
              ))}
              <button onClick={() => go(page + 1)} className="text-blue-700 hover:text-blue-600" aria-label="Próxima página">›</button>
            </div>
          )}
        </main>

        <div className="h-16" />
      </div>

      <FooterSection />
    </div>
  );
}
