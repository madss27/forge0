import { create } from "zustand";
import type { AppNotification, Doctor, Patient } from "../types";
import { DOCTORS, PATIENTS, INITIAL_VIRTUAL_CLOCK, DEMO_PATIENT_ID } from "../data/seed";
import { projectDoctorQueue, pickNextPatient } from "../lib/predictions";
import { clockLabel } from "../lib/time";

function withProjections(doctors: Doctor[], patients: Patient[], virtualClock: number): Patient[] {
  const map = new Map<string, ReturnType<typeof projectDoctorQueue>["byPatient"][string]>();
  doctors.forEach((doc) => {
    const proj = projectDoctorQueue(doc, patients, virtualClock);
    Object.entries(proj.byPatient).forEach(([pid, vals]) => map.set(pid, vals));
  });
  return patients.map((p) => {
    const vals = map.get(p.id);
    if (!vals) return p;
    return {
      ...p,
      predictedStart: vals.predictedStart,
      predictedEnd: vals.predictedEnd,
      estWaitMinutes: vals.estWaitMinutes,
      confidence: vals.confidence,
      physicalPosition: vals.physicalPosition,
      physicalAhead: vals.physicalPosition != null ? vals.physicalPosition - 1 : undefined,
    };
  });
}

let notifSeq = 0;
function makeNotification(
  virtualClock: number,
  tone: AppNotification["tone"],
  title: string,
  body: string,
  patientId?: string,
): AppNotification {
  notifSeq += 1;
  return {
    id: `n-${Date.now()}-${notifSeq}`,
    title,
    body,
    createdAtVirtual: virtualClock,
    createdAt: Date.now(),
    read: false,
    toastShown: false,
    tone,
    patientId,
  };
}

interface HospitalState {
  virtualClock: number;
  doctors: Doctor[];
  patients: Patient[];
  notifications: AppNotification[];

  updatePatientProfile: (patientId: string, updates: Partial<Pick<Patient, "phone" | "insuranceProvider">>) => void;
  completePreCheckIn: (patientId: string) => void;
  simulateArrival: (patientId: string) => void;
  nextPatient: (doctorId: string) => void;
  simulateDelay: (doctorId: string) => void;
  simulateNoShow: (doctorId: string) => void;
  patientArrivedLate: (doctorId: string) => void;
  markNotificationsRead: () => void;
  dismissToast: (id: string) => void;
  resetDemo: () => void;
}

