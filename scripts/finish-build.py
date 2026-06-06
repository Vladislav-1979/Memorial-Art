from pathlib import Path
ROOT = Path(r"C:\Users\Lenovo\Projects\Memorial-Art")
products = [
  ("plaque-18x24", "Прямокутна табличка 18×24 см"),
  ("plaque-13x18", "Прямокутна табличка 13×18 см"),
  ("oval-metal-9x12", "Овал металокераміка 9×12 см"),
  ("oval-metal-13x18", "Овал металокераміка 13×18 см"),
  ("oval-metal-18x24", "Овал металокераміка 18×24 см"),
  ("oval-granite-9x12", "Овал керамограніт 9×12 см"),
  ("oval-granite-13x18", "Овал керамограніт 13×18 см"),
  ("oval-granite-18x24", "Овал керамограніт 18×24 см"),
]
product_options = "".join(f'<option value="{i}">{t}</option>' for i, t in products)
index_path = ROOT / "index.html"
body = index_path.read_text(encoding="utf-8") if index_path.exists() else ""
if not body:
    tpl = (ROOT / "scripts" / "build-site.py").read_text(encoding="utf-8")
    start = tpl.find('index_html = f"""')
    if start == -1:
        raise SystemExit('template not found')
    chunk = tpl[start:]
    ns = {"product_options": product_options, "f": __builtins__["__import__"]("builtins").format}
    exec(compile(chunk.split('w("index.html", index_html)', 1)[0], 'chunk', 'exec'), ns)
    index_path.write_text(ns["index_html"], encoding="utf-8")
    print('index written from template')
else:
    print('index already exists')

readme = """# Меморіал-Арт — лендинг

Україномовний односторінковий сайт для виробництва меморіальних табличок та фото-овалів (металокераміка, керамограніт).

## Запуск

Відкрийте `index.html` у браузері. Збірка не потрібна: Tailwind, jsPDF підключені через CDN.

## Шаблони

1. Покладіть TIF-заготовки в `D:\\Заготовки` (або передайте шлях параметром).
2. Запустіть:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/convert-templates.ps1
```

Скрипт створить JPEG у `assets/templates/`, мініатюри в `assets/thumbs/` та оновить `js/templates.js`.

## Структура

- `index.html` — секції: шапка, hero, каталог, галерея, переваги, конструктор, форма, футер
- `js/products.js` — каталог продукції та варіанти отворів
- `js/templates.js` — метадані шаблонів (генерується скриптом)
- `js/constructor.js` — попередній перегляд на canvas, експорт JPEG/PNG/PDF
- `js/app.js` — анімації, меню, рендер каталогу та галереї

## Контакти (заглушки)

- Телефон: +38 (0XX) XXX-XX-XX
- Email: info@memorial-art.ua
"""
(ROOT / "README.md").write_text(readme, encoding="utf-8")

try:
    from PIL import Image, ImageDraw
    def make_placeholder(path, title):
        img = Image.new("RGB", (800, 600), (16, 16, 20))
        draw = ImageDraw.Draw(img)
        draw.rounded_rectangle((80, 80, 720, 520), radius=40, outline=(196, 163, 90), width=4)
        draw.text((400, 300), title, fill=(196, 163, 90), anchor="mm")
        img.save(path, "JPEG", quality=85)
    pdir = ROOT / "assets" / "products"
    pdir.mkdir(parents=True, exist_ok=True)
    for name, title in [("oval-metalkeramika.jpg", "Metal-ceramic oval"), ("oval-keramohranit.jpg", "Granite oval")]:
        fp = pdir / name
        if not fp.exists():
            make_placeholder(fp, title)
    if not (pdir / "tablichka.jpg").exists():
        make_placeholder(pdir / "tablichka.jpg", "Plaque")
except Exception as e:
    print('placeholder', e)
print('finish ok')
