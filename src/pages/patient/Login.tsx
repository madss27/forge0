import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PatientShell } from "../../components/patient/PatientShell";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { useHospitalStore } from "../../store/hospitalStore";
import { DEMO_PATIENT_ID } from "../../data/seed";
import { clockLabel } from "../../lib/time";

export function Login() {
  const navigate = useNavigate();
  const patient = useHospitalStore((s) => s.patients.find((p) => p.id === DEMO_PATIENT_ID))!;
  const doctor = useHospitalStore((s) => s.doctors.find((d) => d.id === patient.doctorId))!;
  const updateProfile = useHospitalStore((s) => s.updatePatientProfile);

  const [editing, setEditing] = useState(false);
  const [phone, setPhone] = useState(patient.phone);
  const [insurance, setInsurance] = useState(patient.insuranceProvider);

  function saveEdits() {
    updateProfile(patient.id, { phone, insuranceProvider: insurance });
    setEditing(false);
  }

  return (
    <PatientShell
      title="Welcome back"
      subtitle="Patient sign-in (demo)"
      footer={
        <Button className="w-full" size="lg" onClick={() => navigate("/appointment")}>
          Continue
        </Button>
      }
    >
      <div className="mb-5 flex flex-col items-center gap-3 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-2xl font-semibold text-brand-700">
          {patient.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
        </div>
        <div>
          <h2 className="text-xl font-semibold text-ink-900">{patient.name}</h2>
          <p className="text-sm text-ink-500">Signed in with UAE Pass (simulated)</p>
        </div>
      </div>

      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm font-semibold text-ink-900">Patient profile</p>
          {!editing ? (
            <button onClick={() => setEditing(true)} className="text-xs font-semibold text-brand-600 hover:text-brand-700">
              Edit
            </button>
          ) : (
            <button onClick={saveEdits} className="text-xs font-semibold text-brand-600 hover:text-brand-700">
              Save
            </button>
          )}
        </div>

        <dl className="space-y-4">
          <Field label="Full name" value={patient.name} />
          <Field label="Emirates ID" value={patient.emiratesIdMasked} hint="Masked for privacy" />
          {editing ? (
            <div>
              <dt className="text-xs font-medium text-ink-400">Insurance provider</dt>
              <input
                value={insurance}
                onChange={(e) => setInsurance(e.target.value)}
                className="mt-1 w-full rounded-lg border border-ink-200 px-3 py-2 text-sm text-ink-900 focus:border-brand-400 focus:ring-2 focus:ring-brand-100 focus:outline-none"
              />
            </div>
          ) : (
            <Field label="Insurance provider" value={patient.insuranceProvider} />
          )}
          {editing ? (
            <div>
              <dt className="text-xs font-medium text-ink-400">Phone number</dt>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1 w-full rounded-lg border border-ink-200 px-3 py-2 text-sm text-ink-900 focus:border-brand-400 focus:ring-2 focus:ring-brand-100 focus:outline-none"
              />
            </div>
          ) : (
            <Field label="Phone number" value={phone} />
          )}
        </dl>
      </Card>

      <Card className="mt-4 p-5">
        <p className="mb-1 text-xs font-semibold tracking-wide text-ink-400 uppercase">Upcoming appointment</p>
        <p className="text-base font-semibold text-ink-900">
          {doctor.department} · {doctor.name}
        </p>
        <p className="text-sm text-ink-500">Today at {clockLabel(patient.scheduledTime)}</p>
      </Card>
    </PatientShell>
  );
}

function Field({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div>
      <dt className="text-xs font-medium text-ink-400">{label}</dt>
      <dd className="text-sm font-medium text-ink-900">{value}</dd>
      {hint && <p className="text-[11px] text-ink-400">{hint}</p>}
    </div>
  );
}
