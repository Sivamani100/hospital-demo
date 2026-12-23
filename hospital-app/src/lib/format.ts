export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function formatINRWithSlash(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}/-`;
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function generateUniqueRefNo(existingRefNos: string[]): string {
  const set = new Set(existingRefNos);
  for (let i = 0; i < 1000; i++) {
    const candidate = String(Math.floor(100000 + Math.random() * 900000));
    if (!set.has(candidate)) return candidate;
  }
  return String(Date.now()).slice(-6);
}

export function generateReceiptNo(
  prefix: "OP" | "LAB" | "PH",
  existingCount: number
): string {
  return `SH-${prefix}-${String(1001 + existingCount)}`;
}
