// A silent combat model: the stage feeds only visual target markers to impact56.
// No team, loot, cooldown, encounter or archive mutations.
const rehearsal57=(()=>{
 const skills=['普攻','战技','终结技','受击']
 const types=['basic','skill','ult']
 const healing=[[2,32,34],[2,32,34],[2,17,29,32]]
 const guarding=[[],[17,22,24,33],[24,26]]
 const friendlyOnly=[[],[2,17,22,32],[17]]
 const multi=[0,2,5,6,18,22,24,26,27,29,32,33,34,35]
 let deity=null,dialog,w,frame=0,index,slot,rate=1,paused=false,token=0
 function stop(){
  ++token;cancelAnimationFrame(frame)
  if(w){for(const {anim} of w.animations)anim.cancel();impact56.dispose(w);w=null}
 }
 function close(){
  stop()
  if(dialog){dialog.remove();dialog=null}
 }
 function god(id){open(0,id)}
 function open(j,id=null){
  if(dialog)return
  deity=id;index=crewIds.indexOf(j);slot=deity?theater58.gods[deity].length-1:2
  dialog=document.createElement('dialog')
  dialog.className='show57';dialog.setAttribute('aria-label',deity?'神罚演示':'旅伴技能演示')
  dialog.oncancel=e=>{e.preventDefault();dialog.close()}
  dialog.onclose=close;dialog.onkeydown=e=>e.stopPropagation()
  dialog.onclick=e=>{
   e.stopPropagation()
   const cmd=e.target.closest('[data-stage]')?.dataset.stage
   if(cmd==null)return
   if(cmd==='close'){dialog.close();return}
   if(cmd==='prev'||cmd==='next'){
    if(deity){deity=deity==='sun'?'funeral':'sun';slot=theater58.gods[deity].length-1}
    else index=(index+crewIds.length+(cmd==='prev'?-1:1))%crewIds.length
   }
   if(cmd==='speed'){
    rate=rate===1?.5:1
    e.target.closest('button').textContent=rate===1?'慢放 ×0.5':'恢复 ×1'
    if(w&&w.elapsed<w.duration)return
   }
   if(cmd==='run'&&w&&w.elapsed<w.duration){
    paused=!paused
    e.target.closest('button').textContent=paused?'继续演示':'暂停'
    if(!paused&&w.fx?.scene){w.last=performance.now();frame=requestAnimationFrame(play)}
    return
   }
   if(['0','1','2','3'].includes(cmd))slot=Number(cmd)
   start()
  }
  game.append(dialog);dialog.showModal();start()
 }
 function start(){
  stop();paused=false
  const n=token,j=crewIds[index],d=travellerData[j],hurt=!deity&&slot===3
  const name=deity?theater58.gods[deity][slot]:hurt?'破盾反应':d.skills[slot][0]
  const hero={id:'a0',name:names[j],j,side:0,e:element[j],img:j>=18?j+20:heroIcon(j)}
  const side=!deity&&!hurt&&friendlyOnly[slot].includes(j)
  const ally=j===2?7:2
  const party=[hero],from=deity||hurt?1:0
  if(deity)party.push({id:'b0',side:1,divine:deity,name:deity==='sun'?'无量大日':'万世终丧',e:deity==='sun'?1:3,img:deity==='sun'?101:102})
  else if(side)party.push({id:'a1',img:heroIcon(ally),side:0,j:ally})
  else for(let i=0;i<(multi.includes(j)&&slot===2?2:1);i++)party.push({id:'b'+i,side:1,img:[14,13][i],e:1})
  const actor=party[from],tabs=deity?theater58.gods[deity].map((_,i)=>'第'+'一二三四'[i]+'幕'):skills
  const eyebrow=deity?'诸神残响　／　神明虚影':d.tier+'　/　'+d.element+'系　'+(index+1)+' / '+crewIds.length
  const button=(cmd,text)=>'<button type=button data-stage="'+cmd+'">'+text+'</button>'
  const scene=party.map((u,i)=>{
   const x=i?75:22,y=i&&party.length===3?(i===1?42:77):60
   return '<div class="fighter '+(u.divine?'opponent divinity58':u.side?'opponent':hurt?'hurtDemo58':'')+'" style="left:'+x+'%;top:'+y+'%;--lag:0s"><div class=motion>'+sprite(u.img)+'</div></div>'
  }).join('')
  dialog.innerHTML='<div class="warPage theater57"><div class=cast57>'+button('prev','‹')+(deity?sprite(actor.img):face(j))+'<div><small>'+eyebrow+'</small><strong>'+(deity?actor.name:names[j])+'</strong></div>'+button('next','›')+button('close','×')+'</div>'+
   '<div class="warzone studio57 map'+[5,2,4,6][deity?actor.e:hero.e]+'"><div class=skill57><small>'+tabs[slot]+'</small><b>'+name+'</b></div><div class=stage56><div class=actors>'+scene+'</div><canvas class=paint56 aria-hidden=true></canvas></div><div class=trail57><i></i></div></div>'+
   '<div class="choices57 '+(deity?'divineTabs58':'')+'">'+tabs.map((title,i)=>'<button data-stage="'+i+'" aria-pressed="'+(slot===i)+'">'+title+'</button>').join('')+'</div>'+
   '<div class=playback57>'+button('speed',rate===1?'慢放 ×0.5':'恢复 ×1')+button('run','暂停')+button('again','↻ 重播')+'</div><p class=tip57>仅演示动作和特效，目标数量与实战可能不同。</p></div>'
  const zone=dialog.querySelector('.warzone')
  const marks=party.slice(1).map(u=>({id:u.id,s:'−1',kind:'normal'}))
  const aid=!from&&healing[slot].includes(j),ward=!from&&guarding[slot].includes(j)
  if(side)marks.length=0
  if(ward||aid)for(const u of party.filter(t=>!t.side))marks.push({id:u.id,s:ward?'盾+1':'+1',kind:ward?'barrier':'healing'})
  if(from){
   marks.length=0
   if(hurt)marks.push({id:'a0',s:'吸收 1',kind:'barrier'})
   const hits=deity==='sun'&&slot===2?9:1
   for(let i=0;i<hits;i++)marks.push({id:'a0',s:'−1',kind:'critical'})
  }
  const states=party.map(()=>({life:1,shield:0}))
  const e={actor:actor.id,round:1,category:from?'enemy':types[slot],special:deity?true:slot!==0,marks,states,ability:name}
  w={zone,roster:party,units:[...zone.querySelectorAll('.fighter')],demo:true,visibleStates:states,animations:[],elapsed:0,duration:deity?1850:[1250,1620,2160,1560][slot],action:e,bar:zone.querySelector('.trail57 i')}
  impact56.mount(w)
  if(w.reduced||!w.fx){
   dialog.querySelector('.tip57').textContent=w.reduced?'动效已关闭。可在设置中启用战斗特效并关闭精简动效。':'当前环境无法绘制技能特效。'
   dialog.querySelectorAll('.playback57 button').forEach(el=>el.disabled=true)
   return
  }
  const begin=()=>{
   if(n!==token||!w||!dialog?.open)return
   impact56.begin(w,e,actor,from)
   w.last=performance.now()
   if(!paused)frame=requestAnimationFrame(play)
  }
  const assets=[impact56.prime(),...theater58.prime(w)]
  Promise.all(assets.map(im=>im.complete||!im.decode?null:im.decode().catch(()=>{}))).then(begin)
 }
 function play(now){
  if(!w||paused||!dialog?.open)return
  const dt=Math.max(0,Math.min(66,now-w.last))
  w.last=now;w.elapsed=Math.min(w.duration,w.elapsed+dt*rate)
  const t=w.elapsed/w.duration
  if(!w.hit&&t>=.39){
   w.hit=true
   const s=w.fx.scene
   harborSound.cue(s.support?'heal':s.melee?'slash':slot===2?'smash':'hit',.2)
   for(const a of s.targets)theater58.react(w,a.i)
  }
  const pre=w.preroll58||0
  w.bar.style.transform='scaleX('+((w.elapsed+pre)/(w.duration+pre))+')'
  if(impact56.tick(w,now,dt)||t===1){
   for(const {anim,from} of w.animations)anim.currentTime=Math.max(0,w.elapsed-from*w.duration)
  }
  if(t<1)frame=requestAnimationFrame(play)
  else{impact56.reset(w);dialog.querySelector('[data-stage=run]').textContent='再次演示'}
 }
 return {open,god}
})()
