"""Fetch only official mission downloads. Pair translations by slug, never by order."""
import concurrent.futures, hashlib, json, time, urllib.request
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
DEST=ROOT/'PDFs'/'Missions'
def listing(f):
 return {h['id']['slug']:h['id'] for h in json.loads((ROOT/'tmp'/f).read_text('utf8'))['hits'] if h['id']['download_categories'][0]['slug']=='mission-packs'}
def download(item):
 slug,lang,rec=item
 f=rec['file']
 if '..' in f or not f.endswith('.pdf') or ':' in f: raise ValueError(f)
 target=DEST/Path(f).name
 url='https://assets.warhammer-community.com/'+f
 for attempt in range(3):
  try:
   if target.exists(): data=target.read_bytes()
   else:
    with urllib.request.urlopen(url,timeout=80) as r: data=r.read()
   if not data.startswith(b'%PDF') or b'%%EOF' not in data[-4096:]:raise ValueError(url)
   if not target.exists():target.write_bytes(data)
   print(slug,lang,len(data),flush=True)
   return dict(path=target.name,title=rec['title'],date=rec['last_updated'],url=url,hash=hashlib.sha256(data).hexdigest())
  except Exception as error:
   print(slug,lang,error,flush=True)
   if attempt==2:raise
   time.sleep(2)
if __name__=='__main__':
 en,zh=listing('live-eng.json'),listing('chinese.json')
 assert len(en)==16 and en.keys()==zh.keys()
 DEST.mkdir(parents=True,exist_ok=True)
 with concurrent.futures.ThreadPoolExecutor(5) as pool:
  files=list(pool.map(download,[(k,i,d[k]) for k in en for i,d in enumerate([en,zh])]))
 (ROOT/'tools/mission-sources.json').write_text(json.dumps({k:files[i*2:i*2+2] for i,k in enumerate(en)},indent=2,ensure_ascii=False),'utf8')
