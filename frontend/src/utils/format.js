export const DAY_NAMES = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export function dayName(day) {
  return DAY_NAMES[day - 1] ?? `Day ${day}`;
}

export function toTimeInput(value) {
  return value ? String(value).slice(0, 5) : '';
}

export function formatRange(start, end) {
  return `${toTimeInput(start)}–${toTimeInput(end)}`;
}
