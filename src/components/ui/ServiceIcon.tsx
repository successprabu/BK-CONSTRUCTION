import { Building2, HardHat, Home, KeyRound, Ruler, type LucideIcon } from "lucide-react";

const icons: Record<string, LucideIcon> = { Home, Building2, HardHat, KeyRound, Ruler };

export function ServiceIcon({ name, className }: { name: string; className?: string }) {
  const Icon = icons[name] ?? Ruler;
  return <Icon className={className} strokeWidth={1.25} aria-hidden="true" />;
}
