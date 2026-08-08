# SmartOPD AI

**AI-powered outpatient appointment, pre-check-in, and dynamic queue orchestration — a prototype for MedHack / Forge 0 (UAE healthcare hackathon).**

SmartOPD AI is a patient-facing orchestration layer that sits on top of a hospital's existing EMR / appointment
system. It does **not** replace clinical systems, insurance adjudication, or clinical decision-making. Everything
in this prototype — the EMR, appointment feed, insurance verification, and hospital events — is **simulated** so
the product story can be demoed without a real hospital integration.

## The problem

Patients with a confirmed appointment still spend 2–4 hours at the hospital because appointment slots are static
(e.g. "10:30 AM") while real consultation durations vary wildly — a follow-up might take 5 minutes, a new
consultation 20. Doctors run late, patients arrive early or late, and no-shows leave slots empty. SmartOPD AI
gives patients a live, continuously-updating picture of when they'll actually be seen, and lets reception staff
handle disruptions (delays, no-shows, late arrivals) without any extra data entry — the system reacts to the same
events a hospital's EMR would already emit (patient checked in, consultation completed, etc).

## Tech stack

- **React 19 + TypeScript + Vite** — frontend
- **Tailwind CSS v4** — styling
- **Zustand** — in-memory application state (acts as the "simulated hospital system")
- **react-router-dom** — routing
- **qrcode.react** — the digital hospital pass QR code
- No backend / database — this is a client-only prototype. All "hospital data" is seeded in
  [`src/data/seed.ts`](src/data/seed.ts) and mutated through a small queue-engine in
  [`src/store/hospitalStore.ts`](src/store/hospitalStore.ts).
- Tabs/windows sync live via `BroadcastChannel` ([`src/store/broadcastSync.ts`](src/store/broadcastSync.ts)), so
  you can run the dashboard on a laptop and the patient app on a phone (same Wi-Fi) and watch them update each
  other in real time — no server required.

## Getting started

Requires Node.js 18+.

```bash
cd smartopd-ai
npm install
npm run dev
```

Open the printed local URL (default `http://localhost:5173`).

- **Hospital / reception dashboard:** `/` (the default landing page)
- **Patient app:** `/patient` (mobile-first — narrow your browser window, or open the printed "Network" URL on
  your phone while it's on the same Wi-Fi as your laptop)

To reproduce a fresh demo run, click **Reset demo** in the dashboard header (or just reload the page — state is
in-memory only and resets on refresh).

## Demo script (~3–4 minutes)

The whole flow below is designed to be run with the dashboard open in one window and the patient app in another
(or on a phone) so the audience can see both sides react to each other live.

1. **Patient app (`/patient`)** — Aisha Mohammed's profile, with a masked Emirates ID and an editable insurance/phone
   field. Click **Continue**.
2. **Appointment screen** — shows her 10:30 AM Dermatology appointment, the AI-predicted consultation time, a
   "recommended arrival" time (not a blanket "arrive 15 min early"), and a banner that Dr. Sara Ahmed is already
   running ~12 min behind. Click **Complete Pre-Check-In**.
3. **Pre-check-in** — confirm details, simulate uploading an Emirates ID + insurance card image, tick the
   confirmation box, submit. A brief "Verifying…" state simulates the insurance/ID check, then routes to the pass
   (green path only, as scoped for the MVP).
4. **Digital Hospital Pass** — QR code, "Ready for Express Check-in," and a side-by-side comparison of the normal
   reception-token flow vs. Express Check-in. Click **Simulate Arrival** — she joins Dr. Sara Ahmed's live queue
   without ever taking a paper token.
5. **Live Queue** — her real position, patients ahead, AI-estimated wait, and confidence level, with the explicit
   disclaimer that this is an estimate, not a guarantee.
6. **Switch to `/` (dashboard)** — same Dermatology clinic from the hospital side: current patient, full queue table
   (type, scheduled time, check-in method, queue status, estimated duration/start, status).
7. Click **Simulate Delay** — the in-consultation patient's duration increases, the doctor's "running behind"
   number grows, and predictions recompute for everyone behind them. Flip back to the patient app (or watch the
   notification bell) — Aisha gets a toast: *"Your estimated consultation time has changed from X to Y."*
8. Click **Next Patient** a couple of times — completed patients move to "Completed," the queue advances, and
   once Aisha is next she gets a *"You are next"* notification, then *"Please proceed to Consultation Room 3"*
   when she's called in.
9. Click **Patient Arrived Late** — the next overdue scheduled patient (someone who should have arrived by now)
   is flagged **Late — waiting for next suitable slot** and reinserted a couple of slots ahead rather than sent
   to the back of the line.
10. Click **Simulate No-Show** — the next waiting patient is marked as a no-show and the queue tightens up
    immediately for everyone behind them.

## What's simulated vs. what's real product thinking

| Simulated for this prototype | The actual product idea being demonstrated |
| --- | --- |
| Hospital EMR / appointment feed (`src/data/seed.ts`) | Ingesting real appointment + check-in events from the hospital's existing systems |
| Emirates ID / insurance upload & verification | A real eKYC / insurance eligibility API integration |
| "Next Patient" / "Simulate Delay" / "Simulate No-Show" / "Patient Arrived Late" buttons | Events a real deployment would receive automatically from the EMR (consultation started/ended, patient no-show) — nobody on staff has to click a button in production |
| `BroadcastChannel` cross-tab sync | A real-time backend (websocket/Firebase/etc.) pushing queue state to patient devices |
| AI wait-time prediction (`src/lib/predictions.ts`) | A heuristic cascade over historical averages + live queue state — described in-product as an estimate with a confidence level, never a clinical or operational guarantee |

## Project structure

```
src/
  data/seed.ts            demo data: 3 doctors / departments, 20 patients
  types.ts                shared domain types
  lib/
    predictions.ts        the AI wait-time prediction / queue cascade engine
    status.ts              status → label/color mapping
    time.ts                minutes-since-midnight <-> clock-label helpers
  store/
    hospitalStore.ts       zustand store = the "simulated hospital system" + queue engine actions
    broadcastSync.ts        cross-tab live sync
  components/
    ui/                    Button, Card, StatusBadge, EstimateNote
    patient/                PatientShell (mobile shell), NotificationCenter (bell + toasts)
  pages/
    patient/                Login, Appointment, PreCheckIn, HospitalPass, LiveQueue
    dashboard/              Dashboard (hospital / reception view)
```

## Notes for judges

- Built solo in ~1 week for the MedHack / Forge 0 "software every hospital should have by 2031" challenge.
- All patient names, Emirates IDs, insurance numbers, and phone numbers are fictional demo data — no real
  personal information is used anywhere in this repository.
- The prototype intentionally only demonstrates the "green" (successful) pre-check-in verification path per the
  brief; the data model supports a "yellow — action required" outcome for future work.
