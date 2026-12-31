"""Maintenance only. Render isolated playing aids from supplied publications.
Never export book pages, chapter text or a file path. No runtime PDF dependency.
"""
from pathlib import Path
import re,json,pymupdf as fitz,collections
def parse(path):
 return json.JSONDecoder().raw_decode(Path(path).read_text('utf8').split('=',1)[1])[0]
db=parse('app/data.js')+parse('app/ops.js')
catalog={d['slug']:d for d in db}
def doc(s,l):
 return fitz.open(Path('PDFs', ['English','Chinese'][l],catalog[s]['files'][l]))

out=Path('app/img/markers')
out.mkdir(exist_ok=True)
def render(p,key,rect,scale=3):
 pix=p.get_pixmap(matrix=fitz.Matrix(scale,scale),clip=fitz.Rect(rect))
 pix.save(str(out/(key+'.png')))

def positions(p,s,j,x,y):
 if s=='exodite-dragon-masters' and j==1:return [(99,87,91,42),(99,184,90,86),(99,285,56,54)]
 boxes=[]
 for img in p.get_image_info():
  a,b,u,v=img['bbox'];cx=(a+u)/2-x;cy=(b+v)/2-y
  if 0<cx<198 and 45<cy<343 and 14<u-a<61 and 14<v-b<61:
   boxes.append((a-x,b-y,u-x,v-y))
 if s=='vespid-stingwings':boxes.extend([(22,141,84,203),(115,141,177,203)])
 if s=='canoptek-circle':boxes.append((13,275,185,298))
 if s=='raveners':boxes=[a for a in boxes if a[1]<180]+[(7,194,191,241)]
 if s=='novitiates':boxes=[a for a in boxes if not (a[1]>225 and a[0]<100)]+[(7,241,99,287)]
 if s=='nemesis-claw':boxes=[a for a in boxes if a[1]<265]+[(6,286,97,337)]
 combined=[]
 for box in boxes:
  a,b,u,v=box
  for k,(A,B,U,V) in enumerate(combined):
   if min(u,U)>max(a,A)+2 and min(v,V)>max(b,B)+2:
    combined[k]=(min(a,A),min(b,B),max(u,U),max(v,V));break
  else:combined.append(box)
 icons=[((a+u)/2,(b+v)/2,u-a,v-b) for a,b,u,v in combined]
 ordered=[]
 while icons:
  top=min(i[1] for i in icons)
  ordered+=sorted(i for i in icons if i[1]<top+16)
  icons=[i for i in icons if i[1]>=top+16]
 return ordered

def names(p,s,l,x,y,items):
 caps=[[] for _ in items]
 for block in p.get_text('rawdict',flags=0)['blocks']:
  for line in block['lines']:
   for span in line['spans']:
    for char in span['chars']:
     a,b,u,v=char['bbox'];cx=(a+u)/2-x;cy=char['origin'][1]-y
     if not(0<cx<198 and 47<cy<343):continue
     def dist(item):
      X,Y,w,h=item
      side=s in ('hierotek-circle','hearthkyn-salvagers','phobos-strike-team','pathfinders') or (Y>290 and s in ('death-korps','imperial-navy-breachers','farstalker-kinband','brood-brothers','ratlings','nemesis-claw')) or s=='kasrkin' and Y>220 or s=='farstalker-kinband' and Y>230
      if side:return ((X+45-cx)/44)**2+((Y+3-cy)/23)**2
      return ((X-cx)/36)**2+((Y+h/2+13-cy)/33)**2
     idx=min(range(len(items)),key=lambda a:dist(items[a]))
     caps[idx].append((round(cy),cx,char['c']))
 result=[]
 for cap in caps:
  text='';last=0
  for b,a,c in sorted(cap):
   if text and b-last>3 and not l and not text.endswith('-'):text+=' '
   last=b;text+=c
  result.append(' '.join(text.split()))
 return result
def build():
 guides={}
 for s,d in catalog.items():
  for n,r in enumerate(d.get('rules',[])):
   if r['kind']!=5:continue
   i,j=r['at'];x=99+j%2*198.5;y=78+j//2*343
   with doc(s,0) as en,doc(s,1) as zh:
    p=en[i-1]
    coords=positions(p,s,j,x,y)
    both=[names(a,s,l,x,y,coords) for l,a in enumerate([p,zh[i-1]])]
    for k,(a,b,w,h) in enumerate(coords):
     key=f'{s}-{n}-{k}'
     rect=(x+a-w/2,y+b-h/2,x+a+w/2,y+b+h/2)
     render(p,key,rect)
     guides.setdefault(s,[]).append([both[0][k],both[1][k],key,n])
 return guides

# Illustration bounds in the supplied book's marker key, printed p.112.
def core():
 boxes=[(70,112,163,161),(70,166,163,215),(109,220,161,269),(109,274,161,323),(70,328,163,378),(42,382,191,462),
 (87,513,134,561),(196,513,242,561),(87,578,134,625),(196,578,242,625),
 (284,138,341,194),(353,138,411,194),(422,138,481,194),(277,226,332,281),(277,281,332,334),(277,334,332,388),(277,388,332,442),
 (277,442,409,495),(277,500,389,573),(295,575,378,647)]
 with fitz.open(next(Path('PDFs/Reference').glob('*Core Book*.pdf'))) as f:
  for i,box in enumerate(boxes):render(f[113],'core-'+str(i),[v/.9 for v in box],2.25)
guides=build()
# Overlapping caption columns need explicit boundaries on these sheets.
for s,n,en,zh in [
 ('nemesis-claw',5,'Grisly Trophy token','惊悚战利品指示物'),
 ('nemesis-claw',6,'Prescience points (Values 1 & 2)','预感点数（1 点和 2 点）'),
 ('brood-brothers',8,'Explosives marker','炸弹标识'),
 ('brood-brothers',9,'Cult Talisman token','教派护符指示物'),
 ('kasrkin',3,'Tactical Command token','战术指挥指示物'),
 ('kasrkin',4,'Clearance Sweep marker','肃清扫荡标识'),
 ('kasrkin',5,'Melta Mine marker','热熔地雷标识')]:
 guides[s][n][:2]=[en,zh]
for rows in guides.values():
 for row in rows:
  row[0]=row[0].replace('Cool- headed','Cool-headed')
  row[1]=re.sub(r'(?<=[一-鿿]) (?=[一-鿿（])','',row[1]).replace('模版','模板')
  assert row[0] and row[1]
assert len(guides)==41 and sum(map(len,guides.values()))==359
core()
Path('app/marker-data.js').write_text('const teamMarkers='+json.dumps(guides,ensure_ascii=False,separators=(',',':'))+'\n','utf8')

