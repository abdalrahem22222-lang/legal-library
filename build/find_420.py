import sys
sys.path.insert(0, 'build')
import srctext as S

lines = S.html_lines('/tmp/src/law-150-1950.html')
for i, l in enumerate(lines):
    if '٤٢٠' in l or '٥٧ لسنة ١٩٥٩' in l or '٤٤٠' in l:
        print(i, l[:220])
