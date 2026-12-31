import type { Metadata, Viewport } from "next";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/plus-jakarta-sans/800.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://rumbo-vocacional.vercel.app"),
  title: "Rumbo · Orientación Vocacional para Secundaria y Familias (Perú)",
  description:
    "Explora carreras universitarias y técnicas de 3 años en Perú con costos en soles, guía para familias y Asistente IA. Gratis y sin registro.",
  openGraph: {
    title: "Rumbo · Orientación Vocacional para Secundaria y Familias (Perú)",
    description:
      "Explora carreras universitarias y técnicas de 3 años en Perú con costos en soles, guía para familias y Asistente IA. Gratis y sin registro.",
    url: "https://rumbo-vocacional.vercel.app",
    siteName: "Rumbo Perú",
    locale: "es_PE",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Rumbo · Orientación Vocacional para Secundaria y Familias (Perú)",
    description:
      "Explora carreras universitarias y técnicas en Perú con costos en soles y Asistente IA. Gratis y sin registro.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FFFFFF",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-white font-sans text-base text-[#14181F] antialiased">
        {children}
      </body>
    </html>
  );
}
