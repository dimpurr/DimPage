import sys, os, asyncio
from playwright.async_api import async_playwright
from PIL import Image
OUT = os.path.expanduser('~/scratch/yang-page-proto/shots/' + sys.argv[1]); os.makedirs(OUT, exist_ok=True)
SEASON = sys.argv[2] if len(sys.argv) > 2 else 'winter'
BASE = 'http://127.0.0.1:4897/'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for vw, vh in [(390, 844), (820, 1100), (1440, 900)]:
            for tm in ['day', 'night']:
                ctx = await b.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=2)
                pg = await ctx.new_page()
                errs = []
                pg.on('console', lambda m: errs.append(m.text) if m.type in ('error', 'warning') else None)
                pg.on('pageerror', lambda e: errs.append(str(e)))
                for name, q, h in [('home', '&r=h', ''), ('gate', '&r=g', '#trip'), ('trip', '&unlock=1&r=t', '#trip')]:
                    await pg.goto(f'{BASE}?season={SEASON}&time={tm}&freeze=4{q}{h}')
                    await pg.evaluate('document.fonts.ready')
                    await pg.wait_for_timeout(1200)
                    fn = f'{OUT}/{name}-{vw}-{tm}.png'
                    await pg.screenshot(path=fn, full_page=True)
                    im = Image.open(fn); w, hh = im.size; n = 0
                    if hh > 1400:
                        for y in range(0, hh, 1400):
                            im.crop((0, y, w, min(hh, y + 1400))).save(fn.replace('.png', f'_{n}.png')); n += 1
                        os.remove(fn)
                    # 横向溢出检查
                    ov = await pg.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
                    print(name, vw, tm, 'h=', hh, 'overflowX=', ov)
                if errs: print('console:', errs[:5])
                await ctx.close()
        await b.close()
asyncio.run(main())
