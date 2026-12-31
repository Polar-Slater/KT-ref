from pathlib import Path
import json, urllib.request, concurrent.futures, shutil, time
root=Path(__file__).resolve().parents[1]
references=root/'PDFs'/'Reference'
def library_file(f):
 return root/'PDFs'/('Chinese' if f.startswith('chi_') else 'English')/f
def listing(path):
 return [a['id'] for a in json.loads((root/path).read_text(encoding='utf8'))['hits'] if a['id']['download_categories'][0]['slug']!='mission-packs']
def catalog():
 a,b=listing('tmp/links79652.json'),listing('tmp/chinese.json')
 assert len(a)==len(b)==56
 return [dict(title=[e['title'],c['title'].replace('杀戮小队','').strip()],slug=e['slug'],files=[e['file'],c['file']],updated=[e['last_updated'],c['last_updated']],team=e['download_categories'][0]['slug']=='team-rules') for e,c in zip(a,b)]
def fetch(f):
 target=root/'tmp/pdfs'/f
 if target.exists() or library_file(f).exists() or (references/f).exists() or (root/'Reference'/f).exists():return
 for attempt in range(3):
  try:
   with urllib.request.urlopen('https://assets.warhammer-community.com/'+f,timeout=50) as res:
    body=res.read()
    assert body.startswith(b'%PDF') and len(body)>50000
    target.write_bytes(body)
    print(f[:55],len(body),flush=True)
    return
  except Exception as exc:
   print(f,exc,flush=True); time.sleep(2)
if __name__=='__main__':
 with concurrent.futures.ThreadPoolExecutor(4) as pool:
  list(pool.map(fetch,[f for x in catalog() if x['team'] or x['title'][0]=='Universal Equipment' for f in x['files']]))
