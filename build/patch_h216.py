# -*- coding: utf-8 -*-
"""H216: فصل «تصديق» عن «انضمام» في الاتفاقيات + جارد للبناء"""
import json, os
os.chdir('/downloads/ll')

P = 'content/international.json'
d = json.load(open(P, encoding='utf-8'))
# إجراء مصر الرسمي في مجموعة معاهدات الأمم المتحدة: عمود الإجراء بيوضح (a) للانضمام، ومن غيرها تصديق
FIX = {
    'iccpr-1966': 'تصديق',
    'icescr-1966': 'تصديق',
    'cedaw-1979': 'تصديق',
    'crc-1989': 'تصديق',
    'cat-1984': 'انضمام',
    'newyork-1958': 'انضمام',
    'genocide-1948': 'تصديق',
}
for i in d['instruments']:
    if i['id'] in FIX:
        i['egypt_status'] = FIX[i['id']]
    elif i.get('egypt_status') and 'تصديق' in i['egypt_status'] and 'انضمام' in i['egypt_status']:
        raise SystemExit('مدخل مختلط لسه موجود: ' + i['id'])
json.dump(d, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('statuses:', [(i['id'], i['egypt_status']) for i in d['instruments'] if i['id'] in FIX])

# جارد في البناء: الحالة لازم تكون تصديق أو انضمام أو وصف عضوية صريح، وممنوع الخلط
b = 'build/build.mjs'
m = open(b, encoding='utf-8').read()
anchor = """  const instruments = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'international.json'), 'utf8')).instruments.length; } catch (e) { return 0; } })();"""
guard = """  const instruments = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'international.json'), 'utf8')).instruments.length; } catch (e) { return 0; } })();
  {
    const ins = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'international.json'), 'utf8')).instruments;
    const bad = ins.filter((x) => {
      const s = x.egypt_status || '';
      if (!s) return true;
      const mixed = /تصديق/.test(s) && /انضمام/.test(s);
      return mixed || !(/^(تصديق|انضمام|عضو أصلي|عضو مؤسس)$/.test(s.trim()));
    });
    if (bad.length) { console.error('international guard: FAIL — حالة مصر لازم تكون تصديق أو انضمام بس: ' + bad.map((x) => x.id + '=' + (x.egypt_status || '∅')).join(', ')); process.exit(1); }
    console.log('international guard: ok (حالة مصر لكل أداة تصديق أو انضمام، مفيش خلط)');
  }"""
assert anchor in m
m = m.replace(anchor, guard, 1)
open(b, 'w', encoding='utf-8').write(m)
print('guard added')
