from rule_index import make_rules
from extract import *
db=json.loads((root/'tmp/raw.json').read_text(encoding='utf8'))
def index_abilities(d,f):
 if not d["ops"]:return
 doc=pdf.PdfDocument(source(f))
 for o in d["ops"]:
  for side in ['at','back']:
   if side not in o:continue
   n,j=o[side]
   page=doc[n-1]
   y=818.5-j*198.43
   raw=page.get_textpage().get_text_bounded(125,y-196,470,y-32).replace(chr(13),'')
   tags=[]
   for line in raw.splitlines():
    a=re.match(r"^(?:\*)?([A-Z一-鿿][A-Za-z一-鿿’'!！\- ]{1,36})(?:[:：]| +(\dAP)\s*$)",line.strip())
    if a and a[1] not in ('NOTES','笔记','SUPPORT','PSYCHIC','支援','灵能','Designer’s Note'):
     if '，' in a[1] or ' the ' in a[1] and a[1][0].islower():continue
     tags.append(a[1]+(' · '+a[2] if a[2] else ''))
   o["tags"+side]=list(dict.fromkeys(tags))
for e in db:
 a,b=e.pop('docs')
 e['pages']=[a['count'],b['count']]
 e['update']=a['updates']
 assert len(a['ops'])==len(b['ops'])
 for d,f in zip((a,b),e['files']):index_abilities(d,f)
 e['ops']=[]
 for i,(o,p) in enumerate(zip(a['ops'],b['ops'])):
  assert o['at']==p['at'] and len(o['stats'])==4 and len(p['stats'])==4
  diff=o['stats']!=p['stats'] or [w[1:4] for w in o['wp']]!=[w[1:4] for w in p['wp']]
  if diff:print(e['slug'],o['name'])
  e['ops'].append(dict(name=[o['name'],p['name']],stats=[o['stats'],p['stats']],wp=[o['wp'],p['wp']],at=o['at'],back=o.get('back'),diff=diff,tags=[[z.get('tagsat',[]),z.get('tagsback',[])] for z in (o,p)]))
 e['rules']=make_rules(e['slug'],a['cards'],b['cards'])
for e in db:
 if e['team'] and not any(x['kind']==4 for x in e['rules']):print('equip',e['slug'])
lite=[]
for n in ['engl','chil']:
 s=(root/'tmp/pdfs'/(n+'.txt')).read_text(encoding='utf8').split('\f')[-1]
 titles=list(re.finditer(r'^([A-Za-z一-鿿 +]{1,20})[：:]',s,re.M))
 print([t[1] for t in titles])
 l=[]
 for i,t in enumerate(titles):
  z=s[t.end():titles[i+1].start() if i+1<len(titles) else None].split('©')[0]
  l.append([t[1],re.sub(r'(?<=[一-鿿])s+(?=[一-鿿])','',flat(z))])
 lite.append(l)
assert len(lite[0])==len(lite[1])==22
updates=[[flat(x) for x in (root/'tmp/pdfs'/(n+'u.txt')).read_text(encoding='utf8').split('\f')] for n in ['eng','chi']]
(app/'data.js').write_text('const DB='+json.dumps(db,ensure_ascii=False)+',keywords='+json.dumps(list(zip(*lite)),ensure_ascii=False)+',updates='+json.dumps(updates,ensure_ascii=False)+';',encoding='utf8')
