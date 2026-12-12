import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, describe, it } from 'node:test';

import {
  loadReleaseManifest,
  parseTag,
  readPackageVersion,
  tagMatchesApp,
  tagPrefix,
  validateReleaseConfig,
  validateReleaseManifest,
  validateReleaseRecord,
  versionsMatch,
} from '../lib/release-manifest.mjs';

const temporaryDirectories = [];

after(() => {
  for (const directory of temporaryDirectories) {
    rmSync(directory, { recursive: true, force: true });
  }
});

function makeAppPackage(app, contents) {
  const root = mkdtempSync(join(tmpdir(), 'walplay-verify-'));
  temporaryDirectories.push(root);
  mkdirSync(join(root, app), { recursive: true });
  writeFileSync(join(root, app, 'package.json'), contents);
  return root;
}

describe('tag grammar', () => {
  it('accepts both component tags with zero and multi-digit versions', () => {
    assert.equal(parseTag('frontend-v1.0.0').version, '1.0.0');
    assert.equal(parseTag('backend-v0.0.0').version, '0.0.0');
    assert.equal(parseTag('frontend-v10.2.30').version, '10.2.30');
    assert.equal(parseTag('backend-v1.0.0').component, 'backend');
  });

  it('rejects leading-zero versions', () => {
    assert.equal(parseTag('frontend-v01.0.0'), null);
    assert.equal(parseTag('backend-v1.00.0'), null);
    assert.equal(parseTag('frontend-v1.0.00'), null);
  });

  it('rejects malformed and foreign tags', () => {
    for (const tag of [
      'frontend-1.0.0',
      'backend-v1.0',
      'frontend-v1.0.0.0',
      'frontend-v1.0.0-rc.1',
      'frontend-v1.0.0+build',
      'walplay-frontend-v1.0.0',
      'v1.0.0',
      'frontend-v1.0.0 ',
      '',
    ]) {
      assert.equal(parseTag(tag), null, `expected ${JSON.stringify(tag)} to be rejected`);
    }
  });

  it('derives the tag prefix from the component', () => {
    assert.equal(tagPrefix('frontend'), 'frontend-v');
    assert.equal(tagPrefix('backend'), 'backend-v');
    assert.throws(() => tagPrefix('root'), /Unknown release component/);
  });
});

describe('application and prefix matching', () => {
  it('matches only the workflow application prefix', () => {
    assert.equal(tagMatchesApp('frontend-v1.0.0', 'frontend'), true);
    assert.equal(tagMatchesApp('backend-v1.0.0', 'backend'), true);
    assert.equal(tagMatchesApp('frontend-v1.0.0', 'backend'), false);
    assert.equal(tagMatchesApp('backend-v1.0.0', 'frontend'), false);
    assert.equal(tagMatchesApp('other-v1.0.0', 'frontend'), false);
  });
});

describe('version equality', () => {
  it('compares the tag version with the application package version', () => {
    assert.equal(versionsMatch('1.0.0', '1.0.0'), true);
    assert.equal(versionsMatch('1.0.0', '1.0.1'), false);
    assert.equal(versionsMatch('1.0.0', '01.0.0'), false);
  });

  it('reads the package version from the application directory', () => {
    const root = makeAppPackage(
      'frontend',
      JSON.stringify({ name: 'walplay-frontend', version: '1.2.3' }),
    );
    assert.equal(readPackageVersion('frontend', root), '1.2.3');
  });

  it('rejects a missing or versionless package file', () => {
    const root = makeAppPackage('backend', JSON.stringify({ name: 'walplay-backend' }));
    assert.throws(() => readPackageVersion('backend', root), /missing a version/);
    assert.throws(() => readPackageVersion('frontend', root), /Cannot read/);
  });
});

describe('release record validation', () => {
  const published = {
    tag_name: 'frontend-v1.0.0',
    draft: false,
    prerelease: false,
    published_at: '2026-12-12T00:00:00Z',
  };

  it('accepts a published, non-draft, non-prerelease release', () => {
    assert.deepEqual(validateReleaseRecord(published, 'frontend-v1.0.0'), []);
  });

  it('rejects a mismatched tag', () => {
    assert.match(
      validateReleaseRecord(published, 'backend-v1.0.0').join(' '),
      /tag_name/,
    );
  });

  it('rejects draft releases', () => {
    assert.match(
      validateReleaseRecord({ ...published, draft: true }, 'frontend-v1.0.0').join(' '),
      /draft/,
    );
  });

  it('rejects prereleases', () => {
    assert.match(
      validateReleaseRecord(
        { ...published, prerelease: true },
        'frontend-v1.0.0',
      ).join(' '),
      /prerelease/,
    );
  });

  it('rejects a missing published_at value', () => {
    assert.match(
      validateReleaseRecord(
        { ...published, published_at: null },
        'frontend-v1.0.0',
      ).join(' '),
      /published_at/,
    );
  });
});

describe('release configuration validation', () => {
  it('rejects a top-level "." package entry', () => {
    const problems = validateReleaseConfig({
      packages: {
        '.': { component: 'frontend' },
        frontend: { component: 'frontend' },
      },
    });
    assert.match(problems.join(' '), /repository root/);
  });

  it('rejects an unsupported component', () => {
    const problems = validateReleaseConfig({
      packages: { frontend: { component: 'walplay-frontend' } },
    });
    assert.match(problems.join(' '), /unsupported component/);
  });

  it('rejects a configured package that the manifest does not record', () => {
    const problems = validateReleaseManifest(
      { frontend: '0.0.0' },
      { packages: { frontend: { component: 'frontend' }, backend: { component: 'backend' } } },
    );
    assert.match(problems.join(' '), /missing an entry for package "backend"/);
  });

  it('rejects a manifest entry with no configured package', () => {
    const problems = validateReleaseManifest(
      { frontend: '0.0.0', extra: '1.0.0' },
      { packages: { frontend: { component: 'frontend' } } },
    );
    assert.match(problems.join(' '), /no matching configured package/);
  });

  it('rejects a malformed manifest version', () => {
    const problems = validateReleaseManifest(
      { frontend: 'v1.0.0' },
      { packages: { frontend: { component: 'frontend' } } },
    );
    assert.match(problems.join(' '), /MAJOR\.MINOR\.PATCH/);
  });

  it('loads the repository manifest', () => {
    const root = mkdtempSync(join(tmpdir(), 'walplay-manifest-'));
    temporaryDirectories.push(root);
    writeFileSync(
      join(root, '.release-please-manifest.json'),
      JSON.stringify({ frontend: '0.0.0', backend: '0.0.0' }),
    );
    assert.deepEqual(loadReleaseManifest(root), {
      frontend: '0.0.0',
      backend: '0.0.0',
    });
  });
});
