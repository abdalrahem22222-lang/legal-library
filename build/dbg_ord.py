s = open('/tmp/src/law-1-2000.html', encoding='utf-8').read()
i = s.find('مادة (')
print([hex(ord(c)) for c in s[i:i + 12]])
