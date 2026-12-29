import io, re
p = '/downloads/ll/assets/js/app.js'
s = io.open(p, encoding='utf-8').read()
s = s.replace('ملخص تحريري — مش نص القانون', 'ملخص تحريري — ليس نص القانون')
io.open(p, 'w', encoding='utf-8').write(s)
print('label fixed:', s.count('ليس نص القانون'))

# report any remaining dialect markers in visible strings
for m in re.finditer(r"'([^'\n]{0,160})'", s):
    t = m.group(1)
    if re.search(r'(?:^|\s)(مش|اللي|إيه|ازاي|ليه|ده|دي|فيه|مفيش|عشان|كده|لسه|لازم|شوف)(?:\s|$)', t):
        print('DIALECT:', t[:120])