export const useHospitalStore = create<HospitalState>((set) => ({
  virtualClock: INITIAL_VIRTUAL_CLOCK,
  doctors: structuredClone(DOCTORS),
  patients: withProjections(DOCTORS, structuredClone(PATIENTS), INITIAL_VIRTUAL_CLOCK),
  notifications: [],

  updatePatientProfile: (patientId, updates) =>
    set((state) => ({
      patients: state.patients.map((p) => (p.id === patientId ? { ...p, ...updates } : p)),
    })),

  completePreCheckIn: (patientId) =>
    set((state) => {
      const patients = state.patients.map((p) =>
        p.id === patientId
          ? {
              ...p,
              status: "PRE_CHECKED_IN" as const,
              preCheckIn: {
                idConfirmed: true,
                insuranceConfirmed: true,
                idImageName: "emirates-id-front.jpg",
                insuranceImageName: "insurance-card.jpg",
                verifiedAt: state.virtualClock,
                outcome: "GREEN" as const,
              },
            }
          : p,
      );
      const notif = makeNotification(
        state.virtualClock,
        "success",
        "Pre-check-in complete",
        "You're ready for Express Check-in. Your digital hospital pass is ready.",
        patientId,
      );
      return { patients, notifications: [notif, ...state.notifications] };
    }),

  simulateArrival: (patientId) =>
    set((state) => {
      let patients = state.patients.map((p) =>
        p.id === patientId ? { ...p, status: "WAITING" as const, checkInMethod: "EXPRESS" as const } : p,
      );
      patients = withProjections(state.doctors, patients, state.virtualClock);
      const patient = patients.find((p) => p.id === patientId)!;
      const doctor = state.doctors.find((d) => d.id === patient.doctorId);
      const notif = makeNotification(
        state.virtualClock,
        "success",
        "You're checked in",
        `You're #${(patient.physicalAhead ?? 0) + 1} in the queue for ${doctor?.name ?? "your doctor"}. Estimated wait ${patient.estWaitMinutes ?? "—"} min.`,
        patientId,
      );
      return { patients, notifications: [notif, ...state.notifications] };
    }),

  nextPatient: (doctorId) =>
    set((state) => {
      const doctor = state.doctors.find((d) => d.id === doctorId);
      if (!doctor) return {};

      let patients = [...state.patients];
      let virtualClock = state.virtualClock;
      const current = patients.find((p) => p.doctorId === doctorId && p.status === "IN_CONSULTATION");

      if (current) {
        const proj = projectDoctorQueue(doctor, patients, virtualClock).byPatient[current.id];
        const finishAt = proj ? proj.predictedEnd : virtualClock;
        virtualClock = Math.max(virtualClock, finishAt);
        patients = patients.map((p) =>
          p.id === current.id
            ? {
                ...p,
                status: "COMPLETED" as const,
                completedAt: finishAt,
                actualDuration: finishAt - (p.consultStartedAt ?? finishAt),
              }
            : p,
        );
      }

      const next = pickNextPatient(doctor, patients);
      if (next) {
        patients = patients.map((p) =>
          p.id === next.id
            ? {
                ...p,
                status: "IN_CONSULTATION" as const,
                consultStartedAt: virtualClock,
                checkInMethod: p.checkInMethod ?? "RECEPTION",
              }
            : p,
        );
      }

      patients = withProjections(state.doctors, patients, virtualClock);

      const newNotifs: AppNotification[] = [];
      if (next) {
        newNotifs.push(
          makeNotification(virtualClock, "info", "Now in consultation", `${next.name} (${next.id}) has been called in to ${doctor.room}.`),
        );
      }
      const demoPatient = patients.find((p) => p.id === DEMO_PATIENT_ID);
      if (demoPatient && demoPatient.doctorId === doctorId) {
        if (demoPatient.status === "IN_CONSULTATION") {
          newNotifs.push(
            makeNotification(virtualClock, "success", "Please proceed", `It's your turn. Please proceed to ${doctor.room}.`, demoPatient.id),
          );
        } else if (demoPatient.physicalPosition === 1) {
          newNotifs.push(
            makeNotification(virtualClock, "warning", "You are next", `You are next. Please make your way to ${doctor.room}.`, demoPatient.id),
          );
        }
      }

      return { patients, virtualClock, notifications: [...newNotifs, ...state.notifications] };
    }),

  simulateDelay: (doctorId) =>
    set((state) => {
      const doctor = state.doctors.find((d) => d.id === doctorId);
      const current = state.patients.find((p) => p.doctorId === doctorId && p.status === "IN_CONSULTATION");
      if (!doctor || !current) return {};

      const bump = 6 + Math.floor(Math.random() * 5); // 6-10 min
      const prevDemo = projectDoctorQueue(doctor, state.patients, state.virtualClock).byPatient[DEMO_PATIENT_ID];

      let patients = state.patients.map((p) =>
        p.id === current.id ? { ...p, actualDuration: (p.actualDuration ?? p.estDuration) + bump } : p,
      );
      const doctors = state.doctors.map((d) => (d.id === doctorId ? { ...d, runningBehindMin: d.runningBehindMin + bump } : d));
      patients = withProjections(doctors, patients, state.virtualClock);

      const updatedDoctor = doctors.find((d) => d.id === doctorId)!;
      const newNotifs: AppNotification[] = [
        makeNotification(
          state.virtualClock,
          "warning",
          `${doctor.name} running behind`,
          `${doctor.name} is now running about ${updatedDoctor.runningBehindMin} min behind schedule.`,
        ),
      ];
      const newDemo = patients.find((p) => p.id === DEMO_PATIENT_ID);
      if (newDemo && newDemo.doctorId === doctorId && prevDemo && newDemo.predictedStart != null) {
        newNotifs.push(
          makeNotification(
            state.virtualClock,
            "warning",
            "Estimated time updated",
            `Your estimated consultation time has changed from ${clockLabel(prevDemo.predictedStart)} to ${clockLabel(newDemo.predictedStart)}.`,
            DEMO_PATIENT_ID,
          ),
        );
      }

      return { patients, doctors, notifications: [...newNotifs, ...state.notifications] };
    }),

  simulateNoShow: (doctorId) =>
    set((state) => {
      const doctor = state.doctors.find((d) => d.id === doctorId);
      const target = state.patients
        .filter((p) => p.doctorId === doctorId && p.status === "WAITING")
        .sort((a, b) => a.queueOrder - b.queueOrder)[0];
      if (!doctor || !target) return {};

      let patients = state.patients.map((p) => (p.id === target.id ? { ...p, status: "NO_SHOW" as const } : p));
      patients = withProjections(state.doctors, patients, state.virtualClock);

      const newNotifs: AppNotification[] = [
        makeNotification(state.virtualClock, "info", "No-show recorded", `${target.name} (${target.id}) did not check in for their slot. The queue has moved up.`),
      ];
      const demoPatient = patients.find((p) => p.id === DEMO_PATIENT_ID);
      if (demoPatient && demoPatient.doctorId === doctorId && demoPatient.status === "WAITING") {
        newNotifs.push(
          makeNotification(
            state.virtualClock,
            "success",
            "Your wait just got shorter",
            `A slot opened up. Your estimated wait is now ${demoPatient.estWaitMinutes} min.`,
            DEMO_PATIENT_ID,
          ),
        );
      }
      return { patients, notifications: [...newNotifs, ...state.notifications] };
    }),

  patientArrivedLate: (doctorId) =>
    set((state) => {
      const doctor = state.doctors.find((d) => d.id === doctorId);
      const overdue = state.patients
        .filter((p) => p.doctorId === doctorId && p.status === "SCHEDULED" && p.scheduledTime <= state.virtualClock)
        .sort((a, b) => a.scheduledTime - b.scheduledTime)[0];
      if (!doctor || !overdue) return {};

      const presentActive = state.patients
        .filter((p) => p.doctorId === doctorId && (p.status === "WAITING" || p.status === "LATE") && p.id !== overdue.id)
        .sort((a, b) => a.queueOrder - b.queueOrder);

      let newOrder: number;
      if (presentActive.length >= 2) {
        const after = presentActive[1];
        const beyond = presentActive[2];
        newOrder = beyond ? (after.queueOrder + beyond.queueOrder) / 2 : after.queueOrder + 5;
      } else if (presentActive.length === 1) {
        newOrder = presentActive[0].queueOrder + 5;
      } else {
        newOrder = state.virtualClock + 5;
      }

      let patients = state.patients.map((p) =>
        p.id === overdue.id
          ? {
              ...p,
              status: "LATE" as const,
              queueOrder: newOrder,
              checkInMethod: p.checkInMethod ?? "RECEPTION",
              lateNote: "Late — waiting for next suitable slot",
            }
          : p,
      );
      patients = withProjections(state.doctors, patients, state.virtualClock);

      const notif = makeNotification(
        state.virtualClock,
        "warning",
        "Patient marked late",
        `${overdue.name} (${overdue.id}) missed their slot with ${doctor.name}. They'll be seen at the next suitable opening without losing their place in line.`,
      );
      return { patients, notifications: [notif, ...state.notifications] };
    }),

  markNotificationsRead: () => set((state) => ({ notifications: state.notifications.map((n) => ({ ...n, read: true })) })),
  dismissToast: (id) => set((state) => ({ notifications: state.notifications.map((n) => (n.id === id ? { ...n, toastShown: true } : n)) })),

  resetDemo: () =>
    set(() => ({
      virtualClock: INITIAL_VIRTUAL_CLOCK,
      doctors: structuredClone(DOCTORS),
      patients: withProjections(DOCTORS, structuredClone(PATIENTS), INITIAL_VIRTUAL_CLOCK),
      notifications: [],
    })),
}));
