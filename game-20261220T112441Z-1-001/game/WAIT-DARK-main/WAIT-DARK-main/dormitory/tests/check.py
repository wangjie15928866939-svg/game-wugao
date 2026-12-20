"""在不联网的 Chromium 页面中检查开发版和单文件版。"""

import shutil
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
AUDIT = (ROOT / "tests/audit.js").read_text(encoding="utf-8").strip().rstrip(";")


def serve_local(route):
    url = urlparse(route.request.url)
    path = (ROOT / url.path.lstrip("/")).resolve()
    if url.hostname == "dormitory.test" and ROOT in path.parents and path.is_file():
        route.fulfill(path=path)
    else:
        route.abort()


def check(browser, name):
    page = browser.new_page(viewport={"width": 1152, "height": 720})
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.route("**/*", serve_local)
    page.goto(f"http://dormitory.test/{name}", timeout=60000)
    if errors:
        raise RuntimeError(errors)
    page.wait_for_function("window.__g && __g.stats.triangles > 0", timeout=60000)
    result = page.evaluate(AUDIT)
    print(name, result, flush=True)
    if result["issues"] or result["bad"]:
        raise RuntimeError("场景校验未通过")
    page.locator("#planBtn").click()
    page.locator('[data-target="r105"]').click()
    page.wait_for_function("document.getElementById('hint').textContent.includes('105')")
    page.locator('button[data-ids="tasks"]').click()
    page.locator('button[data-ids="tasks"]').click()
    page.locator('#taskRows input[type="checkbox"]').first.check()
    page.locator("#writeTasks").click()
    if not page.evaluate("__g.tasks[0].done") or errors:
        raise RuntimeError(errors or "任务更新失败")
    page.close()


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        executable_path=shutil.which("chromium"), args=["--enable-unsafe-swiftshader"]
    )
    try:
        for filename in ("dev.html", "index.html"):
            check(browser, filename)
    finally:
        browser.close()
