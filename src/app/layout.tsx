import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import { SwRegister } from "@/components/pwa/sw-register";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Kollabin — Professional Networking for Instagram Creators & Brands",
  description:
    "LinkedIn-style collaboration network exclusively for verified Instagram influencers and brands. Post structured collab briefs with 5 niche-fit questions.",
  applicationName: "Kollabin",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/icon-192.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0F3D2E",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${plusJakarta.variable} ${inter.variable} min-h-screen bg-[#F8FAF9] text-[#1F2937] antialiased`}
      >
        <SwRegister />
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              borderRadius: "14px",
              border: "1px solid rgba(15, 61, 46, 0.1)",
            },
          }}
        />
      </body>
    </html>
  );
}
