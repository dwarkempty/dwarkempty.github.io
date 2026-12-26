// Shared mixer. All sound is unlocked by a player gesture.
const harborSound=(()=>{
 const key='starport.audio.1',prefs={music:46,effects:62,mute:false}
 try{Object.assign(prefs,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
 let ac,master,bus,noise,current='',last=0
 const tracks={},samples={},titles={port:'港灯初上',sea:'风过群岛',fight:'破雾交锋'}
 const level=(g,v,t=.04)=>{g.gain.setTargetAtTime(v,ac.currentTime,t)}
 function mix(){
  if(!ac)return
  level(master,prefs.mute?0:.8)
  level(bus,prefs.effects/100)
  for(const [id,a] of Object.entries(tracks))level(a.volume,id===current?prefs.music/100:0,.15)
 }
 function sync(){
  if(!ac)return
  const c=document.querySelector('#cover')
  const id=!c||c.hidden?'port':c.querySelector('.warPage:not(.patrol)')?'fight':c.querySelector('.voyage,.voyagePage,.seaField,.starlit,.bellScene,.pool,.gallery,.folioView,.journal:not(.resultsPage)')?'sea':'port'
  if(current===id)return
  current=id
  let a=tracks[id]
  if(!a){
   const el=new Audio(),volume=ac.createGain()
   el.preload='none';el.src='audio/'+id+'.mp3';el.loop=true
   volume.gain.value=0
   ac.createMediaElementSource(el).connect(volume).connect(master)
   a=tracks[id]={el,volume}
  }
  a.el.play().catch(()=>{})
  mix()
  for(const [k,t] of Object.entries(tracks))if(k!==id)setTimeout(()=>{if(k!==current)t.el.pause()},850)
 }
 function unlock(){
  if(!window.AudioContext)return
  if(!ac){
   // Chromium can open the default output asynchronously, without holding up input.
   const asyncSink=window.isSecureContext&&'setSinkId' in AudioContext.prototype
   ac=asyncSink?new AudioContext({sinkId:{type:'none'},sampleRate:48000}):new AudioContext()
   if(asyncSink)ac.setSinkId('').catch(()=>{msg('未能连接默认声音设备')})
   master=ac.createGain();bus=ac.createGain()
   bus.connect(master);master.connect(ac.createDynamicsCompressor()).connect(ac.destination)
   noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate)
   let data=noise.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
   for(const name of ['blade','gust'])fetch('audio/'+name+'.mp3').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>samples[name]=b).catch(()=>{})
   mix();sync()
  }
  if(ac.state!=='running'&&!document.hidden)ac.resume().catch(()=>{})
  if(tracks[current]?.el.paused)tracks[current].el.play().catch(()=>{})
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
  function sample(k,gain,rate){
   if(!samples[k])return
   const b=ac.createBufferSource();b.buffer=samples[k];b.playbackRate.value=rate
   play(b,.88,gain,0,.04)
  }
  const shimmer=(base,delay=0)=>[1,2.01,3.99].forEach((r,i)=>tone(base*r,base*r,.82-i*.12,.095/(i+1),delay))
  switch(type){
   case 'bell':shimmer(784);break
   case 'win':shimmer(523);shimmer(784,.13);shimmer(1046,.29);break
   case 'loss':tone(260,130,.7,.13);tone(195,98,.6,.15,.14);break
   case 'start':rush(480,.72,.39);tone(156,50,.6,.19);break
   case 'cast':sample('gust',.52,1.8);tone(260,860,.28,.058);break
   case 'slash':sample('blade',.32,1.55);rush(2100,.13,.15);break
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
 function settings(){
  const dialog=document.createElement('dialog')
  dialog.className='soundPanel'
  dialog.setAttribute('aria-label','声音设置')
  dialog.innerHTML='<form method="dialog"><div><strong>声音设置</strong><button aria-label="关闭">×</button></div><p>♫　'+(titles[current]||'浏览器未启用声音')+'</p>'+
   ['music','effects'].map((k,i)=>'<label>'+(i?'游戏音效':'背景音乐')+'<output>'+prefs[k]+'%</output><input type="range" min="0" max="100" name="'+k+'" value="'+prefs[k]+'"></label>').join('')+
   '<button type=button class=mute></button><button>完成</button></form>'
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
  mute.onclick=()=>{prefs.mute=!prefs.mute;update();cue('select')}
  dialog.onclose=()=>dialog.remove()
  document.body.append(dialog);update();dialog.showModal()
 }
 function init(){
  const game=document.querySelector('#game')
  new MutationObserver(sync).observe(game,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']})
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
   cue(/^(关|主城|收灯|列退|略过)$/.test(n)?'close':/^(列|筛|池|战速|战停|队|灯格)/.test(n)?'select':/^(锻锤|合玉|炼|十炼|百炼|升品|洗练)/.test(n)?'forge':/^(远航|航图|潮汐航路)/.test(n)?'wave':/^(画卷|档|卷|下一灯|背包|旅伴|纪事)/.test(n)?'turn':'tap')
  },true)
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('.soundPanel'))e.stopImmediatePropagation()},true)
  document.addEventListener('visibilitychange',()=>{
   if(!ac)return
   if(document.hidden)ac.suspend().catch(()=>{})
   else ac.resume().catch(()=>{})
  })
 }
 return {init,cue,button:()=>'<button class=soundKey aria-label="声音设置" data-go=声音设置>'+(prefs.mute?'静音':'♫')+'</button>'}
})()
