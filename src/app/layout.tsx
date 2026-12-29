import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Jaskirat Singh — Systems Architect & Software Developer",
  description:
    "Interactive volleyball-court software engineer portfolio showcasing scalable backend systems, Hybrid RAG pipelines, and real-time IoT builds.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased dark bg-[#080E1C]`}
    >
      <body className="min-h-full bg-[#080E1C] text-[#F8FAFC] font-sans selection:bg-[#FF6E1A] selection:text-[#120802]">
        {children}
      </body>
    </html>
  );
}
