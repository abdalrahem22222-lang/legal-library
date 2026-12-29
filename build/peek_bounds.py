import sys
sys.path.insert(0, 'build')
import srctext as S

lines = S.html_lines('/tmp/src/law-150-1950.html')
targets = ['مادة (١٦٩)', 'مادة (١٩٧)', 'مادة (٣٤٢)', 'مادة (٣٦٥)', 'مادة (٤١٩)', 'مادة (٤٤١)', 'مادة (٤٩٠)', 'مادة (٥٠٥)']
for t in targets:
    for i, l in enumerate(lines):
        if l.strip() == t:
            print('==', t, 'at line', i)
            for y in lines[i:i + 5]:
                print('    ', y[:170])
            break
    else:
        print('==', t, 'NOT FOUND')
