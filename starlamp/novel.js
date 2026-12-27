// 故事进度与养成存档分开。以原稿事件下标定位，回溯时只保留此前的选择。
const seaNovel=(()=>{
 const book=seaBook[0], parts=book.sections, key='starport.novel.1'
 const find=s=>root.querySelector(s), url=x=>'story/'+x+'.webp'
 const num=n=>('0'+(n+1)).slice(-2), title=n=>num(n)+'　'+parts[n].title
 const btn=(v,t,c='')=>`<button type="button" class="${c}" data-v="${v}">${t}</button>`
 const escape=t=>String(t).replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';')
 const clean=t=>Array.from(String(t||'').replace(/[\x00-\x1f\u202a-\u202e\u2066-\u2069]/g,'').trim()).slice(0,10).join('')
 const sub=t=>escape(t.replaceAll('〔玩家名〕',()=>who())), who=()=>state.name||'旅人'
 let root,state,place,frames,at,timer,auto=false,focus,failed=false
 function load(){
  let d
  try{d=JSON.parse(localStorage.getItem(key))}catch{}
  const ok=p=>p&&Number.isInteger(p.s)&&parts[p.s]&&Number.isInteger(p.i)&&Array.isArray(p.path)
  return {name:clean(d?.name),read:parts.map((_,s)=>!!d?.read?.[s]),cg:parts.map((_,s)=>!!d?.cg?.[s]),
    last:ok(d?.last)?d.last:null,slots:[0,1,2].map(k=>ok(d?.slots?.[k])?d.slots[k]:null),
    speed:[1,1.5,2].includes(d?.speed)?d.speed:1}
 }
 function save(){
  try{localStorage.setItem(key,JSON.stringify(state))}
  catch{if(!failed){failed=true;note('浏览器未能保存进度，请勿关闭此页。')}}
 }
 function note(t){
  const el=document.createElement('div')
  el.className='vnNotice'; el.textContent=t;root.append(el);setTimeout(()=>el.remove(),3500)
 }
 function music(track){
  document.documentElement.dataset.bgm=track
  harborSound.sync()
 }
 // IDs encode chapter-one section and scene, never the author directions.
 const cues={
  11:[['applause',.28,0,1,3.1],['wagon',.65,.64]],12:[['paper',.22]],13:[['paper',.52,0,.86]],
  21:[['wagon',.24,0,.8,3.38]],22:[['anvil',.16,0,1.35]],23:[['breeze',.62]],
  31:[['wagon',.8]],32:[['bellfall',.36,.4,.9]],33:[['bellfall',.63,.65]],
  41:[['gust',.4,0,.55]],42:[['river',.43]],51:[['knock',.78]],52:[['knock',.61,.25,.91]],
  61:[['gust',.26,0,.64]],62:[['anvil',.2,0,.72]],64:[['river',.8]],
  71:[['applause',.66]],72:[['applause',.19,0,.85,3.45]],73:[['river',.58],['paper',.42,.62]]
 }
 function timeline(s,path){
  let scene,art=false,route='',faces={Y:0,D:0,P:0},chosen=[],list=[]
  for(const [i,e] of parts[s].events.entries()){
   const [type,a,b,c,d]=e
   if(type==='s'){scene={loc:a,bg:b,cast:c,light:d,room:e[5]}
    if(scene.room===64)faces.Y=4
    if(scene.room===33)faces={Y:0,D:0,P:0}
    art=false;continue}
   if(type==='c'||type==='r'){art=type==='c';continue}
   if(type==='+'){route='';continue}
   if(type==='t'&&d&&d!==route)continue
   if(type==='t'&&b)faces[b]=c
   list.push({...scene,art,i,e,faces:{...faces},path:chosen.slice()})
   if(type==='?'){
    if(![0,1].includes(path[a]))break
    chosen[a]=path[a];route='AB'[path[a]]
   }
  }
  return list
 }
 function stop(){
  clearTimeout(timer);auto=false
  const b=find('[data-v=auto]');if(b){b.textContent='自动';b.setAttribute('aria-pressed','false')}
 }
 function schedule(){
  clearTimeout(timer)
  if(!auto||document.hidden||!find('.vnText')||find('.vnModal'))return
  const line=frames[at].e[1]
  timer=setTimeout(next,(1800+Array.from(line).length*178)/state.speed)
 }
 function home(){
  stop();harborSound.clearRoom();music('maptheme');place=null
  const pos=state.last,done=state.read.every(Boolean),n=pos?.s||0
  root.innerHTML=`<div class="vnHome">
   <div class="vnHead">${btn('exit',document.querySelector('#cover').hidden?'‹　主城':'‹　航图')}<span>星灯纪行　/　主线剧情</span>${btn('sound','♫　声音')}</div>
   <div class="vnDesk">
    <div class="vnBook"><div class="vnLead">第一篇章　·　海风吹来的地方</div>
     <h1>半张地图</h1><div class="vnSub">第一章　 ───　${state.read.filter(Boolean).length} / 07 节</div>
     <label>我的名字 <input autocomplete="off" maxlength="10" placeholder="旅人" value="${escape(state.name)}"></label>
     ${btn('resume',pos?(pos.end?(done?'重读第一章':'继续阅读'):'继续阅读　'+num(n))+'　›':'开始阅读　›','vnGold')}
    </div>
    <div class="vnIndex"><div class="vnTools">${btn('album','插画　'+state.cg.filter(Boolean).length+'/7')}${btn('cast','人物')}${btn('slots','读档')}</div>
     ${parts.map((p,i)=>btn('part:'+i,`<span>${num(i)}</span>${p.title}<small>${pos&&i===n&&!pos.end?'上次读到':state.read[i]?'已读':'›'}</small>`,pos&&i===n?'vnHere':'')).join('')}
    </div>
   </div></div>`
  find('input').oninput=e=>{state.name=clean(e.target.value);save()}
 }
 function start(s,i=0,path=[],end=false){
  stop();place=s;frames=timeline(s,path)
  at=Math.max(0,frames.findIndex(f=>f.i>=i))
  if(end){at=frames.length-1;finish();return}
  root.innerHTML=`<div class="vnPlay">
   <div class="vnHead">${btn('home','‹　目录')}<span></span>${btn('sound','♫　声音')}</div>
   <div class="vnStage"></div>
   <div class="vnFoot"><div class="vnBar"></div><div class="vnLine" aria-live="polite"></div>
    <div class="vnRow">${[['prev','回退'],['log','回看'],['auto','自动'],['speed',state.speed+'×'],['slots','存读'],['hide','赏图']].map(x=>btn(...x)).join('')}</div>
   </div></div>`
  draw()
 }
 function restore(p){start(p.s,p.i,p.path,p.end)}
 function draw(){
  const f=frames[at], [kind,a,b,c]=f.e, ask=kind==='?', s=place
  const stage=find('.vnStage'),play=find('.vnPlay'),art='cg1'+(s+1),bg=f.art?art:f.bg
  if(ask)stop()
  music(({night:'night',quiet:'quiet',hush:'quiet',dark:'night'})[f.light]||([0,1,2,6].includes(s)?'maptheme':'sea'))
  if(Number(play.dataset.room)!==f.room){
   play.dataset.room=f.room;harborSound.clearRoom()
   for(const cue of cues[f.room]||[])harborSound.environmental(...cue)
  }
  if(f.art)state.cg[s]=true
  state.last={chapter:1,s,i:f.i,path:f.path.slice()};save()
  find('.vnHead span').textContent=num(s)+'　'+f.loc
  const change=play.dataset.bg!==bg||play.dataset.shot!==String(f.room)
  if(change){
   play.dataset.bg=bg;play.dataset.shot=f.room;play.style.setProperty('--back','url("'+url(bg)+'")')
   play.className='vnPlay '+(f.art?'vnArt ':'')+'vnLight'+f.light
   stage.innerHTML=f.art?`<img class="vnCG" alt="${escape(parts[s].art)}" src="${url(art)}"><div class="vnArtTools">${s===6?btn('note','读纸页'):''}${btn('view','放大插画')}</div>`:
    [...f.cast].map(k=>k==='_'?'<div></div>':`<img class="vnActor" data-actor="${k}" alt="${book.cast[k][0]}">`).join('')
   if(!harborSound.reduced())stage.animate([{opacity:.35},{opacity:1}],{duration:360})
   if(f.art&&!['hush','quiet'].includes(f.light))harborSound.cue('spark')
  }
  stage.querySelectorAll('.vnActor').forEach(el=>{
   const k=el.dataset.actor,id=k+f.faces[k]
   if(el.dataset.face!==id){el.dataset.face=id;el.src=url(id);el.alt=book.cast[k][0]+' · '+book.cast[k][1][f.faces[k]]}
   el.classList.toggle('vnDim',!ask&&b&&b!=='M'&&b!==k)
  })
  stage.querySelector('.vnAsk')?.remove()
  const line=find('.vnLine')
  if(ask){
   stage.insertAdjacentHTML('beforeend',`<div class="vnAsk">${btn('pick:0',sub(b))}${btn('pick:1',sub(c))}</div>`)
   line.innerHTML='<div class="vnName">选择回应</div><div class="vnWait">此处可回退，重新选择另一句。</div>'
  }else{
   const name=b==='M'?who():b?book.cast[b][0]:''
   line.innerHTML=`<div class="vnName">${name?escape(name):'◇　'+parts[s].title}</div><button data-v="next" class="vnText${!b?' vnNarr':''}">${sub(a)}<span aria-hidden="true"> ▾</span></button>`
   if(!harborSound.reduced())find('.vnText').animate([{opacity:.2,transform:'translateY(3px)'},{opacity:1}],{duration:160})
  }
  find('.vnBar').style.width=(100*(f.i+1)/parts[s].events.length)+'%'
  find('[data-v=prev]').disabled=at===0
  find('[data-v=auto]').disabled=ask
  for(const n of frames.slice(at+1,at+3)){
   const preload=[n.art?art:n.bg,...(n.art?[]:[...n.cast].filter(k=>k!=='_').map(k=>k+n.faces[k]))]
   preload.forEach(id=>{const img=new Image();img.src=url(id)})
  }
  schedule()
 }
 function finish(){
  const s=place,last=s===parts.length-1
  stop();harborSound.clearRoom();state.read[s]=true;state.last={chapter:1,s,i:frames[at].i,path:frames[at].path,end:true};save()
  root.innerHTML=`<div class="vnEnd" style="--back:url(${url('cg1'+(s+1))})">
   <div class="vnLead">第一章　 /　 ${num(s)}　·　完</div>
   <h1>${parts[s].title}</h1>
   ${btn(last?'home':'part:'+(s+1),last?'返回章节目录':'下一节　'+parts[s+1].title+'　›','vnGold')}
   <div>${btn('resumeLine','回到末句')}${btn('image:'+s,'查看插画')}${last?btn('cast','人物'):btn('home','目录')}</div></div>`
  harborSound.cue('unfold')
 }
 function next(){
  if(!find('.vnText')||find('.vnModal'))return
  if(at+1===frames.length){finish();return}
  if(!auto&&!['hush','quiet'].includes(frames[at].light)&&frames[at].room===frames[at+1].room)harborSound.environmental('paper',.055,0,1.65)
  at++;draw()
 }
 function back(){
  if(find('.vnPlay')&&at>0){stop();at--;draw()}
 }
 function modal(heading,content,cls=''){
  stop();find('.vnModal')?.remove()
  root.firstElementChild.inert=true
  root.insertAdjacentHTML('beforeend',`<div class="vnModal ${cls}" role="dialog" aria-label="${heading}"><div class="vnCard">
   <div class="vnHead">${heading}${btn('dismiss','关闭　×')}</div>${content}</div></div>`)
  find('[data-v=dismiss]').focus({preventScroll:true})
 }
 function dismiss(){find('.vnModal')?.remove();root.firstElementChild.inert=false;root.focus({preventScroll:true})}
 function slots(){
  modal('剧情书签',state.slots.map((p,j)=>`<div class="vnSlot"><div>${num(j)}　${p?escape(parts[p.s].title):'空书签'}<small>${p?'　'+Math.ceil((p.i+1)/parts[p.s].events.length*100)+'%':''}</small></div>${p?btn('load:'+j,'读取'):''}${find('.vnPlay')?btn('mark:'+j,p?'覆盖':'保存'):''}</div>`).join('')+'<p>「继续阅读」自动记住上次停下的位置。</p>')
 }
 function album(){
  modal('插画回廊',`<div class="vnGrid">${parts.map((p,j)=>state.cg[j]?btn('image:'+j,`<img alt="" src="${url('cg1'+(j+1))}">${escape(p.art)}`):`<div>第 ${num(j)} 节<br>阅读后开启</div>`).join('')}</div>`)
 }
 function cast(k='Y',face=0){
  const [name,moods]=book.cast[k]
  modal('人物立绘',`<div class="vnPortrait"><div class="vnTools">${['Y','D','P'].map(x=>btn('cast:'+x,book.cast[x][0],x===k?'vnHere':'')).join('')}</div>
    <button class="vnFull" aria-label="放大立绘" data-v="zoom:${k+face}"><img src="${url(k+face)}" alt="${name} · ${moods[face]}"></button>
    <div class="vnTools">${moods.map((t,i)=>btn('cast:'+k+':'+i,t,i===face?'vnHere':'')).join('')}</div></div>`,'vnWide')
 }
 function picture(id,caption,mode){
  modal(escape(caption),`<button class="vnFull vnPic" data-v="toggle" aria-label="切换原图大小"><img src="${url(id)}" alt="${escape(caption)}"></button>${btn(mode,'‹　返回','vnReturn')}`,'vnWide')
 }
 function history(){
  modal(title(place)+'　·　回看',frames.slice(0,at+1).map(({e:[type,t,k]},i)=>btn('jump:'+i,type==='?'?'◇　重新选择':`<b>${k==='M'?escape(who()):k?book.cast[k][0]:'旁白'}</b>　${sub(t)}`)).join(''),'vnHistory')
  const box=find('.vnCard');box.scrollTop=box.scrollHeight
 }
 function act(code){
  const [v,arg,z]=code.split(':'),j=Number(arg)
  switch(v){
   case 'exit':close();break
   case 'home':home();break
   case 'sound':stop();harborSound.settings();break
   case 'part':start(j);break
   case 'resume':{
    const p=state.last
    if(!p)start(0)
    else if(!p.end)restore(p)
    else start(state.read.every(Boolean)?0:state.read.findIndex(x=>!x))
    break
   }
   case 'resumeLine':start(place,frames[at].i,frames[at].path);break
   case 'next':next();break
   case 'prev':back();break
   case 'pick':{
    const f=frames[at];if(f.e[0]!=='?')return
    const path=f.path.concat(j)
    frames=timeline(place,path);at++;harborSound.cue('select');draw();break
   }
   case 'auto':{
    if(!find('.vnText'))break
    if(auto)stop()
    else{auto=true;const b=find('[data-v=auto]');b.textContent='暂停';b.setAttribute('aria-pressed','true');schedule()}
    break
   }
   case 'speed':state.speed=state.speed===2?1:state.speed+.5;save();find('[data-v=speed]').textContent=state.speed+'×';schedule();break
   case 'hide':stop();find('.vnPlay').classList.toggle('vnClean');break
   case 'log':history();break
   case 'jump':dismiss();at=j;draw();break
   case 'slots':slots();break
   case 'mark':if(state.slots[j]){modal('覆盖第 '+num(j)+' 个书签？',btn('confirm:'+j,'确认覆盖','vnGold')+btn('slots','取消'));break}
   case 'confirm':state.slots[j]={...state.last};save();slots();break
   case 'load':restore(state.slots[j]);break
   case 'album':album();break
   case 'cast':cast(arg,Number(z)||0);break
   case 'view':picture('cg1'+(place+1),parts[place].art,'dismiss');break
   case 'note':{
    const page=parts[6].events.filter(e=>e[0]==='t').map(e=>e[1])
    const rows=['「明年春天，','第二行归我。','「驳回。'].map(prefix=>page.find(t=>t.startsWith(prefix)).split('「')[1].split('」')[0])
    modal('航海日记　·　第三个人的字','<div class="vnLetter">'+rows.map(t=>'<p>'+escape(t)+'</p>').join('')+'</div>')
    harborSound.cue('unfold');break
   }
   case 'image':picture('cg1'+(j+1),parts[j].art,find('.vnEnd')?'dismiss':'album');break
   case 'zoom':picture(arg,book.cast[arg[0]][0]+'　·　'+book.cast[arg[0]][1][+arg[1]],'cast:'+arg[0]+':'+arg[1]);break
   case 'toggle':{
    const p=find('.vnPic')
    if(p.classList.toggle('vnBig')){p.scrollLeft=(p.scrollWidth-p.clientWidth)/2;p.scrollTop=(p.scrollHeight-p.clientHeight)*.33}
    break
   }
   case 'dismiss':dismiss();break
  }
 }
 function keys(e){
  if(document.querySelector('.soundPanel'))return
  e.stopImmediatePropagation()
  if(e.key==='Escape'){
   e.preventDefault()
   if(find('.vnModal'))dismiss()
   else if(find('.vnClean'))act('hide')
   else if(find('.vnHome'))close()
   else home()
   return
  }
  if(e.target.tagName==='INPUT'||e.ctrlKey||e.metaKey||e.altKey||find('.vnModal')||!find('.vnPlay'))return
  if(e.target.closest('button')&&[' ','Enter'].includes(e.key))return
  const code=({' ':'next',Enter:'next',ArrowRight:'next',ArrowLeft:'prev',h:'hide',H:'hide'})[e.key]
  if(code){e.preventDefault();act(find('.vnClean')?'hide':code)}
 }
 function open(){
  if(root)return
  state=load();failed=false;focus=document.activeElement
  document.querySelector('#game').inert=true
  document.documentElement.classList.add('reading')
  root=document.createElement('div');root.id='novel';root.tabIndex=-1
  root.setAttribute('role','dialog');root.setAttribute('aria-label','主线剧情 · 半张地图')
  document.body.append(root);document.addEventListener('keydown',keys,true);document.addEventListener('visibilitychange',schedule)
  root.onclick=e=>{
   const b=e.target.closest('button[data-v]')
   if(find('.vnClean'))act('hide')
   else if(b){if(e.detail)b.blur();act(b.dataset.v)}
   else if(e.target.closest('.vnStage,.vnLine'))next()
   else if(e.target.classList.contains('vnModal'))dismiss()
  }
  home();root.focus()
 }
 function close(){
  stop();harborSound.clearRoom();document.removeEventListener('keydown',keys,true);document.removeEventListener('visibilitychange',schedule)
  document.documentElement.classList.remove('reading');delete document.documentElement.dataset.bgm
  document.querySelector('#game').inert=false;root.remove();root=null;focus?.focus();harborSound.sync()
 }
 return {open}
})()
