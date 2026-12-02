import { format, parseISO } from "date-fns";

export function formatDate(iso: string) {
  try {
    return format(parseISO(iso), "MMM d, yyyy");
  } catch {
    return iso;
  }
}

export function formatDateTime(iso: string) {
  try {
    return format(parseISO(iso), "MMM d · h:mm a");
  } catch {
    return iso;
  }
}

export function statusLabel(status: string) {
  return status
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function confidenceLabel(confidence: number) {
  if (confidence >= 0.93) return "High match";
  if (confidence >= 0.85) return "Strong match";
  return "Probable match";
}
