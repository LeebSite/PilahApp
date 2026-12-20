export function formatBytes(bytes: number | null | undefined): string {
  if (bytes == null || !Number.isFinite(bytes) || bytes < 0) return 'Ukuran belum diketahui';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let value = bytes / 1024;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  const digits = value >= 100 ? 0 : value >= 10 ? 1 : 2;
  return `${value.toFixed(digits).replace('.', ',')} ${units[unitIndex]}`;
}

export function formatDuration(milliseconds: number | null | undefined): string {
  if (milliseconds == null || !Number.isFinite(milliseconds) || milliseconds < 0) return '-';
  const total = Math.round(milliseconds / 1000);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const mm = hours > 0 ? String(minutes).padStart(2, '0') : String(minutes);
  const ss = String(secs).padStart(2, '0');
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function formatDate(timestamp: number | null | undefined): string {
  if (!timestamp) return 'Tanggal tidak diketahui';
  const milliseconds = timestamp > 100_000_000_000 ? timestamp : timestamp * 1000;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(milliseconds));
}

export function totalKnownBytes(items: { sizeBytes: number | null }[]): {
  total: number;
  unknownCount: number;
} {
  let total = 0;
  let unknownCount = 0;
  for (const item of items) {
    if (item.sizeBytes == null) unknownCount += 1;
    else total += item.sizeBytes;
  }
  return { total, unknownCount };
}
