import { MapPin, Phone } from "lucide-react";
import { company } from "@/lib/content";
import { tr, type Dictionary, type Locale } from "@/lib/i18n";
import { telHref, whatsappHref } from "@/lib/site";
import { WhatsAppIcon } from "../ui/WhatsAppIcon";
import { InstagramIcon } from "../ui/InstagramIcon";

export function ContactBlock({ t, locale }: { t: Dictionary; locale: Locale }) {
  return (
    <ul className="space-y-8">
      <li>
        <p className="text-xs uppercase tracking-[0.24em] text-accent">{t.contact.phones}</p>
        {company.phones.map((p) => (
          <a key={p} href={telHref(p)} className="group mt-3 flex items-center gap-3 font-display text-3xl text-fg transition-colors hover:text-accent">
            <Phone className="h-5 w-5 text-accent transition-transform group-hover:rotate-12" aria-hidden="true" />
            {p}
          </a>
        ))}
      </li>
      <li>
        <p className="text-xs uppercase tracking-[0.24em] text-accent">{t.contact.whatsapp}</p>
        <a
          href={whatsappHref(`${tr(company.cta, locale)} — ${company.name}`)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-3 rounded-full border border-[#25D366]/50 px-5 py-3 text-fg transition-colors hover:bg-[#25D366] hover:text-white"
        >
          <WhatsAppIcon className="h-5 w-5" /> {t.common.whatsappUs}
        </a>
      </li>
      {company.social.instagram && (
        <li>
          <p className="text-xs uppercase tracking-[0.24em] text-accent">{t.common.followUs}</p>
          <a
            href={company.social.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-3 rounded-full border border-[#E1306C]/50 px-5 py-3 text-fg transition-colors hover:bg-[#E1306C] hover:text-white"
          >
            <InstagramIcon className="h-5 w-5" /> @{company.social.instagram.replace(/\/+$/, "").split("/").pop()}
          </a>
        </li>
      )}
      <li>
        <p className="text-xs uppercase tracking-[0.24em] text-accent">{t.contact.location}</p>
        <p className="mt-3 flex items-center gap-3 text-lg text-fg/90">
          <MapPin className="h-5 w-5 text-accent" aria-hidden="true" /> {tr(company.address, locale)}
        </p>
      </li>
    </ul>
  );
}
