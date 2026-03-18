"use client";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";
import { FileText, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useRef, useState, useCallback } from "react";

const COLOR_TITLE = "#0C266E";

type ReportItem = { label: string; href: string };
type StrapiFile = { url?: string };
type StrapiReport = { title?: string; file?: StrapiFile };

// Tipos do PDF.js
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
  getDocument: (
    src: string | { data: ArrayBuffer }
  ) => { promise: Promise<PdfDoc> };
};

// Carrega PDF.js via CDN
async function ensurePdfJs(): Promise<PdfJsLib> {
  if (
    typeof window !== "undefined" &&
    (window as unknown as { pdfjsLib?: PdfJsLib }).pdfjsLib
  ) {
    return (window as unknown as { pdfjsLib: PdfJsLib }).pdfjsLib;
  }

  const s1 = document.createElement("script");
  s1.src =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
  const s2 = document.createElement("script");
  s2.src =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

  await new Promise<void>((res) => {
    s1.onload = () => res();
    document.body.appendChild(s1);
  });

  await new Promise<void>((res) => {
    s2.onload = () => res();
    document.body.appendChild(s2);
  });

  return (window as unknown as { pdfjsLib: PdfJsLib }).pdfjsLib;
}

export default function TransparenciaSalarialPage() {
  const [viewerOpen, setViewerOpen] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [maxPages, setMaxPages] = useState<number>(1);
  const [rendering, setRendering] = useState(false);
  const [docReady, setDocReady] = useState(false);
  const [reports, setReports] = useState<ReportItem[]>([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const offscreenRef = useRef<OffscreenCanvas | null>(null);
  const lowTaskRef = useRef<{ cancel: () => void } | null>(null);
  const highTaskRef = useRef<{ cancel: () => void } | null>(null);
  const docRef = useRef<PdfDoc | null>(null);
  const closedByBack = useRef(false);

  // Handle mobile back button
  useEffect(() => {
    if (viewerOpen) {
      closedByBack.current = false;
      window.history.pushState({ modalOpen: true }, "", window.location.href);

      const handlePopState = () => {
        closedByBack.current = true;
        setViewerOpen(false);
      };

      window.addEventListener("popstate", handlePopState);

      return () => {
        window.removeEventListener("popstate", handlePopState);
        if (!closedByBack.current) {
          window.history.back();
        }
      };
    }
  }, [viewerOpen]);

  // Teclas de atalho (ESC, setas)
  useEffect(() => {
    if (viewerOpen) {
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") setViewerOpen(false);
        if (e.key === "ArrowLeft")
          setPage((p) => Math.max(1, p - 1));
        if (e.key === "ArrowRight")
          setPage((p) => Math.min(maxPages, p + 1));
      };
      document.addEventListener("keydown", onKey);
      document.body.style.overflow = "hidden";
      return () => {
        document.removeEventListener("keydown", onKey);
        document.body.style.overflow = "";
      };
    }
  }, [viewerOpen, maxPages]);

  // Renderiza a página atual no canvas
  const renderCurrentPage = useCallback(async () => {
    const doc = docRef.current;
    const canvas = canvasRef.current;
    if (!doc || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (lowTaskRef.current) {
      try {
        lowTaskRef.current.cancel();
      } catch { }
      lowTaskRef.current = null;
    }
    if (highTaskRef.current) {
      try {
        highTaskRef.current.cancel();
      } catch { }
      highTaskRef.current = null;
    }

    setRendering(true);

    const p = await doc.getPage(page);
    const base = p.getViewport({ scale: 1 });
    const parent = canvas.parentElement;
    const containerWidth = parent?.clientWidth ?? window.innerWidth;
    const fitScale = containerWidth / base.width;

    const lowScale = Math.max(0.5, Math.min(1, fitScale));
    const vLow = p.getViewport({ scale: lowScale });

    canvas.width = Math.floor(vLow.width);
    canvas.height = Math.floor(vLow.height);

    const lowTask = p.render({ canvasContext: ctx, viewport: vLow });
    lowTaskRef.current = lowTask;

    const vHigh = p.getViewport({
      scale: Math.max(0.8, Math.min(2, fitScale)),
    });
    const canUseOffscreen = typeof OffscreenCanvas !== "undefined";

    if (canUseOffscreen) {
      const off =
        offscreenRef.current ||
        new OffscreenCanvas(
          Math.floor(vHigh.width),
          Math.floor(vHigh.height)
        );
      off.width = Math.floor(vHigh.width);
      off.height = Math.floor(vHigh.height);
      offscreenRef.current = off;

      const offCtx = off.getContext("2d");
      if (offCtx) {
        const highTask = p.render({
          canvasContext: offCtx as unknown as CanvasRenderingContext2D,
          viewport: vHigh,
        });
        highTaskRef.current = highTask;

        await Promise.all([lowTask.promise, highTask.promise]);

        canvas.width = Math.floor(vHigh.width);
        canvas.height = Math.floor(vHigh.height);
        ctx.drawImage(off as unknown as CanvasImageSource, 0, 0);

        highTaskRef.current = null;
        lowTaskRef.current = null;
        setRendering(false);
        return;
      }
    }

    await lowTask.promise;
    canvas.width = Math.floor(vHigh.width);
    canvas.height = Math.floor(vHigh.height);
    await p.render({ canvasContext: ctx, viewport: vHigh }).promise;
    setRendering(false);
  }, [page]);

  // Carrega o PDF quando abrir o viewer
  useEffect(() => {
    if (!viewerOpen || !pdfUrl) return;

    let cancelled = false;
    setDocReady(false);

    (async () => {
      const pdfjsLib = await ensurePdfJs();
      pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

      const doc = await pdfjsLib.getDocument(pdfUrl).promise;
      if (cancelled) return;

      docRef.current = doc;
      setMaxPages(doc.numPages || 1);
      setPage(1);
      setDocReady(true);
    })();

    return () => {
      cancelled = true;
      docRef.current = null;
    };
  }, [viewerOpen, pdfUrl]);

  // Renderiza sempre que o PDF estiver pronto e a página mudar
  useEffect(() => {
    if (!viewerOpen || !docReady) return;
    void renderCurrentPage();
  }, [viewerOpen, docReady, renderCurrentPage]);

  function openPdfViewer(url: string) {
    setPdfUrl(url);
    setViewerOpen(true);
  }

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/transparencia", { cache: "no-store" });
        const json = await res.json();
        const host = process.env.NEXT_PUBLIC_CMS_BASE_URL || "";
        const arr: StrapiReport[] = Array.isArray(json?.data) ? json.data : [];
        const mapped: ReportItem[] = arr
          .map((item) => {
            const title = String(item?.title ?? "");
            const fileUrl = String(item?.file?.url ?? "");
            const href = fileUrl ? host + fileUrl : "";
            return title && href ? { label: title, href } : null;
          })
          .filter((x): x is ReportItem => !!x);
        setReports(mapped);
      } catch {
        setReports([]);
      }
    })();
  }, []);

  return (
    <main className="min-h-screen flex flex-col">
      <Navbar />
      <div className="h-20" />

      <div className="flex-1">
        <section className="w-full bg-white px-6 max-w-7xl mx-auto py-10 lg:py-14">
          <div className="grid grid-cols-1 gap-10 items-start">
            <div>
              <h1
                className="font-serif italic font-extrabold leading-tight text-[2rem] md:text-[2.75rem]"
                style={{ color: COLOR_TITLE }}
              >
                Relatório de Transparência e Igualdade Salarial
              </h1>

              <div className="mt-8 flex flex-col gap-4">
                {reports.map((r) => (
                  <a
                    key={r.label}
                    href={r.href}
                    onClick={(ev) => {
                      ev.preventDefault();
                      openPdfViewer(r.href);
                    }}
                    className="group flex items-start gap-3 text-[15px] lg:text-base text-[#2D3B73] hover:text-[#0C266E]"
                  >
                    <span className="inline-flex items-center justify-center rounded-md border border-slate-300 bg-white text-[#0C266E] w-9 h-9">
                      <FileText className="w-4 h-4" />
                    </span>
                    <span className="hover:underline leading-relaxed">
                      {r.label}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

      </div>
      <FooterSection />

      {viewerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center"
          onClick={() => setViewerOpen(false)}
        >
          <button
            onClick={() => setViewerOpen(false)}
            className="absolute top-6 right-6 z-50 inline-flex items-center justify-center w-11 h-11 rounded-full bg-white/90 text-[#0C266E] border border-slate-200 shadow-sm hover:bg-white transition"
            aria-label="Fechar visualização"
            title="Fechar visualização"
          >
            <X className="w-5 h-5" />
          </button>
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-6xl h-[85vh] overflow-visible"
          >

            <div className="w-full h-full overflow-auto no-scrollbar grid place-items-center p-0">
              <div className="relative w-full">
                <canvas ref={canvasRef} className="w-full h-auto" />
                {rendering && (
                  <div className="absolute inset-0 grid place-items-center">
                    <div className="rounded-md bg-black/60 text-white text-sm px-3 py-1">
                      Carregando…
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="absolute bottom-4 left-0 right-0 flex items-center justify-center gap-3">
              <button
                onClick={() =>
                  setPage((p) => Math.max(1, p - 1))
                }
                className={`inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#0C266E] text-white shadow-lg ring-1 ring-[#0C266E]/70 ${page <= 1
                  ? "opacity-40 cursor-not-allowed"
                  : "hover:bg-[#2D7BFF]"
                  }`}
                aria-label="Página anterior"
                disabled={page <= 1}
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              <span className="px-3 py-1 rounded-full bg-white text-[#0C266E] text-sm font-semibold ring-1 ring-slate-200 shadow-sm">
                Página {page} / {maxPages}
              </span>

              <button
                onClick={() =>
                  setPage((p) => Math.min(maxPages, p + 1))
                }
                className={`inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#0C266E] text-white shadow-lg ring-1 ring-[#0C266E]/70 ${page >= maxPages
                  ? "opacity-40 cursor-not-allowed"
                  : "hover:bg-[#2D7BFF]"
                  }`}
                aria-label="Próxima página"
                disabled={page >= maxPages}
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
