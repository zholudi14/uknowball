import type { Metadata } from "next";
import { Geist, UnifrakturMaguntia } from "next/font/google";

import { Header } from "@/components/header";

import "./globals.css";


const geist_sans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});


const unifraktur = UnifrakturMaguntia({
  variable: "--font-unifraktur",
  weight: "400",
  subsets: ["latin"],
});


export const metadata: Metadata = {
  title: "uknowball",
  description: "Guess the brand of archive fashion pieces.",
};


export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geist_sans.variable} ${unifraktur.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Header />

        {children}
      </body>
    </html>
  );
}
