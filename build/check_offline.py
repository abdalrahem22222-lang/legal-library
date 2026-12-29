import io, glob, re
p = glob.glob('/downloads/ll/offline/*.html')[0]
s = io.open(p, encoding='utf-8').read()
idx = [m.start() for m in re.finditer('مفيش', s)][:6]
for i in idx:
    print('...', s[max(0, i - 90):i + 70].replace('\n', ' '))
print('external refs:', len(re.findall(r'(?:src|href)="https?://', s)))
print('has sums route:', '#/sums' in s)
