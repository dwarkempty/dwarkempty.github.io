// 故事进度与养成存档分开。以原稿事件下标定位，回溯时只保留此前的选择。
const seaNovel=(()=>{
 const key='starport.novel.1', chars=Object.assign({},...seaBook.map(t=>t.cast))
 const portraits=Object.keys(seaLayers)
 const initialFaces=()=>Object.fromEntries(portraits.map(k=>[k,0]))
 let book,parts,chapter,progress
 const label=n=>'第'+'一二三四'[n-1]+'章'
 const artFor=s=>'cg'+chapter+(s+1)
 function select(n){
  chapter=n;book=seaBook[n-1];parts=book.sections;state.selected=n;progress=state.books[n-1]
 }
 const allArt=new Map()
 function cache(id){
  if(!allArt.has(id)){
   const img=new Image();img.src=url(id)
   const job=img.decode().then(()=>true).catch(()=>{allArt.delete(id);return false})
   allArt.set(id,job)
  }
  return allArt.get(id)
 }
 // Pose and eye anchors are constant. Only the little face atlas changes frame.
 function rig(k,mood=0,bare=false){
  const [w,h,x,y,d,ex,ey,space,cut]=seaLayers[k]
  const base=k==='Y'&&bare?'Y-hair':k+'-body'
  const css='--ratio:'+w+'/'+h+';--ax:'+(-100*ex/w)+'%;--ay:'+(-100*ey/h)+'%;--iw:'+(w/h)+';--body:'+(100*cut/h)+'%;--eyegap:'+(h/space)+';--mood:'+mood+';--x:'+(100*x/w)+'%;--y:'+(100*y/h)+'%;--sw:'+(100*d/w)+'%;--sh:'+(100*d/h)+'%;--delay:'+(-1.1*portraits.indexOf(k))+'s;'
  return '<span class="vnRig" role="img" aria-label="'+chars[k][0]+' · '+chars[k][1][mood]+'" data-who="'+k+'" data-mood="'+mood+'" data-base="'+base+'" style="'+css+'">'+
   '<img alt="" class="vnUpper" src="'+url(base)+'"><img alt="" class="vnLower" src="'+url(k+'-lower')+'">'+
   '<span class="vnPatch" style="background-image:url('+url(k+'-faces')+')"></span></span>'
 }
 function prepareRig(node){
  const k=node.dataset.who
  Promise.all([node.dataset.base,k+'-faces',k+'-lower'].map(cache)).then(ok=>{
   if(!node.isConnected)return
   if(ok.every(Boolean))node.classList.add('vnReady')
   else node.setAttribute('aria-label','立绘加载失败')
  })
 }
 function setMood(node,k,mood){
  if(+node.dataset.mood===mood)return
  node.dataset.mood=mood;node.style.setProperty('--mood',mood)
  node.setAttribute('aria-label',chars[k][0]+' · '+chars[k][1][mood])
 }
 const find=s=>root.querySelector(s), url=x=>'story/'+x+'.webp'
 const num=n=>('0'+(n+1)).slice(-2), title=n=>num(n)+'　'+parts[n].title
 const btn=(v,t,c='')=>`<button type="button" class="${c}" data-v="${v}">${t}</button>`
 const escape=t=>String(t).replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';')
 const clean=t=>Array.from(String(t||'').replace(/[\x00-\x1f\u202a-\u202e\u2066-\u2069]/g,'').trim()).slice(0,10).join('')
 const sub=t=>escape(t.replaceAll('〔玩家名〕',()=>who())), who=()=>state.name||'领航员'
 let root,state,place,frames,at,timer,auto=false,focus,failed=false
 function load(){
  let d
  try{d=JSON.parse(localStorage.getItem(key))}catch{}
  const valid=p=>{
   const c=p?.chapter??1,section=seaBook[c-1]?.sections[p?.s]
   if(!Number.isInteger(c)||!Number.isInteger(p?.s)||!section||!Number.isInteger(p.i)||!section.events[p.i]||!Array.isArray(p.path))return null
   return {chapter:c,s:p.s,i:p.i,path:p.path.filter(t=>t===0||t===1),...(p.end?{end:true}:{})}
  }
  const last=valid(d?.last)
  const books=seaBook.map((b,i)=>{
   const src=d?.books?.[i]||(i===0?d:null)
   const cursor=valid(src?.last)
   return {read:b.sections.map((_,s)=>!!src?.read?.[s]), cg:b.sections.map((_,s)=>!!src?.cg?.[s]),last:cursor?.chapter===i+1?cursor:null}
  })
  const selected=Number.isInteger(d?.selected)&&seaBook[d.selected-1]?d.selected:(last?.chapter||1)
  return {version:2,selected,books,last,name:clean(d?.name),slots:[0,1,2].map(k=>valid(d?.slots?.[k])),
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
 // Room cues are separate from the unmodified source event indices.
 const cues={
  11:[['applause',.28,0,1,3.1],['wagon',.65,.64]],12:[['paper',.22]],13:[['paper',.52,0,.86]],
  21:[['wagon',.24,0,.8,3.38]],22:[['anvil',.16,0,1.35]],23:[['breeze',.62]],
  31:[['wagon',.8]],32:[['bellfall',.36,.4,.9]],33:[['bellfall',.63,.65]],
  41:[['gust',.4,0,.55]],42:[['river',.43]],51:[['knock',.78]],52:[['knock',.61,.25,.91]],
  61:[['gust',.26,0,.64]],62:[['anvil',.2,0,.72]],64:[['river',.8]],
  71:[['applause',.66]],72:[['applause',.19,0,.85,3.45]],73:[['river',.58],['paper',.42,.62]],
  211:[['breeze',.36]],214:[['river',.42]],212:[['paper',.41]],213:[['river',.55]],
  221:[['bellfall',.26,.3,1.25]],224:[['bellfall',.23,.1,.83]],225:[['gust',.16,0,.75]],
  222:[['bellfall',.33,.1,1.15]],223:[['river',.5]],231:[['river',.2]],232:[['breeze',.47]],
  241:[['gust',.35,0,.61],['river',.45,.35]],242:[['breeze',.4]],251:[['river',.36]],
  252:[['river',.41]],253:[['river',.27,.5]],261:[['breeze',.51]],262:[['paper',.43,.21]],
  271:[['river',.41]],272:[['paper',.33]],273:[['bellfall',.33]],274:[['river',.62],['gust',.34,.4,.75]],
  311:[['poles',.72],['river',.28,.1]],312:[['breeze',.49]],313:[['river',.45]],
  321:[['poles',.32,.1,.87]],322:[['paper',.42]],323:[['river',.58]],
  331:[['breeze',.27]],332:[['paper',.34]],333:[['breeze',.42]],
  341:[['tilerain',.91]],342:[['river',.7]],343:[['gust',.21,0,.72]],
  351:[['river',.56]],353:[['breeze',.28]],352:[['river',.54]],354:[['river',.43],['poles',.3,.6]],
  361:[['saw',.56]],362:[['saw',.43,0,1,2.9]],364:[['breeze',.32]],363:[['river',.42]],
  365:[['breeze',.53]],366:[['river',.33,0,.86]],
  371:[['paper',.41]],373:[['paper',.5,0,.88]],372:[['breeze',.43]],
  374:[['river',.39]],375:[['paper',.33]],376:[['breeze',.22]]
 }
 const thirdCues={'1:44':['whistle',.18,0,.85],'1:49':['whistle',.24],'5:43':['applause',.19],'6:33':['whistle',.26],'6:38':['river',.54]}
 function score(f,s){
  const light={night:'night',quiet:'quiet',hush:'quiet',dark:'night'}[f.light]
  if(light)return light
  if(chapter===3)return [341,342,343,351,353,352].includes(f.room)?'sea':'ferry'
  if(chapter===2)return [211,214,231,232,261,273,274].includes(f.room)?'maptheme':'sea'
  return [0,1,2,6].includes(s)?'maptheme':'sea'
 }
 function timeline(s,path){
  let scene,art=false,route='',faces=initialFaces(),chosen=[],list=[]
  for(const [i,e] of parts[s].events.entries()){
   const cut=parts[s].cuts?.[i]
   if(cut){const [loc,bg,cast,light,room]=cut;scene={loc,bg,cast,light,room}}
   const [type,a,b,c,d]=e
   if(type==='s'){scene={loc:a,bg:b,cast:c,light:d,room:e[5]}
    if(scene.room===64)faces.Y=4
    if(scene.room===33)faces=initialFaces()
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
  stop();harborSound.clearRoom();music(chapter===3?'ferry':'maptheme');place=null
  const pos=progress.last,done=progress.read.every(Boolean),n=pos?.s??0
  root.setAttribute('aria-label','主线剧情 · '+book.title)
  const resume=pos&&!pos.end?'继续阅读　'+num(n):done?'重读本章':pos?'继续阅读':'开始阅读'
  root.innerHTML=`<div class="vnHome" data-chapter="${chapter}">
   <div class="vnHead">${btn('exit',document.querySelector('#cover').hidden?'‹　主城':'‹　航图')}<span>星灯纪行　/　主线剧情</span>${btn('sound','♫　声音')}</div>
   <div class="vnDesk">
    <div class="vnBook"><div class="vnLead">第一篇章　·　海风吹来的地方</div>
     <h1>${book.title}</h1><div class="vnSub">${label(chapter)}　 ───　${progress.read.filter(Boolean).length} / 07 节</div>
     <label>我的名字 <input autocomplete="off" maxlength="10" placeholder="领航员" value="${escape(state.name)}"></label>
     ${btn('resume',resume+'　›','vnGold')}
    </div>
    <div class="vnIndex"><div class="vnBooks">${seaBook.map((b,j)=>btn('chapter:'+(j+1),'<small>'+label(j+1)+'</small>'+b.title,chapter===j+1?'vnHere':'')).join('')}</div><div class="vnTools">${btn('album','插画　'+progress.cg.filter(Boolean).length+'/7')}${btn('cast','人物')}${btn('slots','读档')}</div>
     ${parts.map((p,i)=>btn('part:'+i,`<span>${num(i)}</span>${p.title}<small>${pos&&i===n&&!pos.end?'上次读到':progress.read[i]?'已读':'›'}</small>`,pos&&i===n?'vnHere':'')).join('')}
    </div>
   </div></div>`
  find('.vnBooks .vnHere').setAttribute('aria-current','page')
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
 function restore(p){select(p.chapter||1);start(p.s,p.i,p.path,p.end)}
 function draw(){
  const f=frames[at], [kind,a,b,c]=f.e, ask=kind==='?', s=place
  const stage=find('.vnStage'),play=find('.vnPlay'),art=artFor(s),bg=f.art?art:f.bg
  if(ask)stop()
  music(score(f,s))
  if(Number(play.dataset.room)!==f.room){
   play.dataset.room=f.room;harborSound.clearRoom()
   for(const cue of cues[f.room]||[])harborSound.environmental(...cue)
  }
  const cue=chapter===3&&thirdCues[s+':'+f.i]
  if(cue)harborSound.environmental(...cue)
  if(f.art)progress.cg[s]=true
  state.last=progress.last={chapter,s,i:f.i,path:f.path.slice()};save()
  find('.vnHead span').textContent=chapter+' · '+num(s)+'　'+f.loc
  const change=play.dataset.bg!==bg||play.dataset.shot!==String(f.room)
  if(change){
   play.dataset.bg=bg;play.dataset.shot=f.room;play.style.setProperty('--back','url("'+url(bg)+'")')
   play.className='vnPlay '+(f.art?'vnArt ':'')+'vnLight'+f.light
   if(!f.art&&!f.cast)play.classList.add('vnDetail')
   stage.innerHTML=f.art?`<img class="vnCG" alt="${escape(parts[s].art)}" src="${url(art)}"><div class="vnArtTools">${chapter===1&&s===6?btn('note','读纸页'):''}${btn('view','放大插画')}</div>`:
    [...f.cast].map((k,j)=>k==='_'?'':'<div class="vnActor" data-actor="'+k+'" data-lane="'+(f.cast.length===1?'center':j===0?'left':'right')+'">'+rig(k,f.faces[k],f.room===261||f.room===262)+'</div>').join('')
   stage.dataset.pair=f.cast.length===2&&!f.cast.includes('_')?'yes':'no'
   stage.querySelectorAll('.vnRig').forEach(prepareRig)
   if(!harborSound.reduced())stage.animate([{opacity:.35},{opacity:1}],{duration:360})
   if(f.art&&!['hush','quiet'].includes(f.light))harborSound.cue('spark')
  }
  stage.querySelectorAll('.vnActor').forEach(el=>{
   const k=el.dataset.actor
   el.dataset.face=k+f.faces[k];setMood(el.firstElementChild,k,f.faces[k])
   el.classList.toggle('vnDim',!ask&&b&&b!=='M'&&b!==k)
  })
  const foot=find('.vnFoot')
  const speaking=!ask&&b&&b!=='M'?b:''
  const head=foot.querySelector('.vnVoice')
  if(head?.dataset.voice!==(speaking||undefined)||head&&head.dataset.room!==String(f.room)){
   head?.remove()
   if(speaking){
    foot.insertAdjacentHTML('afterbegin','<div class="vnVoice" aria-hidden="true" data-room="'+f.room+'" data-voice="'+b+'">'+rig(b,f.faces[b],f.room===261||f.room===262)+'</div>')
    prepareRig(foot.querySelector('.vnVoice .vnRig'))
   }
  }else if(head)setMood(head.firstElementChild,b,f.faces[b])
  play.dataset.dialog=ask?'choice':b||'aside'
  stage.querySelector('.vnAsk')?.remove()
  const line=find('.vnLine')
  if(ask){
   stage.insertAdjacentHTML('beforeend',`<div class="vnAsk">${btn('pick:0',sub(b))}${btn('pick:1',sub(c))}</div>`)
   line.innerHTML='<div class="vnName">你的回答</div><div class="vnWait">选择后可通过「回看」重选。</div>'
  }else{
   const name=b==='M'?who():b?book.cast[b][0]:''
   line.innerHTML=`<div class="vnName">${name?escape(name):parts[s].title}</div><button data-v="next" class="vnText${!b?' vnNarr':''}">${sub(a)}<span aria-hidden="true"> ▾</span></button>`
   if(!harborSound.reduced())find('.vnText').animate([{opacity:.2,transform:'translateY(3px)'},{opacity:1}],{duration:160})
  }
  find('.vnBar').style.width=(100*(f.i+1)/parts[s].events.length)+'%'
  find('[data-v=prev]').disabled=at===0
  find('[data-v=auto]').disabled=ask
  for(const n of frames.slice(at+1,at+3)){
   cache(n.art?art:n.bg)
   if(!n.art)for(const k of n.cast)if(k!=='_'){
    cache(k+'-faces');cache(k+'-lower')
    cache(k==='Y'&&[261,262].includes(n.room)?'Y-hair':k+'-body')
   }
  }
  schedule()
 }
 function finish(){
  const s=place,last=s===parts.length-1
  stop();harborSound.clearRoom();progress.read[s]=true;state.last=progress.last={chapter,s,i:frames[at].i,path:frames[at].path,end:true};save()
  root.innerHTML=`<div class="vnEnd" style="--back:url(${url(artFor(s))})">
   <div class="vnLead">${label(chapter)}　 /　 ${num(s)}　·　完</div>
   <h1>${parts[s].title}</h1>
   ${btn(last?(seaBook[chapter]?'following':'home'):'part:'+(s+1),last?(seaBook[chapter]?'进入'+label(chapter+1)+'　'+seaBook[chapter].title+'　›':'返回章节目录'):'下一节　'+parts[s+1].title+'　›','vnGold')}
   <div>${btn('resumeLine','回到末句')}${btn('image:'+s,'查看插画')}${btn('home','目录')}</div></div>`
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
  modal('剧情书签',state.slots.map((p,j)=>`<div class="vnSlot"><div>${num(j)}　${p?label(p.chapter)+' · '+escape(seaBook[p.chapter-1].sections[p.s].title):'空书签'}<small>${p?'　'+Math.ceil((p.i+1)/seaBook[p.chapter-1].sections[p.s].events.length*100)+'%':''}</small></div>${p?btn('load:'+j,'读取'):''}${find('.vnPlay')?btn('mark:'+j,p?'覆盖':'保存'):''}</div>`).join('')+'<p>「继续阅读」自动记住上次停下的位置。</p>')
 }
 function album(){
  modal(book.title+'　·　插画回廊',`<div class="vnGrid">${parts.map((p,j)=>progress.cg[j]?btn('image:'+j,`<img alt="" src="${url(artFor(j))}">${escape(p.art)}`):`<div>第 ${num(j)} 节<br>阅读后开启</div>`).join('')}</div>`)
 }
 function cast(k='Y',face=0){
  const active=find('.vnDisplay:not(.vnInspect)')
  if(active&&active.firstElementChild.dataset.who===k){
   setMood(active.firstElementChild,k,face)
   active.dataset.v='zoom:'+k+face
   find('.vnPortrait .vnTools:last-child').querySelectorAll('button').forEach((b,i)=>b.classList.toggle('vnHere',face===i))
   return
  }
  const [name,moods]=chars[k]
  modal('人物立绘',`<div class="vnPortrait"><div class="vnTools">${portraits.map(x=>btn('cast:'+x,chars[x][0],x===k?'vnHere':'')).join('')}</div>
    <button class="vnFull vnDisplay" aria-label="放大立绘" data-v="zoom:${k+face}">${rig(k,face)}</button>
    <div class="vnTools">${moods.map((t,i)=>btn('cast:'+k+':'+i,t,i===face?'vnHere':'')).join('')}</div></div>`,'vnWide')
  prepareRig(find('.vnDisplay .vnRig'))
 }
 function picture(id,caption,mode){
  if(id.length===2&&portraits.includes(id[0])&&chars[id[0]][1][id[1]]){
   modal(escape(caption),'<button class="vnFull vnDisplay vnInspect" data-v="toggle" aria-label="切换大小">'+rig(id[0],+id[1])+'</button>'+btn(mode,'‹　返回','vnReturn'),'vnWide')
   prepareRig(find('.vnInspect .vnRig'));return
  }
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
   case 'chapter':select(j);save();home();break
   case 'following':select(chapter+1);if(progress.last&&!progress.last.end)restore(progress.last);else start(0);break
   case 'sound':stop();harborSound.settings();break
   case 'part':start(j);break
   case 'resume':{
    const p=progress.last
    if(!p)start(0)
    else if(!p.end)restore(p)
    else start(progress.read.every(Boolean)?0:progress.read.findIndex(x=>!x))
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
   case 'view':picture(artFor(place),parts[place].art,'dismiss');break
   case 'note':{
    const page=parts[6].events.filter(e=>e[0]==='t').map(e=>e[1])
    const rows=['「明年春天，','第二行归我。','「驳回。'].map(prefix=>page.find(t=>t.startsWith(prefix)).split('「')[1].split('」')[0])
    modal('航海日记　·　第三个人的字','<div class="vnLetter">'+rows.map(t=>'<p>'+escape(t)+'</p>').join('')+'</div>')
    harborSound.cue('unfold');break
   }
   case 'image':picture(artFor(j),parts[j].art,find('.vnEnd')?'dismiss':'album');break
   case 'zoom':picture(arg,chars[arg[0]][0]+'　·　'+chars[arg[0]][1][+arg[1]],'cast:'+arg[0]+':'+arg[1]);break
   case 'toggle':{
    const p=find('.vnPic,.vnInspect')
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
  state=load();select(state.selected);failed=false;focus=document.activeElement
  document.querySelector('#game').inert=true
  document.documentElement.classList.add('reading')
  root=document.createElement('div');root.id='novel';root.tabIndex=-1
  root.setAttribute('role','dialog');root.setAttribute('aria-label','主线剧情 · '+book.title)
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
