"""Build offline bilingual articles from the public catalogue. Run from the project root.
Requires PyMuPDF for maintenance only. Never scan or import private documents.
"""
from pathlib import Path
import re,json,pymupdf as fitz,collections
def parse(path):
 return json.JSONDecoder().raw_decode(Path(path).read_text('utf8').split('=',1)[1])[0]
db=parse('app/data.js')+parse('app/ops.js')
catalog={d['slug']:d for d in db}
def doc(s,l):
 return fitz.open(Path('PDFs', ['English','Chinese'][l],catalog[s]['files'][l]))

import sys, unicodedata
fitz.TOOLS.mupdf_display_warnings(False)
art=Path('app/img/reference')
art.mkdir(exist_ok=True)
work=Path('tmp/pdfs')
work.mkdir(parents=True,exist_ok=True)
cache=work/'catalogue-layout.json'
def extract(p):
 result=[]
 for b in p.get_text('dict',flags=fitz.TEXTFLAGS_DICT & ~fitz.TEXT_PRESERVE_IMAGES)['blocks']:
  for ln in b['lines']:
   spans=ln['spans']
   if abs(ln['dir'][1])>.5: continue # vertical running headers
   t=''.join(a['text'] for a in spans)
   t=re.sub(r'[\x00-\x1f\xad\u200b\ufeff]+','',t)
   t=re.sub(r'\s+',' ',t).strip().replace('ﬁ','fi').replace('ﬂ','fl')
   if not t:continue
   a=max(spans,key=lambda a:len(a['text'].strip()))
   result.append([round(ln['bbox'][0],1),round(a['origin'][1],1),round(ln['bbox'][2],1),round(a['size'],1),t,a['color']])
 return result

def raw():
 data={}
 for s,d in catalog.items():
  data[s]=[[],[]]
  for l in [0,1]:
   with doc(s,l) as f:
    assert len(f)==d['pages'][l]
    for i,p in enumerate(f,1):
     op=any(a and a[0]==i for o in d.get('ops',[]) for a in (o['at'],o['back']))
     k='o' if op else 'r' if p.rect.width<603 else 'a'
     assert k!='r' or any(r['at'][0]==i for r in d['rules'])
     imgs=[list(map(round,a['bbox'])) for a in p.get_image_info() if a['bbox'][2]-a['bbox'][0]>35 and a['bbox'][3]-a['bbox'][1]>26]
     data[s][l].append([k,extract(p),imgs])
 cache.write_text(json.dumps(data,ensure_ascii=False),'utf8')
 return data

figures={
 'warcom-core-rules':{1:[(70,530,299,720)],2:[(70,526,299,720),(310,526,540,720)],4:[(70,526,540,720)],5:[(70,578,540,725)],9:[(70,526,540,720)]},
 'kill-team-lite-rules':{2:[(310,354,582,517),(310,523,582,688)]},
 'vespid-stingwings':{11:[(69,379,300,501)]},
 'exodite-dragon-masters':{15:[(69,548,542,721)]},
 'universal-equipment':{6:[(69,584,300,693)]},
 'canoptek-circle':{10:[(310,238,542,403),(310,493,542,626)]},
 'ops-log':{2:[(124,432,476,722)]},
 'ops-companion':{5:[(138,355,483,714)],6:[(82,228,295,535),(320,224,535,535),(174,602,433,718)],
  7:[(137,145,460,390),(79,500,295,625),(320,490,534,641)],
  8:[(72,108,297,421),(72,444,297,542),(72,567,297,720),(311,108,537,299),(311,325,537,452),(311,482,537,588),(311,618,537,719)],
  9:[(70,107,540,533),(68,587,542,686)],
  **{i:[(94,78,510,381),(94,439,510,742)] for i in [10,11,12]}}
}
def clips(s,l,i,k,imgs):
 result=collections.defaultdict(list)
 if k=='r':
  for r in catalog[s]['rules']:
   page,j=r['at']
   if page!=i or r['kind']!=5:continue
   x,y=99+j%2*198.5,78+j//2*343
   result[j].append((x+1,y+48,x+197,y+341))
  for x,y,u,v in imgs:
   if 122<u-x<192 and 60<v-y<235:
    j=int(x>297)+2*int(y>420)
    if not result[j] or result[j][0][2]-result[j][0][0]<190:result[j].append((x-1,y-1,u+1,v+1))
 if k=='a':
  result[0].extend(figures.get(s,{}).get(i,[]))
  # Photos and annotated modelling panels use a separate, fixed grid.
  if catalog[s].get('team') and not result[0]:
   panels=[(x,y,u,v) for x,y,u,v in imgs if 66<=x and u<=544 and 103<=y and v<=729 and u-x>=115 and v-y>=78]
   if not any(x<=1 and 190<u<204 and v>=790 for x,y,u,v in imgs):
    for rect in sorted(panels,key=lambda r:(r[1],r[0])):
     x,y,u,v=rect
     if not any(a<=x+3 and b<=y+3 and c>=u-3 and h>=v-3 and (c-a)*(h-b)>(u-x)*(v-y) for a,b,c,h in panels):
      if not any(abs(x-a)<4 and abs(y-b)<4 for a,b,c,h in result[0]):result[0].append(rect)
 return result

