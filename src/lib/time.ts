/** All "virtual clock" values are minutes since midnight, on a simulated demo timeline. */

export function clockLabel(minutesSinceMidnight: number): string {
  const total = Math.round(minutesSinceMidnight);
  const h24 = Math.floor(total / 60) % 24;
  const m = ((total % 60) + 60) % 60;
  const period = h24 >= 12 ? "PM" : "AM";
  let h12 = h24 % 12;
  if (h12 === 0) h12 = 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}

export function durationLabel(minutes: number): string {
  const m = Math.max(0, Math.round(minutes));
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return rem === 0 ? `${h} hr` : `${h} hr ${rem} min`;
}

export function relativeMinutesLabel(minutes: number): string {
  const m = Math.round(minutes);
  if (m <= 0) return "now";
  if (m === 1) return "1 minute";
  return `${m} minutes`;
}
