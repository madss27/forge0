import { useNavigate } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { PatientShell } from "../../components/patient/PatientShell";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { useHospitalStore } from "../../store/hospitalStore";
import { DEMO_PATIENT_ID } from "../../data/seed";
import { clockLabel } from "../../lib/time";

export function HospitalPass() {
  const navigate = useNavigate();
  const patient = useHospitalStore((s) => s.patients.find((p) => p.id === DEMO_PATIENT_ID))!;
  const doctor = useHospitalStore((s) => s.doctors.find((d) => d.id === patient.doctorId))!;
  const simulateArrival = useHospitalStore((s) => s.simulateArrival);

  const passReady = patient.status === "PRE_CHECKED_IN";
  const alreadyArrived = patient.status !== "SCHEDULED" && patient.status !== "PRE_CHECKED_IN";

  const qrPayload = JSON.stringify({
    pass: "SMARTOPD-HOSPITAL-PASS",
    patientId: patient.id,
    doctorId: doctor.id,
    dept: doctor.department,
    ts: patient.scheduledTime,
  });

  function handleArrival() {
    simulateArrival(patient.id);
    navigate("/queue");
  }

  return (
    <PatientShell
      title="Smart Hospital Pass"
      onBack={() => navigate("/appointment")}
      footer={
        alreadyArrived ? (
          <Button className="w-full" size="lg" onClick={() => navigate("/queue")}>
            View Live Queue
          </Button>
        ) : (
          <Button className="w-full" size="lg" disabled={!passReady} onClick={handleArrival}>
            Simulate Arrival
          </Button>
        )
      }
    >
      <Card className="overflow-hidden p-0">
        <div className="bg-brand-700 px-5 py-4 text-white">
          <p className="text-[11px] font-semibold tracking-widest uppercase opacity-80">SmartOPD AI · Digital Pass</p>
          <p className="text-lg font-semibold">{patient.name}</p>
        </div>

        <div className="flex flex-col items-center gap-3 border-b border-ink-100 px-5 py-6">
          <div className="rounded-2xl border border-ink-100 bg-white p-3 shadow-card">
            <QRCodeSVG value={qrPayload} size={168} bgColor="#ffffff" fgColor="#101a24" level="M" />
          </div>
          <span
            className={
              "rounded-full px-3 py-1 text-xs font-semibold " +
              (alreadyArrived ? "bg-brand-100 text-brand-800" : passReady ? "bg-brand-600 text-white" : "bg-ink-100 text-ink-500")
            }
          >
            {alreadyArrived ? "Checked in — in queue" : passReady ? "Ready for Express Check-in" : "Complete pre-check-in to activate"}
          </span>
        </div>

        <dl className="grid grid-cols-2 gap-4 px-5 py-4">
          <div>
            <dt className="text-xs text-ink-400">Department</dt>
            <dd className="text-sm font-semibold text-ink-900">{doctor.department}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink-400">Doctor</dt>
            <dd className="text-sm font-semibold text-ink-900">{doctor.name}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink-400">Appointment</dt>
            <dd className="text-sm font-semibold text-ink-900">{clockLabel(patient.scheduledTime)}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink-400">Pass ID</dt>
            <dd className="text-sm font-semibold text-ink-900">{patient.id}</dd>
          </div>
        </dl>
      </Card>

      <Card className="mt-4 p-5">
        <p className="mb-3 text-sm font-semibold text-ink-900">You're skipping the reception token</p>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-ink-50 p-3">
            <p className="mb-2 text-[11px] font-semibold tracking-wide text-ink-400 uppercase">Normal process</p>
            <ol className="space-y-1 text-xs text-ink-500">
              <li>1. Take token</li>
              <li>2. Wait for reception</li>
              <li>3. Hand over ID / insurance</li>
              <li>4. Take another token</li>
              <li>5. Wait for doctor</li>
            </ol>
          </div>
          <div className="rounded-xl bg-brand-50 p-3">
            <p className="mb-2 text-[11px] font-semibold tracking-wide text-brand-600 uppercase">With Express Check-in</p>
            <ol className="space-y-1 text-xs text-brand-800">
              <li>1. Arrive</li>
              <li>2. Scan pass at kiosk</li>
              <li>3. Join doctor's queue instantly</li>
            </ol>
          </div>
        </div>
      </Card>
    </PatientShell>
  );
}
