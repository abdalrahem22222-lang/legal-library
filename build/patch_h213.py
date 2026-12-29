# -*- coding: utf-8 -*-
"""H213: ترتيب جهة العمومة — أبناء أعمام الميت قبل أعمام الأب (م١٧ + م١٨)"""
import json, os
os.chdir('/downloads/ll')

E = 'assets/js/morath-engine.js'
s = open(E, encoding='utf-8').read()

# ترتيب الحجب داخل الجهة
old_order = """    /* ترتيب جهة العمومة: عم الميت لأبوين ← عم الميت لأب ← عم الأب لأبوين ← عم الأب لأب ← ابن العم لأبوين ← ابن العم لأب */
    var UNCLE_ORDER = ['fullUncle', 'paternalUncle', 'fullUncleFather', 'paternalUncleFather', 'sonOfFullUncle', 'sonOfPaternalUncle'];"""
new_order = """    /* ترتيب جهة العمومة (م١٧ + م١٨): عم الميت لأبوين ← عم الميت لأب ← ابن عم الميت لأبوين ← ابن عم الميت لأب
       ← عم الأب لأبوين ← عم الأب لأب. ابن العم وعم الأب في الدرجة الثالثة، والتقديم بالقوة واتصال الفرع لابن العم. */
    var UNCLE_ORDER = ['fullUncle', 'paternalUncle', 'sonOfFullUncle', 'sonOfPaternalUncle', 'fullUncleFather', 'paternalUncleFather'];"""
assert old_order in s
s = s.replace(old_order, new_order, 1)

# ترتيب التعصيب نفسه
old_chain = """    } else if (alive('fullUncleFather')) {
      setAsaba([{ key: 'fullUncleFather', weight: n.fullUncleFather }], '١٧', 'الباقي لعم الأب لأبوين');
    } else if (alive('paternalUncleFather')) {
      setAsaba([{ key: 'paternalUncleFather', weight: n.paternalUncleFather }], '١٧', 'الباقي لعم الأب لأب');
    } else if (alive('sonOfFullUncle')) {
      setAsaba([{ key: 'sonOfFullUncle', weight: n.sonOfFullUncle }], '١٧', 'الباقي لابن العم لأبوين');
    } else if (alive('sonOfPaternalUncle')) {
      setAsaba([{ key: 'sonOfPaternalUncle', weight: n.sonOfPaternalUncle }], '١٧', 'الباقي لابن العم لأب');
    }"""
new_chain = """    } else if (alive('sonOfFullUncle')) {
      setAsaba([{ key: 'sonOfFullUncle', weight: n.sonOfFullUncle }], '١٧', 'الباقي لابن العم لأبوين');
    } else if (alive('sonOfPaternalUncle')) {
      setAsaba([{ key: 'sonOfPaternalUncle', weight: n.sonOfPaternalUncle }], '١٧', 'الباقي لابن العم لأب');
    } else if (alive('fullUncleFather')) {
      setAsaba([{ key: 'fullUncleFather', weight: n.fullUncleFather }], '١٧', 'الباقي لعم الأب لأبوين');
    } else if (alive('paternalUncleFather')) {
      setAsaba([{ key: 'paternalUncleFather', weight: n.paternalUncleFather }], '١٧', 'الباقي لعم الأب لأب');
    }"""
assert old_chain in s
s = s.replace(old_chain, new_chain, 1)
open(E, 'w', encoding='utf-8').write(s)

# اختبارات الترتيب
C = 'build/morath-cases.json'
d = json.load(open(C, encoding='utf-8'))
new = [
  {"id": "U10", "source": "ابن عم الميت لأبوين مع عم الأب لأبوين — ابن العم يقدم (م١٧ جهة العمومة + م١٨ الدرجة والقوة)",
   "input": {"sonOfFullUncle": 1, "fullUncleFather": 1},
   "expect": {"sonOfFullUncle": [1, 1], "fullUncleFather": [0, 1]}},
  {"id": "U11", "source": "عم الأب لأبوين مع عم الأب لأب — القوة: لأبوين يقدم (م١٨)",
   "input": {"fullUncleFather": 1, "paternalUncleFather": 1},
   "expect": {"fullUncleFather": [1, 1], "paternalUncleFather": [0, 1]}},
  {"id": "U12", "source": "ابن عم الميت لأب مع عم الأب لأبوين — ابن العم يقدم (م١٧ + م١٨)",
   "input": {"sonOfPaternalUncle": 1, "fullUncleFather": 1},
   "expect": {"sonOfPaternalUncle": [1, 1], "fullUncleFather": [0, 1]}}
]
have = {c['id'] for c in d['cases']}
d['cases'].extend([c for c in new if c['id'] not in have])
json.dump(d, open(C, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('order fixed | cases:', len(d['cases']))
