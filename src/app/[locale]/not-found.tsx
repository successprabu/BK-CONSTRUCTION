import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-bk flex min-h-[80vh] flex-col items-start justify-center pt-[var(--header-h)]">
      <span className="eyebrow">404</span>
      <h1 className="display-lg mt-6">This page could not be found.</h1>
      <Link href="/" className="link-underline mt-8 text-accent">
        Back to home
      </Link>
    </section>
  );
}
