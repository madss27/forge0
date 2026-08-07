export type AppointmentType = "NEW" | "FOLLOW_UP";

export type PatientStatus =
  | "SCHEDULED" // has an appointment, hasn't arrived / pre-checked-in yet
  | "PRE_CHECKED_IN" // digital pre-check-in complete, not yet arrived at hospital
  | "WAITING" // physically checked in and in the live queue
  | "LATE" // was expected around now, flagged late, awaiting next suitable slot
  | "IN_CONSULTATION"
  | "COMPLETED"
  | "NO_SHOW";

export type Confidence = "High" | "Moderate" | "Lower";

export interface Doctor {
  id: string;
  name: string;
  department: string;
  room: string;
  historicalAvg: Record<AppointmentType, number>;
  runningBehindMin: number;
}

export interface PreCheckInInfo {
  idConfirmed: boolean;
  insuranceConfirmed: boolean;
  idImageName?: string;
  insuranceImageName?: string;
  verifiedAt?: number;
  outcome: "GREEN" | "YELLOW";
}

export interface Patient {
  id: string;
  name: string;
  emiratesIdMasked: string;
  insuranceProvider: string;
  phone: string;
  doctorId: string;
  type: AppointmentType;
  scheduledTime: number; // minutes since midnight
  estDuration: number; // minutes
  status: PatientStatus;
  queueOrder: number;
  checkInMethod: "EXPRESS" | "RECEPTION" | null;
  consultStartedAt?: number;
  completedAt?: number;
  actualDuration?: number;
  predictedStart?: number;
  predictedEnd?: number;
  estWaitMinutes?: number;
  confidence?: Confidence;
  /** 1-based position among physically present (WAITING/LATE) patients; null if not physically waiting. */
  physicalPosition?: number | null;
  physicalAhead?: number;
  preCheckIn?: PreCheckInInfo;
  isDemoPatient?: boolean;
  lateNote?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  createdAtVirtual: number;
  createdAt: number;
  read: boolean;
  toastShown: boolean;
  tone: "info" | "warning" | "success";
  patientId?: string;
}
