// 战斗特效复用行动时间轴。所有运动都跟随暂停、倍速和回放。
function sigilNode(parent,cls){
 const el=document.createElement('span')
 el.className='battleFX '+cls;el.setAttribute('aria-hidden','true')
 parent.append(el);return el
}
function chargeAura(w,me,u,e){
 if(w.reduced||!e.special)return
 const m=me.querySelector('.motion')
 const seal=sigilNode(m,'chargeSeal el'+u.e)
 const prime=!u.side&&quality[u.j]==='UR+'
 if(prime||u.chief)seal.classList.add('crowned')
 warMotion(w,seal,[{transform:'rotate(-45deg) scale(.23)',opacity:0},{transform:'rotate(0) scale(1.05)',opacity:.94,offset:.43},{transform:'rotate(36deg) scale(1.22)',opacity:0}],0,.66)
 const area=sigilNode(m,'castFloor')
 warMotion(w,area,[{transform:'scale(.2)',opacity:0},{transform:'scale(1.12)',opacity:.95,offset:.42},{transform:'scale(1.45)',opacity:0}],0,.79)
 if(w.patrol||S.pace===4)return
 for(let k=0;k<5;k++){
  const part=sigilNode(m,'orbital')
  const a=k*2.4+u.index
  warMotion(w,part,[{opacity:0,transform:`translate(${13*Math.cos(a)}cqw,${10*Math.sin(a)}cqw) scale(.35)`},{opacity:1,offset:.55},{opacity:0,transform:'translate(0,0) scale(1.5)'}],k*.028,.41+k*.02)
 }
}
function strikeAura(w,target,marks,hit){
 if(w.reduced)return
 const actor=w.roster.find(u=>u.id===w.action.actor)
 const element=actor.e
 const type=marks.some(m=>m.kind==='healing')?'aid':marks.some(m=>m.s==='冰封')?'ice':marks.some(m=>m.kind==='fire')?'flame':hit?['sun','flame','breeze','ice'][element]:'shieldRing'
 const crit=marks.some(m=>m.kind==='critical')
 const count=w.patrol||S.pace===4?3:crit?8:w.action.special?6:4
 const fx=target.querySelector('.bursts')
 if(!w.action.special&&hit){
  const slice=sigilNode(fx,'arcCut')
  warMotion(w,slice,[{transform:'rotate(-74deg) scale(.55)',opacity:0},{transform:'rotate(-26deg) scale(1)',opacity:1,offset:.34},{transform:'rotate(44deg) scale(1.26)',opacity:0}],.39,.82)
 }
 if(type==='shieldRing'||type==='aid'){
  const ring=sigilNode(fx,'circleWave '+type)
  warMotion(w,ring,[{opacity:.2,transform:'scale(.4)'},{opacity:.9,offset:.4},{transform:'scale(1.04)',opacity:0}],.39,.94)
 }
 for(let i=0;i<count;i++){
  const a=i*Math.PI*2/count+(hit?.51:.18),b=7+4*(i%3)/3
  const x=Math.cos(a)*b,y=type==='aid'?-10-i%4:Math.sin(a)*b
  const p=sigilNode(fx,'fieldChip '+type+(crit?' bright':''))
  const px=type==='aid'?x*.7:0,py=type==='aid'?4+i%3:0
  warMotion(w,p,[{opacity:0,transform:`translate(${px}cqw,${py}cqw) rotate(${a}rad) scale(.25)`},
   {opacity:1,offset:.22},{opacity:.89,transform:`translate(${x*.85}cqw,${y*.85}cqw) rotate(${a+1.6}rad) scale(1.16)`,offset:.68},
   {opacity:0,transform:`translate(${x}cqw,${y+(type==='aid'?0:2)}cqw) rotate(${a+2}rad) scale(.5)`}],.39+.025*(i%3),.92+.03*(i%3))
 }
}


// 地图气候置于人物后方。轻量粒子只绘制一次，随容器一起回收。
function coastWeather(zone){
 const idx=Number(/\bmap(\d+)\b/.exec(zone.className)?.[1])
 if(!Number.isInteger(idx))return
 const [name,tint,seconds,direction,drift]=[
  ['seed','#ffefad',8,1,35],['bubble','#acebff',7,-1,-9],
  ['ember','#ff995b',5,-1,17],['rain','#c1caff',1.4,1,-23],
  ['glow','#94ffd3',9,-1,-14],['dust','#ffda67',7,1,-28],
  ['snow','#e2faff',9,1,16],['spark','#ffd790',6,-1,24],
  ['petal','#ffbeda',8,1,-23],['bubble','#88f5fd',8,-1,-7],
  ['leaf','#ffaf57',7,1,26],['spark','#c0acff',10,1,24]
 ][idx]
 const box=document.createElement('div')
 box.className='weather '+name
 box.setAttribute('aria-hidden','true')
 box.style.cssText=`--tint:${tint};--rise:${direction*120}cqh;--drift:${drift}cqw`
 for(let i=0;i<(name==='rain'?25:15);i++){
  const dot=document.createElement('i'),t=seconds*(.8+i%5*.12)
  dot.style.cssText=`--life:${t}s;--offset:${-((i*37+idx)%73)/73*t}s;--size:${.6+i%4*.19}cqw;--pos:${(i*41+idx*5)%116-8}%;--sway:${2+i%5}cqw;--spin:${(i%2?1:-1)*(200+i*19)}deg`
  box.append(dot)
 }
 zone.prepend(box)
}


// 短促的点按反馈不占据布局。滚动、键盘操作、静态模式和不可用按钮均不播放。
document.addEventListener('click',event=>{
 if(!event.detail||!event.target.closest('#game button:enabled')||harborSound.reduced())return
 const star=document.createElement('i')
 star.setAttribute('aria-hidden','true')
 star.className='tapLight'
 star.style.cssText='left:'+event.clientX+'px;top:'+event.clientY+'px'
 document.body.append(star)
 star.addEventListener('animationend',()=>star.remove(),{once:true})
 setTimeout(()=>star.remove(),650)
},true)
