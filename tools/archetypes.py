"""Refresh the offline Tac Op index from the English team selection sheets."""
import json
import re
from pathlib import Path

import pypdfium2 as pdf

root = Path(__file__).resolve().parents[1]
db = json.JSONDecoder().raw_decode((root / 'app/data.js').read_text(encoding='utf8').split('const DB=', 1)[1])[0]
names = {'RECON':'recon', 'SEEK & DESTROY':'destroy', 'SECURITY':'security', 'INFILTRATION':'infiltration'}
index = {}
for team in db:
    if not team['team']:
        continue
    slug = team['slug']
    with pdf.PdfDocument(root / 'PDFs/English' / team['files'][0]) as doc:
        # Exaction Squad has the section on the full team selection sheet only.
        page, slot = next((r['at'] for r in team['rules'] if r['kind'] == 0), (15, None))
        pg = doc[page-1]
        tp = pg.get_textpage()
        if slot is None:
            assert slug == 'exaction-squad'
            text = tp.get_text_bounded()
        else:
            x,y = 99+199*(slot%2),764-343*(slot//2)
            text = tp.get_text_bounded(x+1,y-339,x+197,y)
        header = ' '.join(text.split()).split('ARCHETYPE',1)[1].removeprefix('S').lstrip(': ')
        if slug == 'blades-of-khaine':
            assert header.startswith('SEE REVERSE')
            reverse = ' '.join(tp.get_text_bounded(299,425,495,764).upper().split())
            assert all(key in reverse for key in ('SEEK & DESTROY','DIRE AVENGER: SECURITY','HOWLING BANSHEE: RECON','STRIKING SCORPION: INFILTRATION'))
            choices = ['destroy','security','recon','infiltration']
        elif header.startswith('ANY'):
            assert slug == 'inquisitorial-agents'
            choices = list(names.values())
        else:
            choices = [names[v] for v in re.findall('RECON|SEEK & DESTROY|SECURITY|INFILTRATION',header[:40])]
            assert len(set(choices)) == len(choices) == 2, (slug, header[:50])
        index[slug] = dict(page=page, groups=choices)
assert len(index)==50
output = '// Generated from English selection sheets by tools/archetypes.py\nconst teamArchetypes={\n'
output += ',\n'.join(f' {json.dumps(k)}:{json.dumps(v)}' for k,v in sorted(index.items()))
(root / 'app/archetypes.js').write_text(output + '\n}\n',encoding='utf8')
print('Indexed', len(index), 'English team sheets.')

