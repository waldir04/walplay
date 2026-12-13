import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, describe, it } from 'node:test';

import { evaluateBootstrap } from '../check-release-bootstrap.mjs';
import {
  loadReleaseConfig,
  loadReleaseManifest,
} from '../lib/release-manifest.mjs';

const temporaryDirectories = [];

after(() => {
  for (const directory of temporaryDirectories) {
    rmSync(directory, { recursive: true, force: true });
  }
});

function config(overrides = {}) {
  return {
    packages: {
      frontend: { component: 'frontend', 'release-as': '1.0.0' },
      backend: { component: 'backend', 'release-as': '1.0.0' },
      ...overrides,
    },
  };
}

const manifest = { frontend: '0.0.0', backend: '0.0.0' };

function outcome(evaluation, packagePath) {
  return evaluation.results.find((result) => result.packagePath === packagePath);
}

describe('bootstrap evaluation matrix', () => {
  it('passes when a pin exists and no component tag exists', () => {
    const evaluation = evaluateBootstrap({
      config: config(),
      manifest,
      tags: [],
    });
    assert.equal(evaluation.ok, true);
    assert.equal(outcome(evaluation, 'frontend').releaseAs, '1.0.0');
    assert.equal(outcome(evaluation, 'backend').passed, true);
  });

  it('fails when a pin exists and a component tag exists', () => {
    const evaluation = evaluateBootstrap({
      config: config(),
      manifest,
      tags: ['frontend-v1.0.0', 'unrelated-tag'],
    });
    assert.equal(evaluation.ok, false);
    const failure = evaluation.errors.join(' ');
    assert.match(failure, /package "frontend"/);
    assert.match(failure, /release-as 1\.0\.0/);
    assert.match(failure, /frontend-v1\.0\.0/);
    assert.equal(outcome(evaluation, 'backend').passed, true);
  });

  it('passes when there is no pin and a tag exists', () => {
    const evaluation = evaluateBootstrap({
      config: config({
        frontend: { component: 'frontend' },
        backend: { component: 'backend' },
      }),
      manifest,
      tags: ['frontend-v1.0.0', 'backend-v1.0.0'],
    });
    assert.equal(evaluation.ok, true);
    assert.equal(outcome(evaluation, 'frontend').releaseAs, null);
  });

  it('passes when there is no pin and no tag', () => {
    const evaluation = evaluateBootstrap({
      config: { packages: { backend: { component: 'backend' } } },
      manifest: { backend: '0.0.0' },
      tags: [],
    });
    assert.equal(evaluation.ok, true);
  });

  it('uses the top-level release-as fallback when a package has none', () => {
    const evaluation = evaluateBootstrap({
      config: {
        'release-as': '1.0.0',
        packages: {
          frontend: { component: 'frontend' },
          backend: { component: 'backend' },
        },
      },
      manifest,
      tags: ['backend-v1.0.0'],
    });
    assert.equal(evaluation.ok, false);
    assert.equal(outcome(evaluation, 'frontend').releaseAs, '1.0.0');
    assert.match(evaluation.errors.join(' '), /backend/);
  });

  it('fails when a configured package has no manifest entry', () => {
    const evaluation = evaluateBootstrap({
      config: config(),
      manifest: { frontend: '0.0.0' },
      tags: [],
    });
    assert.equal(evaluation.ok, false);
    assert.match(evaluation.errors.join(' '), /missing an entry for package "backend"/);
  });

  it('fails on a malformed configuration', () => {
    const evaluation = evaluateBootstrap({
      config: { packages: { '.': { component: 'frontend' } } },
      manifest,
      tags: [],
    });
    assert.equal(evaluation.ok, false);
    assert.match(evaluation.errors.join(' '), /repository root/);
  });

  it('fails on a missing configuration or manifest', () => {
    const root = mkdtempSync(join(tmpdir(), 'walplay-bootstrap-'));
    temporaryDirectories.push(root);

    assert.throws(() => loadReleaseConfig(root), /Cannot read release-please-config\.json/);
    assert.throws(
      () => loadReleaseManifest(root),
      /Cannot read \.release-please-manifest\.json/,
    );

    const evaluation = evaluateBootstrap({
      config: null,
      manifest: null,
      tags: [],
    });
    assert.equal(evaluation.ok, false);
  });
});
