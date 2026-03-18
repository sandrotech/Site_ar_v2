"use client";

import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";
import Image from "next/image";
import { useEffect, useState, useRef, useCallback } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import { FaWhatsapp } from "react-icons/fa";
import { AnimatePresence, motion } from "framer-motion";
import type { Encarte as BaseEncarte } from "@/data/encartes";
import { lojas as LOJAS } from "@/types/lojas.types";

const COLOR_TITLE = "#0C266E";
const COLOR_TEXT = "#5C6882";

type Encarte = BaseEncarte;

// ===== PDF.js types =====
type PdfViewport = { width: number; height: number };
type PdfPage = {
  getViewport: (opts: { scale: number }) => PdfViewport;
  render: (opts: {
    canvasContext: CanvasRenderingContext2D;
    viewport: PdfViewport;
  }) => { promise: Promise<void>; cancel: () => void };
};
type PdfDoc = { numPages: number; getPage: (n: number) => Promise<PdfPage> };
type PdfJsLib = {
  GlobalWorkerOptions: { workerSrc: string };
  getDocument: (src: { data: ArrayBuffer }) => { promise: Promise<PdfDoc> };
};

declare global {
  interface Window {
    pdfjsLib?: PdfJsLib;
  }
}

// ===== Load PDF.js =====
async function ensurePdfJs(): Promise<PdfJsLib> {
  if (typeof window !== "undefined" && window.pdfjsLib) {
    return window.pdfjsLib;
  }

  const script = document.createElement("script");
  script.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";

  await new Promise<void>((res) => {
    script.onload = () => res();
    document.body.appendChild(script);
  });

  return window.pdfjsLib as PdfJsLib;
}

// ===== CMS types =====
type StrapiImageFormat = { url?: string };
type StrapiImage = {
  url?: string;
  formats?: {
    large?: StrapiImageFormat;
    medium?: StrapiImageFormat;
    small?: StrapiImageFormat;
  };
};
type StrapiFile = { url?: string };
type StrapiEncarte = {
  id: number | string;
  name?: string;
  description?: string;
  pdf?: StrapiFile;
  cover?: StrapiImage;
  createdAt?: string;
  updatedAt?: string;
};

