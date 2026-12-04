import { whatsappHref } from "@/lib/site";
import { WhatsAppIcon } from "../ui/WhatsAppIcon";

export function WhatsAppFloat({ label, message }: { label: string; message: string }) {
  return (
    <a
      href={whatsappHref(message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="group fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_10px_30px_-8px_rgba(37,211,102,.6)] transition-transform duration-300 hover:scale-105 motion-reduce:transition-none sm:bottom-8 sm:right-8"
    >
      <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-[#25D366] opacity-25 motion-reduce:hidden" />
      <WhatsAppIcon className="relative h-7 w-7" />
    </a>
  );
}
