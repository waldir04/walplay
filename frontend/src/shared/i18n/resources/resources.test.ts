import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import { describe, expect, it } from 'vitest'

import en from './en.json'
import es from './es.json'

type ResourceNode = { [key: string]: string | ResourceNode }

const flattenKeys = (node: ResourceNode, prefix = ''): string[] =>
  Object.entries(node).flatMap(([key, value]) => {
    const path = prefix.length === 0 ? key : `${prefix}.${key}`
    return typeof value === 'string' ? [path] : flattenKeys(value, path)
  })

const getValue = (node: ResourceNode, key: string): string | undefined => {
  const segments = key.split('.')
  let current: ResourceNode | string | undefined = node
  for (const segment of segments) {
    if (typeof current === 'string' || current === undefined) {
      return undefined
    }
    current = current[segment]
  }
  return typeof current === 'string' ? current : undefined
}

const collectSourceFiles = (directory: string): string[] =>
  readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry)
    if (statSync(path).isDirectory()) {
      return collectSourceFiles(path)
    }
    return /\.(ts|tsx)$/.test(entry) && !/\.test\.(ts|tsx)$/.test(entry) ? [path] : []
  })

describe('translation resources', () => {
  it('exposes identical leaf-key sets in English and Spanish', () => {
    expect(flattenKeys(es).sort()).toEqual(flattenKeys(en).sort())
  })

  it('contains no empty strings', () => {
    const emptyKeys = [...flattenKeys(en), ...flattenKeys(es)].filter(
      (key) =>
        (getValue(en, key) ?? '').trim().length === 0 ||
        (getValue(es, key) ?? '').trim().length === 0
    )

    expect(emptyKeys).toEqual([])
  })

  it('keeps the brand name and language endonyms stable', () => {
    expect(en.app.name).toBe('Walplay')
    expect(es.app.name).toBe('Walplay')
    expect(en.languages).toEqual({ en: 'English', es: 'Español' })
    expect(es.languages).toEqual({ en: 'English', es: 'Español' })
  })

  it('only references translation keys that exist in both locales', () => {
    const files = collectSourceFiles(join(process.cwd(), 'src'))
    const keyPattern = /\bt\(\s*['"`]([a-zA-Z0-9_.]+)['"`]/g
    const referenced = new Set<string>()

    for (const file of files) {
      const source = readFileSync(file, 'utf8')
      for (const match of source.matchAll(keyPattern)) {
        const key = match[1]
        if (key) {
          referenced.add(key)
        }
      }
    }

    expect(files.length).toBeGreaterThan(0)
    expect(referenced.size).toBeGreaterThan(0)

    const missing = [...referenced].filter(
      (key) => getValue(en, key) === undefined || getValue(es, key) === undefined
    )

    expect(missing).toEqual([])
  })

  it('reports scanned files relative to the project root for debugging', () => {
    const files = collectSourceFiles(join(process.cwd(), 'src'))
    const relativeFiles = files.map((file) => relative(process.cwd(), file))

    expect(relativeFiles).toContain(join('src', 'app', 'App.tsx'))
  })
})

describe('readiness resources', () => {
  it('keeps the exact English and Spanish readiness copy', () => {
    expect(en.readiness.waking.title).toBe('Starting Walplay')
    expect(en.readiness.waking.body).toBe(
      "The free server sleeps after a few minutes of inactivity. We're waking it up; the first load can take up to a minute."
    )
    expect(en.readiness.failure.message).toBe("We couldn't start the app. Try again.")

    expect(es.readiness.waking.title).toBe('Iniciando Walplay')
    expect(es.readiness.waking.body).toBe(
      'El servidor gratuito se suspende tras unos minutos sin actividad. Estamos iniciándolo; la primera carga puede tardar hasta un minuto.'
    )
    expect(es.readiness.failure.message).toBe(
      'No pudimos iniciar la aplicación. Vuelve a intentarlo.'
    )
  })

  it('reuses the existing retry and offline copy for readiness recovery', () => {
    for (const resources of [en, es]) {
      expect(resources.states.error.retry.trim().length).toBeGreaterThan(0)
      expect(resources.states.error.title.trim().length).toBeGreaterThan(0)
      expect(resources.states.error.description.trim().length).toBeGreaterThan(0)
    }
  })
})

describe('availability resources', () => {
  it('includes the availability section label in both locales', () => {
    expect(en.detail.sections.availability).toBe('Where to watch')
    expect(es.detail.sections.availability).toBe('Dónde ver')
  })

  it('exposes the localized availability copy families in both locales', () => {
    const keys = flattenKeys(en.detail.availability as ResourceNode)
    const spanishKeys = flattenKeys(es.detail.availability as ResourceNode)

    expect(spanishKeys.sort()).toEqual(keys.sort())
    for (const key of [
      'categories.subscription',
      'categories.ads',
      'freshness.checked',
      'freshness.caution',
      'noInformation.description',
      'error.description',
      'tmdbMark.action',
      'tmdbMark.warning',
      'tmdbMark.fallback',
      'disclaimer',
      'attribution.justWatch',
    ]) {
      expect(typeof getValue(en.detail.availability as ResourceNode, key)).toBe('string')
      expect(typeof getValue(es.detail.availability as ResourceNode, key)).toBe('string')
    }
  })

  it('keeps detail section labels unique', () => {
    const labels = Object.values(en.detail.sections)
    expect(new Set(labels).size).toBe(labels.length)
  })
})
