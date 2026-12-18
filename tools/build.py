"""把 data/entries.json 合成 library.json、site/library.json、site/library.js、site/llms.txt。

每个零件（parts）写成「库:卡号」，这里到兄弟库里查名字、补在线网址；查不到就报问题。
  camera:<卡号>  运镜库      C:\\Users\\langh\\repos\\camera-move-library\\library.json
  fx:<卡号>      转场特效库  C:\\Users\\langh\\repos\\transition-fx-library\\library.json
  sound:<卡号>   声音库公开版 C:\\Users\\langh\\repos\\sound-library\\dist\\public\\catalog.json
  scale:<说明>   尺度感对照站（没有卡号）
  pack:<说明>    包装（字幕、标注、标题，不在任何库里）
  todo:<说明>    零件库还没有、等那边补卡的（比如「物体牵引镜头 · 待运镜库补卡」）；补上后改成正式卡号
用法：python -I -X utf8 tools/build.py   看到「问题 0 条」再提交。
"""
import json, pathlib, sys

# 作用、主角：固定选项（2026-12-12 用户：「在分类上不太好分，或者说没有做好分类」）
ROLES = ["开场 / 片头", "揭示亮相", "讲构造 / 工艺", "讲功能 / 使用", "换场串场", "表现规模 / 氛围", "卡节奏 / 冲击", "情绪转折"]
SUBJECTS = ["产品", "人", "场景空间", "文字 / 标志"]

ROOT = pathlib.Path(__file__).resolve().parent.parent
REPOS = ROOT.parent
SITE = "https://lixiaoshu125-lgtm.github.io/combo-effects-library/"
LIBS = {
    "camera": ("运镜库", REPOS / "camera-move-library" / "library.json", "https://lixiaoshu125-lgtm.github.io/camera-move-library/#{id}"),
    "fx": ("转场特效库", REPOS / "transition-fx-library" / "library.json", "https://lixiaoshu125-lgtm.github.io/transition-fx-library/#{id}"),
    "sound": ("声音库", REPOS / "sound-library" / "dist" / "public" / "catalog.json", "https://lixiaoshu125-lgtm.github.io/sound-library/"),
}
EXTRA = {
    "scale": ("尺度感对照", "https://lixiaoshu125-lgtm.github.io/scale-sense/"),
    "pack": ("包装", ""),
    "todo": ("待补卡（零件库还没有这张，补上后改成正式卡号）", ""),
}
problems = []


def load(path):
    try:
        d = json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        problems.append(f"找不到兄弟库文件 {path}")
        return {}
    return {e["id"]: e for e in d}


index = {k: load(p) for k, (_, p, _) in LIBS.items()}
entries = json.loads((ROOT / "data" / "entries.json").read_text(encoding="utf-8"))
ids = {e["id"] for e in entries}

for e in entries:
    for seg in e["timeline"]:
        out = []
        for ref in seg["parts"]:
            lib, _, key = ref.partition(":")
            if lib in LIBS:
                name_lib, _, url = LIBS[lib]
                hit = index[lib].get(key)
                if not hit:
                    problems.append(f"{e['id']}：{name_lib}里没有 {key}")
                    out.append({"lib": lib, "lib_name": name_lib, "id": key, "name": key, "url": ""})
                    continue
                out.append({"lib": lib, "lib_name": name_lib, "id": key, "name": hit.get("name_cn") or key,
                            "url": url.format(id=key)})
            elif lib in EXTRA:
                name_lib, url = EXTRA[lib]
                out.append({"lib": lib, "lib_name": name_lib, "id": "", "name": key, "url": url})
            else:
                problems.append(f"{e['id']}：不认识的零件写法 {ref}")
        seg["parts"] = out
    for r in e.get("related", []):
        if r not in ids:
            problems.append(f"{e['id']}：相关条目 {r} 不存在")
    v = e.get("demo", {}).get("video")
    if v and not (ROOT / "site" / v).exists():
        problems.append(f"{e['id']}：示意片还没有 site/{v}")
    if any(p.get("id") == "fx-shake" for seg in e["timeline"] for p in seg["parts"]):
        problems.append(f"{e['id']}：用了画面抖动 fx-shake（用户说俗套，换成光 / 粒子 / 声音）")
    for k, ok in (("role", ROLES), ("subject", SUBJECTS)):
        for v in e.get(k, []):
            if v not in ok:
                problems.append(f"{e['id']}：{k} 里的「{v}」不在固定选项里")
    for c in e.get("cases", []):
        for k in ("work", "model", "made_as", "film_t", "prompt_gist", "seen", "status"):
            if not c.get(k):
                problems.append(f"{e['id']}：出片实例缺 {k}")
    for k in ("id", "name_cn", "oneliner", "why", "timeline", "ai", "refs", "origin", "role", "subject"):
        if not e.get(k) and not (k == "refs" and e.get("refs_missing")):
            problems.append(f"{e['id']}：缺字段 {k}")

