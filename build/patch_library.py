import io, re

p = 'assets/js/library.js'
s = io.open(p, encoding='utf-8').read()

start_marker = "                  /* ---------------- قرارات جمهورية ---------------- */"
start = s.index(start_marker)
# find the closing of the doctrine doc: the sequence "      }\n    ]\n  };\n})();" after start
end_marker = "      }\n    ]\n  };\n})();"
end = s.index(end_marker, start)
removed = s[start:end]
assert 'presidential-decree-demo' in removed and 'doctrine-note-demo' in removed and 'cassation-judgment-demo' in removed
s = s[:start] + s[end:]
print('removed demo docs chars:', len(removed))

fixes = [
    ("docs: ['civil-code', 'presidential-decree-demo'] },", "docs: ['civil-code'] },"),
    ("docs: ['presidential-decree-demo', 'constitution-2014'] },", "docs: ['constitution-2014', 'civil-procedure'] },"),
    ("docs: ['constitution-2014', 'cassation-judgment-demo'] }", "docs: ['constitution-2014'] }"),
    ("docs: [{ doc: 'civil-code', art: 5 }, { doc: 'presidential-decree-demo', art: 1 }],", "docs: [{ doc: 'civil-code', art: 5 }],"),
    ("docs: [{ doc: 'presidential-decree-demo', art: 2 }, { doc: 'constitution-2014', art: 6 }],", "docs: [{ doc: 'constitution-2014', art: 6 }],"),
    ("doc: 'presidential-decree-demo' },", "doc: null },"),
]
for a, b in fixes:
    if a in s:
        s = s.replace(a, b)
    else:
        print('MISS', a[:60])

# remove amendments entries for the deleted docs
for key in ["presidential-decree-demo", "cassation-judgment-demo", "doctrine-note-demo"]:
    m = re.search(r"\n\s*'" + key + r"': \{ status:.*?\n\s*\},", s, re.S)
    if m:
        s = s[:m.start()] + s[m.end():]
        print('removed amendments entry', key)
    else:
        m2 = re.search(r"\n\s*'" + key + r"': \{ status:.*?\n\s*\}\n", s, re.S)
        if m2:
            s = s[:m2.start()] + s[m2.end():]
            print('removed amendments entry (alt)', key)

io.open(p, 'w', encoding='utf-8').write(s)
print('remaining refs:', s.count('decree-demo'), s.count('judgment-demo'), s.count('note-demo'))
