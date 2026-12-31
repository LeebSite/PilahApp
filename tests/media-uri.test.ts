import assert from 'node:assert/strict';
import test from 'node:test';

import { resolveMediaUri } from '../src/lib/mediaUri';

test('PhotoKit IDs get the scheme required by native image previews', () => {
  assert.equal(resolveMediaUri('asset-id'), 'ph://asset-id');
});

test('existing media URIs are preserved', () => {
  assert.equal(resolveMediaUri('ph://asset-id'), 'ph://asset-id');
  assert.equal(resolveMediaUri('file:///photo.jpg'), 'file:///photo.jpg');
});
