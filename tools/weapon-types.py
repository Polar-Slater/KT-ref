"""Read the three-bullet and blade vector symbols on the English weapon rows."""
from fetch import root,library_file
import pypdfium2 as pdf
import json
db=json.loads((root/'app/data.js').read_text('utf8').split('const DB=')[1].split(',keywords=')[0])
rows={}
missing=[]
for d in db:
 if not d['team']:continue
 slug=d['slug']
 entries=rows[slug]=[]
 with pdf.PdfDocument(library_file(d['files'][0])) as book:
  cache={}
  for i,op in enumerate(d['ops']):
   p,j=op['at']
   if p not in cache:
    page=book[p-1]
    cache[p]=[o.get_bounds() for o in page.get_objects(max_depth=3) if o.type==2]
   top=818.5-j*198.43
   icons=[]
   for x,y,r,t in cache[p]:
    if not 136<x<139 or not top-189<y<top-39:continue
    if 2.4<r-x<3.1 and 4<t-y<4.9:icons.append((y,'R'))
    if 12<r-x<14 and 5.5<t-y<6.8:icons.append((y,'M'))
   line=''.join(v for _,v in sorted(icons,reverse=True))
   # The Fellgor Whip card contains an extra bullet graphic in the action text.
   if slug=='fellgor-ravagers' and i==5 and line=='RRRM':line='RRM'
   if len(line)!=len(op['wp'][0]):
    missing.append((slug,i,line,[w[0] for w in op['wp'][0]]))
   entries.append(line)
rows['hand-of-the-archon'].append('RRRMMMM')
for m in missing:print(m)
if not missing:
 (root/'app/weapon-types.js').write_text('const weaponTypes='+json.dumps(rows,indent=1)+'\n',encoding='utf8')
print(len(missing),'unmatched')
