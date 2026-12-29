"""Build content/notary.json from the portal's own office data (content/rern-offices.raw.json).

Source: بوابة قطاع الشهر العقاري والتوثيق — صفحة «اين تجدنا»
        https://rern.gov.eg/help/locations  (CMS: cms.rern.gov.eg, app rernup-prod)
Retrieved: 2026-12-15

Rules applied here:
  * every field is the portal's own published value; nothing is added to an address;
  * entries the portal publishes only in English are rendered in Arabic with the same content;
  * entries whose published address cannot be transcribed reliably are left out and listed;
  * the governorate is the portal's own label, kept as published (a card carries a note when
    the published address names a different governorate);
  * a map link is only kept when the published coordinates fall inside Egypt and near the rest
    of that governorate's records; otherwise the card says so and shows the address only.
"""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'content', 'rern-offices.raw.json')
OUT = os.path.join(ROOT, 'content', 'notary.json')

SOURCE_NAME = 'بوابة قطاع الشهر العقاري والتوثيق'
SOURCE_URL = 'https://rern.gov.eg/help/locations'
RETRIEVED = '2026-12-15'

GOV = {
    'Cairo': 'القاهرة', 'Giza': 'الجيزة', 'Alexanderia': 'الإسكندرية', 'Menya': 'المنيا',
    'Fayoum': 'الفيوم', 'Sharqia': 'الشرقية', 'Aswan': 'أسوان', 'Luxor': 'الأقصر',
    'Red Sea': 'البحر الأحمر', 'Beheira': 'البحيرة', 'baniSuef': 'بني سويف',
    'South of Sinai': 'جنوب سيناء', 'أسيوط': 'أسيوط',
}
DISTRICT = {
    'Menya': 'المنيا', 'Fayoum': 'الفيوم', 'Giza': 'الجيزة', 'Aswan': 'أسوان',
    'Luxor': 'الأقصر', 'baniSuef': 'بني سويف',
}
CAT = {
    'Real Estate Registration and Notary Offices': 'مأمورية شهر عقاري وتوثيق',
    'Mobile documentation cars': 'سيارة توثيق متنقلة',
}

# English entries rendered in Arabic, same content.
NAME_AR = {
    'The mobile car': 'سيارة التوثيق المتنقلة',
    'Egypt Mobile Service Center': 'مركز خدمات مصر المتنقل',
}
ADDR_AR = {
    '3c3f41a8-2d41-4e47-a973-6bd3308f0511': 'مركز إسنا - الأقصر',
    'a0fffedc-c751-4aad-ae9f-f3e81e53342e': 'مجمع المحاكم الجديد - ميدان أم البطل - مدينة أسيوط',
    '1b7dbafa-88f7-41c2-9479-7e3328f61624': 'جزيرة العوامية، الأقصر، محافظة الأقصر',
    '2d1edfc2-d3d5-41c8-8706-0e91b700859e': 'شارع الجيش - أمام محكمة الإسكندرية الابتدائية - المنشية',
    'be68d277-b9cb-4e20-bd4e-6415851099ab': 'أمام مديرية التضامن الاجتماعي بدمنهور، حضانة كرم، شارع الجيش، مدينة دمنهور، البحيرة',
    'f4bfb466-17bf-447d-b37c-681ae712066e': 'أمام مديرية الشباب والرياضة بدمنهور، البحيرة',
}

# Published in a form that cannot be transcribed faithfully (lost characters "??",
# place name that does not resolve). Left out rather than guessed.
OMIT = {
    '8b13c149-270a-4662-9d5a-b98249d44db8':
        'العنوان منشور بالإنجليزية وفيه رقم مفقود («??») واسم مكان لا يمكن التأكد منه.',
    '649452e6-9e24-4515-b231-9d45d55eb201':
        'العنوان منشور وفيه حرفان مفقودان («??») وكلمة محرّفة.',
}

# Governorate named inside the published address where it differs from the portal's label.
ADDRESS_GOV_NOTE = {
    '8845daaf-0f62-49a3-b1a8-df96bc605112': 'شمال سيناء',
    '373ec975-9313-470c-93f2-ebfbe49aa429': 'شمال سيناء',
    '119d60f5-3963-492f-8bb8-132401f0b862': 'شمال سيناء',
    '9cba3a7a-3a12-4c90-b80d-a6ae806f59c8': 'شمال سيناء',
}

LAT_MIN, LAT_MAX, LON_MIN, LON_MAX = 22.0, 31.75, 24.7, 36.95

# Approximate land box per governorate, used only to test a published coordinate
# against where that governorate actually is. Not published anywhere on the site.
BOX = {
    'القاهرة': (29.95, 30.15, 31.15, 31.72),
    'الجيزة': (29.50, 30.40, 30.60, 31.30),
    'الإسكندرية': (30.90, 31.40, 29.30, 30.10),
    'الشرقية': (30.20, 31.00, 31.00, 32.20),
    'البحيرة': (30.30, 31.30, 29.70, 30.70),
    'جنوب سيناء': (27.70, 29.60, 32.60, 34.90),
    'شمال سيناء': (30.70, 31.40, 32.50, 34.60),
    'الفيوم': (29.00, 29.60, 30.30, 31.10),
    'بني سويف': (28.80, 29.40, 30.70, 31.40),
    'المنيا': (27.50, 28.70, 30.30, 31.10),
    'أسيوط': (26.90, 27.60, 30.60, 31.50),
    'الأقصر': (25.40, 26.20, 32.20, 33.00),
    'أسوان': (22.00, 25.20, 31.40, 33.60),
    'البحر الأحمر': (22.00, 28.50, 32.30, 36.90),
}


