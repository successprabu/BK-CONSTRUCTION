import { Arimo, Noto_Sans_Tamil, Tinos } from "next/font/google";

/** Bold classic serif for headlines (Times-style, as in the reference design). */
export const display = Tinos({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-tinos", display: "swap" });

/** Clean sans for body text and navigation. */
export const sans = Arimo({ subsets: ["latin"], variable: "--font-arimo", display: "swap" });

export const tamil = Noto_Sans_Tamil({ subsets: ["tamil"], weight: ["400", "500", "700"], variable: "--font-tamil", display: "swap" });

export const fontVars = `${display.variable} ${sans.variable} ${tamil.variable}`;
