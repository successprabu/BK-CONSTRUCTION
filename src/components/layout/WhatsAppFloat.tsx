import { whatsappHref } from "@/lib/site";
import { WhatsAppIcon } from "../ui/WhatsAppIcon";

export function WhatsAppFloat({ label, message }: { label: string; message: string }) {
  return (
    <a
      href={whatsappHref(message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="float-whatsapp group fixed bottom-[5.5rem] right-6 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_10px_30px_-8px_rgba(37,211,102,.6)] transition-transform duration-300 hover:scale-105 motion-reduce:transition-none sm:bottom-[6.5rem] sm:right-9"
    >
      <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-[#25D366] opacity-25 motion-reduce:hidden" />
      <WhatsAppIcon className="relative h-6 w-6" />
    </a>
  );
}
