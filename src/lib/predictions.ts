import type { Confidence, Doctor, Patient } from "../types";

const ACTIVE_STATUSES = new Set(["SCHEDULED", "WAITING", "LATE", "IN_CONSULTATION"]);

export interface QueueProjection {
  /** patientId -> computed fields */
  byPatient: Record<
    string,
    {
      predictedStart: number;
      predictedEnd: number;
      estWaitMinutes: number;
      confidence: Confidence;
      /** 1-based position among physically-present patients (WAITING / LATE), current patient excluded. */
      physicalPosition: number | null;
    }
  >;
  physicalAheadCount: Record<string, number>;
}

/**
 * Simulated AI wait-time prediction.
 *
 * Walks every non-terminal patient for a doctor in queue order, cascading
 * predicted start/end times from whichever consultation is in progress (or
 * from "now" if the clinic is idle). This is what makes the estimate update
 * automatically the moment a consultation over/under-runs, a patient is
 * marked late, or a no-show frees a slot — nobody has to touch a keyboard.
 *
 * This is a heuristic demo model, not a clinically validated prediction.
 */
export function projectDoctorQueue(
  doctor: Doctor,
  allPatients: Patient[],
  virtualClock: number,
): QueueProjection {
  const active = allPatients
    .filter((p) => p.doctorId === doctor.id && ACTIVE_STATUSES.has(p.status))
    .sort((a, b) => a.queueOrder - b.queueOrder);

  const current = active.find((p) => p.status === "IN_CONSULTATION") ?? null;
  const rest = active.filter((p) => p.status !== "IN_CONSULTATION");

  const byPatient: QueueProjection["byPatient"] = {};
  const physicalAheadCount: QueueProjection["physicalAheadCount"] = {};

  let cursor = virtualClock;

  if (current) {
    const elapsed = Math.max(0, virtualClock - (current.consultStartedAt ?? virtualClock));
    const target = current.actualDuration ?? current.estDuration;
    const remaining = Math.max(target - elapsed, 1);
    const predictedEnd = virtualClock + remaining;
    byPatient[current.id] = {
      predictedStart: current.consultStartedAt ?? virtualClock,
      predictedEnd,
      estWaitMinutes: 0,
      confidence: "High",
      physicalPosition: null,
    };
    cursor = predictedEnd;
  }

  let physicalIdx = 0;
  rest.forEach((p, idx) => {
    const predictedStart = cursor;
    const predictedEnd = predictedStart + p.estDuration;
    const isPhysicallyPresent = p.status === "WAITING" || p.status === "LATE";

    let confidence: Confidence;
    if (idx === 0) confidence = "High";
    else if (idx <= 2) confidence = "Moderate";
    else confidence = "Lower";

    byPatient[p.id] = {
      predictedStart,
      predictedEnd,
      estWaitMinutes: Math.max(Math.round(predictedStart - virtualClock), 0),
      confidence,
      physicalPosition: isPhysicallyPresent ? (physicalIdx += 1) : null,
    };
    if (isPhysicallyPresent) {
      physicalAheadCount[p.id] = physicalIdx - 1;
    }

    cursor = predictedEnd;
  });

  return { byPatient, physicalAheadCount };
}

/** Picks who should physically be called in next: first present (WAITING/LATE) patient in queue order. */
export function pickNextPatient(doctor: Doctor, allPatients: Patient[]): Patient | null {
  const candidates = allPatients
    .filter((p) => p.doctorId === doctor.id && (p.status === "WAITING" || p.status === "LATE"))
    .sort((a, b) => a.queueOrder - b.queueOrder);
  return candidates[0] ?? null;
}
