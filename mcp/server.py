"""组合效果库 MCP 插件（不依赖第三方包，标准输入输出 JSON-RPC）。读的是仓库里的 library.json，和 tools/search.py 同一份数据。

注册（Claude Code / Claude 桌面版 Code 页；2026-12-12 已注册到用户级 ~/.claude.json）：
  claude mcp add --scope user combo-effects-library -- python -I -X utf8 C:\\Users\\langh\\repos\\combo-effects-library\\mcp\\server.py
"""
import io, json, sys
from collections import Counter
from pathlib import Path

LIB = Path(__file__).resolve().parents[1] / "library.json"
sys.stdin = io.TextIOWrapper(sys.stdin.buffer, encoding="utf-8")
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", newline="\n")


def L():
    return json.loads(LIB.read_text(encoding="utf-8"))


def _has(e, key, val):
    v = e.get(key)
    if isinstance(v, list):
        return any(val in str(x) for x in v)
    return val in str(v or "")


def search(query="", role="", genre="", level="", mood="", limit=10):
    ws = [w.lower() for w in str(query).split()]
    out = []
    for e in L():
        blob = json.dumps(e, ensure_ascii=False).lower()
        if ws and not all(w in blob for w in ws):
            continue
        if role and not _has(e, "role", role):
            continue
        if genre and not _has(e, "genres", genre):
            continue
        if level and not _has(e, "level", level):
            continue
        if mood and not _has(e, "mood", mood):
            continue
        out.append({"id": e["id"], "name_cn": e["name_cn"], "oneliner": e.get("oneliner"), "role": e.get("role"), "duration": e.get("duration")})
    return out[: int(limit or 10)]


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
    {"name": "search_combos", "description": "搜组合效果。query 是关键词（中文名、英文名、别名、画面描述，空格分开都要命中）；其余是筛选，都可不填。",
     "inputSchema": {"type": "object", "properties": {
         "query": STR,
         "role": {**STR, "description": "这个效果在片子里干什么，如 开场 / 片头、揭示亮相、讲构造 / 工艺、讲功能 / 使用、换场串场、表现规模 / 氛围（list_facets 看全部）"},
         "genre": {**STR, "description": "片种，如 产品发布片、宣传广告"},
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
            r = CALL[p["name"]](**(p.get("arguments") or {}))
            return {"content": [{"type": "text", "text": json.dumps(r, ensure_ascii=False, indent=1)}]}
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
