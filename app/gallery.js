// Group photographs stay intact. Each viewport is [image, width, x, y, width, height].
const photoViews={
 'pathfinders:10':['extra3',920,259,0,364,690],
 'pathfinders:14':['extra3',920,617,0,192,406],
 'pathfinders:15':['extra3',920,100,15,215,502],
 'inquisitorial-agents:11':['sos0',1200,332,60,534,681],
 'inquisitorial-agents:12':['product1',872,100,22,236,430],
 'inquisitorial-agents:13':['gw-99120108074-2-1',800,0,0,800,800],
 'inquisitorial-agents:14':['product2',800,201,154,140,156],
 'inquisitorial-agents:15':['product2',800,340,184,112,182],
 'inquisitorial-agents:16':['wc-8',1000,50,533,306,425],
 'inquisitorial-agents:17':['product2',800,111,274,136,224]
}
const communityPhotos={
 'sanctifiers':{0:2,3:4,4:3,5:4,6:5,7:1,8:4,10:4},
 'chaos-cult':{0:9,1:9,2:9,3:9,4:10}
}
// A single photo may illustrate several builds. Only use full figures as portraits.
// A true entry means the photo shows this kit. Arrays frame a weapon on the source page.
function buildView(s,i,k){
 const kits=layouts[s][i]
 if(!kits)return true
 const key=s+':'+i
 if(variantPhotos[key+':'+k])return true
 if(buildPhotos[key])return buildPhotos[key][k]||false
 const photos=models[s][i]
 return !!photos && photos.length===kits.length && new Set(photos).size===kits.length
}
function figureTitle(s,i,k){
 const title=tr('Enlarge miniature','放大模型')
 if(!layouts[s][i])return title
 return title+' · '+kitLabel(get(s),i,k,lang)+(buildView(s,i,k)===true?'':tr(' · Example model',' · 参考模型'))
}
// Generic equipment symbols, chosen by English rules names in either UI language.
const equipmentSymbols=[
 [/chainsword|chainblade/i,'M4 19l10-5-2-5 4-1 2 3L39 2l4 3-2 4-5-1-1 4-5-1-1 4-5-1-4 2 1 4-4 1-2-4-9 5Z'],
 [/claw|klaw|caress|embrace|kiss/i,'M5 12l9-8h16l12 4-14-1-5 3 17 2-16 2 13 5-16-2-8 5Z'],
 [/fist|gauntlet/i,'M12 5h5v7h1V2h5v10h1V3h5v9h1V6h5v10l-5 6H17L8 13l3-3 5 5Z'],
 [/hammer|maul|mace|bludgeon|stave|goad/i,'M4 19L27 9l-3-6 10-2 6 14-9 4-3-6L6 23Z'],
 [/axe|choppa|cleaver|pick/i,'M4 20l24-12-2-4 5-2 2 4 6-3 4 11-15 6v-7L6 23Z'],
 [/shield/i,'M13 4l11-3 11 3v9l-5 6-6 4-6-4-5-6Z'],
 [/blade|sword|weapon|knife|khopesh|executioner|razor|agoniser|stikka/i,'M3 19l10-5-2-6 3-1 3 5 20-9 9-1-7 6-20 8 2 5-3 1-3-5-10 5Z'],
 [/flam|igniter/i,'M2 6h21v2h8v6H20v7h-8v-7H8l-3 6H1l3-8H2ZM33 11q4-7 12-8l-4 5 6 4-4 4-9-1Z'],
 [/plasma|fusion|melta|ion (blaster|pistol)|inferno|phosphor|neuro/i,'M4 7h6l4-4h14l3 5h6v7H16l-3 5H5l3-6H4ZM39 6h4v11h-4Z'],
 [/pistol|slugga|revolver/i,'M7 4h26v3h6v6H24v4h-6v5H8l4-10H7ZM19 13v3h3v-3Z'],
 [/rokkit|missile|grenade|webber/i,'M2 6h12V3h9v3h14l8 5-8 5H24v5h-7v-5h-6v4H6v-4H2Z'],
 [/sniper|stalker|lance|arquebus|rail/i,'M1 9h11V6h-2V3h14v3h-5v3h11v2h16v3H23l-2 6h-6v-6h-4l-10 5Z'],
 [/shotgun|scattergun/i,'M1 8h43v4H16v2H9l-8 5ZM22 13h16v3H22Z'],
 [/cannon|heavy|volley|beamer|gauss|tesla/i,'M1 6h5V2h15v3h7v2h16v3H28v2h16v3H28v2h-9v5H9v-6H1Z'],
 [/carbine|autogun|auto bolt|lasgun/i,'M2 9h8V6h22v2h7v5H26l4 6-6 2-4-7h-5l-2 6H8l2-7-8 3Z'],
 [/./,'M1 8h9V5h21v2h6v2h9v4H31v2H20v6h-6v-6h-4l-9 3Z']
]
function kitSymbols(d,i,k){
 const kits=layouts[d.slug][i].map((_,j)=>kitLabel(d,i,j,0).split(' + '))
 const variants=kits[k].filter(name=>!kits.every(other=>other.includes(name)))
 return (variants.length?variants:kits[k]).slice(0,2).map(name=>{
  const symbol=equipmentSymbols.find(([re])=>re.test(name))
  return '<svg viewBox="0 0 48 24"><path fill-rule="evenodd" d="'+symbol[1]+'"/></svg>'
 }).join('')
}
function weaponDetail([name,page,w,h,x,y,width,height]){
 return '<svg class="weaponPhoto" viewBox="0 0 '+width+' '+height+'"><svg width="'+width+'" height="'+height+'" overflow="hidden"><image href="img/'+name+'.webp" x="'+(-x)+'" y="'+(-y)+'" width="'+w+'" height="'+h+'"/></svg></svg>'
}
function figure(s,i,k,thumb=false){
 const model=miniature(s,i,k), view=buildView(s,i,k)
 if(view===true)return model
 const number='<b class="kitNumber">'+(k+1)+'</b>'
 if(thumb)return model+number
 const detail=view?weaponDetail(view):kitSymbols(get(s),i,k)
 return '<span class="buildView"><span class="buildBody">'+model+'</span><span class="buildDetail'+(view?' inset':'')+'" aria-hidden="true">'+number+detail+'</span></span>'
}
function articlePhoto(s,i,k){
 if(s==='death-korps'&&i===3)return ({0:'death-korps-flamer.jpg',2:'death-korps-melta.jpg'})[k]
 const id=communityPhotos[s]?.[i]??(s==='sanctifiers'?0:null)
 return id==null?null:'wc-'+id+'.webp'
}
function framedPhoto(path,[w,h,x,y,width,height],clip){
 const picture='<image href="'+path+'" x="'+(-x)+'" y="'+(-y)+'" width="'+w+'" height="'+h+'"/>'
 // Cover neighboring figures in the viewport. The original photo stays intact.
 const mask=clip?'<path fill="white" stroke="none" fill-rule="evenodd" transform="scale('+(width/100)+' '+(height/100)+')" d="M0 0H100V100H0Z M'+clip+'Z"/>':''
 return '<svg class="photo" style="max-height:'+Math.round(height*1.8)+'px" viewBox="0 0 '+width+' '+height+'" aria-hidden="true"><svg width="'+width+'" height="'+height+'" overflow="hidden">'+picture+mask+'</svg></svg>'
}
function miniature(s,i,k){
 const variant=variantPhotos[s+':'+i+':'+k]
 if(variant)return framedPhoto('img/builds/'+variant.file,variant.frame,variant.clip)
 const photo=photoViews[s+':'+i]
 if(photo){
  const [file,w,x,y,width,height]=photo
  const h=({'extra3':690,'product1':900,'sos0':800})[file]||w
  return framedPhoto('img/models/'+file+'.jpg',[w,h,x,y,width,height])
 }
 const options=models[s][i]
 const name=options[k]||options[0]
 const stem=s==='xv26-stealth-battlesuits'&&i>=6
 if(stem){
  const [j,x,y,w,h,total]=i===6?[15,27.7,30.8,30.6,122.3,181.5]:[13,34.3,41.8,24.4,96.3,165.4]
  return '<svg class="photo" viewBox="0 0 91 '+total+'"><image href="img/models/stem-'+j+'.webp" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/><image href="img/'+name+'.webp" width="91" height="'+total+'"/></svg>'
 }
 return '<img alt="" src="img/'+name+'.webp">'
}
function showFigure(s,i,k,extra=false){
 const d=get(s),o=d.ops[i],photo=photoViews[s+':'+i],p=figurePages[s][i]
 const variant=variantPhotos[s+':'+i+':'+k]
 const more=articlePhoto(s,i,k),view=buildView(s,i,k)
 const body=extra&&more?'<img alt="" src="img/models/'+more+'">':figure(s,i,k)
 const caption=extra?'Warhammer Community':variant?esc(variant.host):photo?tr('Model photograph','模型照片'):p?tr('Team guide · p. ','小队手册 · 第 ')+p+(lang?' 页':''):tr('2024 team guide','2024 年小队手册')
 const base='figure:'+s+':'+i+':'+k
 const controls=(more!=null?button(base+(extra?'':':more'),extra?tr('Miniature','模型'):tr('Article photo','专题照片'),'outline'):'')+
 ((photo||variant)&&!extra?button('groupPhoto:'+s+':'+i+':'+k,tr('Original photo','原图'),'outline'):'')+
 (Array.isArray(view)&&view[1]!==p&&!extra?button('artPage:'+s+':'+view[1],icon('file')+tr('Weapon page','武器来源页'),'outline'):'')+
 (p&&!extra&&!variant?button('artPage:'+s+':'+p,icon('file')+tr('Source page','图片来源页'),'outline'):'')
 const selected=layouts[s][i]?'<div class="figureKit">'+tr('Loadout','武器配置')+' '+(k+1)+' · '+esc(kitLabel(d,i,k,lang))+'</div>':''
 const note=extra?tr('Article photo for reference.','专题照片仅供参考。'):variant?
   tr('Matched by visible weapons. Some models are unpainted or converted. Secondary gear may be out of sight.','按可见武器匹配。部分为未涂装或改造模型，副武器可能未展示。'):view===true?'':view?
   tr('Example miniature. The detail shows selected equipment and may come from a different model in this team.','模型仅供参考。装备特写可能取自小队中使用相同武器的其他模型。'):
   tr('Example miniature. The symbols represent your selection. The model’s weapons may differ.','模型仅供参考。图标示意所选配置，模型上的武器可能不同。')
 popup(short(o),'<div class="figureStage">'+body+'</div>'+selected+'<div class="figureInfo"><span>'+caption+'</span>'+controls+'</div>'+(note?'<p class="muted">'+note+'</p>':''),'gallery')
}
function galleryAction(cmd){
 const [a,s,i,k,extra]=cmd.split(':')
 if(a==='figure')showFigure(s,+i,+k,!!extra)
 else if(a==='groupPhoto'){
  const variant=variantPhotos[s+':'+i+':'+k]
  const path=variant?'img/builds/'+variant.file:'img/models/'+photoViews[s+':'+i][0]+'.jpg'
  popup(short(get(s).ops[i]),'<div class="figureStage"><img alt="" src="'+path+'"></div><div class="figureInfo">'+button('figure:'+s+':'+i+':'+k,tr('Miniature','模型'),'outline')+'</div>','gallery')
 }else if(a==='artPage')nativePage(get(s),+i,null,1,s==='sanctifiers'?1:0)
 else return false
 return true
}
