import type { MediaItem } from '../types';

export type DuplicateKind = 'exact' | 'similar';

export type DuplicateGroup = {
  id: string;
  kind: DuplicateKind;
  items: MediaItem[];
  suggestedKeepId: string;
  reclaimableBytes: number;
  unknownSizeCount: number;
};

export const BURST_GAP_MS = 3_000;

function dimensionKey(item: MediaItem): string | null {
  if (!item.width || !item.height) return null;
  return `${item.width}x${item.height}`;
}

function creationMs(item: MediaItem): number | null {
  if (item.creationTime == null) return null;
  // expo-media-library memberi milidetik, tetapi data lama bisa berupa detik.
  return item.creationTime < 10_000_000_000 ? item.creationTime * 1000 : item.creationTime;
}

/** Foto yang disarankan disimpan: ukuran terbesar, lalu resolusi terbesar, lalu paling awal. */
export function pickSuggestedKeep(items: MediaItem[]): MediaItem {
  return [...items].sort((a, b) => {
    const sizeDiff = (b.sizeBytes ?? -1) - (a.sizeBytes ?? -1);
    if (sizeDiff !== 0) return sizeDiff;
    const pixelDiff = (b.width ?? 0) * (b.height ?? 0) - (a.width ?? 0) * (a.height ?? 0);
    if (pixelDiff !== 0) return pixelDiff;
    return (creationMs(a) ?? Number.MAX_SAFE_INTEGER) - (creationMs(b) ?? Number.MAX_SAFE_INTEGER);
  })[0];
}

function toGroup(kind: DuplicateKind, items: MediaItem[]): DuplicateGroup {
  const suggested = pickSuggestedKeep(items);
  const others = items.filter((item) => item.id !== suggested.id);
  return {
    id: `${kind}:${items.map((item) => item.id).sort().join('|')}`,
    kind,
    items: [...items].sort(
      (a, b) => (creationMs(a) ?? 0) - (creationMs(b) ?? 0),
    ),
    suggestedKeepId: suggested.id,
    reclaimableBytes: others.reduce((sum, item) => sum + (item.sizeBytes ?? 0), 0),
    unknownSizeCount: others.filter((item) => item.sizeBytes == null).length,
  };
}

/**
 * Kandidat duplikat persis sebelum hash isi file: dimensi dan ukuran byte sama.
 * Ukuran saja belum membuktikan isi sama, jadi hasil ini wajib dikonfirmasi hash.
 */
export function findExactCandidates(items: MediaItem[]): MediaItem[][] {
  const byKey = new Map<string, MediaItem[]>();
  for (const item of items) {
    const dims = dimensionKey(item);
    if (item.mediaType !== 'image' || !dims || item.sizeBytes == null) continue;
    const key = `${dims}:${item.sizeBytes}`;
    byKey.set(key, [...(byKey.get(key) ?? []), item]);
  }
  return [...byKey.values()].filter((group) => group.length >= 2);
}

/** Kelompokkan kandidat yang hash isi filenya terbukti sama. */
export function groupExactByHash(
  candidates: MediaItem[][],
  hashById: Map<string, string>,
): DuplicateGroup[] {
  const groups: DuplicateGroup[] = [];
  for (const candidate of candidates) {
    const byHash = new Map<string, MediaItem[]>();
    for (const item of candidate) {
      const hash = hashById.get(item.id);
      if (!hash) continue;
      byHash.set(hash, [...(byHash.get(hash) ?? []), item]);
    }
    for (const group of byHash.values()) {
      if (group.length >= 2) groups.push(toGroup('exact', group));
    }
  }
  return groups;
}

/**
 * Foto mirip gaya burst: dimensi sama dan waktu jepret berantai rapat.
 * Ini dugaan dari metadata, bukan perbandingan isi gambar, jadi pengguna
 * tetap meninjau pratinjaunya sebelum menandai apa pun.
 */
export function findSimilarGroups(
  items: MediaItem[],
  excludeIds: Set<string> = new Set(),
  gapMs = BURST_GAP_MS,
): DuplicateGroup[] {
  const byDims = new Map<string, MediaItem[]>();
  for (const item of items) {
    const dims = dimensionKey(item);
    if (item.mediaType !== 'image' || !dims || creationMs(item) == null) continue;
    if (excludeIds.has(item.id)) continue;
    byDims.set(dims, [...(byDims.get(dims) ?? []), item]);
  }

  const groups: DuplicateGroup[] = [];
  for (const sameDims of byDims.values()) {
    const sorted = [...sameDims].sort(
      (a, b) => (creationMs(a) ?? 0) - (creationMs(b) ?? 0),
    );
    let chain: MediaItem[] = [sorted[0]];
    for (let index = 1; index < sorted.length; index += 1) {
      const gap = (creationMs(sorted[index]) ?? 0) - (creationMs(sorted[index - 1]) ?? 0);
      if (gap <= gapMs) {
        chain.push(sorted[index]);
      } else {
        if (chain.length >= 2) groups.push(toGroup('similar', chain));
        chain = [sorted[index]];
      }
    }
    if (chain.length >= 2) groups.push(toGroup('similar', chain));
  }
  return groups;
}

/** Hash FNV-1a dua jalur atas isi file, cukup untuk membedakan kandidat seukuran. */
export function hashBytes(bytes: Uint8Array): string {
  let hashA = 0x811c9dc5;
  let hashB = 0x01000193;
  for (let index = 0; index < bytes.length; index += 1) {
    hashA ^= bytes[index];
    hashA = Math.imul(hashA, 0x01000193);
    hashB ^= bytes[index] + index;
    hashB = Math.imul(hashB, 0x85ebca6b);
  }
  return `${bytes.length}:${(hashA >>> 0).toString(16)}:${(hashB >>> 0).toString(16)}`;
}

export function sortDuplicateGroups(groups: DuplicateGroup[]): DuplicateGroup[] {
  return [...groups].sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === 'exact' ? -1 : 1;
    return b.reclaimableBytes - a.reclaimableBytes;
  });
}
