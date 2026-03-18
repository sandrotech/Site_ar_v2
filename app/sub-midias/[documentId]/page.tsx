import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";
import Image from "next/image";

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

type StrapiSubMidia = {
  id?: number | string;
  documentId?: string;
  title?: string;
  description?: string;
  content?: string;
  cover?: StrapiImage;
  banner?: StrapiImage;
  midia?: {
    documentId?: string;
    title?: string;
    description?: string;
    banner?: StrapiImage;
  };
  attributes?: {
    title?: string;
    description?: string;
    content?: string;
    cover?: StrapiImage;
    banner?: StrapiImage;
    midia?: {
      documentId?: string;
      title?: string;
      description?: string;
      banner?: StrapiImage;
    };
  };
};

function env() {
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
  return { base, token };
}

function resolveImage(img?: StrapiImage, base?: string) {
  const url = img?.url || "";
  if (!url) return "";
  return /^https?:\/\//.test(url) ? url : (base || "") + url;
}

async function getMidiaDetails(midiaDocumentId: string) {
  const { base, token } = env();
  if (!base || !token || !midiaDocumentId) return null;

  const url = new URL("/api/midias", base);
  url.searchParams.set("populate", "*");
  url.searchParams.set("filters[documentId][$eq]", midiaDocumentId);

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!res.ok) return null;

  const json = await res.json();
  const item = Array.isArray(json?.data) ? json.data?.[0] : undefined;
  if (!item) return null;

  const attrs = item.attributes || item;
  return {
    banner: resolveImage(attrs.banner, base),
    title: String(attrs.title || ""),
    description: String(attrs.description || "")
  };
}

async function getSubMidiaByDocumentId(documentId: string) {
  const { base, token } = env();
  if (!base) throw new Error("CMS base ausente");
  if (!token) throw new Error("Token ausente");
  const url = new URL("/api/sub-midias", base);
  url.searchParams.set("populate", "*");
  url.searchParams.set("filters[documentId][$eq]", documentId);
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Falha ao buscar sub-mídia");
  const json = await res.json();
  const item: StrapiSubMidia | undefined = Array.isArray(json?.data) ? json.data?.[0] : undefined;
  if (!item) return null;
  const attrs = item.attributes || item;
  const midiaDocId =
    (attrs.midia as { documentId?: string } | undefined)?.documentId || "";

  // Fetch full midia details to ensure we have the banner
  const midiaDetails = midiaDocId ? await getMidiaDetails(midiaDocId) : null;

  const coverAbs = resolveImage(attrs.cover, base);
  const bannerAbs = resolveImage(attrs.banner, base);

  return {
    id: String(item.id ?? ""),
    documentId: String(item.documentId ?? documentId),
    title: String(attrs.title ?? ""),
    description: String(attrs.description ?? ""),
    content: String(attrs.content ?? ""),
    cover: coverAbs,
    banner: bannerAbs,
    midiaDocumentId: String(midiaDocId ?? ""),
    midiaTitle: midiaDetails?.title || String((attrs.midia as { title?: string } | undefined)?.title ?? ""),
    midiaDescription: midiaDetails?.description || String((attrs.midia as { description?: string } | undefined)?.description ?? ""),
    midiaBanner: midiaDetails?.banner || resolveImage((attrs.midia as { banner?: StrapiImage } | undefined)?.banner, base),
  };
}

async function getRelatedSubMidias(midiaDocumentId: string, excludeDocId: string) {
  const { base, token } = env();
  if (!base || !token || !midiaDocumentId) return [];
  const url = new URL("/api/sub-midias", base);
  url.searchParams.set("populate", "*");
  url.searchParams.set("filters[midia][documentId][$eq]", midiaDocumentId);
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!res.ok) return [];
  const json = await res.json();
  const arr: StrapiSubMidia[] = Array.isArray(json?.data) ? json.data : [];
  return arr
    .map((item) => {
      const attrs = item.attributes || item;
      const docId = String(item.documentId ?? "");
      return {
        docId,
        title: String(attrs.title ?? ""),
        image: resolveImage(attrs.cover, base),
      };
    })
    .filter((r) => r.docId && r.docId !== excludeDocId)
    .slice(0, 6);
}

function extractYoutubeId(url: string) {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

function ContentRenderer({ content }: { content: string }) {
  if (!content) return null;

  // Split by any URL
  const parts = content.split(/(https?:\/\/[^\s]+)/g);

  return (
    <div className="whitespace-pre-wrap text-[#0C266E] break-words">
      {parts.map((part, i) => {
        const videoId = extractYoutubeId(part);

        // 1. Se for vídeo do YouTube
        if (videoId) {
          return (
            <div key={i} className="my-6 w-full aspect-video rounded-xl overflow-hidden shadow-lg">
              <iframe
                width="100%"
                height="100%"
                src={`https://www.youtube.com/embed/${videoId}`}
                title="YouTube video player"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          );
        }

        // 2. Se for outro link
        if (part.match(/^https?:\/\//)) {
          return (
            <a
              key={i}
              href={part}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline break-all"
            >
              {part}
            </a>
          );
        }

        // 3. Texto normal
        return <span key={i}>{part}</span>;
      })}
    </div>
  );
}

export default async function Page({ params }: { params: Promise<{ documentId: string }> }) {
  const { documentId } = await params;
  const item = documentId ? await getSubMidiaByDocumentId(documentId) : null;
  const related = item?.midiaDocumentId
    ? await getRelatedSubMidias(item.midiaDocumentId, documentId)
    : [];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="h-20" />

      {/* Display submedia banner with fallback to parent midia banner */}
      {(item?.banner || item?.midiaBanner) && (
        <section className="w-full">
          <div className="relative w-full h-[200px] sm:h-[240px] md:h-[300px]">
            <Image
              src={item.banner || item.midiaBanner || ""}
              alt={item.title || "Banner"}
              fill
              className="object-cover"
              priority
            />
          </div>
        </section>
      )}

      <main className="bg-white flex-1">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10">


          {/* Detalhe da Sub-Mídia (ex: Bolo de Milho) */}
          <div className="mb-12">
            <h2 className="text-4xl md:text-5xl font-extrabold text-[#0C266E] mb-6 leading-tight">
              {item?.title}
            </h2>
            {item?.description && (
              <p className="text-xl text-slate-600 font-medium leading-relaxed mb-8 border-l-[6px] border-[#0C266E] pl-6 py-2 bg-slate-50 rounded-r-lg">
                {item.description}
              </p>
            )}
          </div>

          <div className="prose max-w-none">
            <ContentRenderer content={item?.content || ""} />
          </div>
        </div>

        {related.length > 0 && (
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-20">
            <h2 className="text-lg font-semibold text-[#0C266E] mb-6">
              Veja também
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <a
                  key={r.docId}
                  href={`/sub-midias/${r.docId}`}
                  className="rounded-2xl border bg-white shadow-sm overflow-hidden block hover:shadow-md transition-shadow"
                >
                  <div className="relative aspect-[4/3] w-full">
                    {r.image ? (
                      <Image
                        src={r.image}
                        alt={r.title}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="absolute inset-0 grid place-items-center text-slate-400">
                        Imagem
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <div className="text-sm font-medium text-[#0C266E]">
                      {r.title}
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
      </main>

      <FooterSection />
    </div>
  );
}

