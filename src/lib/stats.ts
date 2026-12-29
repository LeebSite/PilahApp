export type DeletionRecord = {
  mediaType: 'image' | 'video';
  sizeBytes: number | null;
  deletedAt: number;
};

export type PilahStats = {
  freedBytes: number;
  freedUnknownCount: number;
  deletedCount: number;
  decidedCount: number;
  keepCount: number;
  skipCount: number;
  trashCount: number;
  trashKnownBytes: number;
  trashUnknownCount: number;
};

export function computeStats(input: {
  deletions: DeletionRecord[];
  decisions: { decision: 'keep' | 'skip' | 'trash' }[];
  trashItems: { sizeBytes: number | null }[];
}): PilahStats {
  let freedBytes = 0;
  let freedUnknownCount = 0;
  for (const deletion of input.deletions) {
    if (deletion.sizeBytes == null) freedUnknownCount += 1;
    else freedBytes += deletion.sizeBytes;
  }
  let trashKnownBytes = 0;
  let trashUnknownCount = 0;
  for (const item of input.trashItems) {
    if (item.sizeBytes == null) trashUnknownCount += 1;
    else trashKnownBytes += item.sizeBytes;
  }
  const count = (decision: string) =>
    input.decisions.filter((entry) => entry.decision === decision).length;
  return {
    freedBytes,
    freedUnknownCount,
    deletedCount: input.deletions.length,
    decidedCount: input.decisions.length + input.deletions.length,
    keepCount: count('keep'),
    skipCount: count('skip'),
    trashCount: input.trashItems.length,
    trashKnownBytes,
    trashUnknownCount,
  };
}
