import pathlib
H = pathlib.Path(__file__).parent
f = H / 'd1/home-search.css'
c = f.read_text(encoding='utf-8')

def rep(a, b):
    global c
    assert a in c, a[:80]
    c = c.replace(a, b, 1)

rep("transition:transform .36s cubic-bezier(.23,1,.32,1)}", "transition:transform .28s cubic-bezier(.23,1,.32,1)}")
rep(".hs-flt{border-radius:50%;flex:none;overflow:hidden;width:52px;transition:opacity .2s,width .3s var(--spring),margin .3s var(--spring)}",
    ".hs-flt{border-radius:50%;flex:none;overflow:hidden;width:52px;transition:opacity .2s}")
rep("[data-view=home]:not(.hs-home) .hs-flt{opacity:0;width:0;margin-inline-start:-8px;pointer-events:none}",
    "[data-view=home]:not(.hs-home) .hs-flt{opacity:0;pointer-events:none}")
rep(".hs-cancel{flex:none;border:0;background:none;font:inherit;font-size:1rem;font-weight:500;color:var(--navy);height:52px;min-width:44px;padding-inline:4px;animation:hsfin .25s var(--out) both;cursor:pointer}",
    "/* the cancel button takes the filter button's slot (same 52px): the pill never changes size while the bar travels; only opacity cross-fades */\n.hs-cancel{position:absolute;inset-inline-end:0;bottom:0;width:52px;height:52px;padding:0;border:0;background:none;font:inherit;font-size:.9375rem;font-weight:600;color:var(--navy);cursor:pointer;opacity:0;pointer-events:none;transition:opacity .2s}\n[data-view=home]:not(.hs-home) .hs-cancel{opacity:1;pointer-events:auto}")
rep(".hs-home .hs-cancel{display:none}", "")
f.write_text(c, encoding='utf-8', newline='\n')
print('ok')
