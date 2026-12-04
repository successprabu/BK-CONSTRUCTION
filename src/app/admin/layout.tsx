import type { Metadata } from "next";
import "../globals.css";
import { fontVars } from "../fonts";

export const metadata: Metadata = {
  title: "Enquiries · BK Construction Admin",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVars}>
      <body className="min-h-screen bg-black">{children}</body>
    </html>
  );
}
