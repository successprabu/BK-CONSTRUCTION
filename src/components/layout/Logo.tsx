import Image from "next/image";
import lockup from "../../../public/brand/lockup.png";
import lockupOnDark from "../../../public/brand/lockup-on-dark.png";

/** Official BK Real Estate & Construction logo. tone="dark" for dark backgrounds. */
export function Logo({ tone = "light", className = "h-12 w-auto sm:h-14", priority = false }: { tone?: "light" | "dark"; className?: string; priority?: boolean }) {
  return (
    <Image
      src={tone === "dark" ? lockupOnDark : lockup}
      alt="BK Real Estate & Construction"
      className={className}
      priority={priority}
      sizes="220px"
    />
  );
}
