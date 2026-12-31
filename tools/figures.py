"""Extract intact miniatures from the illustrated selection pages.
figures.txt follows the app's operative order, with page:object (PDF pages
one-based, image objects zero-based). Omitted pages repeat the last page,
commas indicate alternative builds, and '-' refers to a separately sourced photo.
"""
import json
from PIL import Image
from extract import root,app,source,pdf,references

catalogue={d['slug']:d for d in json.loads((root/'tmp/raw.json').read_text('utf8')) if d['team']}
models={}
pages={}
folder=app/'img'/'models'
folder.mkdir(exist_ok=True)
def asset(images,slug,page,j):
    name=f'{slug}-{page}-{j}'
    target=folder/(name+'.webp')
    if not target.exists():
        im=images[int(j)].get_bitmap(render=True).to_pil()
        if im.mode!='RGBA' or im.getpixel((0,0))[3]>5:print('Review',name,im.mode,im.size,flush=True)
        im.save(target,quality=87)
    return 'models/'+name

for line in (root/'tools/figures.txt').read_text('utf8').splitlines():
    if not line.strip():continue
    slug,*tokens=line.split()
    team=catalogue[slug]
    assert len(tokens)==len(team['docs'][0]['ops'])+(slug=='hand-of-the-archon'),slug
    lang=int(slug=='sanctifiers')
    d=pdf.PdfDocument(source(team['files'][lang]))
    models[slug]=[];pages[slug]=[]
    for idx,token in enumerate(tokens):
        if token=='-':
            models[slug].append(None);pages[slug].append(None)
            continue
        if ':' in token:
            page,token=token.split(':')
        pg=d[int(page)-1];images=list(pg.get_objects(filter=[3]))
        names=[asset(images,slug,page,j) for j in token.split(',')]
        pg.close()
        models[slug].append(names);pages[slug].append(int(page))
    d.close()
# Two older booklets have extra photos. They never supply balance changes.
for s,indices in {'chaos-cult':[(5,12,13),(6,12,10)],'pathfinders':[(11,13,16),(12,14,15),(13,14,16)]}.items():
    d=pdf.PdfDocument(next(references.glob('killteam_teamrules_'+s.replace('-','')+'_eng_*.pdf')))
    for i,page,j in indices:
        p=d[page-1]
        name=f'{s}-archive-{i}'
        list(p.get_objects(filter=[3]))[j].get_bitmap(render=True).to_pil().save(folder/(name+'.webp'),quality=90)
        models[s][i]=['models/'+name]
    d.close()
# The two XV26 flight stems are separate transparent layers on the original page.
d=pdf.PdfDocument(source(catalogue['xv26-stealth-battlesuits']['files'][0]))
p=d[13]
for j in [13,15]:
    list(p.get_objects(filter=[3]))[j].get_bitmap(render=True).to_pil().save(folder/f'stem-{j}.webp',quality=90)
d.close()
assert set(catalogue)-set(models)=={'wrecka-krew','battleclade'}
pages.update({'wrecka-krew':[11,12,12,12,12,12,11],'battleclade':[14,14,15,15,15,14,15]})
# Keep cropped weapon photographs separate from the full miniatures.
def viewport(name,page,region=None):
    with Image.open(app/'img'/(name+'.webp')) as im:
        w,h=im.size
        if region:
            x,y,width,height=[round(v*s/100) for v,s in zip(region,[w,h,w,h])]
        else:
            x,y,right,bottom=im.getbbox()
            width,height=right-x,bottom-y
    return [name,page,w,h,x,y,width,height]

details={}
for line in (root/'tools/details.txt').read_text('utf8').splitlines():
    if not line.strip() or line.startswith('#'): continue
    slug,idx,matched,*insets=line.split()
    key=slug+':'+idx
    assert key not in details
    details[key]={k:True for k in matched.split(',') if k!='-'}
    if not insets:continue
    page=pages[slug][int(idx)]
    d=pdf.PdfDocument(source(catalogue[slug]['files'][int(slug=='sanctifiers')]))
    pg=d[page-1]
    images=list(pg.get_objects(filter=[3]))
    for inset in insets:
        k,j=inset.split('=')
        assert k not in details[key]
        details[key][k]=viewport(asset(images,slug,page,j),page)
    d.close()
# These two insets consist of multiple PDF layers. Use the printed frames.
slug='hand-of-the-archon'
d=pdf.PdfDocument(source(catalogue[slug]['files'][0]))
pg=d[12]
for k,(left,bottom,right,top) in {'2':(404,232,491,325),'4':(404,353,420,442)}.items():
    name=f'models/{slug}-13-detail-{k}'
    frame=pg.render(scale=4,crop=(left,bottom,pg.get_width()-right,pg.get_height()-top))
    frame.to_pil().save(app/'img'/(name+'.webp'),quality=91)
    details[slug+':8'][k]=viewport(name,13)
d.close()

for line in (root/'tools/weapon-views.txt').read_text('utf8').splitlines():
    if not line.strip() or line.startswith('#'): continue
    slug,idx,kits,page,j,*region=line.split()
    views=details.setdefault(slug+':'+idx,{})
    name=f'models/{slug}-{page}-{j}'
    for k in kits.split(','):
        assert k not in views
        views[k]=viewport(name,int(page),list(map(int,region)))

(app/'figures.js').write_text('Object.assign(models,'+json.dumps(models)+')\nconst figurePages='+json.dumps(pages)+';\nconst buildPhotos='+json.dumps(details)+';\n','utf8')
print(sum(bool(p) for rows in pages.values() for p in rows),'profiles with miniature images')
