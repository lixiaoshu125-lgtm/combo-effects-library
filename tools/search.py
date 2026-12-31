"""命令行查组合效果库（输出 JSON）。
  python -I -X utf8 tools/search.py 环绕 慢动作        关键词，空格分开；单字只在名字、别名里找；没全中的给部分命中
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
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import sou  # noqa: E402  和插件同一套搜法（2026-12-22）
sou.LIB = "组合"
ONLINE = "https://lixiaoshu125-lgtm.github.io/combo-effects-library/"
ws = sou.words(" ".join(a))
if not ws:
    print(json.dumps(sou.nothing(ws, len(L)), ensure_ascii=False, indent=1)); sys.exit()
rows, per = sou.rank(L, ws, lambda e: json.dumps({k: v for k, v in e.items() if k != "avoid_when"}, ensure_ascii=False), lambda e: " ".join([e["name_cn"], e.get("name_en") or "", *(e.get("aliases") or [])]))
rows, all_hit = sou.pick(rows, ws)
rows = sou.order(rows, lambda e: [" ".join([e["name_cn"], e.get("name_en") or "", *(e.get("aliases") or [])]), " ".join([e.get("oneliner") or "", " ".join(e.get("say") or []), e.get("use_when") or ""])])
info = sou.notes(ws, per, all_hit, len(rows), len(L), "组合效果库")
out = {"共找到": len(rows), **info, "列出": [{"id": e["id"], "name_cn": e["name_cn"], "oneliner": e["oneliner"], **{k: v for k, v in {"大白话": " ".join(e.get("say") or []), "按秒": e.get("row"), "状态": (e.get("status") or {}).get("短")}.items() if v}, "在线看": f"{ONLINE}#{e['id']}",
                                            **({"中了": g} if info.get("注意") else {})} for e, g in rows]}
if not rows:
    out["没找到"] = "没有命中：组合效果库里没有这个效果。"
print(json.dumps(out, ensure_ascii=False, indent=1))
