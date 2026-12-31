"""组合效果库 MCP 插件（不依赖第三方包，标准输入输出 JSON-RPC）。读的是仓库里的 library.json，和 tools/search.py 同一份数据。

注册（Claude Code / Claude 桌面版 Code 页；2026-12-12 已注册到用户级 ~/.claude.json）：
  claude mcp add --scope user combo-effects-library -- python -I -X utf8 C:\\Users\\langh\\repos\\combo-effects-library\\mcp\\server.py
"""
import io, json, sys
from collections import Counter
from pathlib import Path

LIB = Path(__file__).resolve().parents[1] / "library.json"
sys.path.insert(0, str(LIB.parent / "tools"))
import sou  # noqa: E402  搜索词怎么配、搜不到怎么说（七个库共用的做法，2026-12-22）
sou.LIB = "组合"
ONLINE = "https://lixiaoshu125-lgtm.github.io/combo-effects-library/"  # 在线版，#卡号 直接跳到那张卡看示意片
sys.stdin = io.TextIOWrapper(sys.stdin.buffer, encoding="utf-8")
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", newline="\n")


def L():
    return json.loads(LIB.read_text(encoding="utf-8"))


def _has(e, key, val):
    v = e.get(key)
    if isinstance(v, list):
        return any(val in str(x) for x in v)
    return val in str(v or "")


def _short(e):  # 单个字只在这里找：名字、别名
    return " ".join([e["name_cn"], e.get("name_en") or "", *(e.get("aliases") or [])])


def _row(e):  # 搜出来那一行带的：大白话说法、按秒几段、零件齐不齐、有没有示意片、验过没（2026-12-28；都是 build.py 算好的，旧的 library.json 没有就不带）
    st = e.get("status") or {}
    r = {"大白话": " ".join(e.get("say") or []), "按秒": e.get("row"), "状态": st.get("短")}  # 细的（哪次考试、几比几、谁看过）在 get_combo 的 status 里
    return {k: v for k, v in r.items() if v}


def search(query="", role="", genre="", level="", mood="", limit=10):
    lib = L()
    genre = sou.fit(genre, lib, lambda e: e.get("genres"))
    f = {k: v for k, v in {"role": role, "genre": genre, "level": level, "mood": mood}.items() if v}
    key = {"role": "role", "genre": "genres", "level": "level", "mood": "mood"}
    for k, v in f.items():  # 筛选词填错：列出能填的
        if not any(_has(e, key[k], v) for e in lib):
            return {"共找到": 0, "列出": [], **(sou.check_filter(k, v, lib, lambda e, kk=key[k]: e.get(kk), "eq") or {})}
    ws = sou.words(query)
    if not ws and not f:
        return sou.nothing(ws, len(lib))
    items = [e for e in lib if all(_has(e, key[k], v) for k, v in f.items())]
    fdesc = "、".join(f"{k}={v}" for k, v in f.items())
    info, got, wh = {}, {}, {}
    if not items:
        info["没找到"] = f"筛选条件（{fdesc}）叠在一起一条都没有；每个单独剩：" + "，".join(f"{k}={v} {sum(1 for e in lib if _has(e, key[k], v))} 条" for k, v in f.items())
    elif ws:
        scope = len(items)
        rows, per = sou.rank(items, ws, lambda e: json.dumps({k: v for k, v in e.items() if k != "avoid_when"}, ensure_ascii=False), _short)  # 「别用」不参与匹配
        rows, all_hit = sou.pick(rows, ws)
        tiers = lambda e: [_short(e), " ".join([e.get("oneliner") or "", " ".join(e.get("say") or []), e.get("use_when") or "", " ".join(e.get("role") or []), " ".join(e.get("subject") or [])])]
        rows = sou.order(rows, tiers)  # 名字里中的在前，再是一句话 / 什么时候用
        wh = {e["id"]: sou.snip(sou.flat({k: v for k, v in e.items() if k != "avoid_when"}), g, [_short(e), " ".join([e.get("oneliner") or "", " ".join(e.get("say") or []), e.get("row") or "", " ".join(e.get("role") or [])])]) for e, g in rows}  # 返回里看得到的字段没有这个词，就摘出在哪中的
        items = [e for e, _ in rows]
        got = {e["id"]: g for e, g in rows}
        info.update(sou.notes(ws, per, all_hit, len(rows), scope, f"筛选（{fdesc}）留下的" if fdesc else "组合效果库"))
        if not rows:
            info["没找到"] = "没有命中：组合效果库里没有这个效果，不要拿不相干的卡顶。可以去运镜库、转场库按零件找。"
    else:
        info["说明"] = f"没填搜索词，下面是筛选条件（{fdesc}）留下的全部，按库里顺序。"
    limit = max(1, min(int(limit or 10), 68))
    show = items[:limit]
    return {"共找到": len(items), "总数说明": sou.total_line(len(items), len(show)) if items else "0 条", **info,
            "列出": [{"id": e["id"], "name_cn": e["name_cn"], "oneliner": e.get("oneliner"), **_row(e), "role": e.get("role"), "duration": e.get("duration"),
                     "在线看": f"{ONLINE}#{e['id']}", **({"中了": got[e["id"]]} if info.get("注意") else {}), **({"在哪中的": wh[e["id"]]} if wh.get(e["id"]) else {})} for e in show]}