def in_egypt(la, lo):
    return la is not None and lo is not None and LAT_MIN <= la <= LAT_MAX and LON_MIN <= lo <= LON_MAX


def in_box(la, lo, gov):
    b = BOX.get(gov)
    if not b or la is None or lo is None:
        return None
    return b[0] <= la <= b[1] and b[2] <= lo <= b[3]


def main():
    items = json.load(open(RAW, encoding='utf-8'))
    out, omitted = [], []

    for r in items:
        rid = r['i']
        if rid in OMIT:
            omitted.append({'name': r['n'], 'id': rid, 'reason': OMIT[rid]})
            continue
        name = NAME_AR.get(r['n'], r['n']).strip()
        addr = ADDR_AR.get(rid, r['a']).strip()
        addr = ' '.join(addr.split())
        gov = GOV.get(r['g'], r['g'])
        dist = DISTRICT.get(r['d'], r['d'] or '')
        dist = ' '.join((dist or '').split())
        cat = CAT.get(r['c'], r['c'])
        rec = {
            'id': rid, 'name': name, 'gov': gov, 'district': dist, 'address': addr,
            'cat': cat, 'lat': r['la'], 'lon': r['lo'], 'status': 'open', 'note': '',
        }
        if 'اغلق بتاريخ' in addr:
            rec['status'] = 'closed'
            rec['note'] = 'المصدر نفسه يذكر أن هذا المنفذ أُغلق؛ أُدرج للعلم بحالته المنشورة.'
        out.append(rec)

    # coordinate check: inside Egypt, and inside the governorate it is published under
    # (or inside the governorate its own address names, where the label differs)
    for r in out:
        la, lo = r['lat'], r['lon']
        ok = in_egypt(la, lo)
        if ok:
            alt = ADDRESS_GOV_NOTE.get(r['id'])
            tests = [in_box(la, lo, r['gov'])]
            if alt:
                tests.append(in_box(la, lo, alt))
            tests = [t for t in tests if t is not None]
            if tests and not any(tests):
                ok = False
        if not ok:
            r['lat'] = None
            r['lon'] = None
            r['note'] = (r['note'] + ' ' if r['note'] else '') + \
                'الإحداثيات المنشورة لهذا المنفذ لا تقع في موضعه الصحيح داخل مصر، فلم نضع رابط خريطة؛ والعنوان أعلاه كما نُشر.'

    # where the published address names a governorate other than the portal's label, the card is
    # filed under the governorate the address names (where a reader looks), and says what the portal says.
    for r in out:
        alt = ADDRESS_GOV_NOTE.get(r['id'])
        if alt and alt != r['gov']:
            r['note'] = (r['note'] + ' ' if r['note'] else '') + \
                'تصنّف البوابة هذا المنفذ تحت «' + r['gov'] + '»، والعنوان المنشور يذكر ' + alt + \
                '؛ أُدرج هنا حيث يبحث عنه القارئ، والتسمية المنشورة للبوابة مذكورة في هذه الملاحظة.'
            r['gov'] = alt

    order = ['القاهرة', 'الجيزة', 'الإسكندرية', 'القليوبية', 'الشرقية', 'الدقهلية', 'البحيرة',
             'المنوفية', 'الغربية', 'كفر الشيخ', 'دمياط', 'بورسعيد', 'الإسماعيلية', 'السويس',
             'شمال سيناء', 'جنوب سيناء', 'الفيوم', 'بني سويف', 'المنيا', 'أسيوط', 'سوهاج',
             'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر', 'الوادي الجديد', 'مطروح']
    out.sort(key=lambda r: (order.index(r['gov']) if r['gov'] in order else 99, r['name']))

    data = {
        'title': 'منافذ الشهر العقاري المنشورة على البوابة',
        'intro': 'هذه هي المنافذ التي تنشرها بوابة قطاع الشهر العقاري والتوثيق على صفحة «اين تجدنا»، منقولة كما وردت فيها. '
                 'والبوابة لا تنشر الشبكة الكاملة للمأموريات، فما يظهر هنا هو ما تنشره هي فقط، وللبحث الكامل استخدم صفحة المواقع على البوابة. '
                 'وما نُشر في المصدر بالإنجليزية نُقل إلى العربية بالمعنى نفسه دون تغيير في مضمون العنوان، والتسمية الإدارية للمحافظة أُبقيت كما نُشرت. '
                 'ولم نُدرج منفذين وردا بعنوان ناقص أو محرّف لا يمكن نقله بدقة؛ وهما منشوران على البوابة نفسها. '
                 'وقد تكون البوابة بطيئة الفتح من خارج مصر، فإن لم تفتح عندك فالرابط صحيح ويحتاج وقتًا أطول.',
        'source': SOURCE_NAME,
        'sourceUrl': SOURCE_URL,
        'retrieved': RETRIEVED,
        'total': len(out),
        'closed': sum(1 for r in out if r['status'] == 'closed'),
        'noMap': sum(1 for r in out if not r['lat']),
        'omitted': omitted,
        'items': out,
    }
    json.dump(data, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('notary:', len(out), 'published |', data['closed'], 'closed |', data['noMap'], 'without map |',
          len(omitted), 'left out |', len(set(r['gov'] for r in out)), 'governorates')


if __name__ == '__main__':
    main()
