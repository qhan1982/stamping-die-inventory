#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
将多文件版本（index.html + assets/css/style.css + assets/js/data.js + assets/js/app.js）
合并为一个可离线分发、可双击打开的单个 HTML 文件。

用法：
    python3 scripts/build_single.py
输出：
    dist/stamping-die-inventory.html
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "dist" / "stamping-die-inventory.html"

CSS_LINK = '<link rel="stylesheet" href="assets/css/style.css">'
JS_TAGS = '<script src="assets/js/data.js"></script>\n<script src="assets/js/app.js"></script>'


def main() -> None:
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    css = (ROOT / "assets/css/style.css").read_text(encoding="utf-8")
    data_js = (ROOT / "assets/js/data.js").read_text(encoding="utf-8")
    app_js = (ROOT / "assets/js/app.js").read_text(encoding="utf-8")

    for name, js in (("data.js", data_js), ("app.js", app_js)):
        if "</script" in js.lower():
            raise SystemExit(f"{name} 中包含 </script> 字面量，无法安全内联")

    if CSS_LINK not in html:
        raise SystemExit("index.html 中未找到样式表引用标签")
    if JS_TAGS not in html:
        raise SystemExit("index.html 中未找到脚本引用标签")

    html = html.replace(CSS_LINK, "<style>\n" + css + "\n</style>")
    html = html.replace(
        JS_TAGS,
        "<script>\n" + data_js + "\n</script>\n<script>\n" + app_js + "\n</script>",
    )

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(html, encoding="utf-8")
    print(f"已生成单文件离线版：{OUT}（{OUT.stat().st_size / 1024:.1f} KB）")


if __name__ == "__main__":
    main()
