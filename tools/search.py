"""命令行查组合效果库（输出 JSON）。
  python -I -X utf8 tools/search.py 环绕 慢动作        关键词，空格分开都要命中
  python -I -X utf8 tools/search.py --get hero-entrance  取一条全文
  python -I -X utf8 tools/search.py --part seedcam-act01-bullettimeorbit   哪些组合用到了某个零件
"""
import json, pathlib, sys
L = json.loads((pathlib.Path(__file__).resolve().parent.parent / "library.json").read_text(encoding="utf-8"))
a = sys.argv[1:]
if a[:1] == ["--get"]:
    print(json.dumps(next((e for e in L if e["id"] == a[1]), None), ensure_ascii=False, indent=1)); sys.exit()
if a[:1] == ["--part"]:
    hits = [{"id": e["id"], "name_cn": e["name_cn"], "segment": s["what"]} for e in L for s in e["timeline"] for p in s["parts"] if a[1] in (p["id"], p["name"])]
    print(json.dumps(hits, ensure_ascii=False, indent=1)); sys.exit()
ws = [w.lower() for w in a]
out = [{"id": e["id"], "name_cn": e["name_cn"], "oneliner": e["oneliner"]} for e in L if all(w in json.dumps(e, ensure_ascii=False).lower() for w in ws)]
print(json.dumps(out, ensure_ascii=False, indent=1))
