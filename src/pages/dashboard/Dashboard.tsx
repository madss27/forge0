import { useState } from "react";
import { Link } from "react-router-dom";
import clsx from "clsx";
import { Button } from "../../components/ui/Button";
import { StatusBadge, ConfidenceBadge } from "../../components/ui/StatusBadge";
import { useHospitalStore } from "../../store/hospitalStore";
import { clockLabel, durationLabel } from "../../lib/time";
import type { Patient } from "../../types";

function checkInLabel(p: Patient): string {
  if (p.status === "SCHEDULED") return "Not yet arrived";
  if (p.checkInMethod === "EXPRESS") return "Express (digital)";
  if (p.checkInMethod === "RECEPTION") return "Reception desk";
  return "Pre-checked-in";
}

function queueStatusLabel(p: Patient): string {
  switch (p.status) {
    case "IN_CONSULTATION":
      return "In consultation";
    case "WAITING":
      return p.physicalPosition ? `#${p.physicalPosition} in queue` : "Waiting";
    case "LATE":
      return p.lateNote ?? "Late — next suitable slot";
    case "COMPLETED":
      return "Done";
    case "NO_SHOW":
      return "No-show";
    case "PRE_CHECKED_IN":
      return "Pre-checked-in";
    default:
      return "Not yet arrived";
  }
}

