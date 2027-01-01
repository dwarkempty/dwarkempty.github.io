// New summon director. Only receives rolls which have already been paid and saved.
const lanternShow=(()=>{
 const tint={SR:'#83cdff',SSR:'#dda1ff',UR:'#ffd182'}
 const load=file=>new Promise((resolve,reject)=>{
  const img=new Image()
  img.onload=()=>resolve(img)
  img.onerror=()=>reject(new Error('无法加载 '+file))
  img.src=localAsset(file==='crew17'?portraitFile(17):file+'.webp')
 })
 const baseFiles=['vortex','harbor','arch','turn0','turn1','turn2']
 let active,backdrop
 function assets(){
  return backdrop??=Promise.all(baseFiles.map(a=>load('wish-'+a))).then(row=>Object.fromEntries(baseFiles.map((k,i)=>[k,row[i]])))
 }
 function stop(){
  if(!active)return
  cancelAnimationFrame(active.raf)
  harborSound.clearRoom()
  if(phoneMode&&active.canvas){active.canvas.width=active.canvas.height=1}
  active=null
 }
 function action(n){
  if(n==='映灯'||n==='试映'||n==='重温'){
   const j=n==='映灯'?featured[S.banner]:XIA
   start([{j}],true,false,{short:n!=='映灯',back:n==='重温'?'养成':null})
   return true
  }
  if(n==='重映星灯'&&lastLoot.length){start(lastLoot,false,true);return true}
  if(!active)return false
  const s=active
  if(n==='关'||n==='收灯'){
   stop()
   if(s.back)go(s.back)
   else if(s.preview)summon()
   else results(s.items.length>1)
   return true
  }
  if(n==='快进星灯'){
   if(!s.ready)s.seek=true
   else if(!s.shown)reveal(s,true)
   else if(s.index<s.items.length-1)next(s)
   else action('收灯')
  }else if(n==='下一灯'&&s.shown)next(s)
  else if(n==='再映'&&s.shown)show(s.items,s.preview,s.replay,s.index,s.back,s.short)
  else if(n==='观灯'&&s.shown){
   const clear=s.scene.classList.toggle('clean')
   s.scene.querySelector('.summonArt').setAttribute('aria-label',clear?'显示旅伴信息':'隐藏旅伴信息')
  }
  return true
 }
 function next(s){
  if(s.index+1<s.items.length)show(s.items,s.preview,s.replay,s.index+1,s.back,false)
  else action('收灯')
 }
 function start(items,preview=false,replay=false,{short=false,back=null}={}){
  if(!items.length)return
  show(items,preview,replay,0,back,short)
 }
 function reveal(s,direct=false){
  if(s.shown||s!==active)return
  s.shown=true
  s.scene.classList.add('arrived')
  s.scene.querySelector('.summonInfo').hidden=false
  s.scene.querySelector('.summonArt').hidden=false
  s.scene.querySelector('.toFace').hidden=true
  const close=s.scene.querySelector('.dismissFilm')
  close.textContent=s.preview?'退出':s.index+1===s.items.length?'查看结果':'全部揭晓'
  if(!s.silent&&!S.quietBell)harborSound.cue('spark')
  if(direct){
   cancelAnimationFrame(s.raf);harborSound.clearRoom()
   s.scene.classList.add('fastCard')
   s.canvas.hidden=true
   if(phoneMode){s.canvas.width=s.canvas.height=1;s.director=null;s.img=null}
  }
  if(document.activeElement===close)s.scene.querySelector('.continueWish').focus({preventScroll:true})
 }
 function sounds(s,t){
  const cues=s.cues
  while(cues.length&&cues[0][0]<=t){
   const [at,id,v,rate]=cues.shift()
   if(t-at<.32&&!s.silent&&!(id==='toll'&&S.quietBell))harborSound.environmental(id,v,0,rate)
  }
 }
 function show(items,preview,replay,index,back,short){
  stop()
  const lead=items[index],j=lead.j,keeper=j===XIA
  const one=items.length===1,more=index+1<items.length,grade=quality[j]
  const colors=items.map(x=>tint[quality[x.j]])
  const high=items.some(x=>quality[x.j]==='UR')?'UR':items.some(x=>quality[x.j]==='SSR')?'SSR':'SR'
  const intro=index||short?0:3.54,arrivalAt=intro+(keeper?5.82:0)
  const reduced=harborSound.reduced()
  const title=preview?'演出预览':replay?'演出回放':lead.fresh?'初次相遇':'故友重逢'
  const c=document.getElementById('cover');c.hidden=false
  const end=preview?'返回':more?'下一位':'查看结果'
  const lines=keeper?'':tales[j]
  const row=items.map((e,i)=>`<i class="${i===index?'present':i<index?'past':'future'}" style="--ray:${tint[quality[e.j]]}"></i>`).join('')
  c.innerHTML=`<section class="starlit voyageFilm ${grade} ${keeper?'specialKeeper':''}" role=dialog aria-label="唤星 · ${title}" style="--glint:${tint[grade]};--hero:url(${portraitFile(j)})">
   <div class=unveiled></div><canvas class=lightFilm aria-hidden=true></canvas>
   <header class=filmControls><span>${one?(preview?'预览 · 不消耗资源':replay?'演出回放':'唤星塔'):'逐星　'+String(index+1).padStart(2,'0')+' / '+items.length}</span>
   <button data-go=收灯 class=dismissFilm>${preview?'退出':one?'跳过':'跳过全部'}  〉</button></header>
   <button class=toFace data-go=快进星灯 aria-label="直接揭晓"><span>${index||short?'轻触揭晓':'轻触直接揭晓'}</span></button>
   <button class=summonArt hidden data-go=观灯 aria-label="隐藏旅伴信息"></button>
   <div class=summonInfo hidden aria-live=polite>
    <div class=wishLine><b>${grade}</b><span>${houses[element[j]]}　·　${jobs[j]}</span></div>
    <div class=wishName>${names[j]}</div>
    <div class=wishTag>${title}${!preview&&!lead.fresh?'　/　同名本体 +1':''}${lead.secured?'　✦　限定必得':lead.hard?'　✦　UR 保底':''}</div>
    ${lines?'<p>'+lines+'</p>':''}
    ${one?'':`<div class=wishPositions>${row}</div>`}
    <div class=filmFoot><button class=replayWish data-go=再映>↻　重播</button><button data-go=下一灯 class=continueWish>${end}　›</button></div>
   </div></section>`
  const scene=c.firstElementChild,canvas=scene.querySelector('.lightFilm')
  const s=active={items,preview,replay,index,short,back,scene,canvas,keeper,colors,high,intro,arrivalAt,accent:tint[grade],ready:false,shown:false,seek:false,raf:0,cues:[],silent:reduced}
  const close=scene.querySelector('.dismissFilm')
  close.focus({preventScroll:true})
  if(reduced){s.ready=true;reveal(s,true);return}
  if(intro)s.cues.push([0,'starwash',.85,1],[2.65,'prism',.36,high==='UR' ? .9 : 1.18])
  if(keeper)s.cues.push([intro+.10,'toll',.90,.86],[intro+1.79,'toll',.95,.95],[intro+4.26,'toll',1.06,.8])
  if(index&&!keeper)s.cues.push([0,'prism',.22,1.27])
  const ctx=canvas.getContext('2d',{alpha:false})
  if(!ctx){s.ready=true;reveal(s,true);return}
  const width=Math.min(phoneMode?560:880,Math.max(420,Math.round(scene.clientWidth*devicePixelRatio)))
  canvas.width=width;canvas.height=width*2
  Promise.all([assets(),load('crew'+j)]).then(([art,img])=>{
   if(active!==s)return
   s.ready=true;s.img=img;s.director=wishRenderer(ctx,art)
   if(s.seek){reveal(s,true);return}
   let last,elapsed=0
   function tick(now){
    if(active!==s)return
    if(!scene.isConnected){stop();return}
    if(document.hidden){last=undefined;s.raf=requestAnimationFrame(tick);return}
    if(phoneMode&&last!==undefined&&now-last<30){s.raf=requestAnimationFrame(tick);return}
    elapsed+=last===undefined?0:Math.min(.125,Math.max(0,(now-last)/1000))
    last=now
    if(s.keeper&&elapsed>=s.intro+2.33)scene.classList.add('listening')
    sounds(s,elapsed)
    try{s.director.draw(s,elapsed)}catch(err){console.error(err);reveal(s,true);return}
    if(elapsed>=arrivalAt+((intro||keeper) ? .43 : .25))reveal(s)
    if(elapsed>=arrivalAt+1.45){
     canvas.classList.add('dissolve')
     if(phoneMode)setTimeout(()=>{canvas.width=canvas.height=1;s.director=null;s.img=null},650)
     return
    }
    s.raf=requestAnimationFrame(tick)
   }
   s.raf=requestAnimationFrame(tick)
  }).catch(err=>{if(s!==active)return;console.warn(err);backdrop=null;s.ready=true;reveal(s,true)})
 }
 return {action,start}
})()

