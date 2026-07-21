import { format, formatDistanceToNowStrict } from 'date-fns';

/** Format a timestamp to time string (e.g., "10:24:15 AM") */
export function formatTime(ts: number): string {
  return format(new Date(ts), 'hh:mm:ss a');
}

/** Format a timestamp to date string (e.g., "Jul 21, 2026") */
export function formatDate(ts: number): string {
  return format(new Date(ts), 'MMM dd, yyyy');
}

/** Format a timestamp to date + time (e.g., "Jul 21, 2026 10:24 AM") */
export function formatDateTime(ts: number): string {
  return format(new Date(ts), 'MMM dd, yyyy hh:mm a');
}

/** Format a timestamp to short time (e.g., "10:24 AM") */
export function formatShortTime(ts: number): string {
  return format(new Date(ts), 'hh:mm a');
}

/** Human-readable relative time (e.g., "3 minutes ago") */
export function formatRelativeTime(ts: number): string {
  return formatDistanceToNowStrict(new Date(ts), { addSuffix: true });
}

/** Format a number with specified decimal places */
export function formatNumber(value: number, decimals: number = 1): string {
  return value.toFixed(decimals);
}

/** Format battery percentage with color hint */
export function getBatteryColor(pct: number): string {
  if (pct >= 70) return '#22C55E';
  if (pct >= 40) return '#FACC15';
  if (pct >= 20) return '#F97316';
  return '#DC2626';
}

/** Format signal strength with color hint */
export function getSignalColor(rssi: number): string {
  if (rssi >= -60) return '#22C55E';
  if (rssi >= -80) return '#84CC16';
  if (rssi >= -100) return '#FACC15';
  return '#DC2626';
}

/** Signal quality text from RSSI */
export function getSignalQuality(rssi: number): string {
  if (rssi >= -60) return 'Excellent';
  if (rssi >= -80) return 'Good';
  if (rssi >= -100) return 'Fair';
  return 'Poor';
}

/** Clamp a number between min and max */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/** Generate a CSV string from rows of data */
export function toCSV(headers: string[], rows: string[][]): string {
  const headerLine = headers.join(',');
  const dataLines = rows.map((row) => row.map((cell) => `"${cell}"`).join(','));
  return [headerLine, ...dataLines].join('\n');
}

/** Trigger a file download in the browser */
export function downloadFile(content: string, filename: string, mimeType: string = 'text/csv'): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/** Generate a unique ID */
export function uid(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
