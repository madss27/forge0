import clsx from "clsx";
import type { Confidence, PatientStatus } from "../../types";
import { CONFIDENCE_META, STATUS_META } from "../../lib/status";

export function StatusBadge({ status, className }: { status: PatientStatus; className?: string }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
        meta.className,
        className,
      )}
    >
      <span className={clsx("h-1.5 w-1.5 rounded-full", meta.dot, status === "IN_CONSULTATION" && "animate-pulse-dot")} />
      {meta.label}
    </span>
  );
}

export function ConfidenceBadge({ confidence, className }: { confidence: Confidence; className?: string }) {
  const meta = CONFIDENCE_META[confidence];
  return (
    <span className={clsx("inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold", meta.className, className)}>
      Confidence: {confidence}
    </span>
  );
}