export default function EncartesPage() {
  const [list, setList] = useState<Encarte[]>([]);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [numPages, setNumPages] = useState(0);

  const docRef = useRef<PdfDoc | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderTaskRef = useRef<{ cancel: () => void } | null>(null);
  const [rendering, setRendering] = useState(false);
  const [pdfAspectRatio, setPdfAspectRatio] = useState<number | null>(null);

  // ===== Load encartes =====
  useEffect(() => {
    fetch("/api/encartes")
      .then((res) => res.json())
      .then((json) => {
        const host = process.env.NEXT_PUBLIC_CMS_BASE_URL || "";
        const arr = Array.isArray(json?.data) ? json.data : [];

        const mapped: Encarte[] = arr.map((item: StrapiEncarte) => {
          const cover = item.cover ?? {};
          const formats = cover.formats ?? {};
          const imagePath =
            formats.medium?.url ||
            formats.large?.url ||
            formats.small?.url ||
            cover.url ||
            "";

          const pdfPath = item.pdf?.url || "";

          return {
            id: String(item.id),
            titulo: item.name || "",
            descricao: item.description || "",
            imagem: imagePath ? host + imagePath : "",
            pdf: pdfPath
              ? `/api/proxy-file?url=${encodeURIComponent(
                /^https?:\/\//.test(pdfPath) ? pdfPath : host + pdfPath
              )}`
              : "",
            validadeDe: item.createdAt || "",
            validadeAte: item.updatedAt || "",
            lojas: undefined,
          };
        });

        setList(mapped);
      })
      .catch(() => setList([]));
  }, []);

  // ===== Render page =====
  const renderCurrentPage = useCallback(async () => {
    const doc = docRef.current;
    const canvas = canvasRef.current;
    if (!doc || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (renderTaskRef.current) {
      try {
        renderTaskRef.current.cancel();
      } catch { }
    }

    setRendering(true);

    try {
      const p = await doc.getPage(page);
      const base = p.getViewport({ scale: 1 });

      setPdfAspectRatio(base.width / base.height);

      const scale = Math.min(window.innerWidth * 2, 1600) / base.width;
      const viewport = p.getViewport({ scale });

      canvas.width = viewport.width;
      canvas.height = viewport.height;

      const task = p.render({ canvasContext: ctx, viewport });
      renderTaskRef.current = task;

      await task.promise;
    } finally {
      setRendering(false);
    }
  }, [page]);

  // ===== Load PDF (ArrayBuffer ONLY) =====
  useEffect(() => {
    if (!viewerOpen || !pdfUrl) return;

    let cancelled = false;
    setIsLoading(true);
    setNumPages(0);

    (async () => {
      try {
        const pdfjsLib = await ensurePdfJs();
        pdfjsLib.GlobalWorkerOptions.workerSrc =
          "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

        const res = await fetch(pdfUrl);
        const buffer = await res.arrayBuffer();

        const task = pdfjsLib.getDocument({ data: buffer });
        const doc = await task.promise;

        if (cancelled) return;

        docRef.current = doc;
        setNumPages(doc.numPages);
        setPage(1);
      } catch (err) {
        console.error("Erro ao carregar PDF", err);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      docRef.current = null;
    };
  }, [viewerOpen, pdfUrl]);

  useEffect(() => {
    if (docRef.current && viewerOpen && numPages > 0) {
      renderCurrentPage();
    }
  }, [page, numPages, viewerOpen, renderCurrentPage]);

  const visibleList = list.filter((e) => e.pdf);
  const sortedList = [...visibleList].sort((a, b) => {
    const ad = new Date(a.validadeAte || 0).getTime();
    const bd = new Date(b.validadeAte || 0).getTime();
    return bd - ad;
  });

  return (
    <>
      <Navbar />

      <div className="bg-white pt-20 sm:pt-24">
        <main className="mx-auto max-w-7xl px-4 py-8 sm:py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-10 text-center sm:text-left">
            <h1
              className="italic font-extrabold leading-tight text-3xl sm:text-4xl md:text-5xl"
              style={{ color: COLOR_TITLE }}
            >
              Confira nossas ofertas
            </h1>
            <p className="mt-3 mx-auto sm:mx-0 max-w-3xl text-sm sm:text-base" style={{ color: COLOR_TEXT }}>
              Veja os encartes atualizados e ofertas vigentes em nossas lojas.
            </p>
          </div>
          <div className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {sortedList.map((e) => (
              <article
                key={e.id}
                className="rounded-2xl border bg-white shadow-sm overflow-hidden flex flex-col"
              >
                {/* ❌ SEM <a> ❌ */}
                <button
                  type="button"
                  onClick={() => {
                    setPdfUrl(e.pdf);
                    setViewerOpen(true);
                  }}
                  className="relative aspect-[2/3] w-full bg-gray-50 group"
                >
                  <Image
                    src={e.imagem}
                    alt={e.titulo}
                    fill
                    className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                  {/* Overlay icon for mobile hint */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/10">
                    <div className="bg-white/90 p-3 rounded-full shadow-lg backdrop-blur-sm">
                      <span className="sr-only">Ver encarte</span>
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-[#0C266E]"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></svg>
                    </div>
                  </div>
                </button>

                <div className="p-4 sm:p-5 flex-1 flex flex-col">
                  <h3
                    className="text-lg font-bold leading-tight"
                    style={{ color: COLOR_TITLE }}
                  >
                    {e.titulo}
                  </h3>

                  <p className="text-sm mt-2 leading-relaxed" style={{ color: COLOR_TEXT }}>
                    {e.descricao || "Válido para todas as lojas"}
                  </p>

                  <button
                    onClick={() => {
                      setPdfUrl(e.pdf);
                      setViewerOpen(true);
                    }}
                    className="mt-4 w-full py-2.5 rounded-xl border border-blue-100 bg-blue-50 text-[#0C266E] font-semibold text-sm hover:bg-blue-100 transition-colors sm:hidden"
                  >
                    Ver Encarte
                  </button>
                </div>
              </article>
            ))}
          </div>

          <a
            href="https://api.whatsapp.com/send/?app_absent=0&phone=5585982075102"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Faça seu cadastro pelo WhatsApp"
            className="mt-10 block w-full rounded-2xl bg-gradient-to-r from-[#2D7BFF] to-[#0C66EE] px-4 sm:px-6 lg:px-8 py-4 sm:py-6 text-white shadow-lg shadow-blue-500/20 transition-all hover:scale-[1.01] active:scale-[0.99]"
          >
            <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <p className="text-center font-bold text-sm sm:text-base lg:text-lg tracking-wide">
                Receba nossas ofertas pelo WhatsApp. Clique aqui e faça o seu cadastro
              </p>
              <div
                className="group inline-flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-full ring-2 ring-white/30 bg-green-500 shadow-md"
              >
                <FaWhatsapp className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
            </div>
          </a>
        </main>
      </div>

      <FooterSection />

      {/* ===== MODAL PDF (Glassmorphism & Info) ===== */}
      <AnimatePresence>
        {viewerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col bg-black/60 backdrop-blur-md"
            onClick={() => setViewerOpen(false)}
          >
            {/* Header (Info & Close) */}
            <div
              className="flex-none flex items-start justify-between gap-4 px-4 py-3 bg-white/90 backdrop-blur-xl z-50 shadow-sm mx-2 mt-2 rounded-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-col flex-1 min-w-0">
                <h3
                  className="text-sm sm:text-base font-bold leading-tight text-[#0C266E] break-words"
                >
                  {list.find(item => item.pdf === pdfUrl)?.titulo || "Visualização"}
                </h3>
                <p className="text-xs text-gray-500 mt-1 leading-normal break-words">
                  {list.find(item => item.pdf === pdfUrl)?.descricao || "Confira as ofertas"}
                </p>
              </div>
              <button
                onClick={() => setViewerOpen(false)}
                className="flex-none p-2 -mr-1 rounded-full hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-900"
                aria-label="Fechar"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Main Content (Transparent Zoom Area) */}
            <div
              className="flex-1 relative overflow-hidden flex items-center justify-center bg-transparent"
              onClick={(e) => e.stopPropagation()}
            >
              <AnimatePresence mode="wait">
                {(isLoading || rendering) && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex items-center justify-center z-40"
                  >
                    <div className="bg-white/90 backdrop-blur-md p-4 rounded-full shadow-lg">
                      <div className="w-8 h-8 rounded-full border-2 border-gray-200 border-t-[#0C266E] animate-spin" />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <TransformWrapper
                initialScale={1}
                minScale={0.5}
                maxScale={8}
                centerOnInit
                wheel={{ step: 0.2 }}
                pinch={{ step: 5 }}
              >
                {({ zoomIn, zoomOut, resetTransform }) => (
                  <TransformComponent
                    wrapperClass="!w-full !h-full"
                    contentClass="!w-full !h-full flex items-center justify-center"
                  >
                    {/* Animate the canvas container on page change */}
                    <motion.div
                      key={page}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="relative shadow-2xl"
                    >
                      <canvas
                        ref={canvasRef}
                        className="max-w-full max-h-[80vh] object-contain block select-none touch-none"
                      />
                    </motion.div>
                  </TransformComponent>
                )}
              </TransformWrapper>
            </div>

            {/* Footer Controls (Floating & Glassy) */}
            <div
              className="flex-none pb-safe px-4 py-4 z-50 pointer-events-none"
            >
              <div
                className="flex items-center justify-center gap-6 sm:gap-10 max-w-sm mx-auto w-full bg-white/90 backdrop-blur-xl shadow-lg rounded-2xl p-2 pointer-events-auto mb-4"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1 || isLoading}
                  className="p-3 rounded-xl hover:bg-gray-100 disabled:opacity-30 disabled:pointer-events-none transition-all active:scale-95 text-[#0C266E]"
                  aria-label="Página anterior"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>

                <div className="flex flex-col items-center min-w-[60px]">
                  <span className="text-sm font-bold text-[#0C266E]">
                    {numPages > 0 ? `${page} / ${numPages}` : "--"}
                  </span>
                </div>

                <button
                  onClick={() => setPage((p) => Math.min(numPages, p + 1))}
                  disabled={page >= numPages || isLoading}
                  className="p-3 rounded-xl hover:bg-gray-100 disabled:opacity-30 disabled:pointer-events-none transition-all active:scale-95 text-[#0C266E]"
                  aria-label="Próxima página"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
