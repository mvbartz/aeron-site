"""Gera miniaturas proprias para itens do portfolio.json que ainda nao tem.

Regra: item sem campo "image" e sem arquivo images/portfolio/<id>.webp.
Abre o link, espera as animacoes terminarem, tira a captura e salva 1000x750 em webp.
Se uma captura falhar, o item segue usando a captura automatica de reserva do site.
"""
import io
import json
import os
import sys

from PIL import Image
from playwright.sync_api import sync_playwright

ESPERA_MS = 9000
DEST = "images/portfolio"

with open("portfolio.json", encoding="utf-8") as f:
    itens = json.load(f)["items"]

faltando = [
    i for i in itens
    if not (i.get("image") or "").strip()
    and i.get("link")
    and not os.path.exists(f"{DEST}/{i['id']}.webp")
]
print(f"{len(faltando)} miniatura(s) para gerar")
if not faltando:
    sys.exit(0)

os.makedirs(DEST, exist_ok=True)
with sync_playwright() as p:
    nav = p.chromium.launch()
    for i in faltando:
        try:
            pg = nav.new_page(viewport={"width": 1333, "height": 1000})
            pg.goto(i["link"], wait_until="load", timeout=60000)
            pg.wait_for_timeout(ESPERA_MS)
            im = Image.open(io.BytesIO(pg.screenshot())).convert("RGB")
            im.resize((1000, 750), Image.LANCZOS).save(f"{DEST}/{i['id']}.webp", quality=80)
            print("ok:", i["id"])
        except Exception as e:
            print("falhou:", i["id"], e)
        finally:
            try:
                pg.close()
            except Exception:
                pass
    nav.close()
