import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Shared release manifest helpers used by the release CLI scripts and their tests.
 *
 * This module is dependency-free so verification can run before `npm ci`.
 */

export const CONFIG_FILE = 'release-please-config.json';
export const MANIFEST_FILE = '.release-please-manifest.json';

export const TAG_PATTERN =
  /^(frontend|backend)-v(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$/;

const COMPONENT_PREFIXES = Object.freeze({
  frontend: 'frontend-v',
  backend: 'backend-v',
});

/** Parse a component release tag, or return null when it does not match the grammar. */
export function parseTag(tag) {
  if (typeof tag !== 'string') {
    return null;
  }

  const match = TAG_PATTERN.exec(tag);
  if (!match) {
    return null;
  }

  const [, component, major, minor, patch] = match;
  return {
    component,
    version: `${major}.${minor}.${patch}`,
    major: Number(major),
    minor: Number(minor),
    patch: Number(patch),
  };
}

/** Tag prefix for a configured application component. */
export function tagPrefix(component) {
  const prefix = COMPONENT_PREFIXES[component];
  if (!prefix) {
    throw new Error(`Unknown release component "${component}".`);
  }
  return prefix;
}

/** True when the tag is a valid component tag for the given application. */
export function tagMatchesApp(tag, app) {
  const parsed = parseTag(tag);
  return parsed !== null && parsed.component === app;
}

/** Version equality used against the application package version. */
export function versionsMatch(releaseVersion, packageVersion) {
  return releaseVersion === packageVersion;
}

/** Read and validate the version from `<app>/package.json`. */
export function readPackageVersion(app, rootDir = process.cwd()) {
  const filePath = join(rootDir, app, 'package.json');
  let contents;
  try {
    contents = readFileSync(filePath, 'utf8');
  } catch (error) {
    throw new Error(`Cannot read ${app}/package.json: ${error.message}`);
  }

  let parsed;
  try {
    parsed = JSON.parse(contents);
  } catch (error) {
    throw new Error(`${app}/package.json is not valid JSON: ${error.message}`);
  }

  if (typeof parsed.version !== 'string' || parsed.version.length === 0) {
    throw new Error(`${app}/package.json is missing a version string.`);
  }

  return parsed.version;
}

/**
 * Validate a GitHub release record against the tag being deployed.
 * Returns a list of human-readable problems; an empty list means the record is deployable.
 */
export function validateReleaseRecord(release, tag) {
  const problems = [];

  if (!release || typeof release !== 'object') {
    return ['release record is missing or malformed'];
  }

  if (release.tag_name !== tag) {
    problems.push(
      `release tag_name is "${release.tag_name}", expected "${tag}"`,
    );
  }

  if (release.draft !== false) {
    problems.push(`release draft is ${String(release.draft)}, expected false`);
  }

  if (release.prerelease !== false) {
    problems.push(
      `release prerelease is ${String(release.prerelease)}, expected false`,
    );
  }

  if (!release.published_at) {
    problems.push('release published_at is missing; the release is not published');
  }

  return problems;
}

function readJsonFile(filePath, label) {
  let contents;
  try {
    contents = readFileSync(filePath, 'utf8');
  } catch (error) {
    throw new Error(`Cannot read ${label}: ${error.message}`);
  }

  try {
    return JSON.parse(contents);
  } catch (error) {
    throw new Error(`${label} is not valid JSON: ${error.message}`);
  }
}

/** Load and structurally validate `release-please-config.json`. */
export function loadReleaseConfig(rootDir = process.cwd()) {
  const config = readJsonFile(join(rootDir, CONFIG_FILE), CONFIG_FILE);
  const problems = validateReleaseConfig(config);
  if (problems.length > 0) {
    throw new Error(`${CONFIG_FILE} is invalid: ${problems.join('; ')}`);
  }
  return config;
}

/** Load and structurally validate `.release-please-manifest.json`. */
export function loadReleaseManifest(rootDir = process.cwd()) {
  const manifest = readJsonFile(join(rootDir, MANIFEST_FILE), MANIFEST_FILE);
  if (!isPlainObject(manifest)) {
    throw new Error(`${MANIFEST_FILE} must be a JSON object.`);
  }
  return manifest;
}

/** Structural validation for the release configuration. */
export function validateReleaseConfig(config) {
  const problems = [];

  if (!isPlainObject(config)) {
    return ['configuration must be a JSON object'];
  }

  if (!isPlainObject(config.packages) || Object.keys(config.packages).length === 0) {
    return ['configuration must define a non-empty "packages" object'];
  }

  if (Object.prototype.hasOwnProperty.call(config.packages, '.')) {
    problems.push('the repository root "." must not be configured as a package');
  }

  for (const [packagePath, packageConfig] of Object.entries(config.packages)) {
    if (!isPlainObject(packageConfig)) {
      problems.push(`package "${packagePath}" must be an object`);
      continue;
    }

    if (
      typeof packageConfig.component !== 'string' ||
      packageConfig.component.length === 0
    ) {
      problems.push(`package "${packagePath}" is missing a "component"`);
      continue;
    }

    if (!COMPONENT_PREFIXES[packageConfig.component]) {
      problems.push(
        `package "${packagePath}" has unsupported component "${packageConfig.component}"`,
      );
    }
  }

  return problems;
}

/** Validate that the manifest keys match the configured packages. */
export function validateReleaseManifest(manifest, config) {
  if (!isPlainObject(manifest)) {
    return ['manifest must be a JSON object'];
  }

  if (!isPlainObject(config) || !isPlainObject(config.packages)) {
    return ['configuration has no packages to compare against'];
  }

  const problems = [];
  const configured = Object.keys(config.packages);
  const recorded = Object.keys(manifest);

  for (const packagePath of configured) {
    if (!Object.prototype.hasOwnProperty.call(manifest, packagePath)) {
      problems.push(`manifest is missing an entry for package "${packagePath}"`);
      continue;
    }

    const version = manifest[packagePath];
    if (
      typeof version !== 'string' ||
      !/^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$/.test(version)
    ) {
      problems.push(
        `manifest entry "${packagePath}" must be a MAJOR.MINOR.PATCH version, got ${JSON.stringify(version)}`,
      );
    }
  }

  for (const packagePath of recorded) {
    if (!Object.prototype.hasOwnProperty.call(config.packages, packagePath)) {
      problems.push(
        `manifest entry "${packagePath}" has no matching configured package`,
      );
    }
  }

  return problems;
}

/**
 * Effective `release-as` for a package: the package value, then the top-level fallback.
 * An absent or blank value means no bootstrap pin.
 */
export function effectiveReleaseAs(config, packagePath) {
  const packageConfig =
    isPlainObject(config) && isPlainObject(config.packages)
      ? config.packages[packagePath]
      : undefined;

  const candidates = [
    isPlainObject(packageConfig) ? packageConfig['release-as'] : undefined,
    isPlainObject(config) ? config['release-as'] : undefined,
  ];

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim().length > 0) {
      return candidate.trim();
    }
  }

  return null;
}

/** Format a GitHub Actions error annotation without echoing secret values. */
export function formatError(assertion, message) {
  return `::error::${assertion} ${message}`;
}

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
