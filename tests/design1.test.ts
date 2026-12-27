import { describe, expect, it } from 'vitest'
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'

const postCss = readFileSync('src/styles/post.css', 'utf8')
const tokens = readFileSync('src/styles/tokens.css', 'utf8')
const OLD = ['#A9861F', '#C06A45', '#3F8F6E', '#7466C2', '#3E7DB0', '#B24E6E', '#6E6B7B', '#9A96AA']
// 글의 <style>이 .post-body에 다시 선언하는 색 변수 — 사이트 값으로 덮어야 본문이 디자인1 색이 된다
const OWN = ['ink', 'line', 'paper', 'card', 'lav', 'lav-d', 'mint', 'mint-d', 'peach', 'peach-d', 'sky', 'sky-d', 'butter', 'butter-d', 'rose', 'rose-d', 'key-bg', 'caution-bg', 'quote-bg']

describe('design1 inside the post body', () => {
  it("overrides every colour variable a post's own style declares", () => {
    const rule = postCss.match(/\.s-post \.post-body\{([^}]*)\}/)![1]
    for (const v of OWN) {
      expect(rule, v).toContain(`--${v}:var(--s-${v})`)
      expect(tokens, v).toMatch(new RegExp(`--s-${v}:`))
    }
  })

  it('paints the highlighter and the key box in pale teal, not butter', () => {
    const strong = postCss.match(/\.post-body strong\{[^}]*\}/)![0]
    const key = postCss.match(/\.post-body \.key\{[^}]*\}/)![0]
    expect(strong).toContain('var(--mint)')
    expect(key).toContain('var(--mint)')
    expect(strong + key).not.toContain('--butter')
    expect(postCss).toMatch(/\.key \.label\{[^}]*var\(--mint-ink\)/)
  })

  it('maps the new figure line colours to their text inks', () => {
    for (const c of OLD) expect(postCss.toLowerCase(), c).not.toContain(c.toLowerCase())
    const pairs: [string, string][] = [['#151F5C', 'lav-ink'], ['#1C93B8', 'mint-ink'], ['#E8432E', 'peach-ink'], ['#0F6F8F', 'sky-ink'], ['#5A6AB0', 'butter-ink'], ['#8A93B2', 'sub'], ['#7C85A3', 'sub-2']]
    for (const [hex, ink] of pairs) expect(postCss, hex).toContain(`svg text[fill="${hex}" i]`)
    for (const [hex, ink] of pairs) expect(postCss, hex).toMatch(new RegExp(`text\\[fill="${hex}" i\\][^{]*\\{fill:var\\(--${ink}\\)\\}`))
  })
})

const posts = readdirSync('posts').map((d) => `posts/${d}/post.html`)
describe('design1 figures', () => {
  it('leaves no old palette colour in any figure', () => {
    const out = execFileSync('python3', ['tools/recolor_figures.py', ...posts], { encoding: 'utf8' })
    expect(out).toContain('바뀜 0개')
    expect(out).toContain('표 밖 색 0개')
  })
  it('checks new posts against the design1 palette', () => {
    const src = readFileSync('tools/check_post.py', 'utf8')
    const allowed = src.match(/ALLOWED_COLORS = \{[^"]*"""([\s\S]*?)"""/)![1]
    for (const c of ['#151F5C', '#1C93B8', '#E8432E', '#0F6F8F', '#5A6AB0', '#8A93B2', '#141A33', '#4A5270']) expect(allowed, c).toContain(c)
    for (const c of OLD) expect(allowed, c).not.toContain(c)
  })
})

describe('design1 share card', () => {
  const card = readFileSync('tools/card/card.html', 'utf8')
  it('uses a flat navy ground and the display face, with no serif and no glow', () => {
    expect(card).not.toContain('linear-gradient')
    expect(card).not.toContain('glow')
    expect(card).not.toContain('Noto Serif')
    expect(card).not.toContain('217,211,247')
    expect(card).toMatch(/\.card\{[^}]*background:var\(--night\)/)
    expect(card).toContain("src:url(../../src/assets/fonts/GmarketSansBold.otf)")
    for (const c of ['name', 'title', 'site']) expect(card, c).toMatch(new RegExp(`\\.${c}\\{font:700 [^}]*'Gmarket Sans'`))
  })
})

describe('design1 review fixes', () => {
  const site = readFileSync('src/styles/site.css', 'utf8')
  it('keeps the reading progress bar visible on navy for every category', () => {
    expect(site).toMatch(/\.s-progress i\{[^}]*background:var\(--mint-d\)/)
  })
  it('keeps the bars red where the caption calls them red', () => {
    const fig = readFileSync('posts/nudge-default/post.html', 'utf8').match(/<svg[\s\S]*?<\/svg>/)![0]
    expect(fig).toContain('#E8432E')
    expect(fig).not.toContain('#5A6AB0')
  })
  it('keeps the three pale figure fills apart', () => {
    const tool = readFileSync('tools/recolor_figures.py', 'utf8')
    expect(tool).toContain('#FBD9C6→#CDD4EE')
    expect(tool).toContain('#F8E8B0→#ECEEF3')
    expect(tool).toContain('#D9D3F7→#DCE3F5')
  })
  it('makes the highlighted table row and the jumped-to reference visible', () => {
    expect(postCss).not.toContain('var(--s-accent-tint) 32%')
    expect(postCss).not.toContain('var(--butter-tint)')
    expect(postCss).toMatch(/\.refs li:target\{background:color-mix\(in srgb,var\(--mint\)/)
  })
  it('ships the title face as a small woff2 that covers every title', () => {
    expect(site).toContain('GmarketSansBold.woff2')
    expect(site).not.toContain('GmarketSansBold.otf')
    const chars = new Set(readFileSync('src/assets/fonts/GmarketSansBold.chars.txt', 'utf8'))
    const missing = new Set<string>()
    for (const p of posts) {
      const title = (readFileSync(p, 'utf8').match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '').replace(/<[^>]+>/g, '')
      for (const ch of title.split(' — ')[0]) if (/[가-힣A-Za-z0-9]/.test(ch) && !chars.has(ch)) missing.add(ch)
    }
    for (const ch of '수염사자의 서재') if (ch !== ' ' && !chars.has(ch)) missing.add(ch)
    expect([...missing]).toEqual([])
  })
})
