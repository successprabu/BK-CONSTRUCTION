import companyJson from "@content/company.json";
import servicesJson from "@content/services.json";
import projectsJson from "@content/projects.json";
import propertiesJson from "@content/properties.json";
import testimonialsJson from "@content/testimonials.json";
import type { LocalizedList, LocalizedText } from "./i18n";

export type Fact = { label: LocalizedText; value: LocalizedText };

export type Service = {
  slug: string;
  icon: string;
  image: string;
  title: LocalizedText;
  summary: LocalizedText;
  points: LocalizedList;
};

export type BuildingType = "apartment" | "house" | "villa" | "commercial";
/** client = built for a client on their land; sale = built by BK and sold by BK */
export type ProjectPurpose = "client" | "sale";
export type ProjectStatus = "completed" | "ongoing";
export type Project = {
  slug: string;
  placeholder?: boolean;
  type: BuildingType;
  purpose: ProjectPurpose;
  status: ProjectStatus;
  featured?: boolean;
  title: LocalizedText;
  location: LocalizedText;
  summary: LocalizedText;
  description: LocalizedText;
  facts: Fact[];
  cover: string;
  gallery: string[];
};

export type PropertyType = "apartment" | "house" | "villa" | "plot" | "commercial";
export type Property = {
  slug: string;
  placeholder?: boolean;
  type: PropertyType;
  /** a home BK built and is selling */
  builtByBK?: boolean;
  title: LocalizedText;
  location: LocalizedText;
  price: LocalizedText;
  summary: LocalizedText;
  facts: Fact[];
  cover: string;
  gallery: string[];
};

export type Testimonial = { name: string; project?: LocalizedText; quote: LocalizedText; verified: boolean };
export type Stat = { value: number; suffix?: string; label: LocalizedText };

export type Company = Omit<typeof companyJson, "stats"> & { stats: Stat[] };

export const company = companyJson as Company;
export const services = servicesJson as Service[];
export const projects = projectsJson as Project[];
export const properties = propertiesJson as Property[];
/** Only verified testimonials are ever shown */
export const testimonials = (testimonialsJson as Testimonial[]).filter((t) => t.verified);

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
export const getProperty = (slug: string) => properties.find((p) => p.slug === slug);
export const featuredProjects = () => projects.filter((p) => p.featured).slice(0, 3);