def export(data):
 for s,langs in data.items():
  for l,pages in enumerate(langs):
   with doc(s,l) as f:
    for i,(k,lines,imgs) in enumerate(pages,1):
     for j,boxes in clips(s,l,i,k,imgs).items():
      for n,box in enumerate(boxes):
       key=f'{s}-{l}-{i}-{j}-{n}'
       path=art/(key+'.jpg')
       if path.exists() and '--refresh' not in sys.argv:continue
       scale=2.5 if k=='r' or s=='ops-companion' else 1.8
       pix=f[i-1].get_pixmap(matrix=fitz.Matrix(scale,scale),clip=fitz.Rect(box))
       path.write_bytes(pix.tobytes('jpeg',jpg_quality=85))
data=json.loads(cache.read_text('utf8')) if '--cached' in sys.argv else raw()
if "--layout-only" not in sys.argv:export(data)

def linegroups(lines):
 groups=[]
 for row in sorted(lines,key=lambda v:v[1]):
  if not groups or row[1]-groups[-1][0][1]>2.2:groups.append([])
  groups[-1].append(row)
 for group in groups:yield sorted(group,key=lambda v:v[0])

def columns(lines,mid,op=False):
 # Estimate gutters independently for each card. A small set of action
 # panels uses three columns or an asymmetric split rather than two halves.
 counts=collections.Counter(round(a[0]) for a in lines if len(a[4])>=5 and a[3]<13)
 gutters=[mid]
 if op:
  candidates=[x for x,n in counts.most_common() if 212<x<395 and n>=2 and not 309<=x<=315]
  triple=any(234<x<267 for x in candidates) and any(350<x<383 for x in candidates)
  if any(204<x<212 for x,y,u,z,t,c in lines) and any(334<x<336 for x,y,u,z,t,c in lines):gutters=[197,331]
  elif any(245<x<247 for x,y,u,z,t,c in lines) and any(254<x<257 for x,y,u,z,t,c in lines):gutters=[241]
  elif any(334<x<336 for x,y,u,z,t,c in lines) and any(210<x<212 for x,y,u,z,t,c in lines):gutters=[197,331]
  elif triple:gutters=[238,351]
  elif candidates:
   x=candidates[0]
   if abs(x-297)>14:
    edge=max([a[2] for a in lines if a[0]<195 and a[2]<x-1],default=x-16)
    gutters=[min(x-2,(edge+x)/2)]
 elif mid!=305 and any(259<x<269 and n>=2 for x,n in counts.items()):gutters=[255]
 elif mid!=305 and any(226<x<236 and n>=2 for x,n in counts.items()) and any(385<x<400 for x in counts):gutters=[224,384]
 cols=[[] for _ in range(len(gutters)+1)]
 for group in linegroups(lines):
  title=not op and any(a[3]>=16 and a[5]==0xf15c22 and a[0]>365 for a in group)
  if len(group)==1 and any(group[0][0]<m-3 and group[0][2]>m+3 for m in gutters):title=True
  if op and len(group)==2 and group[0][0]<150 and group[1][0]>420 and group[0][3]>=7.6:title=True
  if title:
   yield from filter(bool,cols)
   cols=[[] for _ in range(len(gutters)+1)]
   yield group
  else:
   for a in group:cols[sum(a[0]>=m for m in gutters)].append(a)
 yield from filter(bool,cols)

