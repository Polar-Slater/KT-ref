"""Resolve printed card references before formatting English and Chinese labels."""
HEADERS = ('KILL TEAM', 'FACTION RULE', 'STRATEGY PLOY', 'FIREFIGHT PLOY',
           'FACTION EQUIPMENT', 'MARKER/TOKEN', 'UNIVERSAL EQUIPMENT',
           ' UPGRADE', 'INQUISITORIAL REQUISITION')
SELECTION = ['Team selection', '小队编成']
# These printed families repeat the same heading on every card.
SUBTITLES = {
    'legionaries': range(3, 8), 'chaos-cult': range(2, 8),
    'kasrkin': range(3, 7), 'goremongers': range(5, 11),
}

def number(at):
    page, panel = at
    return 4 * page + panel

def make_rules(slug, en, zh):
    assert [c['at'] for c in en] == [c['at'] for c in zh], slug
    rules = []
    for i, (x, y) in enumerate(zip(en, zh)):
        header = x['top']
        kind = next((k for k, tag in enumerate(HEADERS) if tag in header), None)
        name = [x['name'], y['name']]
        if kind is None:
            # A sheet holds four panels, read left to right, then top to bottom.
            # Require both physical adjacency and evidence from the printed rules.
            assert i and number(x['at']) == number(en[i-1]['at']) + 1, (slug, x)
            prev = rules[-1]
            # Mercurial Speed's defence modifiers occupy the next panel without
            # a reverse-side footer in either edition.
            speed = (slug == 'exodite-dragon-masters' and x['at'] == [4,3]
                     and prev['name'][0] == 'MERCURIAL SPEED'
                     and 'SPEED 7+' in ' '.join(x['lines']))
            assert en[i-1]['continues'] or zh[i-1]['continues'] or speed, (slug, x)
            kind, name = prev['kind'], prev['name']
        elif kind == 0:
            name = SELECTION
        elif kind == 5:
            name = ['Markers & tokens', '标识与指示物']
            if slug == 'exodite-dragon-masters' and x['at'] == [9,1]:
                name = ['Movement templates', '移动模板']
        elif kind == 6 and name[0] == 'UTILITY GRENADES':
            name = { (2,2): ['Utility grenades · Stun', '功能型手雷 · 震荡手雷'],
                     (3,3): ['Utility grenades · Smoke grenade', '功能型手雷 · 烟雾手雷'] }[tuple(x['at'])]
        elif slug == 'blades-of-khaine' and 3 <= i <= 17:
            name = [c['name']+' · '+c['lines'][4] for c in (x,y)]
        elif i in SUBTITLES.get(slug, ()):
            name = [c['name']+' · '+c['lines'][c['lines'].index(c['name'])+1] for c in (x,y)]
        assert all(name), (slug, i, name)
        rules.append(dict(name=name, kind=kind, at=x['at']))
    # Group consecutive front / reverse panels and titled series such as Chapter Tactics.
    start = 0
    for i, r in enumerate(rules):
        if not i or rules[i-1]['name'] != r['name'] or rules[i-1]['kind'] != r['kind']:
            start = i
        else:
            assert number(r['at']) == number(rules[i-1]['at']) + 1
            r['start'] = start
            rules[start]['parts'] = i - start + 1
    # The front of this PDF is an emblem; selection is printed on page 15.
    if slug == 'exaction-squad':
        rules.append(dict(name=SELECTION, at=[15,None], kind=0))
    if rules and slug != 'universal-equipment':
        assert sum(r['kind']==0 and 'start' not in r for r in rules)==1, slug
    return rules
