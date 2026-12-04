import { RevealText, Reveal } from "./Reveal";

export function SectionHeading({
  eyebrow,
  title,
  body,
  align = "left",
  size = "lg",
}: {
  eyebrow: string;
  title: string;
  body?: string;
  align?: "left" | "center";
  size?: "lg" | "md";
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      <Reveal>
        <span className="eyebrow">{eyebrow}</span>
      </Reveal>
      <RevealText text={title} className={`${size === "lg" ? "display-lg" : "display-md"} mt-5 text-balance`} />
      {body && (
        <Reveal delay={0.15}>
          <p className="mt-6 text-lg leading-relaxed text-stone/80">{body}</p>
        </Reveal>
      )}
    </div>
  );
}
