from extract import *
db=json.load(open('tmp/raw.json',encoding='utf8'))
for e in db:
 if not e['team']:continue
 doc=pdf.PdfDocument(source(e['files'][0]))
 for i,o in enumerate(e['docs'][0]['ops']):
  if len(o['stats'])!=4:continue
  n,j=o['at']; y=818.5-198.43*j
  page=doc[n-1]
  imgs=[x for x in page.get_objects(filter=[3]) if x.get_bounds()[1]<y-17<x.get_bounds()[3] and 128<x.get_bounds()[0]<349 and x.get_px_size()!=(490,181)]
  if imgs:
   im=imgs[-1].get_bitmap(render=True).to_pil()
   im.save(app/'img'/f"{e['slug']}-{i}.webp",quality=90)
  else:print(e['slug'],i)
 for name,(n,j) in ({'wrecka-krew':{'boss':(10,5),'boss2':(10,6),'squig':(11,7),'demo':(11,9),'fighter':(11,10+2),'krusha':(11,10),'rokkit':(10,7),'ork':(8,4),'gunner':(11,16),'gunner2':(11,17)},'battleclade':{'tech':(13,6),'under':(13,5),'proxy':(13,7),'breach':(14,6),'med':(14,7),'arc':(14,9),'bolter':(14,8),'igniter':(14,12),'melta':(14,11),'phosphor':(14,10),'admech':(11,1)}}.get(e['slug'],{})).items():
  page=doc[n]
  im=list(page.get_objects(filter=[3]))[j].get_bitmap(render=True).to_pil()
  im.save(app/'img'/(name+'.webp'),quality=93)
