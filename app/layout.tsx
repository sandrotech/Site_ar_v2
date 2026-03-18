import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Cometa Supermercados",
  description: "Sua rede de supermercados favorita",
  metadataBase: new URL("https://cometasupermercados.com.br"),
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/logo.png", type: "image/png" }
    ],
    apple: [
      { url: "/logo.png" }
    ],
  },
  openGraph: {
    title: "Cometa Supermercados",
    description: "Sua rede de supermercados favorita",
    url: "https://cometasupermercados.com.br",
    siteName: "Cometa Supermercados",
    images: [
      {
        url: "https://cometasupermercados.com.br/logo.png",
        width: 800,
        height: 600,
        alt: "Cometa Supermercados Logo",
      },
    ],
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Cometa Supermercados",
    description: "Sua rede de supermercados favorita",
    images: ["https://cometasupermercados.com.br/logo.png"],
  },
};
import "./globals.css";
import CookieConsent from "@/components/CookieConsent";

import Script from "next/script";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />
        {process.env.NEXT_PUBLIC_CMS_BASE_URL && (
          <>
            <link
              rel="preconnect"
              href={process.env.NEXT_PUBLIC_CMS_BASE_URL}
            />
            <link
              rel="dns-prefetch"
              href={process.env.NEXT_PUBLIC_CMS_BASE_URL}
            />
          </>
        )}
      </head>
      <body className="antialiased bg-slate-50">
        {children}


        <Script
          async
          src={`${process.env.NEXT_PUBLIC_ANALYTICS_URL}/script.js`}
          data-website-id={process.env.NEXT_PUBLIC_ANALYTICS_ID}
        />
        {/* Google Analytics */}
        <Script
          id="google-analytics-src"
          strategy="afterInteractive"
          src="https://www.googletagmanager.com/gtag/js?id=G-DVX6QX542P"
        />
        <Script
          id="google-analytics"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-DVX6QX542P');
            `,
          }}
        />
        <CookieConsent />
      </body>
    </html>
  );
}
