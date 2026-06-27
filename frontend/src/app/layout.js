import { Geist, Geist_Mono, Poppins } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";

const poppins = Poppins({
  weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
  subsets: ["latin"],
  variable: "--font-poppins",
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "MarketBytes Toolkit | Enterprise Full Stack Utility Platform",
  description: "A premium digital utility platform for converting, compressing, and editing PDF, Image, Video, Audio, and QR Codes.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${poppins.variable} ${geistSans.variable} ${geistMono.variable} font-sans antialiased min-h-screen bg-white text-[#111111] selection:bg-[#ede9fe] selection:text-[#7c3aed]`}
      >
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
