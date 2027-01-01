// Cosmetic choices are stored separately per character; previews never modify a save.
const dresses={
 17:{id:'hymn',name:'月下圣咏',title:'MOONLIT HYMN',base:'BELL KEEPER',owner:'守钟人',pool:2,icon:'☾',x:73,y:38,fx:83.5,fy:29,zoom:359,
  line:'今夜，让月光替我敲响第一声钟。',usual:'听，最后一艘船也回港了。'},
 34:{id:'holiday',name:'天使休假日',title:'ANGEL ON HOLIDAY',base:'STARRY DREAMER',owner:'希罗',pool:1,icon:'☀',x:22,y:38,fx:13.3,fy:29,zoom:426,
  line:'今天不排练啦。靠近一点，让海风也入镜吧！',usual:'下一首，唱给星星和你听。'}
}
const inDress=j=>!!dresses[j]&&!!S.heroes[j]?.own&&S.outfits?.[j]===dresses[j].id
function dressFace(j){
 const d=dresses[j]
 return `--pic:url(${d.id}-wide.webp);--fx:${d.fx}%;--fy:${d.fy}%;--side:50%;--zoom:${d.zoom}%`
}
function closetButton(j=XIA){
 const d=dresses[j]
 return `<button class=moonLink data-go="${j===34?'衣装34':'衣装'}" aria-label="${d.owner}时装 · ${d.name}">
 <span class=moonBadge>${d.icon}</span><span><small>${d.owner}　/　时装</small><b>${d.name}</b></span>
 <span class=moonOpen>${inDress(j)?'已穿戴':'试穿'}　›</span></button>`
}
let dressHero=XIA,costumePick='hymn',hymnScreen=null
function openCloset(j=XIA){
 if(game.querySelector('.uiLayer')||!dresses[j])return
 const d=dresses[j]
 dressHero=j;costumePick=d.id
 const list=game.querySelector('#cover:not([hidden]) .crewBook')
 if(list)rosterReturn=list.scrollTop
 const layer=layerOpen('wardrobe '+d.id,d.owner+'时装',`<div class="uiSheet dressRoom">
  <div class=uiTitle><div><small>${houses[element[j]]}　/　${names[j]}</small><strong>时装</strong></div>${uiKey('dismiss','关闭时装','close')}</div>
  <div class=outfitPreview></div>
  <div class=outfitChoices><button data-go="着装预选:default"><div class="closetThumb oldDress"></div>初始装束</button><button data-go="着装预选:${d.id}"><div class="closetThumb newDress"></div>${d.name}</button></div>
  <div class=outfitTry></div>
  <div class=outfitTools></div></div>`)
 layer._done=()=>{if(hymnScreen)closeWide()}
 paintCloset()
}
function paintCloset(){
 const root=game.querySelector('.dressRoom'),j=dressHero,d=dresses[j]
 const special=costumePick===d.id,selected=special===inDress(j),own=S.heroes[j].own
 root.querySelector('.outfitPreview').innerHTML=`<button class="dressPrint ${special?'moon':'usual'}" data-go="横幅欣赏" aria-label="查看完整时装画面">
  <img draggable=false src="${localAsset(special?d.id+'-wide.webp':'crew'+j+'.webp')}" alt="${special?d.name:'初始装束'}">
  <span>${uiIcon('expand')} ${special?'横屏欣赏':'完整立绘'}</span></button>
  <div class=outfitName><small>${special?d.title:d.base}</small><strong>${special?d.name:'初始装束'}</strong></div>`
 root.querySelectorAll('.outfitChoices button').forEach((b,i)=>{
  b.setAttribute('aria-pressed',String(!!i===special))
  b.classList.toggle('wearing',own&&!!i===inDress(j))
 })
 root.querySelector('.outfitTry').innerHTML=`<div class=dressComp><img src="${localAsset(special?d.id+'-host.webp':'lookout'+j+'.webp')}" alt="">主城看板</div>
 <div class=dressComp>${special?dressUnit(j):standardUnit(j)}战斗形象</div>
 <p>「${special?d.line:d.usual}」<small>${own?'免费切换 · 不影响属性':'结识'+d.owner+'后可免费穿戴'}</small></p>`
 root.querySelector('.outfitTools').innerHTML=`<button class=quietBtn data-go="横幅欣赏">${special?'横屏欣赏':'欣赏立绘'}</button>
 <button class=lightBtn data-go="穿戴时装">${!own?'前往'+bannerText[d.pool]:selected?'已穿戴 · 返回':'穿戴时装'}</button>`
}
function standardUnit(j){
 const index=party21Order.indexOf(j)
 return `<span class="actor harborUnit" data-crew="${j}" data-tile="${index}" style="--px:${index%6*20}%;--py:${Math.floor(index/6)*100/3}%"></span>`
}
function dressUnit(j){
 const code=dresses[j].id
 return `<span class="actor harborUnit ${code}Unit" data-crew="${j}" data-tile="${code}" aria-hidden="true"></span>`
}
function wearOutfit(){
 if(!game.querySelector('.dressRoom'))return
 const j=dressHero,d=dresses[j]
 if(!S.heroes[j].own){finishLayer();go('池'+d.pool);return}
 const changed=(costumePick===d.id)!==inDress(j)
 if(changed){
  S.outfits??={};S.outfits[j]=costumePick
  saveTown()
 }
 finishLayer()
 if(!changed)return
 if(lookoutId()===j)game.querySelector('.navigator').outerHTML=hostButton()
 if(game.querySelector('#cover:not([hidden]) .orbitView'))orbitPaint('edit')
 else if(game.querySelector('#cover:not([hidden]) .pool21'))summon()
 else if(game.querySelector('#cover:not([hidden]) .crewBook'))crewLibrary()
 else if(game.querySelector('#cover:not([hidden]) .folioView'))displayPicture()
 else if(game.querySelector('#cover:not([hidden]) .gallery'))album()
 else if(game.querySelector('#cover:not([hidden]) .profilePage'))profilePage()
 const avatar=game.querySelector(':scope>header .face')
 if(avatar&&playerCard().icon===j)avatar.outerHTML=face(j)
 chime();msg(inDress(j)?'已穿戴「'+d.name+'」':'已换回初始装束')
}
function openWide(moon=true,j=dressHero){
 if(hymnScreen||!dresses[j])return
 const d=dresses[j],name=moon?d.name:'初始装束'
 const back=document.activeElement,box=document.createElement('section')
 hymnScreen=box;box._back=back
 box.className='hymnScreen '+d.id+(moon?' wide':' vertical')
 box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label',moon?name+' · 横屏欣赏':name)
 box.innerHTML=`<div class=wideStage>
 <img draggable=false src="${localAsset(moon?d.id+'-wide.webp':'crew'+j+'.webp')}" alt="${d.owner+' · '+name}">
 <div class=wideShade></div><div class=wideMeta><small>${moon?d.title:d.base}</small><strong>${name}</strong></div>
 <button class=wideExit aria-label="返回">×</button>
 <button class=wideClean aria-label="隐藏界面">净览</button>
 ${moon?'<button class=wideFlip aria-label="翻转横屏">转向 ↻</button>':''}
 </div>${moon?'<div class=rotateHint>请横置手机欣赏　·　轻触画面净览</div>':''}`
 document.body.append(box)
 game.inert=true
 box.querySelector('.wideExit').focus({preventScroll:true})
 box.onclick=e=>{
  if(e.target.closest('.wideExit'))return closeWide()
  if(e.target.closest('.wideFlip'))return box.classList.toggle('flipped')
  box.classList.toggle('noTools')
 }
 box.onkeydown=e=>{
  if(e.key==='Tab'){
   const buttons=[...box.querySelectorAll('button')].filter(b=>b.getClientRects().length)
   e.preventDefault();buttons[(buttons.indexOf(document.activeElement)+(e.shiftKey?-1:1)+buttons.length)%buttons.length]?.focus()
  }
 }
}
function closeWide(){
 const prev=hymnScreen?._back
 hymnScreen?.remove();hymnScreen=null;game.inert=false
 if(prev?.isConnected)prev.focus({preventScroll:true})
}
document.addEventListener('keydown',e=>{
 if(!hymnScreen)return
 if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeWide()}
 else if(e.key===' '&&hymnScreen.classList.contains('noTools')){e.preventDefault();hymnScreen.classList.remove('noTools')}
},true)
function wardrobeRoute(n){
 if(n==='衣装'||n==='衣装34'){openCloset(n==='衣装34'?34:XIA);return true}
 if(n==='横幅欣赏'){openWide(costumePick!=='default',dressHero);return true}
 if(n==='时装全图'){openWide(true,current);return true}
 if(n==='穿戴时装'){wearOutfit();return true}
 if(n?.startsWith('着装预选:')&&game.querySelector('.dressRoom')){
  costumePick=n.split(':')[1]==='default'?'default':dresses[dressHero].id;paintCloset();return true
 }
 return false
}