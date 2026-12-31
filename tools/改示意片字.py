"""卡名改了以后，把示意片画面上印的零件名也换掉（只动 parts:'...' 和 title）。2026-12-31。
用法：python -I -X utf8 tools/改示意片字.py [--换]   打印要重渲的 html 名字"""
import re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.stdout.reconfigure(encoding="utf-8")
b = lambda s: re.sub(r"（.*?）", "", s).strip()
P = {}
for l in (ROOT.parent / "ziyuanku-zongbiao" / "改名清单.tsv").read_text(encoding="utf-8").splitlines()[1:]:
    lib, _, old, new = l.split("\t")[:4]
    if lib in ("运镜", "转场"):
        P[old] = b(new)
        P[b(old)] = b(new)
KEEP = {"开门", "风吹", "擦除", "聚焦", "发光", "淡入", "淡出"}   # 单独出现时可能是普通话，只在整段等于它时换
P = sorted(((o, n) for o, n in P.items() if o != n), key=lambda x: -len(x[0]))


def fix(seg):
    out = []
    for t in seg.split(" · "):
        done = False
        for o, n in P:
            if t == o or (o not in KEEP and len(o) >= 4 and o in t and n not in t):
                t, done = t.replace(o, n), True
                break
        out.append(t)
    return " · ".join(out)


for f in sorted((ROOT / "demos").glob("*.html")):
    raw = f.read_bytes().decode("utf-8")
    new = re.sub(r"(parts:')([^']*)(')", lambda m: m[1] + fix(m[2]) + m[3], raw)
    if new != raw:
        print(f.stem)
        if "--换" in sys.argv:
            f.write_bytes(new.encode("utf-8"))
