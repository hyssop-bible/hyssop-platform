"""Rebuild the server-free teacher, family and student prototypes from shared assets and local modules."""
from pathlib import Path
import base64
import json
import re

base = Path(__file__).resolve().parent
root = base.parent
src = base / 'src'
parent = root / 'parent' / 'src'
guide = root / 'docs' / '02-디자인-시스템' / 'source'
system = root / 'design-system'

def read(path):
    return path.read_text(encoding='utf-8')

def embed(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')

menu = json.loads(read(root / 'docs' / '01-메뉴와-화면' / 'source' / 'teacher.json'))
pages = {row['id']: row['name'] for row in menu}
assert len(pages) == 37 and len([k for k in pages if '-' not in k]) == 8
roles = json.loads(read(root / 'docs' / '01-메뉴와-화면' / 'source' / 'roles.json'))
family = {row['id']: row['name'] for row in roles if row['id'].startswith('P')}
assert list(family) == [f'P{i:02}' for i in range(1, 8)]
pages.update(family)
pages.update({'P01-all': '공지 목록', 'P01-letter': '가정통신문', 'P01-garden': '특별모임 안내',
              'P01-story': '수업 이야기 안내', 'P01-last': '지난 수업 안내'})
icons = json.loads(read(guide / 'icons.json'))
logo = 'data:image/png;base64,' + base64.b64encode((system / 'assets' / 'hyssop.png').read_bytes()).decode()
lamb = read(guide / 'lamb.svg').strip()
art = read(src / 'meadow.svg').replace('<!-- lamb -->', lamb.split('>',1)[1].rsplit('</svg>',1)[0])
parents_art = read(parent / 'pasture.svg').replace('<!-- sheep -->',lamb[lamb.index('<g fill="#8b7356"'):lamb.index('<path d="M41 139')])
clips = {name: 'data:audio/mpeg;base64,' + base64.b64encode((root / 'parent' / 'assets' / (name+'.mp3')).read_bytes()).decode() for name in ['lamb','son','woods']}
admin = root/'admin'/'src'
admin_pages = {r['id']: r['name'] for r in roles if r['id'].startswith('A')}
assert list(admin_pages)==[f'A{i:02}' for i in range(1,6)]
student = root/'student'/'src'
student_pages = {row['id']: row['name'] for row in roles if row['id'].startswith('S')}
assert list(student_pages) == [f'S{i:02}' for i in range(1, 7)]
shepherd = read(student/'shepherd.svg').strip()
field = read(student/'field.svg').replace('<!-- sheep -->',lamb[lamb.index('<g fill="#8b7356"'):lamb.index('<path d="M41 139')])
field = field.replace('<!-- shepherd -->',shepherd.split('>',1)[1].rsplit('</svg>',1)[0])
def sound(name):
    return 'data:audio/mpeg;base64,' + base64.b64encode((student.parent/'assets'/(name+'.mp3')).read_bytes()).decode()
assets = dict(ICONS=icons, LOGO=logo, LAMB=lamb, MEADOW=art, FIELD=field, SHEPHERD=shepherd,
              READINGS={name:sound(name) for name in ['intro','verse','shepherd','sheep','leaf']}, MUSIC=sound('music'))
def modules(folder,names):
    return [folder/(name+'.js') for name in names.split()]
for space,entry in [('통합','A01'), ('학생','S01'), ('교사','T01'), ('부모님','P01')]:
    template = read(src/'page.html').replace('/*ENTRY*/',embed(entry))
    scripts = [src/'shared.js', src/'teams.js']
    styles = [system/'tokens.css', system/'components.css', src/'app.css']
    data = dict(assets, PAGES=student_pages, CLIPS={'lamb':clips['lamb']})
    if entry=='S01':
        template = re.sub(r'(?m)^[ \t]*<footer>.*?</footer>\n?', '', template.replace('교사 공간','학생 공간'))
    else:
        data.update(PAGES={**pages,**student_pages,**admin_pages},CLIPS=clips,FAMILY_ART=parents_art)
        scripts += modules(src,'model home calendar lesson library archive people record-book records')
        scripts += modules(parent,'family bulletin practice stories')
        scripts += modules(admin,'members resources access platform')
        styles += [admin/'members.css',admin/'resources.css',admin/'platform.css']
        styles += [src/'people.css',src/'records.css',parent/'family.css',parent/'stories.css',src/'refresh.css',src/'archive.css']
    scripts += modules(student,'studio media student')
    scripts += [student/'start.js'] if entry=='S01' else [student/'prepare.js',root/'login'/'src'/'accounts.js',root/'login'/'src'/'session.js',root/'login'/'src'/'class-data.js',root/'login'/'src'/'exchange.js',root/'login'/'src'/'board.js',src/'main.js']
    styles += [student/(name+'.css') for name in ['student','studio','media']]
    styles += [system/'palette.css']
    if entry!='S01': styles += [root/'login'/'src'/'board.css']
    if entry=='A01':
        styles += [root/'login'/'src'/'login.css',root/'login'/'src'/'exchange.css']
        if (src/'drafts.css').exists(): styles += [src/'drafts.css']
        template = template.replace('우슬초 · 교사 공간','로그인 · 우슬초').replace('입력한 내용은 새로고침하면 사라집니다.', '계정과 권한은 이 브라우저에 저장됩니다.')
    css = '\n'.join(map(read,styles))
    assert not set(re.findall(r'var\((--hy-[\w-]+)', css))-set(re.findall(r'(--hy-[\w-]+)\s*:',css))
    pre = '\n'.join('const '+k+'='+embed(v)+';' for k,v in data.items())
    js = pre+'\n'+'\n'.join(map(read,scripts))
    html = template.replace('/*CSS*/',css).replace('/*JS*/',js)
    html = html.replace('</body>', '<!-- '+read(guide/'LICENSE-lucide.txt').replace('--','==')+' -->\n</body>')
    assert '/Users/' not in html and 'file:///' not in html and 'undefined</svg>' not in html
    out = root / ('우슬초 통합 플랫폼.html' if entry=='A01' else '우슬초 '+space+' 공간.html')
    out.write_text(html, encoding='utf-8')
    print(out.name, out.stat().st_size, 'bytes',len(data['PAGES']),'routes')
