# D1: applies approved matrix items on top of the v24 baseline build. Usage: python d1.py  (after: cd src && python build.py)
import pathlib, re
here = pathlib.Path(__file__).parent

def sub(s, old, new, count=1):
    assert old in s, 'missing: ' + old[:90]
    return s.replace(old, new, count)

def block(s, start, end, new, keep_end=True):
    i = s.index(start); j = s.index(end, i)
    return s[:i] + new + (s[j:] if keep_end else s[j+len(end):])

def a23_shell(s):
    """A23: remove prototype shell (side index, iPhone frame, island, fake status bar, captions). UI fills the Artifact."""
    s = sub(s, '<meta charset="utf-8">\n<title>بروتوتايب سهيل</title>', '<!DOCTYPE html>\n<html lang="ar" dir="rtl">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<title>سهيل</title>')
    s = block(s, '<aside class="index"', '</aside>', '', keep_end=False)
    s = sub(s, '<div class="island" aria-hidden="true"></div>', '')
    s = sub(s, '<p class="caption" id="caption"></p>', '')
    # side-index builder: no #g1..#g4 lists anymore
    s = sub(s, "for(const [g,ids] of Object.entries(groups)){const ol=$('#'+g);", "for(const [g,ids] of Object.entries(groups)){const ol=$('#'+g);if(!ol)continue;")
    s = sub(s, "cap.textContent=", "cap&&(cap.textContent=")
    s = sub(s, "cap&&(cap.textContent=screens[id]?screens[id][2]:''", "cap&&(cap.textContent=screens[id]?screens[id][2]:'')")
    css = '''
/* D1 A23: no prototype shell — the app fills the Artifact */
html,body{height:100%;overflow:hidden}
body{padding:0!important;background:var(--bg)}
.stage{display:block;min-height:0;height:100%;padding:0;gap:0}
.phone-wrap{display:block;height:100%}
.phone{width:100%;max-width:480px;height:100%;margin:0 auto;padding:0;border-radius:0;background:none;box-shadow:none;transform:none!important}
.phone::before,.phone::after{display:none}
.screen{width:100%;height:100%;height:100dvh;border-radius:0}
.status,.home-ind{display:none}
'''
    return sub(s, '\n</style>', css + '\n</style>')

PATCHES = [a23_shell]

s = (here / 'base.html').read_text(encoding='utf-8')
for p in PATCHES:
    s = p(s)
(here / 'index.html').write_text(s, encoding='utf-8', newline='\n')
print('demo/index.html', len(s), [p.__name__ for p in PATCHES])
