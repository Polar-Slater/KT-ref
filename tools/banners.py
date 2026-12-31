from extract import *
db=json.loads((root/'tmp/raw.json').read_text(encoding='utf8'))
found=[]
for e in db:
 if not e['team'] or e['slug'] in ['battleclade','wrecka-krew']:continue
 doc=pdf.PdfDocument(source(e['files'][0]))
 options=[]
 for n in range(e['docs'][0]['updates'],len(doc)):
  page=doc[n]
  s=page.get_textpage().get_text_bounded()
  if 'Below you will find' in s or 'KILL TEAM SELECTION' in s:break
  if 'ERRATA' in s[:70] or 'COMMENTAR' in s[:70]:continue
  for j,x in enumerate(page.get_objects(filter=[3])):
   w,h=x.get_px_size()
   if 580<w<3000 and 435<h<2700 and w/h>.61:
    options.append((w/h,n,j))
 if not options:
  print(e['slug']);continue
 _,n,j=max(options)
 page=doc[n]
 im=list(page.get_objects(filter=[3]))[j].get_bitmap(render=True).to_pil()
 im.save(app/'img'/(e['slug']+'-banner.webp'),quality=78)
 found.append(e['slug'])
(app/'banners.js').write_text('const banners='+json.dumps(found)+';',encoding='utf8')
print(len(found))
