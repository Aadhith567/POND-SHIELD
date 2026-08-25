// Central place for status/severity -> label + color mapping so every page
// renders the same vocabulary consistently (see spec section 18).

export const HEALTH_STATUS = {
  HEALTHY: { label: 'Healthy', dot: 'bg-teal-600', text: 'text-teal-700', bg: 'bg-teal-100', ring: 'ring-teal-200' },
  AT_RISK: { label: 'At Risk', dot: 'bg-amber-500', text: 'text-amber-700', bg: 'bg-amber-100', ring: 'ring-amber-200' },
  CRITICAL: { label: 'Critical', dot: 'bg-crimson-600', text: 'text-crimson-700', bg: 'bg-crimson-100', ring: 'ring-crimson-200' },
};

export const SEVERITY = {
  LOW: { label: 'Low', text: 'text-teal-700', bg: 'bg-teal-100', dot: 'bg-teal-600' },
  MEDIUM: { label: 'Medium', text: 'text-amber-700', bg: 'bg-amber-100', dot: 'bg-amber-500' },
  HIGH: { label: 'High', text: 'text-clay-700', bg: 'bg-clay-100', dot: 'bg-clay-600' },
  CRITICAL: { label: 'Critical', text: 'text-crimson-700', bg: 'bg-crimson-100', dot: 'bg-crimson-600' },
};

export const ALERT_STATUS = {
  NEW: { label: 'New', text: 'text-crimson-700', bg: 'bg-crimson-100' },
  ACKNOWLEDGED: { label: 'Acknowledged', text: 'text-amber-700', bg: 'bg-amber-100' },
  UNDER_INVESTIGATION: { label: 'Under Investigation', text: 'text-teal-700', bg: 'bg-teal-100' },
  RESOLVED: { label: 'Resolved', text: 'text-ink-soft', bg: 'bg-line' },
};

export const INCIDENT_STATUS = {
  OPEN: { label: 'Open', text: 'text-crimson-700', bg: 'bg-crimson-100' },
  VERIFIED: { label: 'Verified', text: 'text-amber-700', bg: 'bg-amber-100' },
  INSPECTION_STARTED: { label: 'Inspection Started', text: 'text-clay-700', bg: 'bg-clay-100' },
  ACTION_TAKEN: { label: 'Action Taken', text: 'text-teal-700', bg: 'bg-teal-100' },
  RESOLVED: { label: 'Resolved', text: 'text-ink-soft', bg: 'bg-line' },
};

export const DETECTION_STATUS = {
  NO_ISSUE: { label: 'No Issue', text: 'text-teal-700', bg: 'bg-teal-100' },
  SUSPICIOUS: { label: 'Suspicious', text: 'text-amber-700', bg: 'bg-amber-100' },
  CONFIRMED_POLLUTION: { label: 'Confirmed Pollution', text: 'text-crimson-700', bg: 'bg-crimson-100' },
};

export function formatTime(iso) {
  if (!iso) return '--';
  return new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export function formatDateTime(iso) {
  if (!iso) return '--';
  return new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

export function timeAgo(iso) {
  if (!iso) return '--';
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  return `${Math.floor(hrs / 24)} d ago`;
}
