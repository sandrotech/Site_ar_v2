// app/page.tsx
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import InsertCard from "@/components/InsertCard";
import EncartesSection from "@/components/EncartesSection";
import AppSection from "@/components/AppSection";
import PartnersSection from "@/components/PartnersSection";
import EventsSection from "@/components/EventsSection";
import MapaCometa from "@/components/MapaCometa";
import FooterSection from "@/components/FooterSection";

type StrapiImage = {
  url?: string;
};

type StrapiPartnerAttrs = {
  name?: string;
  list?: string;
  link?: string;
  banner?: {
    data?: { attributes: StrapiImage };
    url?: string;
  };
  banner_mobile?: {
    data?: { attributes: StrapiImage };
    url?: string;
  };
};

type StrapiPartner = {
  id: number;
  attributes?: StrapiPartnerAttrs;
} & StrapiPartnerAttrs;

async function getPartners() {
  const token = process.env.ENCARTES_API_TOKEN;
  const baseUrl = process.env.NEXT_PUBLIC_CMS_BASE_URL;

  try {
    const res = await fetch(`${baseUrl}/api/parceiros?populate=*`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      console.error(`Failed to fetch partners: ${res.status}`);
      return { primeira: [], segunda: [] };
    }

    const json = await res.json();
    const getUrl = (url?: string) => {
      if (!url) return "";
      if (url.startsWith("http")) return url;
      return `${baseUrl}${url}`;
    };

    const items = Array.isArray(json) ? json : (json.data || []);

    const processed = items.map((item: StrapiPartner) => {
      const attrs = item.attributes || item;
      const banner = attrs.banner?.data?.attributes || attrs.banner || {};
      const bannerMobile = attrs.banner_mobile?.data?.attributes || attrs.banner_mobile || {};

      return {
        id: item.id,
        alt: attrs.name || "Parceiro Cometa",
        desktopUrl: getUrl(banner.url),
        mobileUrl: getUrl(bannerMobile.url),
        list: attrs.list,
        link: attrs.link
      };
    });

    return {
      primeira: processed.filter((p: { list?: string }) => p.list === "Primeira"),
      segunda: processed.filter((p: { list?: string }) => p.list === "Segunda"),
    };
  } catch (error) {
    console.error("Error fetching partners:", error);
    return { primeira: [], segunda: [] };
  }
}

export default async function Home() {
  const { primeira, segunda } = await getPartners();

  return (
    <main className="min-h-screen flex flex-col">
      <Navbar />
      <div className="h-20" />
      <div className="flex-1">
        <HeroSection />

        {/* Seções da Home */}
        <InsertCard />
        <EncartesSection />
        <AppSection />
        <PartnersSection primeiraColuna={primeira} segundaColuna={segunda} />
        <EventsSection />
        <MapaCometa />
      </div>
      <FooterSection />
    </main>
  );
}
