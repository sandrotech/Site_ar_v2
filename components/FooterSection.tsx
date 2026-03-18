// components/FooterSection.tsx
"use client";

import { useMemo } from "react";
import Image from "next/image";
import QrCode from "@/components/QrCode";

type FooterData = {
  branding?: {
    logoUrl: string;
    logoAlt: string;
    width?: number | string;
    height?: number | string;
  };
  sections?: {
    title: string;
    links: { label: string; url: string }[];
  }[];
  paymentInfo?: string;
  contact?: { phone?: string; email?: string };
  social?: Record<string, string>;
  copyright?: string;
};

function resolveFooterUrl(label: string, url: string) {
  const lbl = (label ?? "").toLowerCase().trim();

  if (url && url !== "#") return url;

  if (lbl.includes("transparência") && (lbl.includes("salári") || lbl.includes("salarial"))) {
    return "/transparencia-salarial";
  }

  if (lbl.includes("quem somos") || lbl.includes("institucional")) {
    return "/quem-somos";
  }

  return "#";
}

function splitPhones(rawPhone?: string) {
  const raw = String(rawPhone ?? "").trim();
  if (!raw) return { fixo: "", celular: "" };

  const parts = raw
    .split(/\s*-\s*|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  return { fixo: parts[0] ?? "", celular: parts[1] ?? "" };
}

function toWhatsappHref(brPhone: string) {
  const digits = brPhone.replace(/\D/g, "");
  if (!digits) return "";
  return `https://wa.me/55${digits}`;
}

export default function FooterSection() {
  const footerData: FooterData = {
    branding: {
      logoUrl: "/uploads/logo_navbar-1761673608832.png",
      logoAlt: "Supermercados Cometa",
      width: 180,
      height: 60,
    },
    sections: [
      {
        title: "Institucional",
        links: [
          { label: "Quem somos", url: "/quem-somos" },
          { label: "Clube Tem Mais Pra Você", url: "#" },
          { label: "Trabalhe conosco", url: "#" },
          {
            label: "Relatório de Transparência e Igualdade Salarial",
            url: "/transparencia-salarial",
          },
          { label: "Aviso de Cookies", url: "/Aviso-de-Cookies.pdf" },
          { label: "Aviso de Privacidade", url: "/Aviso-de-Privacidade.pdf" },
        ],
      },
    ],
    paymentInfo:
      "Cartão de crédito, débito, vale alimentação, Pix e dinheiro",
    contact: {
      phone: "85 33046575 - 85 987369342",
      email: "sac@cometasupermercados.com.br",
    },
    social: {
      instagram: "https://www.instagram.com/cometasupermercados/",
      facebook: "https://www.facebook.com/cometasupermercados/",
      linkedin: "https://br.linkedin.com/company/cometasupermercados",
      youtube: "https://www.youtube.com/channel/UCx52qqhAsF_dHRK5CkaTtJg",
    },
    copyright:
      "Copyright ® Cometa Supermercados – Todos os Direitos reservados",
  };

  // ✅ Derivados: sempre calculados, mesmo quando footerData é null
  const sections = footerData?.sections ?? [];
  const paymentInfo = footerData?.paymentInfo ?? "";
  const contact = footerData?.contact;
  const branding = footerData?.branding;
  const copyright = footerData?.copyright ?? "";

  // ✅ Hooks NÃO podem ficar depois de um return condicional
  const phones = useMemo(() => splitPhones(contact?.phone), [contact?.phone]);

  const waHref = useMemo(() => {
    return phones.celular ? toWhatsappHref(phones.celular) : "";
  }, [phones.celular]);

  // ✅ Só agora pode retornar
  return (
    <footer id="footer" className="w-full bg-white pt-10 sm:pt-12">
      {/* BLOCO SUPERIOR */}
      <div className="w-full max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 sm:pb-10">
        <div className="grid grid-cols-1 gap-10 lg:gap-14 sm:grid-cols-[1.15fr_1fr_1.75fr] items-start">
          {/* COLUNA 1 — SEÇÕES */}
          <div className="flex flex-col gap-8">
            {sections.map((section) => (
              <div key={section.title} className="flex flex-col gap-2">
                <h2 className="text-[#0C266E] text-lg lg:text-xl italic font-extrabold">
                  {section.title}
                </h2>

                <nav className="flex flex-col gap-3">
                  {section.links.map((link) => {
                    const toUrl = resolveFooterUrl(link.label, link.url);
                    return (
                      <a
                        key={`${section.title}-${link.label}`}
                        href={toUrl}
                        className="text-sm sm:text-[15px] lg:text-base text-[#1f1f1f] hover:text-[#0C266E] hover:underline transition-colors w-fit"
                      >
                        {link.label}
                      </a>
                    );
                  })}
                </nav>
              </div>
            ))}
          </div>

          {/* COLUNA 2 — FORMAS DE PAGAMENTO */}
          <div className="flex flex-col gap-3">
            <h2 className="text-[#0C266E] text-lg lg:text-xl italic font-extrabold">
              Formas de pagamento
            </h2>
            <p className="text-sm sm:text-[15px] lg:text-base text-[#1f1f1f] leading-relaxed max-w-prose">
              {paymentInfo}
            </p>
          </div>

          {/* COLUNA 3 — DIREITA */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 items-start">
            {/* ESQUERDA: Atendimento + logo Cometa */}
            <div className="flex flex-col">
              <div className="text-[#0C266E] leading-relaxed">
                <h2 className="text-[#0C266E] text-lg lg:text-xl italic font-extrabold whitespace-nowrap">
                  Atendimento ao Cliente
                </h2>

                {phones.fixo ? (
                  <p className="mt-2 text-sm sm:text-[15px] lg:text-base text-black">{phones.fixo}</p>
                ) : null}

                {phones.celular ? (
                  waHref ? (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block underline text-sm sm:text-[15px] lg:text-base text-black"
                      aria-label="WhatsApp"
                    >
                      {phones.celular} (WhatsApp)
                    </a>
                  ) : (
                    <p className="mt-1 text-sm sm:text-[15px] lg:text-base text-black">
                      {phones.celular} (WhatsApp)
                    </p>
                  )
                ) : null}

                {contact?.email ? (
                  <a
                    className="mt-1 block underline text-sm sm:text-[15px] lg:text-base break-all text-black"
                    href={`mailto:${contact.email}`}
                  >
                    {contact.email}
                  </a>
                ) : null}
              </div>

              {branding?.logoUrl ? (
                <div className="mt-2 sm:mt-3 lg:mt-4 flex justify-center sm:justify-start">

                  <Image
                    src={branding.logoUrl}
                    alt={branding.logoAlt || "Logo"}
                    width={
                      typeof branding.width === "string"
                        ? Number(branding.width)
                        : branding.width ?? 220
                    }
                    height={
                      typeof branding.height === "string"
                        ? Number(branding.height)
                        : branding.height ?? 80
                    }
                    className="h-auto w-auto max-w-[240px]"
                    sizes="(max-width: 640px) 220px, (max-width: 1024px) 240px, 260px"
                    unoptimized
                  />
                </div>
              ) : null}
            </div>

            {/* DIREITA: subir o bloco do clube */}
            <div className="flex flex-col items-center sm:items-end text-center sm:text-right sm:-mt-6 lg:-mt-8">
              <QrCode />
            </div>

          </div>
        </div>
      </div>

      {/* FAIXA INFERIOR */}
      <div className="w-full bg-[#0053A9] text-white py-3 sm:py-4 px-4 text-xs sm:text-sm lg:text-base font-medium leading-relaxed flex items-center justify-center">
        <span className="text-center">{copyright}</span>
      </div>
    </footer>
  );
}
