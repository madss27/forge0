import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { PatientShell } from "../../components/patient/PatientShell";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { EstimateNote } from "../../components/ui/EstimateNote";
import { ConfidenceBadge, StatusBadge } from "../../components/ui/StatusBadge";
import { useHospitalStore } from "../../store/hospitalStore";
import { DEMO_PATIENT_ID } from "../../data/seed";
import { clockLabel, relativeMinutesLabel } from "../../lib/time";

export function LiveQueue() {
  const navigate = useNavigate();
  const patients = useHospitalStore((s) => s.patients);
  const doctors = useHospitalStore((s) => s.doctors);

  const patient = patients.find((p) => p.id === DEMO_PATIENT_ID)!;
  const doctor = doctors.find((d) => d.id === patient.doctorId)!;
  const current = patients.find((p) => p.doctorId === patient.doctorId && p.status === "IN_CONSULTATION");
  const ahead = useMemo(
    () =>
      patients
        .filter(
          (p) =>
            p.doctorId === patient.doctorId &&
            p.id !== patient.id &&
            (p.status === "WAITING" || p.status === "LATE") &&
            (p.physicalPosition ?? Infinity) < (patient.physicalPosition ?? Infinity),
        )
        .sort((a, b) => (a.physicalPosition ?? 0) - (b.physicalPosition ?? 0)),
    [patients, patient],
  );

  const notArrivedYet = patient.status === "SCHEDULED" || patient.status === "PRE_CHECKED_IN";
  const isBeingSeenNow = patient.status === "IN_CONSULTATION";
  const isDone = patient.status === "COMPLETED";

  if (notArrivedYet) {
    return (
      <PatientShell title="Live queue" onBack={() => navigate("/pass")}>
        <Card className="flex flex-col items-center gap-3 p-8 text-center">
          <p className="text-sm text-ink-500">You haven't checked in yet, so you're not in the live queue.</p>
          <Button onClick={() => navigate("/pass")}>Go to Hospital Pass</Button>
        </Card>
      </PatientShell>
    );
  }

  return (
    <PatientShell title="Live queue" subtitle={doctor.department} onBack={() => navigate("/pass")}>
      <Card className="overflow-hidden p-0">
        <div className="bg-ink-900 px-5 py-4 text-white">
          <p className="text-xs opacity-70">{doctor.name}</p>
          <p className="text-sm font-medium">
            {current ? (
              <>
                Currently seeing <span className="font-bold">{current.id}</span>
              </>
            ) : (
              "Between patients"
            )}
          </p>
        </div>

        <div className="grid grid-cols-2 divide-x divide-ink-100 border-b border-ink-100">
          <div className="p-5 text-center">
            <p className="text-xs text-ink-400">Your queue position</p>
            <p className="text-3xl font-bold text-ink-900">
              {isBeingSeenNow ? "—" : patient.physicalPosition != null ? `#${patient.physicalPosition}` : "—"}
            </p>
          </div>
          <div className="p-5 text-center">
            <p className="text-xs text-ink-400">Patients ahead</p>
            <p className="text-3xl font-bold text-ink-900">{isBeingSeenNow ? 0 : ahead.length}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 divide-x divide-ink-100">
          <div className="p-5 text-center">
            <p className="text-xs text-ink-400">Estimated wait</p>
            <p className="text-xl font-bold text-brand-700">
              {isBeingSeenNow || isDone ? "—" : relativeMinutesLabel(patient.estWaitMinutes ?? 0)}
            </p>
          </div>
          <div className="p-5 text-center">
            <p className="text-xs text-ink-400">Estimated consultation</p>
            <p className="text-xl font-bold text-ink-900">
              {patient.predictedStart != null ? clockLabel(patient.predictedStart) : "—"}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-ink-100 px-5 py-4">
          <div>
            <p className="text-sm font-semibold text-ink-900">
              {isDone
                ? "Your consultation is complete"
                : isBeingSeenNow
                  ? `You're being seen now in ${doctor.room}`
                  : patient.status === "LATE"
                    ? patient.lateNote ?? "Late — waiting for next suitable slot"
                    : `Doctor currently seeing ${current?.id ?? "—"}`}
            </p>
            {patient.confidence && !isDone && <p className="mt-1"><ConfidenceBadge confidence={patient.confidence} /></p>}
          </div>
          <StatusBadge status={patient.status} />
        </div>
      </Card>

      {ahead.length > 0 && (
        <Card className="mt-4 p-5">
          <p className="mb-3 text-sm font-semibold text-ink-900">Ahead of you</p>
          <ul className="space-y-2">
            {ahead.map((p) => (
              <li key={p.id} className="flex items-center justify-between rounded-lg bg-ink-50 px-3 py-2 text-sm">
                <span className="font-medium text-ink-700">
                  {p.id} <span className="font-normal text-ink-400">· {p.type === "NEW" ? "New" : "Follow-up"}</span>
                </span>
                <StatusBadge status={p.status} />
              </li>
            ))}
          </ul>
        </Card>
      )}

      <EstimateNote className="mt-4">
        Estimated wait times update automatically based on current clinic progress and historical consultation
        durations. This is an AI-assisted estimate, not a guaranteed time.
      </EstimateNote>
    </PatientShell>
  );
}
