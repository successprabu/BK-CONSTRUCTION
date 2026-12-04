import localFont from "next/font/local";

/*
 * Fonts are bundled from Fontsource packages (no download from Google at build time, so builds on
 * Hostinger/CI can't fail on a font fetch). Same families as before: Tinos (headlines), Arimo (text),
 * Noto Sans Tamil (Tamil script).
 */
/** Bold classic serif for headlines (Times-style, as in the reference design). */
export const display = localFont({
  src: [
    { path: "../../node_modules/@fontsource/tinos/files/tinos-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../node_modules/@fontsource/tinos/files/tinos-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-tinos",
  display: "swap",
  fallback: ["Times New Roman", "serif"],
});

/** Clean sans for body text and navigation. */
export const sans = localFont({
  src: [
    { path: "../../node_modules/@fontsource/arimo/files/arimo-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../node_modules/@fontsource/arimo/files/arimo-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-arimo",
  display: "swap",
  fallback: ["Arial", "sans-serif"],
});

export const tamil = localFont({
  src: [
    { path: "../../node_modules/@fontsource/noto-sans-tamil/files/noto-sans-tamil-tamil-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../node_modules/@fontsource/noto-sans-tamil/files/noto-sans-tamil-tamil-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-tamil",
  display: "swap",
  preload: false,
});

export const fontVars = `${display.variable} ${sans.variable} ${tamil.variable}`;
