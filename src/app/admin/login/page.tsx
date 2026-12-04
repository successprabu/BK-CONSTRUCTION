import { redirect } from "next/navigation";
import { getSession, isAuthConfigured } from "@/lib/auth";
import { Logo } from "@/components/layout/Logo";
import { LoginForm } from "@/components/admin/LoginForm";

export default async function LoginPage() {
  if (await getSession()) redirect("/admin");
  const configured = isAuthConfigured();
  return (
    <main className="relative flex min-h-screen items-center justify-center px-6">
      <div aria-hidden="true" className="blueprint pointer-events-none absolute inset-0 opacity-60" />
      <div className="glass relative w-full max-w-md rounded-sm p-8 md:p-10">
        <Logo />
        <h1 className="display-md mt-8">Enquiry admin</h1>
        {configured ? (
          <LoginForm />
        ) : (
          <p className="mt-6 text-[#f0a37a]">
            Admin login is not configured. Set ADMIN_USERNAME, ADMIN_PASSWORD_HASH and SESSION_SECRET on the server (see docs/DEPLOYMENT.md).
          </p>
        )}
      </div>
    </main>
  );
}
