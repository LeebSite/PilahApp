import assert from 'node:assert/strict';
import test from 'node:test';

import { isLikelyCameraMedia } from '../src/lib/cameraMedia';

test('hasil kamera dikenali dari pola nama file iPhone', () => {
  assert.equal(isLikelyCameraMedia({ filename: 'IMG_1234.HEIC' }), true);
  assert.equal(isLikelyCameraMedia({ filename: 'IMG_E1234.JPG' }), true);
  assert.equal(isLikelyCameraMedia({ filename: 'IMG_1234.MOV' }), true);
});

test('screenshot dan rekaman layar bukan hasil kamera', () => {
  assert.equal(
    isLikelyCameraMedia({ filename: 'IMG_1234.PNG', mediaSubtypes: ['screenshot'] }),
    false,
  );
  assert.equal(
    isLikelyCameraMedia({ filename: 'IMG_1234.MOV', mediaSubtypes: ['screenRecording'] }),
    false,
  );
});

test('kiriman dan unduhan bukan hasil kamera', () => {
  assert.equal(isLikelyCameraMedia({ filename: 'IMG-20261230-WA0001.jpg' }), false);
  assert.equal(
    isLikelyCameraMedia({ filename: 'IMG_1234.JPG', albumTitle: 'WhatsApp' }),
    false,
  );
  assert.equal(
    isLikelyCameraMedia({ filename: 'IMG_1234.JPG', albumTitle: 'Downloads' }),
    false,
  );
  assert.equal(isLikelyCameraMedia({ filename: 'meme-lucu.jpg' }), false);
  assert.equal(isLikelyCameraMedia({ filename: null }), false);
});
