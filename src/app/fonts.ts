import { Cormorant_Garamond, Manrope, Noto_Sans_Tamil } from "next/font/google";

export const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

export const sans = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });

export const tamil = Noto_Sans_Tamil({ subsets: ["tamil"], weight: ["400", "500", "600"], variable: "--font-tamil", display: "swap" });

export const fontVars = `${display.variable} ${sans.variable} ${tamil.variable}`;
