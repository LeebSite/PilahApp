import { openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';

import { makeDecisionRecord, type DecisionRecord } from '../lib/decisions';
import { computeStats, type PilahStats } from '../lib/stats';
import type { Decision, MediaItem } from '../types';

let db: SQLiteDatabase | null = null;

function getDb(): SQLiteDatabase {
  if (!db) {
    db = openDatabaseSync('pilah.db');
    db.execSync(`
      CREATE TABLE IF NOT EXISTS decisions (
        asset_id TEXT PRIMARY KEY NOT NULL,
        decision TEXT NOT NULL,
        decided_at INTEGER NOT NULL,
        snooze_until INTEGER,
        filename TEXT,
        media_type TEXT,
        width INTEGER,
        height INTEGER,
        duration REAL,
        creation_time INTEGER,
        size_bytes INTEGER,
        is_in_cloud INTEGER,
        album_title TEXT
      );
      CREATE TABLE IF NOT EXISTS deletion_history (
        asset_id TEXT PRIMARY KEY NOT NULL,
        media_type TEXT NOT NULL,
        size_bytes INTEGER,
        deleted_at INTEGER NOT NULL
      );
    `);
  }
  return db;
}

type Row = {
  asset_id: string;
  decision: Decision;
  decided_at: number;
  snooze_until: number | null;
  filename: string | null;
  media_type: string | null;
  width: number | null;
  height: number | null;
  duration: number | null;
  creation_time: number | null;
  size_bytes: number | null;
  is_in_cloud: number | null;
  album_title: string | null;
};

export function loadDecisionRecords(): Map<string, DecisionRecord> {
  const rows = getDb().getAllSync<Row>('SELECT * FROM decisions');
  const map = new Map<string, DecisionRecord>();
  for (const row of rows) {
    map.set(row.asset_id, {
      decision: row.decision,
      decidedAt: row.decided_at,
      snoozeUntil: row.snooze_until,
    });
  }
  return map;
}

export function saveDecision(item: MediaItem, decision: Decision, now = Date.now()): void {
  const record = makeDecisionRecord(decision, now);
  getDb().runSync(
    `INSERT INTO decisions
       (asset_id, decision, decided_at, snooze_until, filename, media_type, width, height,
        duration, creation_time, size_bytes, is_in_cloud, album_title)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(asset_id) DO UPDATE SET
       decision = excluded.decision,
       decided_at = excluded.decided_at,
       snooze_until = excluded.snooze_until,
       filename = excluded.filename,
       media_type = excluded.media_type,
       width = excluded.width,
       height = excluded.height,
       duration = excluded.duration,
       creation_time = excluded.creation_time,
       size_bytes = excluded.size_bytes,
       is_in_cloud = excluded.is_in_cloud,
       album_title = excluded.album_title`,
    [
      item.id,
      record.decision,
      record.decidedAt,
      record.snoozeUntil,
      item.filename,
      item.mediaType,
      item.width,
      item.height,
      item.duration,
      item.creationTime,
      item.sizeBytes,
      item.isInCloud == null ? null : item.isInCloud ? 1 : 0,
      item.albumTitle,
    ],
  );
}

export function updateDecisionSize(assetId: string, sizeBytes: number | null, isInCloud: boolean | null): void {
  getDb().runSync('UPDATE decisions SET size_bytes = ?, is_in_cloud = ? WHERE asset_id = ?', [
    sizeBytes,
    isInCloud == null ? null : isInCloud ? 1 : 0,
    assetId,
  ]);
}

export function removeDecision(assetId: string): void {
  getDb().runSync('DELETE FROM decisions WHERE asset_id = ?', [assetId]);
}

export function removeDecisions(assetIds: string[]): void {
  const database = getDb();
  database.withTransactionSync(() => {
    for (const id of assetIds) {
      database.runSync('DELETE FROM decisions WHERE asset_id = ?', [id]);
    }
  });
}

export function countReviewDecisions(): number {
  const row = getDb().getFirstSync<{ total: number }>(
    "SELECT COUNT(*) AS total FROM decisions WHERE decision IN ('keep', 'skip')",
  );
  return row?.total ?? 0;
}

export function resetReviewDecisions(): number {
  const result = getDb().runSync("DELETE FROM decisions WHERE decision IN ('keep', 'skip')");
  return result.changes;
}

export function loadTrashItems(): MediaItem[] {
  const rows = getDb().getAllSync<Row>(
    "SELECT * FROM decisions WHERE decision = 'trash' ORDER BY decided_at ASC",
  );
  return rows.map((row) => ({
    id: row.asset_id,
    filename: row.filename,
    mediaType: row.media_type === 'video' ? 'video' : 'image',
    width: row.width,
    height: row.height,
    duration: row.duration,
    creationTime: row.creation_time,
    sizeBytes: row.size_bytes,
    isInCloud: row.is_in_cloud == null ? null : row.is_in_cloud === 1,
    albumTitle: row.album_title,
  }));
}

export function countTrash(): number {
  const row = getDb().getFirstSync<{ total: number }>(
    "SELECT COUNT(*) AS total FROM decisions WHERE decision = 'trash'",
  );
  return row?.total ?? 0;
}


export function recordDeletions(items: MediaItem[], now = Date.now()): void {
  const database = getDb();
  database.withTransactionSync(() => {
    for (const item of items) {
      database.runSync(
        `INSERT INTO deletion_history (asset_id, media_type, size_bytes, deleted_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(asset_id) DO NOTHING`,
        [item.id, item.mediaType, item.sizeBytes, now],
      );
    }
  });
}

export function loadStats(): PilahStats {
  const deletions = getDb()
    .getAllSync<{ media_type: string; size_bytes: number | null; deleted_at: number }>(
      'SELECT media_type, size_bytes, deleted_at FROM deletion_history',
    )
    .map((row) => ({
      mediaType: row.media_type === 'video' ? ('video' as const) : ('image' as const),
      sizeBytes: row.size_bytes,
      deletedAt: row.deleted_at,
    }));
  const decisions = getDb().getAllSync<{ decision: Decision }>(
    'SELECT decision FROM decisions',
  );
  return computeStats({ deletions, decisions, trashItems: loadTrashItems() });
}
