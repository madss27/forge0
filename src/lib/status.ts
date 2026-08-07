import type { Confidence, PatientStatus } from "../types";

export const STATUS_META: Record<PatientStatus, { label: string; className: string; dot: string }> = {
  SCHEDULED: { label: "Scheduled", className: "bg-ink-100 text-ink-600", dot: "bg-ink-400" },
  PRE_CHECKED_IN: { label: "Pre-checked-in", className: "bg-brand-50 text-brand-700", dot: "bg-brand-500" },
  WAITING: { label: "Waiting", className: "bg-brand-100 text-brand-800", dot: "bg-brand-600" },
  LATE: { label: "Late", className: "bg-amber-50 text-amber-warn", dot: "bg-amber-warn" },
  IN_CONSULTATION: { label: "In Consultation", className: "bg-brand-700 text-white", dot: "bg-white" },
  COMPLETED: { label: "Completed", className: "bg-ink-100 text-ink-500", dot: "bg-ink-400" },
  NO_SHOW: { label: "No-show", className: "bg-red-50 text-danger", dot: "bg-danger" },
};

export const CONFIDENCE_META: Record<Confidence, { className: string }> = {
  High: { className: "bg-brand-50 text-brand-700" },
  Moderate: { className: "bg-amber-50 text-amber-warn" },
  Lower: { className: "bg-ink-100 text-ink-500" },
};
