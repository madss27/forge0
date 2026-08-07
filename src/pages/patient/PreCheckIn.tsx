import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PatientShell } from "../../components/patient/PatientShell";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { EstimateNote } from "../../components/ui/EstimateNote";
import { useHospitalStore } from "../../store/hospitalStore";
import { DEMO_PATIENT_ID } from "../../data/seed";
import { clockLabel } from "../../lib/time";

function UploadRow({
  label,
  fileName,
  onPick,
}: {
  label: string;
  fileName: string | null;
  onPick: (file: File) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-ink-200 p-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-ink-900">{label}</p>
        <p className="truncate text-xs text-ink-500">{fileName ?? "No file uploaded yet"}</p>
      </div>
      <Button
        type="button"
        size="sm"
        variant={fileName ? "ghost" : "secondary"}
        onClick={() => inputRef.current?.click()}
      >
        {fileName ? "Replace" : "Upload"}
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onPick(file);
        }}
      />
    </div>
  );
}

export function PreCheckIn() {
  const navigate = useNavigate();
  const patient = useHospitalStore((s) => s.patients.find((p) => p.id === DEMO_PATIENT_ID))!;
  const doctor = useHospitalStore((s) => s.doctors.find((d) => d.id === patient.doctorId))!;
  const completePreCheckIn = useHospitalStore((s) => s.completePreCheckIn);

  const [idFileName, setIdFileName] = useState<string | null>(null);
  const [insuranceFileName, setInsuranceFileName] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const readyToSubmit = Boolean(idFileName && insuranceFileName && confirmed) && !verifying;

  function handleSubmit() {
    if (!readyToSubmit) return;
    setVerifying(true);
    setTimeout(() => {
      completePreCheckIn(patient.id);
      setVerifying(false);
      navigate("/pass");
    }, 1500);
  }

  return (
    <PatientShell
      title="Digital pre-check-in"
      subtitle={`${doctor.department} · ${clockLabel(patient.scheduledTime)}`}
      onBack={() => navigate("/appointment")}
      footer={
        <Button className="w-full" size="lg" disabled={!readyToSubmit} onClick={handleSubmit}>
          {verifying ? "Verifying…" : "Submit pre-check-in"}
        </Button>
      }
    >
      <Card className="p-5">
        <p className="mb-3 text-sm font-semibold text-ink-900">Confirm your details</p>
        <dl className="space-y-3">
          <div className="flex justify-between">
            <dt className="text-sm text-ink-500">Emirates ID</dt>
            <dd className="text-sm font-medium text-ink-900">{patient.emiratesIdMasked}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-sm text-ink-500">Insurance</dt>
            <dd className="text-sm font-medium text-ink-900">{patient.insuranceProvider}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-sm text-ink-500">Phone</dt>
            <dd className="text-sm font-medium text-ink-900">{patient.phone}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-sm text-ink-500">Appointment</dt>
            <dd className="text-sm font-medium text-ink-900">
              {doctor.name}, {clockLabel(patient.scheduledTime)}
            </dd>
          </div>
        </dl>
      </Card>

      <Card className="mt-4 p-5">
        <p className="mb-3 text-sm font-semibold text-ink-900">Upload documents (simulated)</p>
        <div className="space-y-3">
          <UploadRow label="Emirates ID" fileName={idFileName} onPick={(f) => setIdFileName(f.name)} />
          <UploadRow label="Insurance card" fileName={insuranceFileName} onPick={(f) => setInsuranceFileName(f.name)} />
        </div>
        <EstimateNote className="mt-3">
          Prototype simulation — documents are not uploaded, stored, or verified against any real system.
        </EstimateNote>
      </Card>

      <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-ink-100 bg-white p-4">
        <input
          type="checkbox"
          checked={confirmed}
          onChange={(e) => setConfirmed(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-brand-600"
        />
        <span className="text-sm text-ink-700">
          I confirm the information above is accurate and I'd like to complete registration digitally ahead of my visit.
        </span>
      </label>
    </PatientShell>
  );
}
