# 组合效果库（combo-effects-library）

网上那些「炫技」的视频效果——宇宙缩放、主角登场环绕、子弹时间、FPV 一镜到底——其实是好几种运镜、转场、声音按顺序叠出来的。这个库把每一种拆成按秒的时间轴，每一段指向运镜库、转场特效库、声音库里的具体条目，再写清为什么好看、怎么用 AI 分段做、会在哪里翻车。每条带一段代码做的示意动画。

- **在线看板**：https://lixiaoshu125-lgtm.github.io/combo-effects-library/ （单条：网址后加 `#卡号`）
- **给 AI**：把 https://lixiaoshu125-lgtm.github.io/combo-effects-library/llms.txt 丢给它；全部条目 `library.json`。本机怎么用见 `给AI用.md`。
- 推到 main 后约 1–2 分钟网页自动更新（`.github/workflows/pages.yml` 把 `site/` 原样发布）。

## 来由
2026-12-11，同事做芯片科普片，想要「从远处看清整枚火箭，一路推进，火箭拆开，再推到芯片占满屏」，让 AI 生成时模型在中途突然硬切。用户发现这种效果既不是单个运镜，现有的库（运镜库、转场库、声音库太基础；爆款视频库是整条成片）都没法直接拿来学，于是要一个「组合效果」这一层的库：「可以被 AI 引用，也可以被用户去看、去学习」，像老板拆解的那个 Higgsfield 爆款拆解库。用户看了火箭到芯片的示意动画后说「正是我想要的」，方案「基本正确，可以先做」。

## 文件
| 路径 | 是什么 |
|---|---|
| `data/entries.json` | 条目原稿（手写）。零件写「库:卡号」 |
| `tools/build.py` | 查兄弟库补零件名字和网址、检查卡号，生成 `library.json`、`site/library.json`、`site/library.js`、`site/llms.txt` |
| `demos/` | 示意动画源文件：`engine.js` 小引擎 + 每条一个 html；做法见 `demos/做示意片说明.md` |
| `tools/render_demo.py` | 用本机 Chrome + ffmpeg 把示意动画渲成 mp4（`--sheet` 只出关键帧拼图） |
| `site/` | 看板网页和示意片（`site/media/`） |
| `tools/search.py`、`tools/serve.py` | 命令行查询；本机看板（端口 8787） |
| `research/` | 参考片调研（`参考片.md`）、派给子代理的分镜（`briefs/`） |

兄弟库要在同一个文件夹下（`C:\Users\langh\repos\`）：camera-move-library、transition-fx-library、sound-library（读它的 `dist/public/catalog.json`，只引用公开版里有的声音）。

## 进度
看 `进度.md`。
