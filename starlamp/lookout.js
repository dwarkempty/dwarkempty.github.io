// Home companions and in-place overlays for the portrait game.
const lookoutLine={
 0:'星图摊好啦。今天想先去哪个岛？',1:'剑已经磨亮了。走吧，趁着顺风！',
 2:'出门前，记得拿一包薄荷糖。',5:'镜子里有两个月亮。你猜哪一个是真的？',
 6:'看见码头那两盏灯了吗？一盏给你，一盏给我。',7:'今晚我来守第一班。你多睡一会儿。',
 8:'如果能把今天存进一支箭里，你想留下哪一刻？',17:'嘘，听。第三声钟响，大家就都回家了。',18:'有你的信！火漆还是热的，快拆开看看。',
 21:'风向变了。站到我身后，别踩到脆冰。',22:'我在地图上画了条近路，正好能赶上日落。',23:'来，跟着我的手。左一步，再转个圈！',
 24:'盾牌借你靠一会儿。还有我在呢。',25:'这阵风够我们多走三海里，帆索就交给我吧。',26:'雨点敲着甲板。来听听，我给它配了和弦。',
 27:'这枚烟花留给你。三、二、一，抬头！',29:'炉火还旺。今天想打件什么趁手的？',
 32:'花铃刚响了两声。要一起听完这支曲子吗？',33:'小鲸捎来一句问候。把耳朵贴近一点。',34:'给你看个魔术。数到三，星星就会落在你手心。',35:'别担心，我掌心的这轮黑日不会烫到你。',
 100:'这颗星指着回家的方向。它一直都在。'
}
const lookoutId=()=>S.lookout??(S.navXia?17:0)
const hostHero=id=>id===100?0:id
const hostTitle=id=>id===0?'夏音璃·领航员':id===100?'领航员 · 星盘':shortHero(id)
const localAsset=file=>typeof offlineFiles==='undefined'?file:offlineFiles[file]
const bust=(id,cls='')=>`<img class="bust ${cls}" decoding=async draggable=false src="${localAsset(inDress(id)?dresses[id].id+'-host.webp':'lookout'+id+'.webp')}" alt="${hostTitle(id)}">`
const treasureIcon=i=>`<i aria-hidden=true class=treasureIcon style="--tx:${i%4*100/3}%;--ty:${Math.floor(i/4)*100/3}%"></i>`
const uiPaths={
 art:'M3 4h18v16H3z M3 16l6-6 5 5 3-3 4 4 M15 8h1',
 home:'M3 11l9-8 9 8 M6 10v11h12V10 M10 21v-7h4v7',
 back:'M15 4l-8 8 8 8',next:'M9 4l8 8-8 8',close:'M5 5l14 14 M19 5L5 19',
 swap:'M3 8h17l-5-5 M21 16H4l5 5',check:'M3 12l6 6 12-12',
 tune:'M4 6h5m4 0h7M4 12h10m4 0h2M4 18h2m4 0h10M9 4h4v4H9zM14 10h4v4h-4zM6 16h4v4H6z',
 sparkle:'M12 2Q13 11 22 12Q13 13 12 22Q11 13 2 12Q11 11 12 2Z M5 3v4m-2-2h4',
 zoom:'M10 6v8 M6 10h8 M16 16l5 5 M18 10a8 8 0 1 0-16 0a8 8 0 1 0 16 0',
 shrink:'M6 10h8 M16 16l5 5 M18 10a8 8 0 1 0-16 0a8 8 0 1 0 16 0',
 expand:'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6',
 eye:'M2 12Q12 -2 22 12Q12 26 2 12Z M15 12a3 3 0 1 0-6 0a3 3 0 1 0 6 0',
 present:'M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9C2 8 6 0 10 5ZM12 9C22 8 18 0 14 5Z',
 stripe:'M5 17l12-12m-2 12L19 13M5 11l5-5'
}
const uiIcon=k=>`<svg class=uiGlyph aria-hidden=true viewBox="0 0 24 24"><path d="${uiPaths[k]}" fill=none stroke=currentColor stroke-width=1.75 stroke-linecap=round stroke-linejoin=round /></svg>`
const uiKey=(cmd,label,icon,cls='')=>`<button class="uiKey ${cls}" data-go="ui:${cmd}" aria-label="${label}" title="${label}">${uiIcon(icon)}</button>`
const uiCmd=(cmd,html,cls='',disabled=false)=>`<button class="${cls}" data-go="ui:${cmd}" ${disabled?'disabled':''}>${html}</button>`
const reducedUI=()=>harborSound.reduced()
function uiMotion(el,frames,ms=240,options={}){
 if(!el?.animate||reducedUI())return
 return el.animate(frames,{duration:ms,easing:'cubic-bezier(.18,.85,.26,1)',...options})
}
function glowBurst(anchor,dense=false){
 if(reducedUI()||!anchor?.isConnected)return
 const r=anchor.getBoundingClientRect(),base=game.getBoundingClientRect()
 const spark=document.createElement('span')
 spark.className='starSpray';spark.setAttribute('aria-hidden','true')
 spark.style.left=(r.left+r.width/2-base.left)+'px';spark.style.top=(r.top+r.height/2-base.top)+'px'
 game.append(spark)
 const count=phoneMode?(dense?8:4):dense?18:9
 for(let i=0;i<count;i++){
  let a=i*Math.PI*2/count,d=(dense?16:8)+i%4*2.3,el=document.createElement('i')
  el.textContent=i%3?'✦':'·';spark.append(el)
  uiMotion(el,[{opacity:0,transform:'scale(.15)'},{opacity:1,offset:.2},{opacity:0,transform:'translate('+Math.cos(a)*d+'cqw,'+Math.sin(a)*d+'cqw) scale(.5) rotate(80deg)'}],510,{delay:(i%4)*21})
 }
 setTimeout(()=>spark.remove(),700)
}
function touchLight(e){
 const b=e.target.closest('button')
 if(!b||b.disabled||reducedUI()||!b.closest('.orbitView,.crewBook,.uiLayer,.store,.navigator'))return
 const dot=document.createElement('i'),r=game.getBoundingClientRect()
 dot.className='touchLight';dot.style.left=e.clientX-r.left+'px';dot.style.top=e.clientY-r.top+'px'
 dot.setAttribute('aria-hidden','true');game.append(dot)
 setTimeout(()=>dot.remove(),430)
}
function saveTown(){
 localStorage.setItem(key,JSON.stringify(S))
 const town=game.querySelector('#townLevel')
 if(town)town.textContent='Lv. '+(12+S.stage)
 const chips=game.querySelectorAll(':scope>header .chip')
 ;['gold','gem','glow'].forEach((v,i)=>{
  let last=chips[i]?.lastChild
  if(last?.nodeType===3)last.nodeValue=currency.count(v)
 })
 game.querySelector('.buyEntry')?.classList.toggle('dot',!S.port.value||!!giftReady())
}
function hostButton(){
 const id=lookoutId()
 return `<button class="navigator greeter" data-go=引路 aria-label="${hostTitle(id)} · 看板切换">${id===0&&!inDress(0)&&S.pose55?pilot55.pose(S.pose55):bust(id)}<span>${uiIcon('swap')}换人</span></button>`
}
function initLookout(){
 if(!Object.hasOwn(lookoutLine,lookoutId()))S.lookout=0
 if(!phoneMode)game.addEventListener('pointerdown',touchLight,{passive:true})
 initGrowthSwipe()
 document.addEventListener('keydown',e=>{
  const box=game.querySelector('.uiLayer')
  if(!box||e.altKey||e.ctrlKey||e.metaKey)return
  if(e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();finishLayer();return}
  if(e.key==='Tab'){
   const list=[...box.querySelectorAll('button:not(:disabled),select')].filter(x=>x.getClientRects().length)
   const first=list[0],last=list.at(-1)
   if(!box.contains(document.activeElement)||document.activeElement===(e.shiftKey?first:last)){
    e.preventDefault();(e.shiftKey?last:first)?.focus()
   }
  }
  if(box.classList.contains('artViewer')&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();viewerNext(e.key==='ArrowRight'?1:-1)
  }
 },true)
}
function layerOpen(cls,title,html){
 const lastFocus=document.activeElement
 const box=document.createElement('section')
 box.setAttribute('role','dialog');box.setAttribute('aria-modal','true')
 box.setAttribute('aria-label',title);box.tabIndex=-1
 box.className='uiLayer '+cls;box.innerHTML=html;box._return=lastFocus
 game.append(box);box.focus({preventScroll:true})
 box.addEventListener('click',e=>{if(e.target===box)finishLayer()})
 return box
}
function finishLayer(){
 let layer=game.querySelector('.uiLayer')
 if(!layer)return
 const active=layer._return
 layer.remove()
 if(active?.isConnected)active.focus({preventScroll:true})
 layer._done?.()
}
let hostSelection=0,hostMood55=0
function openLookout(start=lookoutId()){
 hostSelection=start;hostMood55=S.pose55||0
 const ids=[0,17,100,...crewIds.filter(j=>j!==0&&j!==17)]
 const layer=layerOpen('pickHost','看板切换',`<div class="hostDeck uiSheet">
 <div class=uiTitle><div><small>暮星港　/　主城</small><strong>看板切换</strong></div>${uiKey('dismiss','关闭','close')}</div>
 <div class=hostPreview aria-live=polite></div>
 <div class=hostLabel><b>选择看板</b><span>全员可用 · 不影响编队</span></div>
 <div class=hostGallery>${ids.map(id=>uiCmd('host:'+id,bust(id).replace('<img ','<img loading=lazy ')+'<span>'+hostTitle(id)+'</span>','hostOption')).join('')}</div>
 <div class=hostFoot>${uiCmd('hostBack','取消','quietBtn')}${uiCmd('hostSave','设为看板','lightBtn')}</div></div>`)
 paintHost()
 const grid=layer.querySelector('.hostGallery'),sel=grid.querySelector('.chosen')
 grid.scrollTop=Math.max(0,sel.getBoundingClientRect().top-grid.getBoundingClientRect().top-grid.clientHeight/3)
}
function paintHost(){
 const id=hostSelection,j=hostHero(id),box=game.querySelector('.pickHost')
 const lead=box.querySelector('.hostPreview')
 lead.style.setProperty('--tint',tints[element[j]])
 const next=S.stage>storyMax?['主线航图','查看航图']:S.team.length<5?['编队','去编队']:['出征','继续出征']
 lead.innerHTML=`<div class=hostLight>${id===0&&!inDress(0)&&hostMood55?pilot55.pose(hostMood55):bust(id)}${id===0&&!inDress(0)?uiCmd('pose55',uiIcon('swap')+' '+pilot55.moods[hostMood55],'switch55'):''}</div><div class=hostChat><strong>${hostTitle(id)}</strong><span>${lookoutLine[id]}</span><button data-go="ui:guide:${next[0]}">${next[1]} ›</button></div>`
 for(const b of box.querySelectorAll('.hostOption')){
  const val=+b.dataset.go.split(':')[2]
  b.classList.toggle('chosen',val===id);b.classList.toggle('currentHost',val===lookoutId())
  b.setAttribute('aria-pressed',val===id)
 }
 box.querySelector('.lightBtn').textContent=id===lookoutId()&&(id!==0||hostMood55===(S.pose55||0))?'当前看板 · 返回':'设为看板'
}
function setLookout(id){
 if(!Object.hasOwn(lookoutLine,id))return
 const same=lookoutId()===id
 if(id===0)S.pose55=hostMood55
 S.lookout=id;S.navXia=id===17;saveTown()
 const nav=game.querySelector('.navigator')
 nav.outerHTML=hostButton()
 finishLayer()
 if(!same){glowBurst(game.querySelector('.navigator'),true);harborSound.cue('bell');msg(hostTitle(id)+' 来到主城')}
}


