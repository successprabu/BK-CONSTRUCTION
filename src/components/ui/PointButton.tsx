import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

/**
 * PointButton — BK Construction primary CTA.
 * Hover: the small dot grows into a circle and an arrow appears inside it
 * (motion cloned from entrar.in, styles in src/styles/point-button.css).
 *
 * <PointButton href="/contact">Get a Free Consultation</PointButton>
 * <PointButton href="/projects" variant="outline-light" size="lg">Explore Projects</PointButton>
 * <PointButton type="submit">Send Enquiry</PointButton>
 */

type Variant = "solid" | "outline" | "outline-light";
type Size = "sm" | "md" | "lg";

type BaseProps = {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
};

type LinkProps = BaseProps & { href: string } & Omit<ComponentPropsWithoutRef<typeof Link>, "href" | "className" | "children">;
type ButtonProps = BaseProps & { href?: undefined } & Omit<ComponentPropsWithoutRef<"button">, "className" | "children">;

function classes({ variant = "solid", size = "md", className }: BaseProps) {
  return [
    "bk-btn",
    variant !== "solid" && `bk-btn--${variant}`,
    size === "lg" && "bk-btn--lg",
    size === "sm" && "bk-btn--sm",
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

function Inner({ children }: { children: ReactNode }) {
  return (
    <>
      <span className="bk-btn__dot" aria-hidden="true">
        <span className="bk-btn__arrow">
          <svg width="23" height="19" viewBox="0 0 23 19" fill="none">
            <path
              d="M1 9.5H22M22 9.5L14.32 1M22 9.5L14.32 18"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </span>
      <span className="bk-btn__label">{children}</span>
    </>
  );
}

export default function PointButton(props: LinkProps | ButtonProps) {
  const { children, variant, size, className, ...rest } = props;
  const cls = classes({ children, variant, size, className });

  if (typeof props.href === "string") {
    const { href, ...linkRest } = rest as Omit<LinkProps, keyof BaseProps>;
    return (
      <Link href={href} className={cls} {...linkRest}>
        <Inner>{children}</Inner>
      </Link>
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { href: _unused, ...buttonRest } = rest as Omit<ButtonProps, keyof BaseProps>;
  return (
    <button type="button" className={cls} {...buttonRest}>
      <Inner>{children}</Inner>
    </button>
  );
}
