#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

import {
  effectiveReleaseAs,
  formatError,
  loadReleaseConfig,
  loadReleaseManifest,
  tagPrefix,
  validateReleaseConfig,
  validateReleaseManifest,
} from './lib/release-manifest.mjs';

/**
 * Release bootstrap guard.
 *
 * A package that still pins `release-as` after its component tag exists would propose
 * a duplicate version. This check fails that Pull Request revision. It is read-only:
 * it never creates a tag, release, branch, or repository change.
 */

/**
 * Pure evaluation over committed configuration, the manifest, and the local tag list.
 */
export function evaluateBootstrap({ config, manifest, tags }) {
  const errors = [];

  errors.push(...validateReleaseConfig(config));
  if (errors.length === 0) {
    errors.push(...validateReleaseManifest(manifest, config));
  }

  if (errors.length > 0) {
    return { ok: false, results: [], errors };
  }

  const tagList = Array.isArray(tags) ? tags : [];
  const results = [];

  for (const packagePath of Object.keys(config.packages)) {
    const component = config.packages[packagePath].component;
    const releaseAs = effectiveReleaseAs(config, packagePath);
    const prefix = tagPrefix(component);
    const existingTags = releaseAs
      ? tagList.filter((tag) => tag.startsWith(prefix))
      : [];
    const passed = releaseAs === null || existingTags.length === 0;

    results.push({
      packagePath,
      component,
      releaseAs,
      existingTags,
      passed,
    });

    if (!passed) {
      errors.push(
        `package "${packagePath}" still pins release-as ${releaseAs} but ${existingTags[0]} already exists; remove release-as after the first release`,
      );
    }
  }

  return { ok: errors.length === 0, results, errors };
}

function listLocalTags() {
  const output = execFileSync('git', ['tag', '--list'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  return output
    .split('\n')
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0);
}

function main() {
  let config;
  let manifest;
  try {
    config = loadReleaseConfig();
    manifest = loadReleaseManifest();
  } catch (error) {
    console.error(formatError('release-bootstrap', error.message));
    process.exit(1);
  }

  let tags;
  try {
    tags = listLocalTags();
  } catch (error) {
    console.error(
      formatError('release-bootstrap', `cannot list local tags: ${error.message}`),
    );
    process.exit(1);
  }

  const evaluation = evaluateBootstrap({ config, manifest, tags });

  for (const result of evaluation.results) {
    if (result.releaseAs === null) {
      console.log(`package "${result.packagePath}" has no release-as pin; passes.`);
    } else if (result.passed) {
      console.log(
        `package "${result.packagePath}" pins release-as ${result.releaseAs}; no ${result.component}-v tag exists yet.`,
      );
    }
  }

  if (!evaluation.ok) {
    for (const error of evaluation.errors) {
      console.error(formatError('release-bootstrap', error));
    }
    process.exit(1);
  }

  console.log('Release bootstrap check passed for every package.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
