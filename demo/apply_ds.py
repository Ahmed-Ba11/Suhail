import pathlib
H = pathlib.Path(__file__).parent

# 1) r.css keeps its history up to batch 1; the batch-1 block moves into the token layer (ds.css)
f = H / 'd1/r.css'
s = f.read_text(encoding='utf-8')
i = s.index('/* ===== D1-V2 batch 1')
f.write_text(s[:i], encoding='utf-8', newline='\n')

# 2) the token layer loads last
d = H / 'd1.py'
t = d.read_text(encoding='utf-8')
if 'ds_layer' not in t:
    t = t.replace("PATCHES = [a23_shell, a01_a03_home_search, a08_a10_a18_place, a11_a22_glass, a04_a06_cards, a12_a17_ux, r_patch, r_fonts]",
                  "def ds_layer(s):\n    \"\"\"D1-V2: one token + component layer (ds.css) loaded last.\"\"\"\n    return addcss(s, 'ds.css')\n\nPATCHES = [a23_shell, a01_a03_home_search, a08_a10_a18_place, a11_a22_glass, a04_a06_cards, a12_a17_ux, r_patch, r_fonts, ds_layer]")
    d.write_text(t, encoding='utf-8', newline='\n')
print('ok')
