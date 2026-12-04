export const PROJECT_TYPES = ["residential", "commercial", "building-works", "real-estate", "other"] as const;
export type ProjectType = (typeof PROJECT_TYPES)[number];

export const PROJECT_TYPE_LABELS: Record<ProjectType, string> = {
  residential: "Residential construction",
  commercial: "Commercial construction",
  "building-works": "Building works / renovation",
  "real-estate": "Buy or sell property",
  other: "Other",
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
  "name" | "mobile" | "email" | "projectType" | "location" | "budget" | "area" | "requirements" | "reference" | "locale"
>;
