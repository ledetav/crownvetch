"""
Скрипт автоматического визуального аудита UI для проекта crownvetch.
Проверяет рендер ключевых маршрутов (/, /tz/character, /tz/owner, /tz/blog/overview, /tz/blog/readiness, /tz/blog/interface, /tz/blog/acts, /act-1, /wishes и /game)
на десктопе (1440x900) и мобильном экране (390x844), отслеживает горизонтальный скролл,
ошибки консоли и сохраняет PNG-скриншоты вместе с отчётами ci-summary.md и ui-report.json.
"""

import json
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE_URL = os.environ.get("AUDIT_BASE_URL", "http://127.0.0.1:4173")
OUTPUT_DIR = Path(os.environ.get("AUDIT_OUTPUT_DIR", "ci-artifacts"))

ROUTES = [
    {"name": "home", "path": "/"},
    {"name": "tz", "path": "/tz/character"},
    {"name": "owner", "path": "/tz/owner"},
    {"name": "blog", "path": "/tz/blog/overview"},
    {"name": "readiness", "path": "/tz/blog/readiness"},
    {"name": "interface", "path": "/tz/blog/interface"},
    {"name": "interface_code", "path": "/tz/blog/interface#code"},
    {"name": "acts", "path": "/tz/blog/acts"},
    {"name": "act1", "path": "/act-1"},
    {"name": "act1_text", "path": "/act-1?scene=1"},
    {"name": "act1_block2", "path": "/act-1?scene=2"},
    {"name": "act1_block3", "path": "/act-1?scene=2b"},
    {"name": "act1_vn", "path": "/act-1?scene=3"},
    {"name": "act1_actions", "path": "/act-1?scene=3-actions"},
    {"name": "act1_scene31", "path": "/act-1?scene=3-1"},
    {"name": "act1_scene4_pickup", "path": "/act-1?scene=4-pickup"},
    {"name": "act1_scene5", "path": "/act-1?scene=5"},
    {"name": "act1_scene61_move", "path": "/act-1?scene=6-1-move"},
    {"name": "act1_scene62_take", "path": "/act-1?scene=6-2-take"},
    {"name": "act1_scene63", "path": "/act-1?scene=6-3"},
    {"name": "act1_scene63_bucket", "path": "/act-1?scene=6-3-bucket"},
    {"name": "act3_scene1", "path": "/act-3?scene=1"},
    {"name": "act3_scene2", "path": "/act-3?scene=2"},
    {"name": "wishes", "path": "/wishes"},
    {"name": "game", "path": "/game"},
]

VIEWPORTS = [
    {"name": "desktop", "width": 1440, "height": 900},
    {"name": "mobile", "width": 390, "height": 844},
]


