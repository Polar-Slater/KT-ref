"""Build a local timing index from the reviewed English cards. Detection suggests
timing only. Numeric effects are implemented explicitly in the game engine."""
from pathlib import Path
import re,json
from collections import Counter
import pypdfium2 as pdf
from fetch import library_file,root
db=json.loads((root/'app/data.js').read_text('utf8').split('const DB=')[1].split(',keywords=')[0])
official={h['id']['slug']:h['id'] for h in json.loads((root/'tmp/live-eng.json').read_text('utf8'))['hits']}
allTeams={}
phases={}
def clean(v):return ' '.join(v.replace('\xad','').replace('\u0002','-').split())
def timeOf(text,ap):
 rules={
 'setup':r'set up .*?battle|deploy|before the battle|selecting your kill team|start of the battle|set up .*?killzone for the first time',
 'ready':r'ready step|initiative roll|strateg[yic]+ phase|start of (?:each|the) turning point',
 'gambit':r'strategic gambit|gambit step',
 'activate':r'activated|start of .*?activation|before .*?action|during (?:its|each of its) activation|ends its activation',
 'move':r'charge action|reposition|dash action|fall back|ends? (?:a |its |that )?move|climb',
 'shoot':r'shooting|ranged weapons?|shoot action|shoots|cover save|defence di|valid target|obscured|piercing',
 'fight':r'fighting|retaliat|melee|strike|fight action|unresolved|blocks?',
 'damage':r'inflict(?:ed|s)? (?:normal|critical|damage)|attack di(?:e|ce) would|suffers damage|damage inflicted',
 'out':r'incapacitat|before .*?removed from the killzone',
 'score':r'end of (?:the |each )?(?:turning point|battle)|contest|kill op|score .*?vp',
 'end':r'is expended|end of (?:this operative.s|its|that) activation|counteract',
 'roll':r're-roll|rolling .*?dice|attack dice|critical success|hit stat|wounded enemy|against an injured|dmg stat'
 }
 if ap:return ['action']
 return [k for k,r in rules.items() if re.search(r,text,re.I)] or ['activate']
def scan(d):
 slug=d['slug']
 assert d['files'][0]==official[slug]['file'] and d['updated'][0]==official[slug]['last_updated']
 rows=[]
 with pdf.PdfDocument(library_file(d['files'][0])) as book:
  phases[slug]={}
  for i,rule in enumerate(d['rules']):
   if rule['kind'] not in (1,4):continue
   p,j=rule['at']
   if j is None:continue
   x,y=[(99,764),(298,764),(99,421),(298,421)][j]
   pg=book[p-1]
   text=clean(pg.get_textpage().get_text_bounded(x+1,y-339,x+197,y))
   timings=phases[slug].setdefault(rule.get('start',i),[])
   for t in timeOf(text,False):
    if t not in timings:timings.append(t)
  for op in d['ops']:
   tags=[]
   for k,at in enumerate(('at','back')):
    if not op.get(at):continue
    p,j=op[at];pg=book[p-1];y=818.5-j*198.43
    v=clean(pg.get_textpage().get_text_bounded(125,y-196,470,y-32))
    def pos(t):
     name=t.replace(' · ',' ')
     match=re.search(re.escape(name)+(r'\b' if ' · ' in t else r'[:：]'),v,re.I)
     return match.start() if match else v.find(name)
    names=op['tags'][0][k];zh=op['tags'][1][k]
    for q,name in enumerate(names):
     title=name.split(' · ')[0]
     if title in ['Killzone','STIMM Rules']:continue
     i=pos(name)
     if i<0:raise ValueError((slug,name))
     end=min([pos(a) for a in names if pos(a)>i]+[len(v)])
     text=v[i:end]
     candidates=[z for z in zh if (' · ' in z)==(' · ' in name) and len(z)<23]
     ordinal=sum(1 for t in names[:q] if (' · ' in t)==(' · ' in name))
     trans=candidates[ordinal].split(' · ')[0] if len(candidates)==sum((' · ' in t)==(' · ' in name) for t in names) else ''
     tags.append([title,trans,k,int(name.split(' · ')[1][0]) if ' · ' in name else 0,timeOf(text,' · ' in name)])
   rows.append(tags)
 if slug=='hand-of-the-archon':rows.append([['Cunning','狡诈',0,0,['gambit']],['Torturous Vision','折磨幻象',0,0,['shoot','fight']]])
 return rows
for d in db:
 if d['team']:allTeams[d['slug']]=scan(d)
assert len(allTeams)==50
fixes=dict(zip("Commanding Declamation|Fly|Custom|Handler|Attack Pattern|Art of War|Brawler|MIRROR OF MINDS|FOG OF DREAMS|Pan Spectral Visor|Tracker|Intrepid|Weathered|Adaptable Armoury|Strategic Command|Advanced Omni-Scrambler|Auspex Triangulation|Inspirational Pyre|RECONSTITUTION RITUAL|TEMPORAL FLUX|Mindburn|Erudite Hunter|Heroic Leader|Doctrine Warfare|Chapter Veteran|Electrochaff Launcher|Homing Beacon|Multispectrum Sensor Package|Combat Drugs|Omen|Taktical Wot-notz|Champion|Headtaker|Whip Control|Stop Mukkin’ About!|Green Menace|Kustom".split('|'),
"激昂宣令|飞行|特制|训犬师|攻击模式|兵法|格斗家|思维之镜|梦境之雾|多光谱目镜|追踪者|无所畏惧|久经沙场|适应性军火库|战略指挥|先进全相干扰器|鸟卜仪三角定位|圣勉烬火|重构仪式|时空波动|焚却理智|博学猎手|英勇领袖|条令战争|战团老兵|电子干扰发射器|定位信标|多光谱传感器系统|战斗药剂|预示|战术抛掷|勇士|猎首|长鞭控制|别磨磨蹭蹭！|绿色威胁|自制".split('|'),strict=True))
translations={}
for rows in allTeams.values():
 for tags in rows:
  for title,cn,*_ in tags:
   if cn:translations.setdefault(title,Counter())[cn]+=1
for rows in allTeams.values():
 for tags in rows:
  for tag in tags:
   if tag[0] in fixes:tag[1]=fixes[tag[0]]
   elif not tag[1] and tag[0] in translations:tag[1]=translations[tag[0]].most_common(1)[0][0]
   assert tag[1],tag
   if tag[0] in ['FOG OF DREAMS','RECONSTITUTION RITUAL','Mindburn']:tag.append(1-tag[2])
(root/'app/timing.js').write_text('// Generated by tools/abilities.py\nconst abilityTiming='+json.dumps(allTeams,ensure_ascii=False,separators=(',',':'))+'\nconst factionTimings='+json.dumps(phases,separators=(',',':'))+'\n',encoding='utf8')
tags=[t for rows in allTeams.values() for group in rows for t in group]
print(len(allTeams),'teams',len(tags),'ability entries',sum('action' in t[4] for t in tags),'actions')
print('Translation review', [t[0] for t in tags if not t[1]])
