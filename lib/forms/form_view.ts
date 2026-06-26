export type FormStatus = "draft" | "published" | "archived";

export type FormView = {
  id: string;
  title: string;
  description: string;
  status: FormStatus;
  responses: number;
  fields: number;
  updatedAt: string;
  createdAt: string;
  googleFormId: string;
  googleEditUrl: string;
};

export type AnalyticsPoint = {
  date: string;
  responses: number;
};

export type ResponseActivityItem = {
  id: string;
  initials: string;
  name: string;
  formTitle: string;
  timeAgo: string;
  colorClass: string;
  createdAt: Date;
};
