// Shared mixer. All sound is unlocked by a player gesture.
const harborSound=(()=>{
 const key='starport.audio.1',prefs={music:46,effects:62,mute:false}
 try{Object.assign(prefs,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
 const modes={auto:'自动',lite:'流畅',full:'华丽',off:'关闭'}
 if(!Object.hasOwn(modes,prefs.fx))prefs.fx='auto'
 const systemMotion=matchMedia('(prefers-reduced-motion: reduce)')
 const reduced=()=>!!prefs.lowMotion||systemMotion.matches
 function visual(){
  const low=reduced()||prefs.fx==='off'
  return {mode:prefs.fx,camera:!low&&prefs.camera!==false,shake:!low&&prefs.shake!==false,
   level:low?0:prefs.fx==='lite'||prefs.fx==='auto'&&(phoneMode||navigator.hardwareConcurrency<=4)?1:2}
 }
 function motion(){
  document.documentElement.classList.toggle('calm',reduced())
  if(typeof patrolBattle!=='undefined'&&patrolBattle)impact56.configure(patrolBattle)
  if(typeof war!=='undefined'&&war){
   impact56.configure(war)
  }
  const button=document.querySelector('.motionKey')
  if(button){
   button.disabled=systemMotion.matches
   button.textContent='精简动效　'+(systemMotion.matches?'随系统开启':prefs.lowMotion?'已开启':'已关闭')
   button.setAttribute('aria-pressed',String(reduced()))
   const box=button.closest('dialog'), v=visual()
   for(const el of box.querySelectorAll('[data-fx]')){
    el.disabled=reduced()
    el.setAttribute('aria-pressed',String(el.dataset.fx===prefs.fx))
   }
   for(const el of box.querySelectorAll('[data-lens]')){
    el.disabled=!v.level
    el.setAttribute('aria-pressed',String(v[el.dataset.lens]))
   }
   box.querySelector('.fxInfo56').textContent=reduced()?'精简动效已启用，保留战斗数值和状态。':({off:'仅保留战斗数值、状态和剧情提示。',lite:'减少粒子与光效，适合长时间战斗。',full:'完整光效、法阵与终结技特写。',auto:'按设备和帧率调整，四倍速自动减负。'})[v.mode]
  }
 }
 let ac,master,bus,music,noise,current='',last=0
 const tracks={},samples={},titles={maptheme:'半张地图 · 麦浪',ferry:'双汊河口 · 小暑号',quiet:'静夜 · 暂歇',port:'港灯初上',sea:'风过群岛',fight:'破雾交锋',night:'萤火夜航'}
 const level=(g,v,t=.04)=>{g.gain.setTargetAtTime(v,ac.currentTime,t)}
 function mix(){
  if(!ac)return
  level(master,prefs.mute?0:.8)
  level(bus,prefs.effects/100)
  level(music,prefs.music/100)
 }
 // One active music source. Debounce menu changes before fading the old
 // track all the way to zero, then pause it before starting its successor.
 let playing='',switchTimer,revision=0
 function trackFor(id){
  if(!tracks[id]){
   const el=new Audio('audio/'+id+'.mp3'),volume=ac.createGain()
   el.loop=true
   volume.gain.value=0
   ac.createMediaElementSource(el).connect(volume).connect(music)
   tracks[id]={el,volume}
  }
  return tracks[id]
 }
 function fade(track,value,seconds){
  const gain=track.volume.gain,now=ac.currentTime
  const before=gain.value
  gain.cancelScheduledValues(now)
  gain.setValueAtTime(before,now)
  gain.linearRampToValueAtTime(value,now+seconds)
 }
 function startTrack(id,token){
  if(token!==revision||document.hidden||id==='quiet')return
  const track=trackFor(id)
  playing=id
  track.el.play().then(()=>{
   if(token===revision&&playing===id)fade(track,1,.42)
  }).catch(()=>{}) // A new player gesture can resume a blocked element.
 }
 function switchTrack(token){
  if(token!==revision||document.hidden)return
  if(playing===current){
   if(tracks[playing]?.el.paused)startTrack(current,token)
   else if(playing)fade(tracks[playing],1,.2)
   return
  }
  if(!playing)return startTrack(current,token)
  const old=tracks[playing]
  fade(old,0,.32)
  switchTimer=setTimeout(()=>{
   if(token!==revision)return
   old.el.pause()
   fade(old,0,0)
   playing=''
   startTrack(current,token)
  },350)
 }
 function sync(){
  if(!ac)return
  const c=document.querySelector('#cover')
  let id='port'
  if(document.documentElement.classList.contains('reading'))id=document.documentElement.dataset.bgm||'sea'
  else if(c&&!c.hidden){
   if(c.querySelector('.warPage:not(.patrol),.playingWar'))id='fight'
   else if(c.querySelector('.nightPage,.nightRun'))id='night'
   else if(c.querySelector('.seaRun,.voyage,.voyagePage,.seaField,.starlit,.bellScene,.pool,.gallery,.folioView,.journal:not(.resultsPage)'))id='sea'
  }
  if(current===id)return
  current=id
  const token=++revision
  clearTimeout(switchTimer)
  if(id!=='quiet')trackFor(id)
  if(!playing||playing===id) switchTrack(token)
  else switchTimer=setTimeout(()=>switchTrack(token),140)
 }
 function unlock(){
  if(!window.AudioContext)return
  if(!ac){
   // Chromium can open the default output asynchronously, without holding up input.
   const asyncSink=window.isSecureContext&&'setSinkId' in AudioContext.prototype
   ac=asyncSink?new AudioContext({sinkId:{type:'none'},sampleRate:48000}):new AudioContext()
   if(asyncSink)ac.setSinkId('').catch(()=>{msg('未能连接默认声音设备')})
   master=ac.createGain();bus=ac.createGain();music=ac.createGain()
   music.gain.value=0;music.connect(master)
   bus.connect(master);master.connect(ac.createDynamicsCompressor()).connect(ac.destination)
   noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate)
   let data=noise.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
   for(const name of ['blade','gust','prism','anvil','paper','coins'])fetch('audio/'+name+(['blade','gust'].includes(name)?'.wav':'.mp3')).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>samples[name]=b).catch(()=>{})
   mix();sync()
  }
  if(ac.state!=='running'&&!document.hidden)ac.resume().catch(()=>{})
  if(playing===current&&tracks[playing]?.el.paused&&!document.hidden)startTrack(current,revision)
 }
 function cue(type,pan=0){
  if(!ac||prefs.mute||!prefs.effects||document.hidden)return
  const now=ac.currentTime
  if(type==='tap'&&now-last<.065)return
  last=now
  function play(source,duration,amp,delay=0,attack=.006){
   const t=now+delay,g=ac.createGain()
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+attack)
   g.gain.exponentialRampToValueAtTime(.0001,t+duration)
   source.connect(g)
   if(pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;g.connect(p).connect(bus)}else g.connect(bus)
   source.start(t);source.stop(t+duration)
  }
  function tone(hz,end,duration,amp,delay=0,wave='sine'){
   const o=ac.createOscillator()
   o.type=wave;o.frequency.setValueAtTime(hz,now+delay)
   o.frequency.exponentialRampToValueAtTime(end,now+delay+duration)
   play(o,duration,amp,delay)
  }
  function rush(freq,duration,amp){
   const b=ac.createBufferSource(),f=ac.createBiquadFilter()
   b.buffer=noise;f.type='bandpass';f.frequency.value=freq
   b.connect(f)
   play({connect:g=>f.connect(g),start:t=>b.start(t),stop:t=>b.stop(t)},duration,amp)
  }
  function sample(k,gain,rate,full=false){
   if(!samples[k])return
   const b=ac.createBufferSource();b.buffer=samples[k];b.playbackRate.value=rate
   if(!full)play(b,.88,gain,0,.04)
   else{
    const volume=ac.createGain();volume.gain.value=gain
    b.connect(volume).connect(bus)
    b.onended=()=>volume.disconnect()
    b.start()
    return ()=>{volume.gain.setTargetAtTime(0,ac.currentTime,.035)}
   }
  }
  const shimmer=(base,delay=0)=>[1,2.01,3.99].forEach((r,i)=>tone(base*r,base*r,.82-i*.12,.095/(i+1),delay))
  switch(type){
   case 'prism':shimmer(392);return sample('prism',.66,1,true)
   case 'unfold':return sample('paper',.36,1.3,true)
   case 'collect':shimmer(785);return sample('coins',.57,1,true)
   case 'metal':tone(153,44,.4,.18);return sample('anvil',.52,.9,true)
   case 'inspect':tone(450,600,.11,.066);tone(900,1200,.14,.035,.045);break
   case 'sail':rush(500,.42,.25);tone(400,780,.3,.055);break
   case 'boss':sample('gust',.45,.55);tone(109,49,.88,.14,0,'triangle');break
   case 'bell':shimmer(784);break
   case 'win':shimmer(523);shimmer(784,.13);shimmer(1046,.29);break
   case 'loss':tone(260,130,.7,.13);tone(195,98,.6,.15,.14);break
   case 'start':rush(480,.72,.39);tone(156,50,.6,.19);break
   case 'cast':sample('gust',.52,1.8);tone(260,860,.28,.058);break
   case 'slash':sample('blade',.32,1.55);rush(2100,.13,.15);break
   case 'fracture':rush(4100,.21,.28);tone(1550,580,.16,.07);tone(1960,980,.12,.055,.048);tone(136,43,.28,.23);break
   case 'smash':rush(670,.23,.36);tone(162,36,.29,.27);sample('blade',.25,.88);break
   case 'crit':sample('blade',.34,1.12);tone(210,39,.38,.3);rush(680,.28,.5);break
   case 'hit':tone(165,48,.18,.23);rush(1100,.17,.29);break
   case 'flame':rush(430,.59,.61);tone(110,36,.38,.18);break
   case 'frost':rush(5100,.27,.13);shimmer(1420);break
   case 'heal':shimmer(659);shimmer(988,.1);break
   case 'shield':tone(480,420,.39,.11);tone(960,910,.24,.08);break
   case 'forge':sample('blade',.33,.8);tone(205,75,.22,.17);break
   case 'wave':sample('gust',.7,1);rush(820,.72,.15);break
   case 'turn':rush(1950,.19,.15);tone(380,600,.12,.09);break
   case 'close':tone(580,280,.105,.11);break
   case 'select':tone(570,880,.14,.088);tone(1140,1200,.11,.05,.04);break
   case 'light':tone(340,1190,.7,.07);sample('gust',.62,1);break
   case 'spark':shimmer(880);shimmer(1320,.085);break
   case 'error':tone(210,135,.16,.09,0,'triangle');break
   default:tone(730,480,.083,.085);rush(3100,.05,.08)
  }
 }
 // Short environmental cues share the user's existing master, mute and effects controls.
 const readings=new Map()
 let room=0,sources=[]
 function clearRoom(){
  room++
  for(const {src,gain} of sources){
   gain.gain.setTargetAtTime(0,ac.currentTime,.034)
   try{src.stop(ac.currentTime+.19)}catch{}
  }
  sources=[]
 }
 function environmental(id,volume=1,delay=0,rate=1,offset=0){
  if(!ac||prefs.mute||!prefs.effects||document.hidden)return
  const here=room
  if(!samples[id]&&!readings.has(id)){
   readings.set(id,fetch('audio/'+id+'.mp3').then(r=>{
    if(!r.ok)throw Error(id)
    return r.arrayBuffer()
   }).then(b=>ac.decodeAudioData(b)).then(a=>samples[id]=a).catch(()=>{readings.delete(id)}))
  }
  Promise.resolve(samples[id]||readings.get(id)).then(buf=>{
   if(!buf||here!==room||document.hidden||prefs.mute)return
   const src=ac.createBufferSource(),gain=ac.createGain()
   src.buffer=buf;src.playbackRate.value=rate;gain.gain.value=volume
   src.connect(gain).connect(bus)
   const item={src,gain};sources.push(item)
   src.onended=()=>{gain.disconnect();sources=sources.filter(t=>t!==item)}
   src.start(ac.currentTime+delay,offset)
  })
 }
 function settings(){
  const dialog=document.createElement('dialog')
  dialog.className='soundPanel'
  dialog.setAttribute('aria-label','声音与战斗设置')
  dialog.innerHTML='<form method="dialog"><div><strong>声音与动效</strong><button aria-label="关闭">×</button></div><p>♫　'+(titles[current]||'浏览器未启用声音')+'</p>'+
   ['music','effects'].map((k,i)=>'<label>'+(i?'游戏音效':'背景音乐')+'<output>'+prefs[k]+'%</output><input type="range" min="0" max="100" name="'+k+'" value="'+prefs[k]+'"></label>').join('')+
   '<section class="fxPanel56"><h3>战斗特效</h3><section class="fxModes56">'+Object.entries(modes).map(([id,name])=>'<button type=button data-fx="'+id+'">'+name+'</button>').join('')+'</section><small class=fxInfo56></small><section class=fxLens56><button type=button data-lens=camera>动态镜头</button><button type=button data-lens=shake>震屏</button></section></section>'+
   '<button type=button class=motionKey></button><button type=button class=mute></button><button>完成</button></form>'
  const mute=dialog.querySelector('.mute')
  function update(){
   mute.textContent=prefs.mute?'恢复声音':'全部静音'
   mute.setAttribute('aria-pressed',String(prefs.mute))
   mix()
   try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}
   document.querySelectorAll('.soundKey').forEach(b=>b.textContent=prefs.mute?'静音':'♫')
  }
  dialog.oninput=e=>{
   prefs[e.target.name]=+e.target.value
   e.target.previousElementSibling.textContent=e.target.value+'%';update()
  }
  dialog.onchange=e=>{if(e.target.name==='effects')cue('select')}
  dialog.querySelector('.motionKey').onclick=()=>{prefs.lowMotion=!prefs.lowMotion;motion();update();cue('select')}
  for(const el of dialog.querySelectorAll('[data-fx],[data-lens]'))el.onclick=()=>{
   if(el.dataset.fx)prefs.fx=el.dataset.fx
   else prefs[el.dataset.lens]=prefs[el.dataset.lens]===false
   motion();update();cue('select')
  }
  mute.onclick=()=>{prefs.mute=!prefs.mute;update();cue('select')}
  dialog.onclose=()=>dialog.remove()
  document.body.append(dialog);motion();update();dialog.showModal()
 }
 function init(){
  motion()
  systemMotion.addEventListener?.('change',motion)
  const game=document.querySelector('#game')
  // Track screen transitions only. Combat numbers and animation frames do not change the BGM.
  const screen=new MutationObserver(sync)
  const bindScreen=()=>{
   screen.disconnect()
   const cover=game.querySelector('#cover')
   if(cover)screen.observe(cover,{childList:true,attributes:true,attributeFilter:['hidden']})
   sync()
  }
  let cover=game.querySelector('#cover')
  new MutationObserver(()=>{
   const next=game.querySelector('#cover')
   if(next!==cover){cover=next;bindScreen()}
  }).observe(game,{childList:true})
  bindScreen()
  game.addEventListener('click',e=>{
   const n=e.target.closest('button')?.dataset.go
   if(!n)return
   try{unlock()}catch{ /* Keep navigation available on devices without sound. */ }
   if(n==='声音设置'){
    e.stopPropagation()
    const running=war&&!war.paused?war:null
    if(running)warUI('战停')
    settings()
    if(running)document.querySelector('.soundPanel').addEventListener('close',()=>{
     if(war===running&&war.paused)warUI('战停')
    },{once:true})
    return
   }
   cue(/^(验人|察看|勘敌)/.test(n)?'inspect':/^(夜航|图志|异种|行囊|铸图|委托)/.test(n)?'unfold':/^(佩铸|锻造|造物|进品|合玉)/.test(n)?'metal':/^(启程|启连|挂战)/.test(n)?'sail':/^(关|主城|收灯|列退|略过)$/.test(n)?'close':/^(列|筛|池|战速|战停|队|灯格|采料|采量|藏页|藏序|藏有|铸槽|铸选|连选)/.test(n)?'select':/^(锻锤|合玉|炼|十炼|百炼|升品|洗练)/.test(n)?'forge':/^(远航|航图|潮汐航路)/.test(n)?'wave':/^(画卷|档|卷|下一灯|背包|旅伴|纪事)/.test(n)?'turn':'tap')
  },true)
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('.soundPanel'))e.stopImmediatePropagation()},true)
  document.addEventListener('visibilitychange',()=>{
   if(!ac)return
   if(document.hidden){
    ++revision;clearTimeout(switchTimer)
    if(playing){tracks[playing].el.pause();fade(tracks[playing],0,0);playing=''}
    ac.suspend().catch(()=>{})
   }
   else {ac.resume().catch(()=>{});switchTrack(revision)}
  })
 }
 return {init,sync,settings,cue,reduced,visual,environmental,clearRoom,button:()=>'<button class=soundKey aria-label="声音与战斗设置" data-go=声音设置>'+(prefs.mute?'静音':'♫')+'</button>'}
})()
