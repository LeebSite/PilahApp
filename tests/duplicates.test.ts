import assert from 'node:assert/strict';
import test from 'node:test';

import {
  findExactCandidates,
  findSimilarGroups,
  groupExactByHash,
  hashBytes,
  pickSuggestedKeep,
} from '../src/lib/duplicates';
import type { MediaItem } from '../src/types';

function photo(partial: Partial<MediaItem> & { id: string }): MediaItem {
  return {
    filename: `${partial.id}.JPG`,
    mediaType: 'image',
    width: 4032,
    height: 3024,
    duration: null,
    creationTime: 1_700_000_000_000,
    sizeBytes: 2_000_000,
    isInCloud: false,
    albumTitle: null,
    ...partial,
  };
}

test('kandidat persis butuh dimensi dan ukuran sama', () => {
  const items = [
    photo({ id: 'a' }),
    photo({ id: 'b' }),
    photo({ id: 'c', sizeBytes: 1_000_000 }),
    photo({ id: 'd', width: 1080, height: 1080 }),
    photo({ id: 'e', sizeBytes: null }),
  ];
  const candidates = findExactCandidates(items);
  assert.equal(candidates.length, 1);
  assert.deepEqual(candidates[0].map((item) => item.id), ['a', 'b']);
});

test('duplikat persis hanya yang hash isi filenya sama', () => {
  const candidates = [[photo({ id: 'a' }), photo({ id: 'b' }), photo({ id: 'c' })]];
  const hashes = new Map([
    ['a', 'sama'],
    ['b', 'sama'],
    ['c', 'beda'],
  ]);
  const groups = groupExactByHash(candidates, hashes);
  assert.equal(groups.length, 1);
  assert.equal(groups[0].kind, 'exact');
  assert.deepEqual(groups[0].items.map((item) => item.id), ['a', 'b']);
  assert.equal(groups[0].reclaimableBytes, 2_000_000);
});

test('hashBytes membedakan isi dan stabil untuk isi sama', () => {
  const a = new Uint8Array([1, 2, 3, 4]);
  const b = new Uint8Array([1, 2, 3, 5]);
  assert.equal(hashBytes(a), hashBytes(new Uint8Array([1, 2, 3, 4])));
  assert.notEqual(hashBytes(a), hashBytes(b));
});

test('foto mirip adalah rantai jepretan rapat berdimensi sama', () => {
  const base = 1_700_000_000_000;
  const items = [
    photo({ id: 'a', creationTime: base }),
    photo({ id: 'b', creationTime: base + 1_000 }),
    photo({ id: 'c', creationTime: base + 2_500 }),
    photo({ id: 'd', creationTime: base + 60_000 }),
    photo({ id: 'e', creationTime: base + 1_500, width: 1080, height: 1080 }),
  ];
  const groups = findSimilarGroups(items);
  assert.equal(groups.length, 1);
  assert.deepEqual(groups[0].items.map((item) => item.id), ['a', 'b', 'c']);
});

test('foto yang sudah masuk kelompok persis tidak diulang di kelompok mirip', () => {
  const base = 1_700_000_000_000;
  const items = [
    photo({ id: 'a', creationTime: base }),
    photo({ id: 'b', creationTime: base + 500 }),
    photo({ id: 'c', creationTime: base + 1_000 }),
  ];
  const groups = findSimilarGroups(items, new Set(['a', 'b']));
  assert.equal(groups.length, 0);
});

test('saran simpan memilih ukuran terbesar lalu paling awal', () => {
  const base = 1_700_000_000_000;
  const items = [
    photo({ id: 'kecil', sizeBytes: 500_000, creationTime: base }),
    photo({ id: 'besar-akhir', sizeBytes: 3_000_000, creationTime: base + 1_000 }),
    photo({ id: 'besar-awal', sizeBytes: 3_000_000, creationTime: base }),
  ];
  assert.equal(pickSuggestedKeep(items).id, 'besar-awal');
});
