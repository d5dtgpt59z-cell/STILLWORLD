from playwright.sync_api import sync_playwright
from pathlib import Path
from zipfile import ZipFile
import sys
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page(accept_downloads=True)
    for slug in sys.argv[1:]:
        pack=Path(slug+'.zip')
        if pack.exists():continue
        try:
            resp=page.goto('https://kenney.nl/assets/'+slug,wait_until='domcontentloaded',timeout=20000)
            print(slug,resp.status,page.title(),flush=True)
            page.locator('a[href="#inline-download"]').first.click(timeout=6000)
            with page.expect_download(timeout=22000) as down:
                page.locator('#donate-text').click(timeout=5000)
            down.value.save_as(pack)
            print(down.value.suggested_filename,pack.stat().st_size,flush=True)
            archive=ZipFile(pack)
            for p in archive.namelist():
                if p.lower().endswith(('.ogg','.txt','.wav')):archive.extract(p,slug)
        except Exception as e: print(str(e)[:170],flush=True)
    browser.close()
