#!/usr/bin/env python3
"""글 속 SVG 그림의 색을 디자인1 색으로 바꾼다. 문장은 건드리지 않는다.
쓰기: python3 tools/recolor_figures.py [--write] posts/*/post.html
표에 없는 색이 그림에 있으면 종료 코드 1."""
import re, sys

MAP = {k.lower(): v for k, v in (p.split("→") for p in """
#FBF9F6→#FFFFFF #33313F→#141A33 #6E6B7B→#4A5270 #9A96AA→#7C85A3
#E4E0DA→#C9D0E3 #E9E6F1→#EEF1F8 #ECE9F2→#F1F3F9 #C9C5D6→#B4BDD6
#7466C2→#151F5C #D9D3F7→#DCE3F5 #3F8F6E→#1C93B8 #CDEBDD→#BFE6F2
#B24E6E→#E8432E #F6CCD8→#FBD5CE #3E7DB0→#0F6F8F #CFE3F6→#D6EEF6
#C06A45→#5A6AB0 #FBD9C6→#CDD4EE #A9861F→#8A93B2 #F8E8B0→#ECEEF3
""".split())}
# 캡션이 색을 말하는 그림 — 글마다 따로 맞춘다(nudge-default: "빨간 막대")
OVERRIDE = {"nudge-default": {"#c06a45": "#E8432E", "#fbd9c6": "#FBD5CE"}}
NEW = {v.lower() for v in MAP.values()} | {"#ffffff", "#fff", "#000000"}
HEX = re.compile(r"#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b")
SVG = re.compile(r"<svg\b.*?</svg>", re.S)


def recolor(html, slug=""):
    unknown = set()
    table = {**MAP, **OVERRIDE.get(slug, {})}

    def one(m):
        c = m.group(0).lower()
        if c in table:
            return table[c]
        if c not in NEW:
            unknown.add(m.group(0))
        return m.group(0)

    out = SVG.sub(lambda s: HEX.sub(one, s.group(0)), html)
    return out, unknown


def main(argv):
    write = "--write" in argv
    files = [a for a in argv if not a.startswith("--")]
    bad = changed = 0
    for f in files:
        src = open(f, encoding="utf-8").read()
        out, unknown = recolor(src, f.replace("\\", "/").split("/")[-2])
        if unknown:
            bad += 1
            print(f"{f}: 표에 없는 색 {sorted(unknown)}")
        if out != src:
            changed += 1
            if write:
                open(f, "w", encoding="utf-8").write(out)
    print(f"파일 {len(files)}개, 바뀜 {changed}개, 표 밖 색 {bad}개" + ("" if write else " (미리 보기)"))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
