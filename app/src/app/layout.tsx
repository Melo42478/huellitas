import type { Metadata } from "next";
import { Baloo_2, Nunito } from "next/font/google";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { DonateModalProvider } from "@/components/donate/DonateModalContext";
import DonateModalLazy from "@/components/donate/DonateModalLazy";
import "./globals.css";

const baloo = Baloo_2({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
  variable: "--font-baloo",
});

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-nunito",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://huellitasarcoiris.com"),
  title: "Huellitas Arcoíris — Adopción de perros",
  description: "Grupo de rescate sin fines de lucro en Querétaro. Conoce nuestros perritos listos para encontrar un hogar de arcoíris.",
  openGraph: {
    title: "Huellitas Arcoíris",
    description: "Adopta un perrito rescatado en Querétaro",
    siteName: "Huellitas Arcoíris",
    locale: "es_MX",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${baloo.variable} ${nunito.variable} h-full`}>
      <body className="min-h-screen flex flex-col font-body bg-bg text-text antialiased">
        <DonateModalProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <DonateModalLazy />
        </DonateModalProvider>
      </body>
    </html>
  );
}
