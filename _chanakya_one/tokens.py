import json,struct,sys
m=json.load(open(sys.argv[1]))['model']
v=m['vocab']
assert len(v)==49152
std=list(range(33,127))+list(range(161,173))+list(range(174,256))
missing=[i for i in range(256) if i not in std]
chars={chr(i):i for i in std}
chars.update({chr(i+256):b for i,b in enumerate(missing)})
with open(sys.argv[2],'wb') as f:
 for s in sorted(v,key=v.get):
  b=bytes(chars[c] for c in s)
  f.write(struct.pack('>H',len(b))+b)
 f.write(struct.pack('>I',len(m['merges'])))
 for s in m['merges']:
  a,b=s.split(' ')
  f.write(struct.pack('>HHH',v[a],v[b],v[a+b]))
