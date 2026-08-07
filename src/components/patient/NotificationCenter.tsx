import { useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import { useHospitalStore } from "../../store/hospitalStore";
import { DEMO_PATIENT_ID } from "../../data/seed";
import type { AppNotification } from "../../types";

function isRelevant(n: AppNotification) {
  return !n.patientId || n.patientId === DEMO_PATIENT_ID;
}

function BellIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

export function NotificationBell() {
  const notifications = useHospitalStore((s) => s.notifications);
  const markRead = useHospitalStore((s) => s.markNotificationsRead);
  const [open, setOpen] = useState(false);
  const relevant = useMemo(() => notifications.filter(isRelevant), [notifications]);
  const unread = relevant.filter((n) => !n.read).length;

  return (
    <div className="relative">
      <button
        onClick={() => {
          setOpen((o) => !o);
          if (!open && unread > 0) markRead();
        }}
        className="relative flex h-9 w-9 items-center justify-center rounded-full text-ink-700 hover:bg-ink-100"
        aria-label="Notifications"
      >
        <BellIcon />
        {unread > 0 && (
          <span className="absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">
            {unread}
          </span>
        )}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-20" onClick={() => setOpen(false)} />
          <div className="animate-slide-in absolute right-0 z-30 mt-2 w-80 max-w-[85vw] overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-card">
            <div className="border-b border-ink-100 px-4 py-3">
              <p className="text-sm font-semibold text-ink-900">Notifications</p>
            </div>
            <div className="max-h-96 overflow-y-auto">
              {relevant.length === 0 && <p className="px-4 py-8 text-center text-sm text-ink-400">No notifications yet.</p>}
              {relevant.map((n) => (
                <div key={n.id} className="border-b border-ink-50 px-4 py-3 last:border-0">
                  <p className="text-sm font-semibold text-ink-900">{n.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-500">{n.body}</p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function toneClass(tone: AppNotification["tone"]) {
  switch (tone) {
    case "success":
      return "bg-brand-50 border-brand-200 text-brand-800";
    case "warning":
      return "bg-amber-50 border-amber-200 text-amber-900";
    default:
      return "bg-white border-ink-200 text-ink-800";
  }
}

function Toast({ n, onDone }: { n: AppNotification; onDone: (id: string) => void }) {
  useEffect(() => {
    const t = setTimeout(() => onDone(n.id), 5000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n.id]);

  return (
    <div className={clsx("animate-slide-in pointer-events-auto w-full max-w-sm rounded-xl border px-4 py-3 shadow-card", toneClass(n.tone))}>
      <p className="text-sm font-semibold">{n.title}</p>
      <p className="mt-0.5 text-xs opacity-80">{n.body}</p>
    </div>
  );
}

export function ToastStack() {
  const notifications = useHospitalStore((s) => s.notifications);
  const dismissToast = useHospitalStore((s) => s.dismissToast);
  const pending = useMemo(() => notifications.filter((n) => isRelevant(n) && !n.toastShown).slice(0, 3), [notifications]);

  if (pending.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-50 flex flex-col items-center gap-2 px-3">
      {pending.map((n) => (
        <Toast key={n.id} n={n} onDone={dismissToast} />
      ))}
    </div>
  );
}