let rosterHouse=-1,rosterReturn=0
function crewLibrary(){
 const ids=sorted(false).filter(j=>rosterHouse<0||element[j]===rosterHouse)
 const owned=showIds.filter(j=>S.heroes[j].own).length
 render('旅伴名册',`<div class=libraryActions>
 <button data-go=像素集>${pixelUnit(0)}<span>像素小队</span></button>
 <button data-go=唤星塔>${currency.icon('tickets')}<span>唤星塔</span></button>
 <button data-go=画廊>${treasureIcon(9)}<span>旅伴画廊</span></button></div>
 <button data-go="衣装34" class="closetShortcut holidayShortcut"><b>☀</b>　时装 · 天使休假日　<span>希罗　›</span></button>
 <button data-go="衣装" class=closetShortcut><b>☾</b>　时装 · 月下圣咏　<span>守钟人　›</span></button><div class=bookTools><strong>已结识 <b>${owned}</b><small> / ${showIds.length}</small></strong>
 ${back('材料','星尘兑换')}${back('试炼入口','星镜试炼')}${back('编队','编队')}</div>
 <div class="bookTabs">${['全部旅伴','上阵中','未结识'].map((t,i)=>`<button class="${filter===i?'selected':''}" aria-pressed="${filter===i}" data-go=筛${i}>${t}</button>`).join('')}</div>
 <div class=houseList>${['全部',...houses].map((t,i)=>`<button style="--clr:${tints[i-1]||'#ffebb3'}" class="${rosterHouse===i-1?'active':''}" aria-pressed="${rosterHouse===i-1}" data-go="ui:element:${i-1}">${i?'<i>✦</i>':''}${t}</button>`).join('')}</div>
 <div class=deck>${ids.map((j,i)=>card(j,'档'+j,'',Math.min(i,8)*23)).join('')}</div>
 ${ids.length?'':`<div class=emptyList>当前筛选下没有旅伴。${uiCmd('element:reset','重置筛选','quietBtn')}</div>`}`,'关','library crewBook')
 const root=game.querySelector('.crewBook')
 for(const [i,el] of [...root.querySelectorAll('.deck .hc')].entries()){
  const j=ids[i]
  el.querySelector('strong').textContent=shortHero(j)
  el.setAttribute('aria-label',names[j]+' · '+quality[j]+' · '+(S.heroes[j].own?'等级 '+S.heroes[j].level:'未结识'))
  const cap=el.querySelector('.cap')
  if(S.heroes[j].own)cap.textContent='Lv.'+S.heroes[j].level
  if(S.team.includes(j))el.insertAdjacentHTML('beforeend','<small class=deployTag>上阵</small>')
  el.style.setProperty('--tint',tints[element[j]])
  el.insertAdjacentHTML('beforeend',`<i class=bookHouse aria-label="${houses[element[j]]}系">✦</i>`)
 }
 root.scrollTop=rosterReturn
}
let viewHero=0,viewZoom=1,viewX=0,viewY=0
function openArtViewer(){
 viewHero=current
 const layer=layerOpen('artViewer','立绘预览',`<div class=fullArt><img alt="" draggable=false></div>
 <div class=viewTop>${uiKey('dismiss','返回养成','back')}<strong></strong>${uiKey('dismiss','关闭','close')}</div>
 <div class=viewBottom>${uiKey('prev','上一位','back')}${uiCmd('zoom',uiIcon('zoom')+'<span>放大</span>','zoomKey')}${uiCmd('hide',uiIcon('expand')+'净览','cleanKey')}${uiKey('next','下一位','next')}</div>`)
 const stage=layer.querySelector('.fullArt')
 let fingers=new Map(),baseDist=0,baseZoom=1,lastTap=0,swipe=false
 const distance=()=>{let [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
 stage.addEventListener('pointerdown',e=>{
  stage.setPointerCapture(e.pointerId)
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY})
  swipe=fingers.size===1&&viewZoom===1
  if(fingers.size===2){baseDist=Math.max(1,distance());baseZoom=viewZoom}
 })
 stage.addEventListener('pointermove',e=>{
  let t=fingers.get(e.pointerId)
  if(!t)return
  const dx=e.clientX-t.x,dy=e.clientY-t.y
  t.x=e.clientX;t.y=e.clientY
  if(fingers.size===2)viewZoom=Math.min(4,Math.max(1,baseZoom*distance()/baseDist))
  else if(viewZoom>1){viewX+=dx;viewY+=dy}
  paintZoom()
 })
 stage.addEventListener('pointerup',e=>{
  let t=fingers.get(e.pointerId)
  fingers.delete(e.pointerId)
  if(!t||fingers.size)return
  let dx=e.clientX-t.startX,dy=e.clientY-t.startY
  if(swipe&&Math.abs(dx)>45&&Math.abs(dx)>1.5*Math.abs(dy))return viewerNext(dx<0?1:-1)
  if(Math.abs(dx)+Math.abs(dy)<9){
   if(layer.classList.contains('clean'))layer.classList.remove('clean')
   else if(performance.now()-lastTap<320){toggleZoom();lastTap=0;return}
   lastTap=performance.now()
  }
 })
 stage.addEventListener('pointercancel',e=>fingers.delete(e.pointerId))
 stage.addEventListener('wheel',e=>{e.preventDefault();viewZoom=Math.max(1,Math.min(4,viewZoom*(e.deltaY>0 ? .85 : 1.18)));paintZoom()},{passive:false})
 showViewHero()
}
function showViewHero(){
 const box=game.querySelector('.artViewer'),img=box.querySelector('img')
 viewZoom=1;viewX=viewY=0
 img.src=localAsset(portraitFile(viewHero))
 img.alt=names[viewHero]+'立绘'
 box.querySelector('.viewTop strong').textContent=names[viewHero]
 box.querySelector('.fullArt').style.setProperty('--hero-art','url("'+img.src+'")')
 paintZoom()
 uiMotion(img,[{opacity:.32},{opacity:1}])
}
function viewerNext(dir){
 const ids=sorted(true)
 viewHero=ids[(ids.indexOf(viewHero)+ids.length+dir)%ids.length]
 showViewHero()
}
function toggleZoom(){viewZoom=viewZoom>1?1:2;paintZoom()}
function paintZoom(){
 let box=game.querySelector('.artViewer')
 if(!box)return
 const el=box.querySelector('.fullArt img')
 const maxX=Math.max(0,(el.clientWidth*viewZoom-box.clientWidth)/2)
 const maxY=Math.max(0,(el.clientHeight*viewZoom-box.clientHeight)/2)
 viewX=Math.min(maxX,Math.max(-maxX,viewX));viewY=Math.min(maxY,Math.max(-maxY,viewY))
 el.style.transform='translate('+viewX+'px,'+viewY+'px) scale('+viewZoom+')'
 const key=box.querySelector('.zoomKey'),state=viewZoom>1?'还原':'放大'
 if(key.textContent!==state)key.innerHTML=uiIcon(viewZoom>1?'shrink':'zoom')+state
}
function lookoutRoute(n){
 if(n==='关'&&game.querySelector('.uiLayer')){finishLayer();return true}
 if(n==='引路'){openLookout();return true}
 if(n==='赏图'&&game.querySelector('#cover:not([hidden]) .orbitView')){openArtViewer();return true}
 if(!n?.startsWith('ui:'))return false
 const [,cmd,x,y]=n.split(':'),id=Number(x)
 switch(cmd){
 case 'dismiss':case 'hostBack':finishLayer();break
 case 'host':hostSelection=id;paintHost();break
 case 'pose55':hostMood55=(hostMood55+1)%pilot55.moods.length;paintHost();break
 case 'hostSave':setLookout(hostSelection);break
 case 'guide':finishLayer();go(x);break
 case 'assign':openLookout(current);break
 case 'element':
  if(x==='reset'){filter=0;rosterHouse=-1}else rosterHouse=id
  rosterReturn=0;crewLibrary();break
 case 'view':if(inDress(current))openWide(true,current);else openArtViewer();break
 case 'prev':case 'next':viewerNext(cmd==='next'?1:-1);break
 case 'zoom':toggleZoom();break
 case 'hide':game.querySelector('.artViewer').classList.add('clean');break
 default:if(cmd.startsWith('shop'))provisionRoute(cmd,x,y);else studioRoute(cmd,x,y)
 }
 return true
}

