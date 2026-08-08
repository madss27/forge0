import { useNavigate } from "react-router-dom";
import { PatientShell } from "../../components/patient/PatientShell";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { EstimateNote } from "../../components/ui/EstimateNote";
import { useHospitalStore } from "../../store/hospitalStore";
import { DEMO_PATIENT_ID } from "../../data/seed";
import { clockLabel } from "../../lib/time";

const ARRIVAL_BUFFER_MIN = 8;

export function Appointment() {
  const navigate = useNavigate();
  const patient = useHospitalStore((s) => s.patients.find((p) => p.id === DEMO_PATIENT_ID))!;
  const doctor = useHospitalStore((s) => s.doctors.find((d) => d.id === patient.doctorId))!;

  const predictedStart = patient.predictedStart ?? patient.scheduledTime;
  const recommendedArrival = predictedStart - ARRIVAL_BUFFER_MIN;
  const alreadyStarted = patient.status !== "SCHEDULED";

  return (
    <PatientShell
      title="Your appointment"
      subtitle="Today"
      onBack={() => navigate("/patient")}
      footer={
        !alreadyStarted ? (
          <Button className="w-full" size="lg" onClick={() => navigate("/precheckin")}>
            Complete Pre-Check-In
          </Button>
        ) : (
          <Button className="w-full" size="lg" onClick={() => navigate("/pass")}>
            View Hospital Pass
          </Button>
        )
      }
    >
      <Card className="p-5">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-brand-600 uppercase">{doctor.department}</p>
            <h2 className="text-lg font-semibold text-ink-900">{doctor.name}</h2>
          </div>
          <span className="rounded-full bg-ink-100 px-2.5 py-1 text-xs font-semibold text-ink-600">
            {patient.type === "NEW" ? "New consultation" : "Follow-up"}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 border-t border-ink-100 pt-4">
          <div>
            <p className="text-xs text-ink-400">Appointment time</p>
            <p className="text-sm font-semibold text-ink-900">{clockLabel(patient.scheduledTime)}</p>
          </div>
          <div>
            <p className="text-xs text-ink-400">Room</p>
            <p className="text-sm font-semibold text-ink-900">{doctor.room}</p>
          </div>
        </div>
      </Card>

      {doctor.runningBehindMin > 0 && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <span aria-hidden>⏱</span>
          <span>
            {doctor.name} is currently running <strong>~{doctor.runningBehindMin} min</strong> behind schedule.
          </span>
        </div>
      )}

      <Card className="mt-4 p-5">
        <p className="mb-3 text-sm font-semibold text-ink-900">AI wait-time prediction</p>
        <div className="space-y-3">
          <Row label="Estimated consultation" value={clockLabel(predictedStart)} emphasize />
          <Row label="Recommended arrival" value={clockLabel(recommendedArrival)} emphasize />
        </div>
        <EstimateNote className="mt-4">
          This is an AI-generated estimate based on today's clinic progress — not a guaranteed appointment time.
        </EstimateNote>
      </Card>

      <Card className="mt-4 border-brand-100 bg-brand-50 p-5">
        <p className="mb-1 text-sm font-semibold text-brand-800">Why this arrival time?</p>
        <p className="text-xs leading-relaxed text-brand-700">
          Instead of a blanket "arrive 15 minutes early" rule, SmartOPD calculates your recommended arrival from
          the doctor's real-time progress. If the schedule shifts, we'll update this and notify you — so you can
          spend less time in the waiting room.
        </p>
      </Card>
    </PatientShell>
  );
}

function Row({ label, value, emphasize }: { label: string; value: string; emphasize?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <p className="text-sm text-ink-500">{label}</p>
      <p className={emphasize ? "text-base font-bold text-ink-900" : "text-sm font-medium text-ink-900"}>{value}</p>
    </div>
  );
}
