export const PROJECT_TYPES = ["apartment", "house", "villa", "commercial", "building-works", "plot", "other"] as const;
/** older enquiries may still carry "residential" or "real-estate" */
export type ProjectType = (typeof PROJECT_TYPES)[number] | "residential" | "real-estate";

/** build = construct on the customer's land for their own use; buy = buy a home built by BK */
export const INTENTS = ["build", "buy", "other"] as const;
export type Intent = (typeof INTENTS)[number];
export const INTENT_LABELS: Record<Intent, string> = {
  build: "Build on own land",
  buy: "Buy a BK home",
  other: "Other",
};

export const PROJECT_TYPE_LABELS: Record<ProjectType, string> = {
  apartment: "Apartment",
  house: "Independent house",
  villa: "Villa",
  commercial: "Commercial building",
  "building-works": "Renovation / extra floor",
  plot: "Plot / land",
  other: "Other",
  residential: "Residential (older form)",
  "real-estate": "Real estate (older form)",
};

export const STATUSES = ["new", "contacted", "in-progress", "closed"] as const;
export type EnquiryStatus = (typeof STATUSES)[number];

export const STATUS_LABELS: Record<EnquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  "in-progress": "In Progress",
  closed: "Closed",
};

export type Remark = { at: string; text: string };

export type Enquiry = {
  id: string;
  name: string;
  mobile: string;
  email?: string;
  projectType: ProjectType;
  intent?: Intent;
  location: string;
  budget?: string;
  area?: string;
  requirements: string;
  /** what the customer was looking at, e.g. "property:sample-plot" */
  reference?: string;
  locale: "en" | "ta";
  status: EnquiryStatus;
  remarks: Remark[];
  createdAt: string;
  updatedAt: string;
};

export type EnquiryInput = Pick<
  Enquiry,
  "name" | "mobile" | "email" | "projectType" | "intent" | "location" | "budget" | "area" | "requirements" | "reference" | "locale"
>;
