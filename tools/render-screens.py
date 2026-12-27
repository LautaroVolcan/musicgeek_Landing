"""
Renders the Mac desktop of the hero (tools/screen.html) and maps it onto the laptop screen
of hero-laptop.webp, with proper filtering so the small text stays clean.

Output: assets/img/screen-{en,es}-{fake,real}.webp  (1124×834, transparent outside the screen)

Run from the repo root, with a local server on port 8765:
    python3 -m http.server 8765 &
    python3 tools/render-screens.py
Needs: pip install playwright opencv-python pillow numpy  (and a Chrome/Chromium)
Re-run it whenever the app window, the wallpaper or the menu bar change.
"""
import asyncio
import os

import cv2
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright

BASE = os.environ.get('MG_BASE', 'http://localhost:8765')
CHROME = os.environ.get('MG_CHROME')  # optional path to a Chrome binary
SS = 3                                 # screenshot scale (1280×800 → 3840×2400)

# Screen corners on the render, in the 2720×1530 space (2× the 1360×765 stage).
QUAD = np.float32([[1150, 212], [2178, 276], [2072, 1046], [1054, 910]])
BOX = (1054, 212, 2178, 1046)          # x0, y0, x1, y1 of the output image
OUT_W, OUT_H = BOX[2] - BOX[0], BOX[3] - BOX[1]


def warp(shot: np.ndarray) -> np.ndarray:
    """RGB screenshot → RGBA image of the screen in perspective, anti-aliased."""
    k = 2  # work at 2× the output, then shrink
    # The screen is ~0.8 px of output per desktop point: shrink the screenshot to ~1:1 with the 2× canvas first.
    src = cv2.resize(shot, (2048, 1280), interpolation=cv2.INTER_AREA)
    sh, sw = src.shape[:2]
    src_quad = np.float32([[0, 0], [sw, 0], [sw, sh], [0, sh]])
    dst_quad = (QUAD - np.float32([BOX[0], BOX[1]])) * k
    M = cv2.getPerspectiveTransform(src_quad, dst_quad)
    size = (OUT_W * k, OUT_H * k)
    rgb = cv2.warpPerspective(src, M, size, flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
    alpha = cv2.warpPerspective(np.full((sh, sw), 255, np.uint8), M, size, flags=cv2.INTER_LINEAR)
    rgba = np.dstack([rgb, alpha])
    return cv2.resize(rgba, (OUT_W, OUT_H), interpolation=cv2.INTER_AREA)


async def main():
    os.makedirs('assets/img', exist_ok=True)
    async with async_playwright() as p:
        browser = await p.chromium.launch(**({'executable_path': CHROME} if CHROME else {}))
        page = await browser.new_page(viewport={'width': 1280, 'height': 800}, device_scale_factor=SS)
        for lang in ('en', 'es'):
            for file in ('fake', 'real'):
                await page.goto(f'{BASE}/tools/screen.html?lang={lang}&file={file}')
                await page.wait_for_selector('body[data-ready]')
                await page.wait_for_load_state('networkidle')
                png = await page.screenshot(type='png')
                shot = cv2.cvtColor(cv2.imdecode(np.frombuffer(png, np.uint8), cv2.IMREAD_COLOR), cv2.COLOR_BGR2RGB)
                out = warp(shot)
                path = f'assets/img/screen-{lang}-{file}.webp'
                Image.fromarray(out, 'RGBA').save(path, quality=88, method=6)
                print(path, os.path.getsize(path) // 1024, 'KB')
        await browser.close()


asyncio.run(main())
