# -*- coding: utf-8 -*-
"""H212: العصبات البعيدة في حاسبة المواريث (أعمام الأب وأبناء الأعمام) + حجب + اختبارات"""
import json, os, re
os.chdir('/downloads/ll')

E = 'assets/js/morath-engine.js'
s = open(E, encoding='utf-8').read()

# 1) الوارثين الجدد — بترتيب جهة العمومة زي م١٧
old = """    { key: 'fullUncle', label: 'العم لأبوين', group: 'العمومة', max: 20 },
    { key: 'paternalUncle', label: 'العم لأب', group: 'العمومة', max: 20 }
  ];"""
new = """    { key: 'fullUncle', label: 'العم لأبوين', group: 'العمومة', max: 20 },
    { key: 'paternalUncle', label: 'العم لأب', group: 'العمومة', max: 20 },
    { key: 'fullUncleFather', label: 'عم الأب لأبوين', group: 'العمومة', max: 20 },
    { key: 'paternalUncleFather', label: 'عم الأب لأب', group: 'العمومة', max: 20 },
    { key: 'sonOfFullUncle', label: 'ابن العم لأبوين', group: 'العمومة', max: 20 },
    { key: 'sonOfPaternalUncle', label: 'ابن العم لأب', group: 'العمومة', max: 20 }
  ];"""
assert old in s
s = s.replace(old, new, 1)

# 2) الحجب: الأب والجد والابن وابن الابن يحجبوا كل جهة العمومة
s = s.replace("""      ['fullBrother', 'fullSister', 'paternalBrother', 'paternalSister', 'fullNephew', 'paternalNephew', 'fullUncle', 'paternalUncle']
        .forEach(function (k) { block(k, 'father', '١٨'); });""",
"""      ['fullBrother', 'fullSister', 'paternalBrother', 'paternalSister', 'fullNephew', 'paternalNephew', 'fullUncle', 'paternalUncle',
        'fullUncleFather', 'paternalUncleFather', 'sonOfFullUncle', 'sonOfPaternalUncle']
        .forEach(function (k) { block(k, 'father', '١٨'); });""")
s = s.replace("""      ['fullNephew', 'paternalNephew', 'fullUncle', 'paternalUncle'].forEach(function (k) { block(k, 'grandfather', '١٧'); });""",
"""      ['fullNephew', 'paternalNephew', 'fullUncle', 'paternalUncle', 'fullUncleFather', 'paternalUncleFather',
        'sonOfFullUncle', 'sonOfPaternalUncle'].forEach(function (k) { block(k, 'grandfather', '١٧'); });""")
s = s.replace("""        'fullNephew', 'paternalNephew', 'fullUncle', 'paternalUncle'].forEach(function (k) { block(k, 'son', '٢٨'); });""",
"""        'fullNephew', 'paternalNephew', 'fullUncle', 'paternalUncle', 'fullUncleFather', 'paternalUncleFather',
        'sonOfFullUncle', 'sonOfPaternalUncle'].forEach(function (k) { block(k, 'son', '٢٨'); });""")
s = s.replace("""        'fullNephew', 'paternalNephew', 'fullUncle', 'paternalUncle'].forEach(function (k) { block(k, 'grandson', '٢٨'); });""",
"""        'fullNephew', 'paternalNephew', 'fullUncle', 'paternalUncle', 'fullUncleFather', 'paternalUncleFather',
        'sonOfFullUncle', 'sonOfPaternalUncle'].forEach(function (k) { block(k, 'grandson', '٢٨'); });""")

# 3) حجب داخل جهة العمومة: الأقرب درجة ثم الأقوى قوة (م١٧ + م١٨)
anchor = """    function alive(k) { return n[k] > 0 && !blocked[k]; }"""
extra = """    /* جهة العمومة: الأقرب درجة ثم الأقوى (م١٧ + م١٨) — الأخ وابن الأخ بيحجبوا العمومة، والعم بيحجب من دونه */
    var UNCLE_LINE = ['fullUncle', 'paternalUncle', 'fullUncleFather', 'paternalUncleFather', 'sonOfFullUncle', 'sonOfPaternalUncle'];
    var NEPHEW_BLOCKERS = ['fullBrother', 'paternalBrother', 'fullNephew', 'paternalNephew'];
    NEPHEW_BLOCKERS.forEach(function (byKey) {
      if (!n[byKey] || blocked[byKey]) return;
      UNCLE_LINE.forEach(function (k) { block(k, byKey, '١٧'); });
    });
    if (n.fullBrother && !blocked.fullBrother) block('paternalNephew', 'fullBrother', '١٧');
    if (n.fullNephew && !blocked.fullNephew) block('paternalNephew', 'fullNephew', '١٨');
    /* ترتيب جهة العمومة: عم الميت لأبوين ← عم الميت لأب ← عم الأب لأبوين ← عم الأب لأب ← ابن العم لأبوين ← ابن العم لأب */
    var UNCLE_ORDER = ['fullUncle', 'paternalUncle', 'fullUncleFather', 'paternalUncleFather', 'sonOfFullUncle', 'sonOfPaternalUncle'];
    UNCLE_ORDER.forEach(function (k, i) {
      if (!n[k] || blocked[k]) return;
      UNCLE_ORDER.slice(i + 1).forEach(function (lower) { block(lower, k, '١٨'); });
    });

    function alive(k) { return n[k] > 0 && !blocked[k]; }"""