def join(a,b,l):
 if not a:return b
 if a[-1] in '-/（“' or b[0] in '，。；！：、）”.,;:!?':return a+b
 if l and (ord(a[-1])>=0x3000 or ord(b[0])>=0x3000):return a+b
 return a+' '+b

def paragraphs(lines,l,k):
 out=[]
 last=None
 for row in linegroups(lines):
  x,y,u,z,t,c=max(row,key=lambda a:len(a[4]))
  t=' · '.join(a[4] for a in row)
  t=re.sub(r'([•○↘]) · ',r'\1 ',t)
  t=re.sub(r'^(Q|A|问|答)([:：]?) · ',r'\1\2 ',t)
  t=t.replace(' ,',',').replace(' 、','、')
  if k=='o' and z>=7.6:style='h'
  elif z>=11 or (k=='r' and z>=9 and (t.isupper() or c==0xffffff)):style='h'
  elif c==0xec0086:style='change'
  elif c in [0x99d9,0xaeef]:style='edit'
  elif re.match(r'^(?:Q|问)[:：]',t):style='q'
  elif re.match(r'^(?:A|答)[:：]',t):style='answer'
  elif t[0] in '•○↘●▪' or re.match(r'^\d+[\.\)] ',t):style='item'
  elif len(row)>1 and row[1][0]-row[0][2]>22:style='row'
  elif k=='o' and z<=6.2:style='meta'
  else:style='p'
  delta=(11 if k=='o' else 17.6 if k=='a' and l else 15.4 if k=='a' or l else 13)
  if last and style in ['p','edit','change'] and out[-1][0] not in ['h','row','meta'] and y-last<=delta and not (k=='o' and re.match(r'^[^,:：.。]{1,34}[:：]',t)) and not (k=='a' and out[-1][1].endswith(('.','。','？','?','”','’'))):
   out[-1][1]=join(out[-1][1],t,l)
   if style!='p':out[-1][0]=style
  else:out.append([style,t])
  last=y
 return out

def article(lines,l,k,s,i):
 # Wide lines can span a whole section, so join consecutive ones together.
 lines=[a for a in lines if not (a[4].isdigit() and (a[0]<45 or a[0]>560))]
 if s=='legionaries' and i==14:
  text=[a for a in lines if a[0]<333]
  return [p for col in columns(text,213) for p in paragraphs(col,l,k)]+paragraphs([a for a in lines if a[0]>=333],l,k)
 # Gallery rows can have different widths on the same page.
 if catalog[s].get('team') and any(226<x<236 for x,y,u,z,t,c in lines) and sum(226<x<236 for x,y,u,z,t,c in lines)>=3:
  result=[]
  for top,end in [(0,114),(114,414),(414,900)]:
   group=[a for a in lines if top<=a[1]<end]
   if not group:continue
   split=[224,384] if any(226<a[0]<236 for a in group) else [304]
   for n in range(len(split)+1):
    result+=paragraphs([a for a in group if sum(a[0]>m for m in split)==n],l,k)
  return result
 grouped=[]
 for col in columns(lines,305 if s=='kill-team-lite-rules' else 304):
  if grouped and len(col)==1 and col[0][0]<297 and col[0][2]>310 and grouped[-1][-1][2]>310 and grouped[-1][-1][0]<297:grouped[-1]+=col
  else:grouped.append(col)
 return [p for col in grouped for p in paragraphs(col,l,k)]

