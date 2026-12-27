import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import postcss from 'postcss'

const t = new Map<string, string>()
postcss.parse(readFileSync('src/styles/tokens.css', 'utf8')).walkRules(':root', (r) => r.walkDecls((d) => { t.set(d.prop, d.value.trim()) }))
const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
const ratio = (a: string, b: string) => { const [x, y] = [lum(t.get(a)!), lum(t.get(b)!)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }

describe('colour contrast', () => {
  it('keeps body and secondary text readable on the page ground', () => {
    expect(ratio('--ink', '--paper')).toBeGreaterThanOrEqual(7)
    expect(ratio('--sub', '--paper')).toBeGreaterThanOrEqual(4.5)
  })
  it('keeps every field ink readable on its own face and on the page', () => {
    for (const c of ['lav', 'mint', 'peach', 'sky', 'butter', 'rose']) {
      expect(ratio(`--${c}-ink`, `--${c}`), `${c} on face`).toBeGreaterThanOrEqual(4.5)
      expect(ratio(`--${c}-ink`, '--paper'), `${c} on paper`).toBeGreaterThanOrEqual(4.5)
    }
  })
  it('keeps the three steps of text readable on night', () => {
    for (const k of ['--on-night', '--on-night-2', '--on-night-3']) expect(ratio(k, '--night'), k).toBeGreaterThanOrEqual(4.5)
  })
})
