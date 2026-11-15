import type { Metadata } from "next";
import { Cormorant_Garamond, Geist } from "next/font/google";

import { Header } from "@/components/header";
import { SiteFooter } from "@/components/site_footer";
import { AuthProvider } from "@/lib/auth/auth_provider";
import { LanguageProvider } from "@/lib/i18n/language_provider";

import "./globals.css";


const geist_sans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "cyrillic"],
});


const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  weight: ["300", "400"],
  subsets: ["latin", "cyrillic"],
});


export const metadata: Metadata = {
  title: "uknowball",
  description: "Guess the brand of archive fashion pieces.",
};


export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geist_sans.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <LanguageProvider>
          <AuthProvider>
            <Header />

            {children}

            <SiteFooter />
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