def profile(lines,l,d,i,j):
 op=next((o for o in d['ops'] if o['at']==[i,j]),None)
 if not op:
  header=[a for a in lines if a[1]-198.42*j<59]
  body=[a for a in lines if a not in header]
    # Backs repeat the profile strip. Use the same stat layout as the front.
  back=next((o for o in d['ops'] if o.get('back')==[i,j]),None)
  titles=paragraphs(header,l,'o')
  if back and len(titles)==3 and titles[0][1].startswith('APL'):
   titles=[titles[1],['stats',back['stats'][l]]]
  return titles+[p for col in columns(body,297,True) for p in paragraphs(col,l,'o')]
 # Use the same structured numbers and weapons as the loadout editor.
 base=198.42*j
 stats=op['stats'][l]
 wp=[w[:] for w in op['wp'][l]]
 start=[['h',op['name'][l]],['stats',stats]]
 if wp:start.append(['weapons',wp])
 body=[a for a in lines if a[1]>base+59]
 if wp:
  stop=max([a[1] for a in body if 251<a[0]<305 and re.fullmatch(r'[\d+\-D/–*]+',a[4]) and a[1]-base<196],default=base+69)
  # Keep every non-table line, including skills printed under short profiles.
  # A second line in the name or rules column belongs to the preceding weapon.
  for a in body:
   if 8< a[1]-stop <11.6 and (abs(a[0]-156.6)<1 or abs(a[0]-312.6)<1):stop=a[1]
  removed=[r for r in body if r[1]<=stop+2]
  body=[r for r in body if r[1]>stop+2]
  # Preserve any source text that is absent from the indexed weapon profiles.
  def compact(a):return re.sub(r'[\W_]+','',a).lower()
  n=-1
  for row in linegroups(removed):
   if row[0][1]-base<=72:continue
   if len(row)>=3:n+=1
   elif 0<=n<len(wp):
    for x,y,u,z,t,c in row:
     col=0 if abs(x-156.6)<1 else 4 if abs(x-312.6)<1 else None
     if col is not None and compact(t) not in compact(wp[n][col]):wp[n][col]=join(wp[n][col],t,l)
  flat=compact(' '.join(' '.join(w) for w in wp))
  if any(compact(a[4]) not in flat for a in removed if a[1]-base>72):
   start.append(['source',[' · '.join(a[4] for a in row) for row in linegroups(removed)]])
 footer=[a for a in body if a[1]-base>204]
 if footer:body=[a for a in body if a not in footer]
 result=start+[p for col in columns(body,297,True) for p in paragraphs(col,l,'o')]
 if footer:result.append(['meta',' · '.join(a[4] for a in sorted(footer))])
 return result

