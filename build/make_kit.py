import os, shutil, zipfile
os.chdir('/downloads/ll')
KIT = '/tmp/owner-kit'
if os.path.exists(KIT):
    shutil.rmtree(KIT)
os.makedirs(KIT)
skip_dirs = {'build', 'offline', 'content', '__pycache__'}
n = 0
for root, dirs, files in os.walk('.'):
    dirs[:] = [d for d in dirs if d not in skip_dirs and not d.startswith('.')]
    rel = os.path.relpath(root, '.')
    dest = KIT if rel == '.' else os.path.join(KIT, rel)
    os.makedirs(dest, exist_ok=True)
    for f in files:
        if f.startswith('_') or f.endswith('.py') or f == '_frame.html':
            continue
        shutil.copy2(os.path.join(root, f), os.path.join(dest, f))
        n += 1
zip_path = '/downloads/owner-kit.zip'
if os.path.exists(zip_path):
    os.remove(zip_path)
with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for root, dirs, files in os.walk(KIT):
        for f in files:
            full = os.path.join(root, f)
            z.write(full, os.path.join('owner-kit', os.path.relpath(full, KIT)))
print('kit files', n, 'size MB', round(os.path.getsize(zip_path) / 1048576, 2))