export function Dashboard() {
  const doctors = useHospitalStore((s) => s.doctors);
  const patients = useHospitalStore((s) => s.patients);
  const virtualClock = useHospitalStore((s) => s.virtualClock);
  const nextPatient = useHospitalStore((s) => s.nextPatient);
  const simulateDelay = useHospitalStore((s) => s.simulateDelay);
  const simulateNoShow = useHospitalStore((s) => s.simulateNoShow);
  const patientArrivedLate = useHospitalStore((s) => s.patientArrivedLate);
  const resetDemo = useHospitalStore((s) => s.resetDemo);

  const [doctorId, setDoctorId] = useState(doctors[0].id);
  const doctor = doctors.find((d) => d.id === doctorId)!;

  const roster = patients.filter((p) => p.doctorId === doctorId).sort((a, b) => a.queueOrder - b.queueOrder);
  const current = roster.find((p) => p.status === "IN_CONSULTATION");
  const waitingCount = roster.filter((p) => p.status === "WAITING" || p.status === "LATE").length;

  return (
    <div className="min-h-screen bg-ink-50">
      <header className="border-b border-ink-100 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold tracking-wide text-brand-600 uppercase">SmartOPD AI</p>
            <h1 className="text-xl font-semibold text-ink-900">Hospital / Reception Dashboard</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-[11px] text-ink-400">Simulated clinic time</p>
              <p className="text-sm font-semibold text-ink-900">{clockLabel(virtualClock)}</p>
            </div>
            <Link to="/patient" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
              Open patient app ↗
            </Link>
            <Button size="sm" variant="ghost" onClick={resetDemo}>
              Reset demo
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-6">
        <div className="mb-6 flex gap-2">
          {doctors.map((d) => (
            <button
              key={d.id}
              onClick={() => setDoctorId(d.id)}
              className={clsx(
                "rounded-xl border px-4 py-2.5 text-left transition-colors",
                d.id === doctorId ? "border-brand-600 bg-brand-600 text-white" : "border-ink-200 bg-white text-ink-700 hover:border-brand-300",
              )}
            >
              <p className="text-sm font-semibold">{d.department}</p>
              <p className={clsx("text-xs", d.id === doctorId ? "text-brand-100" : "text-ink-400")}>{d.name}</p>
            </button>
          ))}
        </div>

        <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-ink-100 bg-white p-5 shadow-card lg:col-span-2">
            <p className="text-xs font-semibold tracking-wide text-ink-400 uppercase">Today's clinic</p>
            <p className="text-lg font-semibold text-ink-900">
              {doctor.department} · {doctor.name}
            </p>
            <p className="text-sm text-ink-500">{doctor.room}</p>
            <div className="mt-3 flex items-center gap-2">
              <span className="text-sm text-ink-500">Current patient:</span>
              <span className="text-sm font-bold text-ink-900">{current ? current.id : "None — clinic idle"}</span>
              {current && <ConfidenceBadge confidence="High" />}
            </div>
          </div>

          <StatTile label="Running behind" value={`${doctor.runningBehindMin} min`} tone={doctor.runningBehindMin > 0 ? "warn" : "ok"} />
          <StatTile label="Waiting in queue" value={String(waitingCount)} tone="neutral" />
        </div>

        <div className="mb-6 flex flex-wrap gap-3 rounded-2xl border border-ink-100 bg-white p-4 shadow-card">
          <span className="mr-1 self-center text-xs font-semibold tracking-wide text-ink-400 uppercase">Demo controls</span>
          <Button size="sm" onClick={() => nextPatient(doctorId)}>
            Next Patient
          </Button>
          <Button size="sm" variant="outline-amber" onClick={() => simulateDelay(doctorId)}>
            Simulate Delay
          </Button>
          <Button size="sm" variant="outline-danger" onClick={() => simulateNoShow(doctorId)}>
            Simulate No-Show
          </Button>
          <Button size="sm" variant="outline-amber" onClick={() => patientArrivedLate(doctorId)}>
            Patient Arrived Late
          </Button>
        </div>

        <div className="overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr className="border-b border-ink-100 bg-ink-50 text-xs tracking-wide text-ink-400 uppercase">
                  <th className="px-4 py-3 font-semibold">Patient</th>
                  <th className="px-4 py-3 font-semibold">Type</th>
                  <th className="px-4 py-3 font-semibold">Scheduled</th>
                  <th className="px-4 py-3 font-semibold">Check-in</th>
                  <th className="px-4 py-3 font-semibold">Queue status</th>
                  <th className="px-4 py-3 font-semibold">Est. duration</th>
                  <th className="px-4 py-3 font-semibold">Est. start</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {roster.map((p) => (
                  <tr
                    key={p.id}
                    className={clsx(
                      "border-b border-ink-50 last:border-0",
                      p.status === "IN_CONSULTATION" && "bg-brand-50/60",
                      p.status === "LATE" && "bg-amber-50/60",
                      (p.status === "COMPLETED" || p.status === "NO_SHOW") && "opacity-50",
                      p.isDemoPatient && "ring-1 ring-inset ring-brand-300",
                    )}
                  >
                    <td className="px-4 py-3 font-medium text-ink-900">
                      {p.id}
                      {p.isDemoPatient && <span className="ml-1.5 text-[10px] font-semibold text-brand-600">(demo patient)</span>}
                      <p className="text-xs font-normal text-ink-500">{p.name}</p>
                    </td>
                    <td className="px-4 py-3 text-ink-600">{p.type === "NEW" ? "New" : "Follow-up"}</td>
                    <td className="px-4 py-3 text-ink-600">{clockLabel(p.scheduledTime)}</td>
                    <td className="px-4 py-3 text-ink-600">{checkInLabel(p)}</td>
                    <td className="px-4 py-3 text-ink-600">{queueStatusLabel(p)}</td>
                    <td className="px-4 py-3 text-ink-600">{durationLabel(p.actualDuration ?? p.estDuration)}</td>
                    <td className="px-4 py-3 text-ink-600">
                      {p.status === "COMPLETED"
                        ? p.completedAt != null
                          ? clockLabel(p.completedAt)
                          : "—"
                        : p.predictedStart != null
                          ? clockLabel(p.predictedStart)
                          : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={p.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <p className="mt-4 text-xs text-ink-400">
          This dashboard reads the same simulated hospital events (appointment booked, patient checked in, consultation
          completed) that a real deployment would receive from the hospital's EMR / appointment system — no manual data
          entry required from clinical staff. The buttons above exist only to demo those events live.
        </p>
      </div>
    </div>
  );
}

function StatTile({ label, value, tone }: { label: string; value: string; tone: "warn" | "ok" | "neutral" }) {
  return (
    <div className="rounded-2xl border border-ink-100 bg-white p-5 shadow-card">
      <p className="text-xs font-semibold tracking-wide text-ink-400 uppercase">{label}</p>
      <p
        className={clsx(
          "mt-1 text-2xl font-bold",
          tone === "warn" && "text-amber-warn",
          tone === "ok" && "text-brand-700",
          tone === "neutral" && "text-ink-900",
        )}
      >
        {value}
      </p>
    </div>
  );
}
