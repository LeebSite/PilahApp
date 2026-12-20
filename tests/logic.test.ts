import assert from 'node:assert/strict';
import test from 'node:test';

import { isExcludedFromSession, makeDecisionRecord, SKIP_SNOOZE_DAYS } from '../src/lib/decisions';
import { formatBytes, formatDate, formatDuration, totalKnownBytes } from '../src/lib/format';

test('formatBytes memakai satuan yang mudah dibaca', () => {
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(1536), '1,50 KB');
  assert.equal(formatBytes(5 * 1024 * 1024), '5,00 MB');
  assert.equal(formatBytes(128 * 1024 * 1024 * 1024), '128 GB');
  assert.equal(formatBytes(null), 'Ukuran belum diketahui');
});

test('formatDuration untuk video', () => {
  assert.equal(formatDuration(65_000), '1:05');
  assert.equal(formatDuration(3_661_000), '1:01:01');
  assert.equal(formatDuration(11_783), '0:12');
  assert.equal(formatDuration(null), '-');
});

test('total keranjang memisahkan ukuran yang belum diketahui', () => {
  const result = totalKnownBytes([
    { sizeBytes: 100 },
    { sizeBytes: null },
    { sizeBytes: 250 },
  ]);
  assert.deepEqual(result, { total: 350, unknownCount: 1 });
});

test('keputusan simpan dan buang tidak muncul lagi di sesi', () => {
  const now = Date.now();
  assert.equal(isExcludedFromSession(makeDecisionRecord('keep', now), now), true);
  assert.equal(isExcludedFromSession(makeDecisionRecord('trash', now), now), true);
  assert.equal(isExcludedFromSession(undefined, now), false);
});

test('lewati muncul lagi setelah masa tunda habis', () => {
  const now = Date.now();
  const record = makeDecisionRecord('skip', now);
  assert.equal(isExcludedFromSession(record, now), true);
  const afterSnooze = now + (SKIP_SNOOZE_DAYS + 1) * 24 * 60 * 60 * 1000;
  assert.equal(isExcludedFromSession(record, afterSnooze), false);
});


test('mode tinjau ulang menampilkan lagi simpan dan lewati, bukan keranjang', () => {
  const now = Date.now();
  assert.equal(isExcludedFromSession(makeDecisionRecord('keep', now), now, 'review'), false);
  assert.equal(isExcludedFromSession(makeDecisionRecord('skip', now), now, 'review'), false);
  assert.equal(isExcludedFromSession(makeDecisionRecord('trash', now), now, 'review'), true);
});

test('formatDate menerima timestamp milidetik dari galeri', () => {
  assert.match(formatDate(Date.UTC(2025, 10, 19)), /2025/);
  assert.match(formatDate(Date.UTC(2025, 10, 19) / 1000), /2025/);
});