def convert(s,pages,l):
 result=[]
 for i,(k,lines,imgs) in enumerate(pages,1):
  panels=[[] for _ in range(1 if k=='a' else 4)]
  for a in lines:
   x,y,u,z,t,c=a
   j=min(3,max(0,int((y-23)/198.42))) if k=='o' else int(x>=297.5)+2*int(y>=421) if k=='r' else 0
   panels[j].append(a)
  boxes=clips(s,l,i,k,imgs)
  sections=[]
  for j,rows in enumerate(panels):
   if not rows:sections.append([]);continue
   if k=='o':content=profile(rows,l,catalog[s],i,j)
   elif j==0 and (s,i) in [('legion-of-the-damned',4),('pathfinders',7)]:
    if s=='pathfinders':
     stops=[123,140,170,190,205,420] if l else [123,145,194,221,236,420]
     label=['Markerlight tokens','标记光指示物'][l]
    else:
     stops=[110,120,157,254,420]
     label=['Pyromortis level','焚身业火等级'][l]
    content=[['h',label+' · '+['Additional rules','额外规则'][l]]]
    for n,(a,b) in enumerate(zip(stops,stops[1:]),1):
     content.append(['h',label+' '+str(n)])
     content+=paragraphs([r for r in rows if r[0]>=150 and a<=r[1]<b],l,k)
   elif k=='r' and any(r['at']==[i,j] and r['kind']==5 for r in catalog[s]['rules']):
    top=78+j//2*343
    labels=[a for a in rows if a[1]>top+47]
    content=paragraphs([a for a in rows if a not in labels],l,k)
    # Keep each token caption beside its own continuation line.
    for band in range(5):
     group=[a for a in labels if int((a[1]-top-46)//63)==band]
     for row in linegroups(group):content.append(['meta',' · '.join(a[4] for a in row)])
   elif k=='r':content=paragraphs(rows,l,k)
   else:content=article(rows,l,k,s,i)
   pics=[['img',f'{s}-{l}-{i}-{j}-{n}'] for n in range(len(boxes[j]))]
   if s=='ops-companion' and i>=10:
    titles=[a for a in content if a[0]=='h']
    assert len(titles)==2,(s,i,l,titles)
    content=[titles[0],pics[0],titles[1],pics[1]]
   elif k=='r' and any(a['at']==[i,j] and a['kind']==5 for a in catalog[s]['rules']):
    content=content[:2]+pics+content[2:]
   else:content+=pics
   sections.append(content)
  assert any(sections)
  result.append(sections)
 return result

library={s:[convert(s,pages,l) for l,pages in enumerate(langs)] for s,langs in data.items()}
for s,langs in library.items():
 d=catalog[s]
 for l,pages in enumerate(langs):
  for r in [*d.get('ops',[]),*d.get('rules',[])]:
   for at in [r['at'],r.get('back')]:
    if at:assert pages[at[0]-1][at[1] or 0],(s,l,at,r['name'])
# The English release stops at page 12. Provide editorial English counterparts
# to the five gallery/commentary pages, reusing the English selection cards.
en,zh=library['sanctifiers']
if len(en)==12 and len(zh)==17:
 roles=[
  'The Confessor is a travelling priest and a persuasive speaker with decades of experience rooting out heresy and rebellion.',
  'These vat-grown servitors perform ceremonial duties. A Cherub accompanying this team carries an incentiviser to disable fleeing enemies.',
  'Conflagrators believe only fire can cleanse heresy. They fight at close quarters with paired hand flamers.',
  'For this assassin, killing is an act of devotion. Their training lets them wield ritual weapons with precision.',
  'Drill Abbots train Schola Progenium recruits and sometimes join Sanctifier teams to enforce discipline in battle.',
  'Persecutors pursue their quarry with a two-handed eviscerator and a hand flamer.',
  'Confessors sometimes encounter people whose extraordinary powers and insight seem to embody the Emperor’s will.',
  'Missionaries spread the Imperial faith beyond the frontier. Many carry unusual weapons gathered during years of fighting there.',
  'Preachers tend to the faithful, bolster the resolve of soldiers and oversee the execution of condemned heretics, mutants and psykers.',
  'Reliquants gather relics from fallen martyrs and raise them in battle to rally the faithful and dispel fear.',
  'Salvationists treat wounds with ointments and salves. Their prayers calm distressed allies and restore their courage.'
 ]
 ops=catalog['sanctifiers']['ops']
 def supplement(i,body):
  en.append([[['meta','English reading guide · Chinese appendix '+str(i)]]+body+[r for r in zh[i-1][0] if r[0]=='img']])
 for i,indices in [(13,[0,1,2,3,4]),(14,[6,7,5,8,9,10])]:
  body=[['h','Sanctifier operatives']]
  if i==14:body.append(['p','Alongside conventional firearms, the team uses specialised Ministorum equipment and the spiritual powers of a few operatives.'])
  for n in indices:body.extend([['h',ops[n]['name'][0]],['p',roles[n]]])
  if i==13:body.append(['p','The Schola teaching on discipline emphasises that training and spirit distinguish recruits from opponents who might match their strength, zeal or cunning.'])
  supplement(i,body)
 supplement(15,en[4][0]+en[4][1]+[['h','Model key'],['p','Confessor · Mace of Censure. Cherub · Incentiviser. Conflagrator · Twin hand flamers.']])
 supplement(16,[['h','Model and weapon key']]+[['item',ops[n]['name'][0]+' · '+', '.join(dict.fromkeys(w[0] for w in ops[n]['wp'][0]))] for n in [3,4,7,5,8,6,9,10]])
 supplement(17,[
  ['h','Designer commentary · positioning the Sanctifiers'],
  ['p','The team draws strength from faith. Keep the Orator close enough for Ministorum Sermon to help the front line, including when using ploys with the same distance requirement. Check individual abilities for visibility requirements. Terrain can protect the Drill Abbot, Reliquant and Salvationist while they support allies.'],
  ['p','Clustering around the Orator leaves space on the flanks. A Missionary with a relic can work independently and still benefit from the sermon. The Death Cult Assassin can ambush isolated opponents.'],
  ['p','Apart from options such as the Missionary’s plasma gun, most weapons favour short distances. Take the middle and threaten nearby enemies with flamers. Equipment and Blaze markers can help finish wounded opponents.'],
  ['p','Save the Miraculist’s limited attacks for a decisive moment. Keeping too many operatives on support duty leaves fewer to contest objectives. Be ready to give up a benefit to apply pressure, including sending the Confessor forward with the Mace of Censure. Plan several activations ahead.']
 ])
serialized=json.dumps(library,ensure_ascii=False,separators=(',',':'))
Path('app/native-data.js').write_text('const nativeLibrary='+serialized+'\n','utf8')
print(len(library),'pairs',sum(len(p) for langs in library.values() for p in langs),'pages',len(serialized.encode()),'bytes')

