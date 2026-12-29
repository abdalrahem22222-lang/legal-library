import io, re
s = io.open('/downloads/ll/assets/js/laws-data.js', encoding='utf-8').read()
for m in re.finditer('مفيش|اتقابلت|بتتخرب|مااتطابقتش|بتاعها', s):
    print('...', s[max(0, m.start() - 110):m.start() + 60].replace('\n', ' ')[:190])
