import assert from 'node:assert/strict';
import test from 'node:test';
import { ReleaseManager } from './release.mts';

const releaseManager = ReleaseManager.getInstance();

test('release manager uses a single shared instance', () => {
  assert.equal(ReleaseManager.getInstance(), releaseManager);
});

test('patch releases increment the patch component beyond nine', () => {
  assert.equal(releaseManager.bumpVersion('1.2.10', 'patch'), '1.2.11');
});
