from fetch import catalog, root, library_file, references
import re,json,os,shutil
from pathlib import Path
import pypdfium2 as pdf
from collections import Counter
app=root/'app'
def source(f):
 path=library_file(f)
 if not path.exists():
  path.parent.mkdir(parents=True,exist_ok=True)
  orig=next(d/f for d in [references,root/'Reference',root/'tmp/pdfs'] if (d/f).exists())
  try: os.link(orig,path)
  except OSError: shutil.copyfile(orig,path)
 return path
def flat(x): return ' '.join(x.split())
def extract(f,k):
 doc=pdf.PdfDocument(source(f)); ops=[]; cards=[]; updates=0
 def box(*a):return t.get_text_bounded(*a).replace('\r','').replace('\xad','').strip()
 for i in range(len(doc)):
  pg=doc[i];t=pg.get_textpage()
  if pg.get_width()>603:
   if not updates:updates=i+1
   continue
  for j,y in enumerate([818.5,620.1,421.7,223.3]):
   head=flat(box(126,y-32,469,y+1))
   if 'APL' not in box(350,y-32,470,y+1) or not re.search(r'MOVE|移动',head): continue
   n=flat(box(125,y-32,349,y+1))
   stats=re.findall(r'\d+[+″"]?',flat(box(350,y-32,470,y+1)))
   if stats==['4','3+','2412"']:stats=['4','12"','3+','24']
   if len(stats)!=4: continue
   if stats[3].endswith(chr(34)): stats.insert(1,stats.pop())
   raw=box(125,y-196,470,y-32)
   weapons=[]
   lines=raw.split('\n')
   for pos,line in enumerate(lines):
    a=re.match(r'^(.+?)\s+(\d+|D\d+)\s+(\d\+|-)\s+(\d+/\d+|\*|-)\s*(.*)$',line.strip())
    if a:
     row=list(a.groups())
     if row[4].endswith((',', '，', '、')) and pos+1<len(lines):
      row[4]+= (' ' if k==0 else '')+lines[pos+1].strip()
     weapons.append(row)
   if ops and (ops[-1]['name']==n or n=='渗透者基因医师') and not weapons:
    ops[-1]['back']=[i+1,j]
   else:
    ops.append(dict(name=n,stats=stats,wp=weapons,at=[i+1,j]))
  if any(a['at'][0]==i+1 or a.get('back',[0])[0]==i+1 for a in ops): continue
  for j,(x,y) in enumerate([(99,764),(298,764),(99,421),(298,421)]):
   text=box(x+1,y-339,x+197,y)
   if not text or text.startswith(('NOTES','笔记')):continue
   top=flat(box(x+1,y-42,x+197,y))
   name=box(x+1,y-70,x+197,y-43).split(chr(10))[0]
   if 'universal_equipment' in f:name=flat(box(x+1,y-61,x+197,y-43))
   lines=[flat(s) for s in text.splitlines() if s.strip()]
   cards.append(dict(name=name,top=top,at=[i+1,j],lines=lines[:7],
                     continues=bool(re.search(r'CONTINUE[S]? ON|背面|翻面|下一张|下页',text[-110:]))))
 return dict(ops=ops,cards=cards,updates=updates,count=len(doc))
def build():
 db=[]
 for entry in catalog():
  if not entry['team'] and entry['title'][0] not in ['Universal Equipment','Core Rules: Update Log','Kill Team Lite Rules']:continue
  entry['docs']=[extract(f,i) for i,f in enumerate(entry['files'])]
  a,b=entry['docs']
  if entry['team']:
   print(entry['slug'],len(a['ops']),len(b['ops']),len(a['cards']),len(b['cards']),a['updates'],b['updates'], '*' if [o['at'] for o in a['ops']]!=[o['at'] for o in b['ops']] else '')
   for i,d in enumerate([a,b]):
    for o in d['ops']:
     if len(o['stats'])!=4 or not o['wp'] or len(o['name'])<2: print('!',i,o['at'],o['name'],o['stats'],len(o['wp']))
  db.append(entry)
 (root/'tmp/raw.json').write_text(json.dumps(db,ensure_ascii=False),encoding='utf8')
if __name__=='__main__':build()