txt = json.dumps(entries, ensure_ascii=False, indent=1)
(ROOT / "library.json").write_text(txt, encoding="utf-8")
(ROOT / "site" / "library.json").write_text(txt, encoding="utf-8")
(ROOT / "site" / "library.js").write_text("window.LIB=" + json.dumps(entries, ensure_ascii=False) + ";", encoding="utf-8")

# llms.txt：给任何能联网的 AI 的入口
lines = [
    "# 组合效果库（combo-effects-library）",
    "",
    "> 网上流行的「炫技组合效果」（宇宙缩放、主角登场环绕、子弹时间……）拆成按秒的时间轴：每一段用了运镜库、转场特效库、声音库里的哪一条，为什么好看，怎么用 AI 分段做出来，会在哪里翻车。每条带一段代码做的示意动画。",
    "",
    "## 怎么用",
    f"- 全部条目（完整字段）：{SITE}library.json",
    f"- 看板（人看）：{SITE} ，单条：{SITE}#<卡号>",
    "- 每条的 timeline[].parts 里的零件带 url，点过去是运镜库 / 转场特效库 / 声音库里的那一条，具体提示词、各模型写法、ffmpeg 配方在那边。",
    "- ai.prompts 里的提示词都没有在视频模型上试过；ai.pitfalls 是按通行经验和我们遇到过的情况写的。",
    "- role（作用，这个效果在片子里干什么）：" + "、".join(ROLES) + "。subject（主角）：" + "、".join(SUBJECTS) + "。帮人挑效果时先按这两个筛，比如拍轮椅讲功能就看 role=讲功能 / 使用、subject=产品。",
    "- origin（出处）：广告大片 / 电影手法 / 短视频爆款。用户要「高级」「大片感」时优先挑广告大片、电影手法。",
    "- 用途：给产品、品牌、功能介绍做片，不是给人物拍大片；数字人口播片不用这些效果。优先挑主角是产品 / 场景、一层层加信息的条目（用户 2026-12-12）。",
    "- 口味：画面震动、重闪白这类十几年前流行的做法，在宣传广告里显俗套，冲击感优先交给光、粒子、节奏和声音（用户 2026-12-11）。",
    "- cases（出片实例）：别人真做出来的例子——哪条片子第几秒、什么模型、怎么做的（比如一段提示词一次出完，不是分段拼）、提示词大意、成片里看到了什么。写着「博主出片验证过，自家没试过」的，只说明别人做成过，我们没试。",
    "- 零件写成 todo:… 的，是零件库还没有那张卡，先占位。",
    "- 生成任何视频之前，先说出哪几段、怎么做、多少钱，等用户同意。",
    "",
    "## 条目",
]
for e in entries:
    case = "｜有出片实例" if e.get("cases") else ""
    lines.append(f"- {e['id']}：{e['name_cn']}（{e['name_en']}）[作用：{'、'.join(e.get('role', []))}｜主角：{'、'.join(e.get('subject', []))}｜{' / '.join(e.get('origin', []))}{case}] — {e['oneliner']}")
(ROOT / "site" / "llms.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")

print(f"条目 {len(entries)} 条；问题 {len(problems)} 条")
for p in problems:
    print(" -", p)
sys.exit(1 if problems else 0)
