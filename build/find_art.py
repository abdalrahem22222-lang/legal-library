import re,sys,json
s=open('/downloads/ll/assets/js/laws-data.js',encoding='utf-8').read()
# split per doc
blocks={}
for m in re.finditer(r'\["([a-z0-9\-]+)"\]\s*=\s*(\{)', s):
    start=m.end()-1
    depth=0; i=start
    while i<len(s):
        if s[i]=='{': depth+=1
        elif s[i]=='}':
            depth-=1
            if depth==0: break
        i+=1
    blocks[m.group(1)]=s[start:i+1]
def arts(doc):
    b=blocks[doc]
    j=b.find('"articles":[[')
    seg=b[j:]
    # find the array
    k=seg.find('[')
    depth=0;i=k
    while i<len(seg):
        if seg[i]=='[':depth+=1
        elif seg[i]==']':
            depth-=1
            if depth==0:break
        i+=1
    return json.loads(seg[k:i+1])
def find(doc, kw, n=6):
    out=[]
    for a in arts(doc):
        txt = a[1] if (isinstance(a,list) and len(a)>1) else ''
        if kw in txt: out.append((a[0], re.sub(r'\s+',' ',txt)[:150]))
    print('==',doc,kw,'->',len(out))
    for x in out[:n]: print('   م',x[0],'|',x[1])
if __name__=='__main__':
    for arg in sys.argv[1:]:
        doc,kw=arg.split(':',1); find(doc,kw)
