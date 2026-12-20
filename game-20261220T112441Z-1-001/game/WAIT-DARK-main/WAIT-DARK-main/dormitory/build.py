"""把开发页引用的本地脚本和样式内嵌为一个离线 HTML 文件。"""

import argparse
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT / "index.html"


def read(name):
    return (ROOT / name).read_text(encoding="utf-8")


def inline_script(match):
    path = match.group(1)
    text = read(path)
    if "</script" in text.lower():
        raise ValueError(f"{path} 中有未转义的脚本结束标签")
    return f"<script>\n// {path}\n{text}</script>"


def build():
    html = read("dev.html")
    license_text = read("vendor/THREE-LICENSE.txt")
    html = html.replace("<head>", f"<head>\n    <!-- Three.js 和 OrbitControls\n{license_text}-->")
    html = re.sub(
        r'<link rel="stylesheet" href="(src/[^"]+\.css)"\s*/?>',
        lambda m: "<style>\n" + read(m.group(1)) + "</style>",
        html,
    )
    html = re.sub(r'<script src="((?:src|vendor)/[^"]+\.js)"></script>', inline_script, html)
    if re.search(r'<script\b[^>]*\bsrc=|<link\b[^>]*\brel="stylesheet"', html, re.I):
        raise ValueError("仍有外部脚本或样式，请检查 dev.html 中的标签")
    return html


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="只检查单文件版是否与源码一致")
    args = parser.parse_args()
    result = build()
    if args.check:
        if not OUTPUT.exists() or read("index.html") != result:
            raise SystemExit("单文件版需要更新，请运行 python build.py")
        print("index.html 与源码一致")
    else:
        OUTPUT.write_bytes(result.encode("utf-8"))
        print(f"已生成 {OUTPUT}")
