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

export type ProjectCategory = "residential" | "commercial";
export type ProjectStatus = "completed" | "ongoing";
export type Project = {
  slug: string;
  placeholder?: boolean;
  category: ProjectCategory;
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

export type PropertyType = "residential" | "commercial" | "plot";
export type Property = {
  slug: string;
  placeholder?: boolean;
  type: PropertyType;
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
