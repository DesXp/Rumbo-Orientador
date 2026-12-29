import type { Metadata, Viewport } from "next";
import "@fontsource/bricolage-grotesque/600.css";
import "@fontsource/bricolage-grotesque/700.css";
import "@fontsource/bricolage-grotesque/800.css";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/plus-jakarta-sans/800.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/600.css";
import "@fontsource/jetbrains-mono/700.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://rumbo-vocacional.vercel.app"),
  title: "Rumbo · Orientación Vocacional para Secundaria y Familias (Perú)",
  description:
    "Descubre 3 caminos reales después del colegio (carreras universitarias y técnicas de 3 años) con costos en soles y guía para conversar en casa. Gratis y sin registro.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Rumbo · Orientación Vocacional para Secundaria y Familias (Perú)",
    description:
      "Descubre 3 caminos reales después del colegio (carreras universitarias y técnicas de 3 años) con costos en soles y guía para conversar en casa. Gratis y sin registro.",
    url: "https://rumbo-vocacional.vercel.app",
    siteName: "Rumbo Perú",
    locale: "es_PE",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Rumbo · Orientación Vocacional para Secundaria y Familias (Perú)",
    description:
      "Descubre 3 caminos reales después del colegio con costos en soles y guía para conversar en casa. Gratis y sin registro.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0E1117",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-[#F6F3EC] font-sans text-base text-[#14181F] antialiased">
        {children}
      </body>
    </html>
  );
}
