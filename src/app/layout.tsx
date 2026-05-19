import type { Metadata } from "next";
import "./globals.css";
import Providers from "@/components/Providers";

export const metadata: Metadata = {
  title: "Clinical Simulator",
  description: "Plataforma de simulación clínica avanzada",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="h-full">
      <body className="min-h-full flex flex-col bg-[#030508]" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