assert anchor in s
s = s.replace(anchor, extra, 1)

# 4) سلسلة التعصيب: نكمل بعد العم لأب
old_chain = """    } else if (alive('paternalUncle')) {
      setAsaba([{ key: 'paternalUncle', weight: n.paternalUncle }], '١٧', 'الباقي للعم لأب');
    }"""
new_chain = """    } else if (alive('paternalUncle')) {
      setAsaba([{ key: 'paternalUncle', weight: n.paternalUncle }], '١٧', 'الباقي للعم لأب');
    } else if (alive('fullUncleFather')) {
      setAsaba([{ key: 'fullUncleFather', weight: n.fullUncleFather }], '١٧', 'الباقي لعم الأب لأبوين');
    } else if (alive('paternalUncleFather')) {
      setAsaba([{ key: 'paternalUncleFather', weight: n.paternalUncleFather }], '١٧', 'الباقي لعم الأب لأب');
    } else if (alive('sonOfFullUncle')) {
      setAsaba([{ key: 'sonOfFullUncle', weight: n.sonOfFullUncle }], '١٧', 'الباقي لابن العم لأبوين');
    } else if (alive('sonOfPaternalUncle')) {
      setAsaba([{ key: 'sonOfPaternalUncle', weight: n.sonOfPaternalUncle }], '١٧', 'الباقي لابن العم لأب');
    }"""
assert old_chain in s
s = s.replace(old_chain, new_chain, 1)
open(E, 'w', encoding='utf-8').write(s)

# 5) اختبارات جديدة
C = 'build/morath-cases.json'
data = json.load(open(C, encoding='utf-8'))
new_cases = [
  {"id": "U01", "source": "مسألة عبد الرحيم ١٦ ديسمبر ٢٠٢٦ — زوجة وأخت شقيقة وعم شقيق (م١١، م١٢، م١٧)",
   "input": {"wife": 1, "fullSister": 1, "fullUncle": 1},
   "expect": {"wife": [1, 4], "fullSister": [1, 2], "fullUncle": [1, 4]}},
  {"id": "U02", "source": "مثلها بأخت لأب — الزوجة ١/٤ والأخت لأب ١/٢ والباقي للعم (م١١، م١٣، م١٧)",
   "input": {"wife": 1, "paternalSister": 1, "fullUncle": 1},
   "expect": {"wife": [1, 4], "paternalSister": [1, 2], "fullUncle": [1, 4]}},
  {"id": "U03", "source": "حجب: الأخ لأبوين يحجب العم (م١٧، م١٨)",
   "input": {"fullBrother": 1, "fullUncle": 1},
   "expect": {"fullBrother": [1, 1], "fullUncle": [0, 1]}},
  {"id": "U04", "source": "حجب: الأب يحجب الأعمام وأبناء الأعمام (م١٨)",
   "input": {"father": 1, "fullUncle": 1, "sonOfFullUncle": 1},
   "expect": {"father": [1, 1], "fullUncle": [0, 1], "sonOfFullUncle": [0, 1]}},
  {"id": "U05", "source": "ابن الأخ لأبوين يحجب العم وابن العم (م١٧، م١٨)",
   "input": {"fullNephew": 1, "fullUncle": 1, "sonOfFullUncle": 1},
   "expect": {"fullNephew": [1, 1], "fullUncle": [0, 1], "sonOfFullUncle": [0, 1]}},
  {"id": "U06", "source": "العم لأب يحجب ابن العم لأبوين — العم أقرب درجة (م١٧، م١٨)",
   "input": {"paternalUncle": 1, "sonOfFullUncle": 1},
   "expect": {"paternalUncle": [1, 1], "sonOfFullUncle": [0, 1]}},
  {"id": "U07", "source": "ابن العم لأبوين يأخذ الباقي بعد فرض البنت (م١٧)",
   "input": {"daughter": 1, "sonOfFullUncle": 1},
   "expect": {"daughter": [1, 2], "sonOfFullUncle": [1, 2]}},
  {"id": "U08", "source": "عم الأب لأبوين يأخذ الباقي بعد فرض الزوج (م١١، م١٧)",
   "input": {"husband": 1, "fullUncleFather": 1},
   "expect": {"husband": [1, 2], "fullUncleFather": [1, 2]}}
]
have = {c['id'] for c in data['cases']}
data['cases'].extend([c for c in new_cases if c['id'] not in have])
json.dump(data, open(C, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('engine patched | cases:', len(data['cases']))