def run_audit() -> int:
    """Выполняет обход маршрутов и вьюпортов, генерируя отчёт и скриншоты."""
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    report: dict = {
        "baseUrl": BASE_URL,
        "checks": [],
        "passed": True,
    }

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        try:
            for viewport in VIEWPORTS:
                context = browser.new_context(
                    viewport={"width": viewport["width"], "height": viewport["height"]}
                )

                for route in ROUTES:
                    # Открываем изолированную вкладку на каждый маршрут для чистого статуса HTTP 200 и логов
                    page = context.new_page()
                    console_errors: list[str] = []
                    page_errors: list[str] = []

                    page.on(
                        "console",
                        lambda msg: console_errors.append(msg.text)
                        if msg.type == "error"
                        else None,
                    )
                    page.on("pageerror", lambda err: page_errors.append(str(err)))

                    target_url = f"{BASE_URL}{route['path']}"
                    response = page.goto(target_url, wait_until="networkidle")
                    status = response.status if response else 0

                    # На десктопе маршрутов /act-1 проверяем мгновенное раскрытие стримингового текста по Space
                    if viewport["name"] == "desktop" and route["path"].startswith("/act-1"):
                        page.wait_for_timeout(180)
                        page.keyboard.press("Space")
                        # В первой сцене ждём отложенное появление напоминалки «Нажмите Пробел» по центру внизу
                        if route["name"] == "act1":
                            page.wait_for_timeout(2800)
                        else:
                            page.wait_for_timeout(220)

                    # На странице поздравлений дожидаемся загрузки всех изображений и финальной балансировки колонок
                    if route["path"] == "/wishes":
                        page.evaluate(
                            """async () => {
                                const imgs = Array.from(document.querySelectorAll('img'));
                                for (const img of imgs) {
                                    img.loading = 'eager';
                                }
                                await Promise.all(imgs.map((img) => {
                                    if (img.complete) return Promise.resolve();
                                    return new Promise((res) => {
                                        img.addEventListener('load', res, { once: true });
                                        img.addEventListener('error', res, { once: true });
                                    });
                                }));
                                if (document.fonts?.ready) {
                                    await document.fonts.ready;
                                }
                            }"""
                        )
                        page.wait_for_timeout(350)
                        page.evaluate("window.scrollTo(0, 0)")

                    # Проверяем отсутствие горизонтального переполнения экрана
                    has_horizontal_overflow = page.evaluate(
                        "document.documentElement.scrollWidth > window.innerWidth"
                    )

                    screenshot_name = f"{route['name']}_{viewport['name']}.png"
                    screenshot_path = OUTPUT_DIR / screenshot_name
                    page.screenshot(path=str(screenshot_path), full_page=True)

                    # Для стартовой сцены Акта I дополнительно проверяем переход в Блок 1 и раскрытый на 90% Лог
                    if viewport["name"] == "desktop" and route["name"] == "act1":
                        page.keyboard.press("Space")
                        page.wait_for_timeout(950)
                        page.keyboard.press("Space")
                        page.wait_for_timeout(150)
                        page.get_by_role("button", name="Лог").click()
                        page.wait_for_timeout(180)
                        page.screenshot(
                            path=str(OUTPUT_DIR / "act1_log_desktop.png"),
                            full_page=True,
                        )

                    page.close()

                    check_ok = (
                        200 <= status < 400
                        and not has_horizontal_overflow
                        and len(console_errors) == 0
                        and len(page_errors) == 0
                    )
                    if not check_ok:
                        report["passed"] = False

                    report["checks"].append(
                        {
                            "route": route["path"],
                            "viewport": viewport["name"],
                            "dimensions": f"{viewport['width']}x{viewport['height']}",
                            "httpStatus": status,
                            "hasHorizontalOverflow": has_horizontal_overflow,
                            "consoleErrors": console_errors,
                            "pageErrors": page_errors,
                            "screenshot": screenshot_name,
                            "passed": check_ok,
                        }
                    )

                context.close()
        finally:
            browser.close()

    # Сохраняем машиночитаемый JSON-отчёт
    json_path = OUTPUT_DIR / "ui-report.json"
    json_path.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")

    # Формируем человекочитаемую Markdown-сводку
    lines = [
        "# UI Visual Audit Summary (`crownvetch`)",
        "",
        f"- **Статус:** {'PASSED' if report['passed'] else 'FAILED'}",
        f"- **Base URL:** `{BASE_URL}`",
        "",
        "| Маршрут | Экран | Разрешение | HTTP | Гориз. скролл | Ошибки | Скриншот |",
        "| :--- | :--- | :--- | :---: | :---: | :---: | :--- |",
    ]
    for item in report["checks"]:
        err_count = len(item["consoleErrors"]) + len(item["pageErrors"])
        lines.append(
            f"| `{item['route']}` | {item['viewport']} | {item['dimensions']} "
            f"| {item['httpStatus']} | `{item['hasHorizontalOverflow']}` "
            f"| {err_count} | `{item['screenshot']}` |"
        )

    summary_path = OUTPUT_DIR / "ci-summary.md"
    summary_path.write_text("\n".join(lines) + "\n", encoding="utf-8")

    return 0 if report["passed"] else 1


if __name__ == "__main__":
    sys.exit(run_audit())
