import type { Metadata } from "next";
import { DM_Sans, Inter, Noto_Serif_Bengali } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import { AuthProvider } from "@/context/AuthContext";

const dmSans = DM_Sans({ variable: "--font-heading", subsets: ["latin"], weight: ["400","500","600","700"] });
const inter = Inter({ variable: "--font-body", subsets: ["latin"], weight: ["400","500","600","700"] });
const notoSerifBengali = Noto_Serif_Bengali({ variable: "--font-bengali", subsets: ["bengali"], weight: ["400","500","600","700"] });

export const metadata: Metadata = {
  title: "VitalTrack BD - Know Before You Go",
  description: "Real-time ICU and hospital bed availability across Bangladesh.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${dmSans.variable} ${inter.variable} ${notoSerifBengali.variable}`}>
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </head>
      <body>
        <AuthProvider>
          <LanguageProvider>{children}</LanguageProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
