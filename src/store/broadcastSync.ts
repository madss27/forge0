import { useHospitalStore } from "./hospitalStore";

/**
 * Keeps every open tab/window (patient app + dashboard) in sync so the demo
 * can be run with the dashboard on a laptop and the patient app on a phone.
 * There's no backend in this prototype, so tabs sync directly via
 * BroadcastChannel — a real deployment would instead subscribe to hospital
 * system events over the network.
 */
const CHANNEL_NAME = "smartopd-sync-v1";
const TAB_ID = Math.random().toString(36).slice(2);

const SYNCED_KEYS = ["virtualClock", "doctors", "patients", "notifications"] as const;
type SyncedState = Pick<ReturnType<typeof useHospitalStore.getState>, (typeof SYNCED_KEYS)[number]>;

let started = false;
let applyingRemote = false;

export function initBroadcastSync() {
  if (started || typeof window === "undefined" || !("BroadcastChannel" in window)) return;
  started = true;

  const channel = new BroadcastChannel(CHANNEL_NAME);

  channel.onmessage = (event: MessageEvent<{ tabId: string; snapshot: SyncedState }>) => {
    if (event.data.tabId === TAB_ID) return;
    applyingRemote = true;
    useHospitalStore.setState(event.data.snapshot);
    applyingRemote = false;
  };

  useHospitalStore.subscribe((state) => {
    if (applyingRemote) return;
    const snapshot: SyncedState = {
      virtualClock: state.virtualClock,
      doctors: state.doctors,
      patients: state.patients,
      notifications: state.notifications,
    };
    channel.postMessage({ tabId: TAB_ID, snapshot });
  });
}
