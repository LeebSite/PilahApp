import assert from 'node:assert/strict';
import test from 'node:test';

import {
  isDownloadAlbum,
  isLongVideo,
  isScreenRecording,
  isSmallImage,
  isWhatsAppAlbum,
} from '../src/lib/smartCategories';
import { computeStats } from '../src/lib/stats';

test('album WhatsApp dan unduhan dikenali dari nama album', () => {
  assert.equal(isWhatsAppAlbum('WhatsApp'), true);
  assert.equal(isWhatsAppAlbum('WhatsApp Images'), true);
  assert.equal(isWhatsAppAlbum('Camera'), false);
  assert.equal(isWhatsAppAlbum(null), false);
  assert.equal(isDownloadAlbum('Downloads'), true);
  assert.equal(isDownloadAlbum('Unduhan'), true);
  assert.equal(isDownloadAlbum('Telegram'), true);
  assert.equal(isDownloadAlbum('Liburan 2025'), false);
});

test('gambar kecil dari resolusi, bukan klaim isi', () => {
  assert.equal(isSmallImage({ mediaType: 'image', width: 640, height: 480 }), true);
  assert.equal(isSmallImage({ mediaType: 'image', width: 4032, height: 3024 }), false);
  assert.equal(isSmallImage({ mediaType: 'video', width: 640, height: 480 }), false);
  assert.equal(isSmallImage({ mediaType: 'image', width: null, height: 480 }), false);
});

test('video panjang dan rekaman layar dari metadata', () => {
  assert.equal(isLongVideo({ mediaType: 'video', duration: 5 * 60 * 1000 }), true);
  assert.equal(isLongVideo({ mediaType: 'video', duration: 60 * 1000 }), false);
  assert.equal(isScreenRecording({ mediaSubtypes: ['screenRecording'] }), true);
  assert.equal(isScreenRecording({ mediaSubtypes: ['screenshot'] }), false);
  assert.equal(isScreenRecording({}), false);
});

test('statistik memisahkan ukuran terhitung dan belum', () => {
  const stats = computeStats({
    deletions: [
      { mediaType: 'image', sizeBytes: 1000, deletedAt: 1 },
      { mediaType: 'video', sizeBytes: null, deletedAt: 2 },
    ],
    decisions: [{ decision: 'keep' }, { decision: 'skip' }, { decision: 'trash' }],
    trashItems: [{ sizeBytes: 500 }, { sizeBytes: null }],
  });
  assert.equal(stats.freedBytes, 1000);
  assert.equal(stats.freedUnknownCount, 1);
  assert.equal(stats.deletedCount, 2);
  assert.equal(stats.decidedCount, 5);
  assert.equal(stats.trashKnownBytes, 500);
  assert.equal(stats.trashUnknownCount, 1);
});
