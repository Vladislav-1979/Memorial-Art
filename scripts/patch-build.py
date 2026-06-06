from pathlib import Path
p = Path(r"C:\Users\Lenovo\Projects\Memorial-Art\scripts\build-site.py")
text = p.read_text(encoding="utf-8")
old = 'product_options = "".join([f\'<option value="{p["id"]}">{p["title"]}</option>\' for p in json.loads(products_js.split("=",1)[1].strip().rstrip(";"))])'
new = '''products_list = [
  ("plaque-18x24", "Прямокутна табличка 18×24 см"),
  ("plaque-13x18", "Прямокутна табличка 13×18 см"),
  ("oval-metal-9x12", "Овал металокераміка 9×12 см"),
  ("oval-metal-13x18", "Овал металокераміка 13×18 см"),
  ("oval-metal-18x24", "Овал металокераміка 18×24 см"),
  ("oval-granite-9x12", "Овал керамограніт 9×12 см"),
  ("oval-granite-13x18", "Овал керамограніт 13×18 см"),
  ("oval-granite-18x24", "Овал керамограніт 18×24 см"),
]
product_options = "".join([f'<option value="{a}">{b}</option>' for a, b in products_list])'''
if old not in text:
    raise SystemExit('old line not found')
p.write_text(text.replace(old, new), encoding='utf-8')
print('patched')
