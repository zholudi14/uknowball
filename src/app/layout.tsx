import type { Metadata } from "next";
import { Geist } from "next/font/google";

import "./globals.css";


const geist_sans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});


export const metadata: Metadata = {
  title: "uknowball",
  description: "Guess the brand of archive fashion pieces.",
};


export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geist_sans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
