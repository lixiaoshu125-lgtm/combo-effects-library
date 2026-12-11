"""把 demos/ 里的示意动画逐帧渲染成 mp4（本机 Chrome + ffmpeg，不花生成费）。

用法：
  python -I -X utf8 tools/render_demo.py demos/hero-entrance.html            # 出 site/media/hero-entrance.mp4 和 .jpg 封面
  python -I -X utf8 tools/render_demo.py demos/hero-entrance.html --sheet    # 只出关键帧拼图（自查用），放 research/sheets/
"""
import argparse, base64, io, pathlib, subprocess, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
ap = argparse.ArgumentParser()
ap.add_argument("html")
ap.add_argument("--fps", type=int, default=30)
ap.add_argument("--sheet", action="store_true", help="只出 10 张关键帧拼成一张图")
ap.add_argument("--out")
a = ap.parse_args()

src = (ROOT / a.html).resolve() if not pathlib.Path(a.html).is_absolute() else pathlib.Path(a.html)
name = src.stem


def frames(pg, times, fmt="jpeg", q=0.9):
    for t in times:
        d = pg.evaluate(f"(render({t}), document.getElementById('c').toDataURL('image/{fmt}', {q}))")
        yield base64.b64decode(d.split(",", 1)[1])


with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome")
    pg = b.new_page(viewport={"width": 720, "height": 1280})
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    pg.goto(src.as_uri() + "?capture")
    dur = pg.evaluate("window.DUR")
    if errs:
        print("页面报错：", errs); sys.exit(1)

    if a.sheet:
        from PIL import Image
        n = 10
        ts = [round(dur * i / (n - 1), 2) for i in range(n)]
        ims = [Image.open(io.BytesIO(x)).resize((240, 427)) for x in frames(pg, ts)]
        sheet = Image.new("RGB", (240 * 5, 427 * 2))
        for i, im in enumerate(ims):
            sheet.paste(im, ((i % 5) * 240, (i // 5) * 427))
        out = pathlib.Path(a.out) if a.out else ROOT / "research" / "sheets" / f"{name}.jpg"
        out.parent.mkdir(parents=True, exist_ok=True)
        sheet.save(out, quality=85)
        print("拼图", out, "时间点", ts)
    else:
        out = pathlib.Path(a.out) if a.out else ROOT / "site" / "media" / f"{name}.mp4"
        out.parent.mkdir(parents=True, exist_ok=True)
        ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(a.fps), "-i", "-",
                               "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "23", "-preset", "medium",
                               "-movflags", "+faststart", str(out)], stdin=subprocess.PIPE)
        n = int(round(dur * a.fps)) + a.fps // 2
        for x in frames(pg, [min(i / a.fps, dur) for i in range(n)], q=0.92):
            ff.stdin.write(x)
        ff.stdin.close(); ff.wait()
        # 封面：取 60% 处一帧
        poster = out.with_suffix(".jpg")
        poster.write_bytes(next(frames(pg, [round(dur * 0.6, 2)], q=0.8)))
        print("视频", out, n, "帧；封面", poster)
    if errs:
        print("页面报错：", errs); sys.exit(1)
    b.close()
