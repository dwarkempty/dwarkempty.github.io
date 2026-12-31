// One owned character, one saved cosmetic choice. Preview never writes the save.
const isHymn=(j=XIA)=>j===XIA&&!!S.heroes[XIA]?.own&&S.outfits?.[XIA]==='hymn'
const hymnFace=()=>`--pic:url(hymn-wide.webp);--fx:83.5%;--fy:29%;--side:50%;--zoom:359%`
function closetButton(){
 return `<button class=moonLink data-go="衣装" aria-label="守钟人时装 · 月下圣咏">
 <span class=moonBadge>☾</span><span><small>守钟人　/　时装</small><b>月下圣咏</b></span>
 <span class=moonOpen>${isHymn()?'已穿戴':'试穿'}　›</span></button>`
}
let costumePick='hymn',hymnScreen=null
function openCloset(){
 if(game.querySelector('.uiLayer'))return
 costumePick='hymn'
 const list=game.querySelector('#cover:not([hidden]) .crewBook')
 if(list)rosterReturn=list.scrollTop
 const layer=layerOpen('wardrobe','守钟人时装',`<div class="uiSheet dressRoom">
  <div class=uiTitle><div><small>霜月　/　夏音璃 · 守钟人</small><strong>时装</strong></div>${uiKey('dismiss','关闭时装','close')}</div>
  <div class=outfitPreview></div>
  <div class=outfitChoices><button data-go="着装预选:default"><div class="closetThumb oldDress"></div>初始装束</button><button data-go="着装预选:hymn"><div class="closetThumb newDress"></div>月下圣咏</button></div>
  <div class=outfitTry></div>
  <div class=outfitTools></div></div>`)
 layer._done=()=>{if(hymnScreen)closeWide()}
 paintCloset()
}
function paintCloset(){
 const root=game.querySelector('.dressRoom')
 const moon=costumePick==='hymn',selected=moon===isHymn(),own=S.heroes[XIA].own
 root.querySelector('.outfitPreview').innerHTML=`<button class="dressPrint ${moon?'moon':'usual'}" data-go="横幅欣赏" aria-label="查看完整时装画面">
  <img draggable=false src="${localAsset(moon?'hymn-wide.webp':'crew17.webp')}" alt="${moon?'月下圣咏':'初始装束'}">
  <span>${uiIcon('expand')} ${moon?'横屏欣赏':'完整立绘'}</span></button>
  <div class=outfitName><small>${moon?'MOONLIT  HYMN':'BELL  KEEPER'}</small><strong>${moon?'月下圣咏':'初始装束'}</strong></div>`
 root.querySelectorAll('.outfitChoices button').forEach((b,i)=>{
  b.setAttribute('aria-pressed',String(!!i===moon))
  b.classList.toggle('wearing',own&&!!i===isHymn())
 })
 root.querySelector('.outfitTry').innerHTML=`<div class=dressComp><img src="${localAsset(moon?'hymn-host.webp':'lookout17.webp')}" alt="">主城看板</div>
 <div class=dressComp>${moon?hymnUnit():standardKeeper()}战斗形象</div>
 <p>${moon?'「今夜，让月光替我敲响第一声钟。」':'「听，最后一艘船也回港了。」'}<small>${own?'免费切换 · 不影响属性':'结识守钟人后可免费穿戴'}</small></p>`
 root.querySelector('.outfitTools').innerHTML=`<button class=quietBtn data-go="横幅欣赏">${moon?'横屏欣赏':'欣赏立绘'}</button>
 <button class=lightBtn data-go="穿戴时装">${!own?'前往守钟人池':selected?'已穿戴 · 返回':'穿戴时装'}</button>`
}
function standardKeeper(){
 const index=party21Order.indexOf(XIA)
 return `<span class="actor harborUnit" data-crew="17" data-tile="${index}" style="--px:${index%6*20}%;--py:${Math.floor(index/6)*100/3}%"></span>`
}
function hymnUnit(){
 return '<span class="actor harborUnit hymnUnit" data-crew="17" data-tile="hymn" aria-hidden="true"></span>'
}
function wearOutfit(){
 if(!game.querySelector('.dressRoom'))return
 if(!S.heroes[XIA].own){finishLayer();go('池2');return}
 const changed=(costumePick==='hymn')!==isHymn()
 if(changed){
  S.outfits??={};S.outfits[XIA]=costumePick
  saveTown()
 }
 finishLayer()
 if(!changed)return
 if(lookoutId()===XIA)game.querySelector('.navigator').outerHTML=hostButton()
 if(game.querySelector('#cover:not([hidden]) .orbitView'))orbitPaint('edit')
 else if(game.querySelector('#cover:not([hidden]) .pool21'))summon()
 else if(game.querySelector('#cover:not([hidden]) .crewBook'))crewLibrary()
 else if(game.querySelector('#cover:not([hidden]) .folioView'))displayPicture()
 else if(game.querySelector('#cover:not([hidden]) .gallery'))album()
 chime();msg(costumePick==='hymn'?'已穿戴「月下圣咏」':'已换回初始装束')
}
function openWide(moon=true){
 if(hymnScreen)return
 // Move outside the portrait game container so a real landscape phone uses the entire viewport.
 const back=document.activeElement,box=document.createElement('section')
 hymnScreen=box;box._back=back
 box.className='hymnScreen '+(moon?'wide':'vertical')
 box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label',moon?'月下圣咏 · 横屏欣赏':'初始装束')
 box.innerHTML=`<div class=wideStage>
 <img draggable=false src="${localAsset(moon?'hymn-wide.webp':'crew17.webp')}" alt="${moon?'夏音璃 · 月下圣咏':'夏音璃 · 守钟人'}">
 <div class=wideShade></div><div class=wideMeta><small>${moon?'MOONLIT HYMN':'BELL KEEPER'}</small><strong>${moon?'月下圣咏':'初始装束'}</strong></div>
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
 if(n==='衣装'){openCloset();return true}
 if(n==='横幅欣赏'){openWide(costumePick==='hymn');return true}
 if(n==='圣咏全图'){openWide(true);return true}
 if(n==='穿戴时装'){wearOutfit();return true}
 if(n?.startsWith('着装预选:')&&game.querySelector('.dressRoom')){
  costumePick=n.split(':')[1]==='default'?'default':'hymn';paintCloset();return true
 }
 return false
}

