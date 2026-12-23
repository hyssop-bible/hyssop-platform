"""우슬초 디자인 시스템 문서 생성. 실행 시 네트워크와 별도 패키지가 필요 없습니다."""
from pathlib import Path
import re
import json
import base64

src = Path(__file__).resolve().parent
root = src.parents[2]
styles = root / 'design-system'
phase1 = root / 'docs' / '01-메뉴와-화면' / 'source'

def read(p):
    return p.read_text(encoding='utf-8')

def dump(value):
    return json.dumps(value,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')

definitions = json.loads(read(phase1/'teacher.json')) + json.loads(read(phase1/'roles.json'))
menus = {key:[r['name'] for r in definitions if r['id'].startswith(key) and '-' not in r['id']] for key in 'TPSA'}
assert [len(m) for m in menus.values()] == [8,7,6,6]
logo='data:image/png;base64,'+base64.b64encode((styles/'assets/hyssop.png').read_bytes()).decode('ascii')
tokens=read(styles/'tokens.css')
css='\n'.join([tokens,read(styles/'components.css'),read(src/'guide.css')])
values=dict(re.findall(r'--hy-([a-z0-9-]+):\s*(#[0-9A-Fa-f]{6})',tokens))
def luminance(hexcolor):
    cells=[int(hexcolor[i:i+2],16)/255 for i in (1,3,5)]
    cells=[x/12.92 if x<=0.04045 else ((x+0.055)/1.055)**2.4 for x in cells]
    return sum(v*k for v,k in zip(cells,(0.2126,0.7152,0.0722)))
def check(fg,bg,minimum=4.5):
    x,y=sorted(map(lambda k:luminance(values[k]),[fg,bg]))
    ratio=(y+.05)/(x+.05)
    print(f'{fg} / {bg}  {ratio:.2f}')
    assert ratio>=minimum,(fg,bg,ratio)
for fg in ['ink','muted','primary','hover','pressed','error']:
    check(fg,'page')
for fg in ['success','notice','info','private','error']:
    check(fg,fg+'-bg')
for fg in ['focus','control-line']:
    check(fg,'page',3)
check('primary','selected')
check('muted','panel')
icons=json.loads(read(src/'icons.json'))
js='\n'.join(read(src/f) for f in ('guide.js','preview.js','actions.js'))
js=js.replace('/*LAMB*/',read(src/'lamb.svg').strip())
assert set(re.findall(r"icon\('([A-Za-z]+)'",js)).issubset(icons)
assert not set(re.findall(r'var\((--hy-[\w-]+)',css))-set(re.findall(r'(--hy-[\w-]+)\s*:',tokens))
out=read(src/'page.html').replace('__LOGO__',logo).replace('/*CSS*/',css).replace('/*ICONS*/',dump(icons)).replace('/*MENUS*/',dump(menus)).replace('/*JS*/',js)
out=out.replace('</body>', '<!-- '+read(src/'LICENSE-lucide.txt').replace('--','==')+' -->\n</body>')
assert 'file:///' not in out and '/Users/' not in out
path = src.parent / '우슬초 디자인 시스템.html'
path.write_text(out,encoding='utf-8')
print(path.name, path.stat().st_size)
