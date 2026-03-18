import CardsCarousel from "./CardsCarousel";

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
type StrapiCard = {
  title?: string;
  url?: string;
  image?: StrapiImage;
};

export default async function InsertCard() {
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

  let cards: { title: string; url: string; imageUrl: string; external: boolean }[] = [];
  try {
    const url = new URL("/api/cards", base);
    url.searchParams.set("populate", "*");
    const res = await fetch(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      cache: "no-store",
    });
    const json = await res.json();
    const dataRaw = json?.data;
    const data: StrapiCard[] = Array.isArray(dataRaw) ? (dataRaw as StrapiCard[]) : [];
    cards = data
      .map((item) => {
        const title = String(item?.title ?? "");
        const link = String(item?.url ?? "");
        const img = item?.image;
        const imgUrl =
          img?.formats?.large?.url ||
          img?.formats?.medium?.url ||
          img?.url ||
          "";
        const absoluteImg = imgUrl
          ? /^https?:\/\//.test(imgUrl)
            ? imgUrl
            : base + imgUrl
          : "";
        const external = /^https?:\/\//.test(link);
        return { title, url: link || "#", imageUrl: absoluteImg || "/banner-dicas-front-site-.png", external };
      })
      .filter((c) => c.title && c.url);
  } catch {
    cards = [];
  }

  if (cards.length === 0) return null;

  return (
    <section className="w-full py-4 md:py-16 bg-white">
      <div className="max-w-7xl mx-auto px-0 md:px-6">
        <CardsCarousel cards={cards} />
      </div>
    </section>
  );
}
