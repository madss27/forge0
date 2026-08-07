import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { NotificationBell, ToastStack } from "./NotificationCenter";

interface PatientShellProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

export function PatientShell({ title, subtitle, onBack, children, footer }: PatientShellProps) {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-ink-100 sm:py-8">
      <ToastStack />
      <div className="relative mx-auto flex min-h-screen w-full max-w-[430px] flex-col bg-ink-50 sm:min-h-[860px] sm:rounded-[2.25rem] sm:border sm:border-ink-200 sm:shadow-xl">
        <header className="flex items-center justify-between gap-3 border-b border-ink-100 bg-white px-5 py-4 sm:rounded-t-[2.25rem]">
          <div className="flex items-center gap-2">
            {onBack && (
              <button
                onClick={() => onBack?.() ?? navigate(-1)}
                className="-ml-1 flex h-8 w-8 items-center justify-center rounded-full text-ink-500 hover:bg-ink-100"
                aria-label="Back"
              >
                ←
              </button>
            )}
            <div>
              <p className="text-[11px] font-semibold tracking-wide text-brand-600 uppercase">SmartOPD AI</p>
              <h1 className="text-lg leading-tight font-semibold text-ink-900">{title}</h1>
              {subtitle && <p className="text-xs text-ink-500">{subtitle}</p>}
            </div>
          </div>
          <NotificationBell />
        </header>

        <main className="flex-1 overflow-y-auto px-5 py-5">{children}</main>

        {footer && <footer className="border-t border-ink-100 bg-white px-5 py-4 sm:rounded-b-[2.25rem]">{footer}</footer>}
      </div>
    </div>
  );
}
