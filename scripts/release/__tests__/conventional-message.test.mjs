import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { lintConventionalMessage } from '../lib/conventional-message.mjs';

const quiet = { stdio: 'ignore' };

describe('conventional message grammar via commitlint', () => {
  it('accepts valid Conventional Commit headers', () => {
    for (const message of [
      'feat(catalog): add search',
      'fix(api): resolve timeout handling',
      'perf(poster): reduce image work',
      'chore: update release tooling',
      'docs(readme): document releases',
    ]) {
      assert.equal(
        lintConventionalMessage(message, quiet),
        0,
        `expected ${JSON.stringify(message)} to pass`,
      );
    }
  });

  it('accepts a breaking header with !', () => {
    assert.equal(
      lintConventionalMessage('feat(api)!: drop legacy field', quiet),
      0,
    );
  });

  it('accepts both breaking-footer spellings', () => {
    assert.equal(
      lintConventionalMessage(
        'feat(api): drop legacy field\n\nBREAKING CHANGE: the legacy field is removed',
        quiet,
      ),
      0,
    );
    assert.equal(
      lintConventionalMessage(
        'feat(api): drop legacy field\n\nBREAKING-CHANGE: the legacy field is removed',
        quiet,
      ),
      0,
    );
  });

  it('rejects non-conventional headers', () => {
    for (const message of [
      'Add search',
      'added search',
      'feature: add search',
      'feat add search',
      'feat(catalog):add search',
      'FEAT(catalog): add search',
    ]) {
      assert.notEqual(
        lintConventionalMessage(message, quiet),
        0,
        `expected ${JSON.stringify(message)} to fail`,
      );
    }
  });
});
