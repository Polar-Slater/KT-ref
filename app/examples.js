// Editable starting rosters. Each token is profile.option (option defaults to 0).
const exampleRows={
 'angels-of-death':'0 3 4 5 6 7',
 battleclade:'0 5 1 2 3 3.1 3.2 4 4.1 6',
 'blades-of-khaine':'0 1 1 1 3 3 5 5',
 blooded:'0 1 2 3 4 6 7 7.1 9 10 5 8',
 'brood-brothers':'0 1 2 2.1 3 4 5 6 7 9 12',
 'canoptek-circle':'0 1 2 3 3 3.1 4 4.1',
 'celestian-insidiants':'0 1 2 3 3 4 5 6 7',
 'chaos-cult':'0 1 1 2 3 4 4 4 4 4 4 4 4 4',
 'corsair-voidscarred':'0 1 2 3 4 5 6 7 8',
 'death-korps':'0 1 2 3 3.1 3.2 4 5 6 7 8 8 8 8',
 deathwatch:'0 1 2 3 5',
 'elucidian-starstriders':'0 1 2 3 4 5 6 6 6 6.1',
 'exaction-squad':'0 1 2 3 4 5 5.1 6 7 9 11',
 'exodite-dragon-masters':'0 1 2 3 3',
 'farstalker-kinband':'0 1 2 3 4 5 5 6 7 8 9 10',
 'fellgor-ravagers':'0 1 2 3 4 5 6 7 8 9',
 'gellerpox-infected':'0 1 2 3 4 4.1 4.1 5 5 5 5',
 goremongers:'0 1 1 2 3 4 5 6',
 'hand-of-the-archon':'8 0 1 2 3 4 5 6 7.1',
 'hearthkyn-salvagers':'0 1 2 3 4 4.1 4.2 5 6 9',
 'hernkyn-yaegris':'0 1 2 3 4 5 6 7 7.1 7',
 'hierotek-circle':'0 3 4 5 6 6 7 8',
 'hunter-clade':'2 4 5 6 7 7.1 8 9 11.2 13',
 'imperial-navy-breachers':'0 1 2 3 4 5 6 7 7.1 8 9 10',
 'inquisitorial-agents':'0 1 2 3 4 5 6 7 8 9 10 10.1',
 kasrkin:'0 1 2 3 3.1 3.2 4 5 6 7',
 kommandos:'0 1 2 3 4 5 6 7 8 9 10',
 'legion-of-the-damned':'0 1 2 3 4 4 4 4',
 legionaries:'0 2 3 4 5 6',
 mandrakes:'0 1 2 3 4 5 5 5 5',
 murderwing:'0 1 2 3 4 7',
 'nemesis-claw':'0 1 2 3 4 5',
 'nobz-mob':'0 7 8 9 1 2 3 4',
 novitiates:'0 1 2 3 4 5 6 7 8 10',
 pathfinders:'0 1 2 3 4 5 6 7 9 9.1 10',
 'phobos-strike-team':'0 1 2 3 4 5',
 'plague-marines':'0 1 2 3 4 5',
 ratlings:'0 1 2 2.1 3 4 5 6 7 9 10',
 raveners:'0 1 2 3 5',
 sanctifiers:'0 1 2 3 4 5 6 7 7.2 9 10',
 'scout-squad':'0 1 1.1 2 3 4 5 5.1 5.2',
 'spectre-squad':'0 11 1 2 3 4 5 6 7 8 10',
 'tempestus-aquilons':'0 1 2 3 3.1 4 5 6 7 7 7',
 'vespid-stingwings':'0 1 2 3 4 5 6 6 6 6 6',
 'void-dancer-troupe':'0 1 2 2 2 2 2 3',
 warpcoven:'0 1 2 3 4',
 'wolf-scouts':'7 0 1 2 3 4',
 'wrecka-krew':'0 1 1 2 3 4 5 6',
 wyrmblade:'0 1 2 3 3.1 4 4.1 5 8 8 8 8',
 'xv26-stealth-battlesuits':'0 6 7 1 2.1 3 4'
}
function newRoster(){return {rows:[],variants:{},ploys:[],tactics:[0,1]}}
function exampleRoster(s){
 const state=newRoster()
 state.rows=exampleRows[s].split(' ').map(token=>{
  const [i,k=0]=token.split('.').map(Number)
  return {i,k,trait:s==='warpcoven'?i:0}
 })
 return state
}
