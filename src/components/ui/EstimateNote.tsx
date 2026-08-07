import type { ReactNode } from "react";
import clsx from "clsx";

export function EstimateNote({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={clsx("flex items-start gap-1.5 text-xs leading-relaxed text-ink-500", className)}>
      <span aria-hidden className="mt-0.5">ⓘ</span>
      <span>{children}</span>
    </p>
  );
}
