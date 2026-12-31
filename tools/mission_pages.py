"""Convert each public mission edition into reflowable articles and isolated diagrams."""
from pathlib import Path
import json,hashlib,re,unicodedata
import pymupdf as fitz
from PIL import Image
from io import BytesIO
from mission_sources import ROOT, DEST
fitz.TOOLS.mupdf_display_warnings(False)
MANIFEST=json.loads((ROOT/'tools/mission-sources.json').read_text('utf8'))
KEYS='ctesiphus-expedition killzone-tomb-world tomb-world-mission-pack blood-and-zeal-mission-pack joint-ops-terror-on-devlan killzone-armageddon lieutenant-titus-mission-pack joint-ops-shadowhunt-mission-pack mission-packs-update-log typhon-mission-pack hivestorm-mission ambull-mission-pack the-archivist-mission-pack killzone-tomb-world-update-log sniper-rules volkus-compound-mission-pack'.split()
assert set(KEYS)==set(MANIFEST)
out=ROOT/'app/img/missions'
out.mkdir(exist_ok=True)
# Frames are measured on a reference render 170 units wide. Never include page furniture.
maps={}
for p in range(17,22):maps[0,p]=[(15,15,155,207)]
for p in range(17,20):
 x=23 if p==18 else 52
 maps[2,p]=[(x,27,x+95,108),(x,111,x+95,193)]
for p in range(12,29,2):maps[4,p]=[(26,51,144,143)]
maps[6,6]=[(41,143,129,207)]
for p in [15,17,19,23,25,27,*range(29,35)]:maps[7,p]=[(21,21,149,202)]
for p in [*range(12,23,2),*range(25,31)]:maps[9,p]=[(25,32,145,198)]
for p in [5,7]:maps[11,p]=[(26,104,144,198)]
for p in [4,6]:maps[12,p]=[(26,105,144,198)]
for p in [5,6,7]:maps[14,p]=[(40,139,131,205)]
for p in [9,10]:maps[15,p]=[(23,40,147,199)]
# Visual keys, card panels and examples. Text remains searchable separately.
keys={1:[8,9],4:[3,4],6:[11,12],7:[4,5],9:[9,10],11:[8,9],12:[7,8],15:[7,8]}
cards={2:[6,7],4:[8,10],6:[7,8,9,10],7:[9,10,11,12,13],9:[7,8],11:[3],14:[3,4],15:[13]}
figures={(4,5):[(17,118,154,205)],(6,3):[(18,68,152,145)],(12,1):[(17,133,153,204)],(0,22):[(17,16,153,204)]}
def save_figure(page,rect,scale):
 pix=page.get_pixmap(matrix=fitz.Matrix(scale,scale),clip=rect,alpha=False)
 bio=BytesIO()
 Image.frombytes('RGB',(pix.width,pix.height),pix.samples).save(bio,'WEBP',quality=88,method=3)
 raw=bio.getvalue()
 name=hashlib.sha256(raw).hexdigest()[:18]
 f=out/(name+'.webp')
 if not f.exists():f.write_bytes(raw)
 return name
def clean(t):
 t=unicodedata.normalize('NFKC',t)
 return re.sub(r'[\x00-\x1f\xad\u200b\ufeff\ufffd]+','',t).strip()
def article(page,i,p,l):
 ratio=page.rect.width/170
 def box(coords):return fitz.Rect([v*ratio for v in coords]) & page.rect
 frames=[box(a) for a in maps.get((i,p),[])]
 pics=[box(a) for a in figures.get((i,p),[])]
 if p in keys.get(i,[]) or p in cards.get(i,[]):
  pics=[box((16,16,154,206))]
 if not frames and not pics and (i in [1,5] or i==15 and p<=4 or i==7 and p<=3 or i==9 and p<=2):
  for img in page.get_image_info():
   b=fitz.Rect(img['bbox'])
   if b.x0<46 or b.x1>565 or b.y0<40 or b.y1>764 or b.width<64 or b.height<49:continue
   if any(b in a for a in pics):continue
   pics.append(b+(-2,-2,2,2))
 blocks=[]
 for b in page.get_text('dict',flags=0)['blocks']:
  words=[];size=0
  for line in b.get('lines',[]):
   if abs(line['dir'][1])>.4:continue
   r=fitz.Rect(line['bbox'])
   if any((r.tl+r.br)*.5 in frame for frame in frames):continue
   if r.x1<45 or r.x0>page.rect.width-45:continue
   t=clean(''.join(s['text'] for s in line['spans']))
   if not t:continue
   words.append(t)
   size=max(size,max(s['size'] for s in line['spans'] if s['text']) if any(s['text'] for s in line['spans']) else 0)
  if not words:continue
  text=' '.join(words)
  if l:text=re.sub(r'(?<=[\u3400-\u9fff，。：、；]) +(?=[\u3400-\u9fff，。：、；])','',text)
  if text==str(p) and not blocks:continue
  if len(text)<3 and size>28 and text.isdigit():continue
  blocks.append([int(size>=13 and len(text)>2 and len(text)<116),text])
 return {'text':blocks,'maps':[save_figure(page,r,3) for r in frames],'pics':[save_figure(page,r,2.6) for r in pics]}
def build():
 data=[]
 for i,slug in enumerate(KEYS):
  pair=MANIFEST[slug]
  pack={'id':slug,'title':[d['title'] for d in pair],'date':pair[0]['date'],'editions':[]}
  for l,record in enumerate(pair):
   f=DEST/record['path']
   assert hashlib.sha256(f.read_bytes()).hexdigest()==record['hash'] and record['date']==pair[0]['date']
   with fitz.open(f) as d:
    pages=[article(page,i,page.number+1,l) for page in d]
    for j,a in enumerate(pages):
     if not any(a.values()):print('empty',i,l,j+1)
    pack['editions'].append(pages)
  assert len(pack['editions'][0])==len(pack['editions'][1])
  print(slug,len(pages),flush=True)
  data.append(pack)
 (ROOT/'app/mission-data.js').write_text('const packLibrary='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n','utf8')
if __name__=='__main__':build()