def get(id):
    for e in L():
        if id in (e["id"], e.get("name_cn"), e.get("name_en")) or id in (e.get("aliases") or []):
            return e
    return {"没找到": id, "提示": "先用 search_combos 搜卡号"}


def by_part(part):
    return [{"id": e["id"], "name_cn": e["name_cn"], "t": s.get("t"), "segment": s["what"]}
            for e in L() for s in e["timeline"] for p in s["parts"] if part in (p.get("id"), p.get("name"))]


def facets():
    r = {}
    for k in ("role", "genres", "level", "mood"):
        c = Counter()
        for e in L():
            v = e.get(k)
            for x in (v if isinstance(v, list) else [v]):
                if x:
                    c[str(x)] += 1
        r[k] = c.most_common()
    r["总数"] = len(L())
    return r


INSTRUCTIONS = ("组合效果库：宇宙缩放、主角登场环绕、子弹时间这类「炫技组合效果」，每条拆成按秒的时间轴，每段指向运镜库 / 转场特效库 / 声音库的零件卡号。"
                "用户描述一个说不出名字的效果、或爆款片里看到某个炫技效果想照做时，先 search_combos 找候选，get_combo 取时间轴、成败关键、AI 分段做法和翻车点；"
                "某一段具体怎么写提示词，再到对应零件库取那张卡。给用户挑时发在线链接 https://lixiaoshu125-lgtm.github.io/combo-effects-library/#卡号 看示意片。"
                "生成任何视频前先报哪几段、怎么做、多少钱，等用户明确同意。")
STR = {"type": "string"}
TOOLS = [
    {"name": "search_combos", "description": "搜组合效果。query 是关键词（中文名、英文名、别名、画面描述，空格分开；单个字只在名字、别名里找；没有全中的会给部分命中的并标「中了」；用户的大白话说法拆成两三个字的词来搜，每张卡的「大白话」一栏也在搜的范围里）；其余是筛选，都可不填，填错会列出能填的词。返回真实总数，每条带在线链接、大白话说法、按秒几段、状态（零件齐不齐｜有没有示意片｜验过没，细的在 get_combo 的 status 里）。",
     "inputSchema": {"type": "object", "properties": {
         "query": STR,
         "role": {**STR, "description": "这个效果在片子里干什么，如 开场 / 片头、揭示亮相、讲构造 / 工艺、讲功能 / 使用、换场串场、表现规模 / 氛围（list_facets 看全部）"},
         "genre": {**STR, "description": "片种，如 产品发布片、品牌片、电商、解说片；旧叫法也认"},
         "level": STR, "mood": STR, "limit": {"type": "integer"}}}},
    {"name": "get_combo", "description": "按卡号（或准确的中文名 / 英文名 / 别名）取一条的全部内容：按秒时间轴和每段的零件卡号、成败关键、什么时候用 / 别用、AI 分段做法、示意片、参考、用户意见。",
     "inputSchema": {"type": "object", "properties": {"id": STR}, "required": ["id"]}},
    {"name": "combos_using_part", "description": "哪些组合效果用到了某个零件（运镜库 / 转场库 / 声音库的卡号或名字），返回用在第几秒、那一段画面。",
     "inputSchema": {"type": "object", "properties": {"part": STR}, "required": ["part"]}},
    {"name": "list_facets", "description": "组合效果库有哪些作用、片种、难度、情绪分类，各多少条。", "inputSchema": {"type": "object", "properties": {}}},
]
CALL = {"search_combos": search, "get_combo": get, "combos_using_part": by_part, "list_facets": facets}


def handle(req):
    m, p = req.get("method"), req.get("params") or {}
    if m == "initialize":
        return {"protocolVersion": p.get("protocolVersion", "2024-11-05"), "capabilities": {"tools": {}},
                "serverInfo": {"name": "combo-effects-library", "version": "1.0"}, "instructions": INSTRUCTIONS}
    if m == "tools/list":
        return {"tools": TOOLS}
    if m == "tools/call":
        try:
            a = p.get("arguments") or {}
            r = CALL[p["name"]](**a)
            if p["name"] == "search_combos": r = sou.finish(r, a.get("query", ""))
            return {"content": [{"type": "text", "text": sou.dump(r)}]}
        except Exception as e:
            return {"content": [{"type": "text", "text": f"出错：{e!r}"}], "isError": True}
    if m == "ping":
        return {}
    return None


for line in sys.stdin:
    line = line.strip()
    if not line:
        continue
    try:
        req = json.loads(line)
    except Exception:
        continue
    if "id" not in req:
        continue
    res = handle(req)
    out = {"jsonrpc": "2.0", "id": req["id"]}
    out.update({"result": res} if res is not None else {"error": {"code": -32601, "message": "method not found"}})
    sys.stdout.write(json.dumps(out, ensure_ascii=False) + "\n")
    sys.stdout.flush()
