// 战斗演出使用回放已有的事件和进度，不消耗战斗随机数，也不改写战斗状态。
const impact56=(()=>{
 const tau=Math.PI*2,cos=Math.cos,sin=Math.sin
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-(1-clamp(x))**3
 const colors=[['#ffc051','#fff3b0','#b555fb'],['#ff5225','#fff1ab','#ff9626'],['#19deb1','#e1ffba','#86ffcd'],['#5da3ff','#d6ffff','#b195ff']]
 const shards=new Map()
 const actions=techniques57({line,ray,gem,glow,hoop,sparkle,slash,sparks,sigil})
 const closeFighters=new Set([1,7,24,25,29])
 const damageTypes=new Set(['critical','normal','riposte','fire'])
 const params=u=>u.j===17?['#ee9c42','#fff6bd','#a682ff']:u.j===34?['#e776fe','#ffffd2','#63e3ff']:u.j===35?colors[1]:colors[u.e]||colors[0]
 function mount(w){
  w.stop56=0
  if(w.patrol)return
  const canvas=w.zone.querySelector('.paint56'),layer=w.zone.querySelector('.stage56')
  if(!canvas||!layer)return
  const pen=canvas.getContext('2d',{alpha:true})
  if(!pen)return
  const digits=document.createElement('div')
  digits.className='digits56';digits.setAttribute('aria-hidden','true');w.zone.append(digits)
  w.fx={canvas,pen,layer,digits,board:w.zone.querySelector('.actors'),pressure:0,last:0}
  if(typeof ResizeObserver==='function'){
   const fx=w.fx
   fx.observer=new ResizeObserver(()=>{fx.resize=true})
   fx.observer.observe(layer)
  }
  configure(w)
  if(!w.reduced){actions.prime();theater58.prime(w)}
 }
 function reset(w){
  w.stop56=0
  const f=w.fx
  if(!f)return
  theater58.leave(w)
  actions.reset(f.scene)
  if(f.scene)f.pen.clearRect(0,0,100,f.h)
  f.digits.replaceChildren();f.scene=null;f.last=0
  f.layer.style.transform=''
  w.zone.style.removeProperty('--zoom56')
  w.zone.style.removeProperty('--pan56')
  w.zone.classList.remove('critical56','finish56')
 }
 function dispose(w){
  reset(w)
  if(w.fx){w.fx.observer?.disconnect();w.fx.canvas.width=w.fx.canvas.height=1;delete w.fx}
 }
 function configure(w){
  const v=harborSound.visual(),f=w.fx
  w.reduced=!v.level
  if(f){
   if(f.mode!==v.mode){f.pressure=0;f.fallback=false}
   f.mode=v.mode;f.camera=v.camera;f.shake=v.shake;f.level=v.level
   if(!v.shake)w.stop56=0
   if(!v.camera&&!v.shake)f.layer.style.transform=''
   if(!v.camera){w.zone.style.removeProperty('--zoom56');w.zone.style.removeProperty('--pan56')}
   if(f.scene)f.tier=Math.min(f.tier,v.level)
  }
  w.zone.dataset.effects=v.level
  if(w.reduced){
   reset(w)
   for(const {anim} of w.animations?.splice(0)||[])anim.cancel()
   w.zone.querySelectorAll('.battleFX:not(.sunCut,.funeralCut),.flight,.impactStar,.haloWard').forEach(el=>el.remove())
  }
 }
 function size(w){
  const f=w.fx,z=w.zone,W=z.clientWidth,H=z.clientHeight
  const pixel=Math.min(window.devicePixelRatio||1,f.tier===1?1.12:1.85,(f.tier===1?480:860)/Math.max(1,W))
  const pw=Math.max(1,Math.round(W*pixel)),ph=Math.max(1,Math.round(H*pixel))
  if(f.canvas.width!==pw||f.canvas.height!==ph){
   f.canvas.width=pw;f.canvas.height=ph
  }
  f.h=100*H/Math.max(1,W)
  f.pen.setTransform(pw/100,0,0,ph/f.h,0,0)
  f.pen.lineCap='round';f.pen.lineJoin='round'
  const parent=f.board,offset=parent.offsetTop/Math.max(1,W)*100,range=parent.clientHeight/Math.max(1,W)
  f.places=w.units.map(el=>({x:parseFloat(el.style.left),y:parseFloat(el.style.top)*range+offset+(el.classList.contains('chief')?5:3.5)}))
 }
 function begin(w,e,u,index){
  const f=w.fx
  if(!f)return false
  f.tier=(f.fallback||S.pace===4)?1:f.level
  size(w)
  const src=f.places[index],crit=e.marks.some(m=>m.kind==='critical'),ult=e.category==='ult'
  const marks=new Map()
  for(const m of e.marks){
   let a=marks.get(m.id)
   if(!a){a={pieces:[],heal:0,shield:0,absorb:0,crit:false};marks.set(m.id,a)}
   const val=Number(m.s.match(/\d+$/)?.[0]||0)
   if(damageTypes.has(m.kind)&&val){a.pieces.push(val);if(m.kind==='critical')a.crit=true}
   if(m.kind==='healing'&&val)a.heal+=val
   if(m.kind==='barrier'&&val){
    if(m.s.startsWith('吸收'))a.absorb+=val
    else if(m.s.includes('盾+')||m.s.includes('回钟 +'))a.shield+=val
   }
  }
  let broken=false,finish=false
  const targets=[],allies=[],byIndex=[]
  for(let i=0;i<w.units.length;i++){
   const t=w.roster[i],a=marks.get(t.id),old=w.visibleStates[i],after=e.states[i]
   if(!a||!old.life)continue
   Object.assign(a,f.places[i],{i,dead:!after.life,break:!!(a.absorb&&!after.shield),hit:a.pieces.length>0||a.absorb>0})
   if(a.break)broken=true
   if(a.dead&&t.side&&(!e.states.some((s,j)=>w.roster[j].side&&s.life)||t.divine))finish=true
   byIndex[i]=a
   if(a.hit)targets.push(a)
   else if(a.heal||a.shield)allies.push(a)
  }
  const melee=targets.length>0&&(!u.side?closeFighters.has(u.j)&&!ult:!e.special&&!u.divine)
  const main=targets.find(a=>w.roster[a.i].side!==u.side)||targets[0]||allies[0]||src
  const heavy=finish||broken||ult&&targets.length>0||crit&&e.special
  const scale=ult||finish?1.25:e.special?1:.73
  const tones=params(u)
  const scene=f.scene={src,index,u,ult,crit,melee,main,heavy,broken,finish,targets,allies,byIndex,scale,tones,special:e.special,
   support:!targets.length&&allies.length>0,dir:u.side?-1:1,seed:e.round*7+index*13,ritual:e.category==='toll53'}
  scene.ability=e.ability
  actions.make(w,scene,e)
  theater58.attach(w,scene,e)
  f.layer.style.transformOrigin=src.x*.32+main.x*.68+'% '+Math.min(80,Math.max(30,main.y/f.h*100))+'%'
  w.zone.style.setProperty('--tone56',scene.tones[1])
  w.zone.classList.toggle('critical56',crit)
  w.zone.classList.toggle('finish56',finish)
  if(ult&&!w.demo&&!scene.signature)burstFrame(w,u,e)
  if(scene.art){
   if(!w.demo&&!scene.intro)harborSound.cue(scene.melee?'slash':e.special?'cast':'turn',-.25)
   return true
  }
  const moving=w.units[index].querySelector('.motion')
  if(melee){
   const dx=main.x-src.x,dy=main.y-src.y,ratio=Math.max(0,1-13/Math.max(1,Math.hypot(dx,dy)))
   const lunge='translate('+dx*ratio+'cqw,'+dy*ratio+'cqw)'
   scene.end={x:src.x+dx*ratio,y:src.y+dy*ratio}
   warMotion(w,moving,[{transform:'none'},{transform:'translateX('+(-scene.dir*2.3)+'cqw) rotate('+(-scene.dir*9)+'deg)',offset:.17},{transform:lunge+' rotate('+(scene.dir*11)+'deg) scale(1.08)',offset:.375},{transform:lunge+' rotate('+(scene.dir*4)+'deg)',offset:.51},{transform:'translateY(-1.4cqw)',offset:.83},{transform:'none'}])
  }else if(!scene.ritual&&(e.special||targets.length||allies.length)){
   warMotion(w,moving,[{transform:'none'},{transform:'translateY(-'+(ult?4.1:2.2)+'cqw) rotate('+(-scene.dir*5)+'deg) scale(1.055)',offset:.26},{transform:'translate('+scene.dir*2.1+'cqw,-1.1cqw) rotate('+scene.dir*4+'deg)',offset:.405},{transform:'none'}],0,.8)
  }
  if(!scene.intro&&(e.special||targets.length))harborSound.cue(scene.ritual?'bell':e.special?'cast':'slash',u.side?.25:-.25)
  return true
 }
 function contact(w,i,hit,text){
  const f=w.fx,s=f.scene,a=s.byIndex[i],unit=w.units[i],box=unit.querySelector('.bursts')
  const pos=f.places[i]
  f.urgent=true
  const badge=a?.break?'碎盾':a?.pieces.length>1?a.pieces.length+' 连击':''
  box.innerHTML='<div class="popups hit56">'+(badge?'<em>'+badge+'</em>':'')+text+'</div>'
  const pop=box.firstElementChild
  const label=pop.querySelector('.critical,.normal')
  if(label?.textContent.length>=7)pop.classList.add('long56')
  pop.style.left=Math.max(13,Math.min(87,pos.x))+'%'
  pop.style.top=Math.max(f.h*.245,pos.y-6)+'cqw'
  f.digits.append(pop)
  warMotion(w,pop,[{transform:'scale(.78)',opacity:.7},{transform:'translateY(-1.2cqw) scale(1.08)',opacity:1,offset:.16},{transform:'translateY(-3cqw)',opacity:1,offset:.74},{transform:'translateY(-5cqw)',opacity:0}],.39,1)
  theater58.react(w,i)
 }
 function freeze(w,speed){
  const f=w.fx,s=f?.scene
  if(!s||!s.targets.length||speed>=4||!f.level||!f.shake)return
  w.stop56=(s.finish?86:s.broken?63:s.ult?54:s.crit?33:0)/speed
 }
 function tick(w,now,dt){
  const f=w.fx
  if(!f||!f.scene||w.reduced)return true
  if(f.resize){size(w);f.resize=false}
  if(theater58.play(w,now))return false
  if(f.mode==='auto'&&!f.fallback&&dt>0&&!document.hidden){
   f.pressure=Math.max(0,f.pressure+(dt>40?2:-.22))
   if(f.pressure>=12){f.fallback=true;f.tier=1;w.zone.dataset.effects=1;size(w)}
  }
  if(f.tier===1&&now-f.last<(f.fallback?38:30)&&!f.urgent)return false
  f.last=now;f.urgent=false
  const t=clamp(w.elapsed/w.duration),s=f.scene,q=clamp((t-.39)/.61)
  const factor=S.pace===4?.3:f.tier===1?.75:1
  const zoom=f.camera?(s.finish?.095:s.ult?.075:s.heavy?.045:s.special?.026:.013)*factor*ease(t/.36)*(1-ease((t-.45)/.55)):0
  const shake=f.shake&&s.targets.length&&q>0&&q<.43?(s.heavy?1.15:s.crit?.66:.25)*factor*(1-q/.43):0
  if(f.camera||f.shake){
   f.layer.style.transform='translate3d('+(cos(q*51)*shake*s.dir).toFixed(2)+'cqw,'+(sin(q*39)*shake*.6).toFixed(2)+'cqw,0) scale('+(1+zoom).toFixed(4)+')'
   if(f.camera&&f.tier===2){
    w.zone.style.setProperty('--zoom56',(1+zoom*.67).toFixed(4))
    w.zone.style.setProperty('--pan56',((50-s.main.x)*zoom*.44).toFixed(3)+'cqw')
   }
  }
  actions.step(s,t)
  draw(f,s,t,q)
  if(t<1){f.pen.save();f.pen.globalCompositeOperation='lighter';theater58.accents(f,s,t,q);f.pen.restore()}
  return true
 }
 // Small precomputed light textures keep gradients off the frame loop.
 function glow(c,x,y,r,color,alpha){
  if(alpha<=0||r<=0)return
  let img=shards.get(color)
  if(!img){
   img=document.createElement('canvas');img.width=img.height=96
   const ctx=img.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48)
   g.addColorStop(0,'#ffffff');g.addColorStop(.14,color);g.addColorStop(.45,color+'60');g.addColorStop(1,color+'00')
   ctx.fillStyle=g;ctx.fillRect(0,0,96,96);shards.set(color,img)
  }
  c.globalAlpha=clamp(alpha);c.drawImage(img,x-r,y-r,2*r,2*r)
 }
 function line(c,x,y,X,Y,w,color,a=1){
  c.globalAlpha=clamp(a);c.strokeStyle=color;c.lineWidth=w
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 }
 function hoop(c,x,y,r,color,width,a,start=0,arc=tau){
  if(r<=0)return
  c.globalAlpha=clamp(a);c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.arc(x,y,r,start,start+arc);c.stroke()
 }
 function gem(c,x,y,r,width,angle,color,alpha){
  const dx=r*cos(angle),dy=r*sin(angle),tx=width*sin(angle),ty=width*cos(angle)
  c.fillStyle=color;c.globalAlpha=clamp(alpha)
  c.beginPath();c.moveTo(x+dx,y+dy);c.lineTo(x+tx,y-ty);c.lineTo(x-dx,y-dy);c.lineTo(x-tx,y+ty);c.fill()
 }
 function sparkle(c,x,y,r,angle,color,a){
  gem(c,x,y,r,r*.14,angle,color,a);gem(c,x,y,r*.8,r*.14,angle+tau/4,'#fffde6',a)
 }
 function sigil(c,x,y,r,phase,tones,a,clock=false){
  const [edge,light,alt]=tones
  if(a<=0)return
  c.save();c.translate(x,y);c.rotate(phase)
  hoop(c,0,0,r,light,.23,a);hoop(c,0,0,r*.93,edge,.52,a*.85);hoop(c,0,0,r*.74,light,.16,a*.9)
  for(let i=0;i<8;i++){
   const d=i*tau/8,l=r*.87
   hoop(c,0,0,l,light,.42,a,d+.17,.42)
   gem(c,cos(d)*r,sin(d)*r,r*.18,r*.053,d,i%2?alt:light,a)
   if(!clock)line(c,cos(d)*r*.74,sin(d)*r*.74,cos(d+tau*3/8)*r*.74,sin(d+tau*3/8)*r*.74,.18,light,a*.73)
  }
  if(clock){
   c.rotate(-phase)
   if(r>18){
    hoop(c,0,0,r*.64,edge,.22,a)
    c.font='bold '+r*.082+'px Georgia,serif';c.fillStyle=light;c.globalAlpha=a;c.textAlign='center';c.textBaseline='middle'
    const numerals=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
    for(let i=0;i<12;i++){
     const theta=i*tau/12-tau/4
     c.fillText(numerals[i],r*.69*cos(theta),r*.69*sin(theta))
    }
    for(let i=0;i<60;i++){
     if(i%5===0)continue
     const theta=i*tau/60
     line(c,r*.88*cos(theta),r*.88*sin(theta),r*.92*cos(theta),r*.92*sin(theta),.15,light,a)
    }
    glow(c,0,0,4,edge,a);sparkle(c,0,0,3,0,light,a)
   }
   for(let i=0;i<12;i++)line(c,r*.79*cos(i*tau/12),r*.79*sin(i*tau/12),r*.91*cos(i*tau/12),r*.91*sin(i*tau/12),.5,light,a)
   for(const hand of [phase*-3,phase*-.6+1])line(c,0,0,r*.7*cos(hand),r*.7*sin(hand),.53,light,a)
  }
  c.restore()
 }
 function slash(c,x,y,r,tilt,a,tones){
  c.save();c.translate(x,y);c.rotate(tilt)
  for(const [j,k] of [[1,tones[0]],[.54,tones[1]],[.23,'#ffffff']]){
   c.globalAlpha=clamp(a*(j===1?.72:1));c.fillStyle=k
   c.beginPath();c.moveTo(-r,r*.22);c.quadraticCurveTo(0,-r*(.29+j*.22),r,r*.22)
   c.quadraticCurveTo(0,-r*.29,-r,r*.22);c.fill()
  }
  c.restore()
 }
 function ray(c,x,y,tx,ty,wide,tones,a){
  const midX=(x+tx)/2,midY=(y+ty)/2,len=Math.hypot(tx-x,ty-y)/2,ang=Math.atan2(ty-y,tx-x)
  gem(c,midX,midY,len,wide,ang,tones[0],a*.68)
  gem(c,midX,midY,len,wide*.47,ang,tones[1],a)
  gem(c,midX,midY,len,wide*.18,ang,'#fff',a)
 }
 function flight(c,s,a,t,tones){
  const k=clamp((t-.14)/.25)
  if(!k||k>=1)return
  const from=s.src,dx=a.x-from.x,dy=a.y-from.y,arc=Math.min(10,Math.abs(dx)*.17)
  const x=from.x+dx*k,y=from.y+dy*k-arc*sin(k*Math.PI),j=Math.max(0,k-.39)
  ray(c,from.x+dx*j,from.y+dy*j-arc*sin(j*Math.PI),x,y,s.special?1.1:.7,tones,.98)
  glow(c,x,y,5,tones[0],.92);sparkle(c,x,y,2.4,k*4,tones[1],1)
 }
 function sparks(c,a,p,tones,count,strength,seed,heal=false){
  const life=1-p
  for(let i=0;i<count;i++){
   const ang=i*2.399+seed
   const travel=(5+((i*7+seed)%12))*strength*ease(p)
   const x=a.x+cos(ang)*travel,y=a.y+(heal?-1:sin(ang))*travel*.82+(heal?4:8*p*p)
   const color=i%3===0?tones[2]:i%3===1?tones[1]:tones[0]
   if(i%4===0)sparkle(c,x,y,(1+i%3)*life+.3,ang+p*.56,color,life)
   else gem(c,x,y,(1+i%4*.52)*life,.18+life*.24,ang+p*.58,color,life)
  }
 }
 function breakShield(c,a,p,count){
  const x=a.x,y=a.y,rad=9,alpha=1-p
  for(let i=0;i<count;i++){
   const ang=i*tau/count,dist=rad+ease(p)*(3+(i%4)*2.2)
   const X=x+cos(ang)*dist,Y=y+sin(ang)*dist+p*p*5
   gem(c,X,Y,3.1*alpha+.4,.92*alpha+.12,ang+1.35+p*4,'#8bf9ff',alpha)
   line(c,X,Y,X+cos(ang+1.35+p*4)*2.5*alpha,Y+sin(ang+1.35+p*4)*2.5*alpha,.3,'white',alpha)
  }
  hoop(c,x,y,rad+7*ease(p),'#82f5ff',.65,alpha)
 }
 function support(c,a,p,detail,seed){
  const heal=a.heal>0,tones=heal?['#31e699','#ceffd8','#80ffe5']:['#539bff','#a8fbff','#88bbff']
  const v=Math.max(0,1-p),r=5+ease(p)*5
  glow(c,a.x,a.y,r,tones[0],v*.56)
  c.save();c.translate(a.x,a.y+6);c.scale(1,.31)
  hoop(c,0,0,r,tones[1],.65,v);hoop(c,0,0,r*1.16,tones[0],.6,v)
  c.restore()
  if(a.shield){
   c.save();c.translate(a.x,a.y);c.beginPath()
   for(let j=0;j<6;j++){const ang=tau*j/6+tau/4;c.lineTo(r*cos(ang),r*sin(ang))}
   c.closePath();c.strokeStyle='#86e8ff';c.lineWidth=.55;c.globalAlpha=v;c.stroke();c.globalAlpha=v*.12;c.fillStyle='#67d3ff';c.fill()
   c.restore()
  }
  for(let j=-1;j<=1;j++){
   const x=a.x+j*5,y=a.y-9*p-2*cos(seed+j)
   line(c,x,a.y+4,x,y,.35,tones[1],v*.7)
   if(heal){line(c,x-1.2,y,x+1.2,y,.73,'#bcffdb',v);line(c,x,y-1.2,x,y+1.2,.73,'#bcffdb',v)}
   else sparkle(c,x,y,1.7,0,tones[1],v)
  }
  if(detail)sparks(c,a,p,tones,6,.72,seed,true)
 }
 function strike(c,s,a,p,detail){
  const tones=s.tones,[edge,light,alt]=tones,v=1-p,x=a.x,y=a.y,sign=s.dir
  const power=s.scale*(a.crit?1.18:1),r=power*(4+ease(p)*11),angle=(a.i%2?1:-1)*.66
  if(a.break)breakShield(c,a,p,detail?12:7)
  glow(c,x,y,14*power,edge,.78*v)
  if(s.melee){
   slash(c,x,y,r*1.2,angle,v,tones)
   if(a.crit||a.pieces.length>1)slash(c,x,y,r*.9,-angle,v,tones)
  }else if(s.special){
   switch(s.u.e){
    case 1:
     for(let n=-1;n<=1;n++){
      const rx=x+n*3*ease(p),h=(n?12:23)*power*(.45+sin(p*Math.PI))
      ray(c,rx+sign*h*.24,y-h,rx-sign*1.5,y+5,n?1.7:3.8,tones,v)
     }
     hoop(c,x,y,r,edge,1.1*v,v);break
    case 2:
     for(let n=0;n<3;n++){
      const t=n*tau/3+p*4
      hoop(c,x,y,r*.77,light,.47,v,t,1.42)
      gem(c,x+cos(t)*r*.77,y+sin(t)*r*.77,3.3*v,.78*v,t-.9,edge,v)
     }
     slash(c,x,y,r,angle-p*2,v,tones);break
    case 3:
     for(let n=-2;n<=2;n++){
      const ang=-Math.PI/2+n*.45,dist=(n===0?8:6)*ease(p*2)
      gem(c,x+cos(ang)*dist,y+sin(ang)*dist+4,dist+.7,1.9,ang,n%2?alt:light,.94*v)
      line(c,x,y+5,x+cos(ang)*dist*2,y+sin(ang)*dist*2+4,.26,'#fff',v)
     }
     hoop(c,x,y,r*.76,edge,.55,v);break
    default:
     sparkle(c,x,y,r,p*.44,light,v)
     hoop(c,x,y,r*.86,edge,.52,v)
     if(detail)hoop(c,x,y,r,light,.2,v)
   }
  }else{slash(c,x,y,r,angle,v,tones)}
  sparkle(c,x,y,Math.max(0,(1-p*2)*power*9),.06,light,v)
  if(a.crit)ray(c,x-r*1.24,y,x+r*1.24,y,1.1*v,tones,v)
  const parts=Math.min(a.pieces.length,4)
  for(let i=1;i<parts;i++){
   const q=(p-i*.14)*2.1
   if(q>0&&q<1)slash(c,x+sin(i)*2,y+cos(i)*3,9*(.42+ease(q)),i*1.37+.2,1-q,tones)
  }
  sparks(c,a,p,tones,(detail?14:6)+(s.heavy?3:0),power,s.seed+a.i)
  if(a.dead)sparks(c,a,clamp(p*1.1),['#ffe576','#fff5d8','#cbbdff'],detail?16:6,1.32,12,true)
 }
 function ultimate(c,f,s,t,q,detail){
  const [edge,light,alt]=s.tones,source=s.src
  const k=clamp(t/.39),a=sin(Math.PI*clamp(t*1.13)),v=1-ease(q)
  const x=s.u.j===17?50:s.u.j===35?62:s.support?27:72,y=f.h*.55
  const radius=(s.u.j===17?35:26)*(.3+.7*ease(k))*(1+q*.42)
  if(s.u.j===35){
   const sy=f.h*.36,rad=radius*.51
   glow(c,x,sy,rad*2.35,'#ff7018',a)
   c.globalCompositeOperation='source-over';c.globalAlpha=a*.94;c.fillStyle='#140c29'
   c.beginPath();c.arc(x,sy,rad,0,tau);c.fill()
   c.globalCompositeOperation='lighter'
   for(let i=0;i<12;i++){
    const theta=i*tau/12+t*1.3
    glow(c,x+rad*cos(theta),sy+rad*sin(theta),rad*(.32+.13*sin(i*6+12*t)),'#ff5b19',a*.91)
    hoop(c,x,sy,rad*(1+.04*sin(i*8+t*22)),'#ff7322',.46,a,theta,.49)
    if(detail)hoop(c,x,sy,rad*(1.25+.05*sin(i*2+t*9)),'#ffb454',.17,a*.85,theta,.35)
   }
   c.globalCompositeOperation='source-over'
   c.fillStyle='#0e0823';c.globalAlpha=a*.96;c.beginPath();c.arc(x,sy,rad*.94,0,tau);c.fill()
   c.globalCompositeOperation='lighter'
   hoop(c,x,sy,rad,'#ffc75b',.88,a)
   sparkle(c,x+cos(t*5)*rad,sy+sin(t*5)*rad,5.3,t*4,'#fff2cc',a)
   if(detail)for(let i=0;i<26;i++){
    const theta=i*2.4-t*1.7,dist=rad*(.12+(i%9)*.082)
    gem(c,x+dist*cos(theta),sy+dist*sin(theta),.12+(i%4)*.08,.13,theta,'#ffd6c4',a*.86)
   }
   hoop(c,x,sy,rad*1.05,'#ff5225',.52,a)
   for(let i=0;i<(detail?32:16);i++){
    const angle=i*2.4+t*1.85,dist=rad*(1.13+.12*sin(i*6+t*23))
    gem(c,x+dist*cos(angle),sy+dist*sin(angle),rad*.24,.45,angle+.67,edge,a)
   }
   if(q>0)for(const b of s.targets)ray(c,x,sy+rad*.85,b.x,b.y+6,3.8*v,s.tones,v)
  }else{
   sigil(c,x,y,radius,t*1.63,s.tones,a*.8,s.u.j===17)
   if(s.u.j===34){
    for(let n=0;n<5;n++){
     c.beginPath();c.globalAlpha=a*.65;c.strokeStyle=n%2?alt:light;c.lineWidth=.24
     c.moveTo(0,y+10+n*1.5);c.bezierCurveTo(32,y-20,60,y+23,100,y-14+n*1.7);c.stroke()
    }
    for(let n=0;n<9;n++)sparkle(c,9+n*10,y+sin(n+t*3)*9,2.9,t*1.8,light,a)
   }
   if(s.u.j===17)for(const ally of s.allies)line(c,x,y,ally.x,ally.y,.33,light,a*.9)
  }
  if(detail)for(let i=0;i<19;i++){
   const ang=i*2.4+s.seed,dist=radius+18*(1-k)+9*sin(ang*3)+18*q
   sparkle(c,x+dist*cos(ang),y+dist*sin(ang),.6+i%4*.42,ang,light,a*.82)
  }
  if(q>0&&s.targets.length){
   const focus=s.main
   hoop(c,focus.x,focus.y,6+ease(q)*39,light,.35,v)
   for(let i=0;i<(detail?23:10);i++){
    const ang=i*2.4
    const dist=12+ease(q)*36+i%5*6
    ray(c,focus.x+cos(ang)*dist,focus.y+sin(ang)*dist,focus.x+cos(ang)*(dist+21),focus.y+sin(ang)*(dist+21),.58,s.tones,v*.72)
   }
  }
 }
 function draw(f,s,t,q){
  const c=f.pen,detail=f.tier===2,source=s.src,tones=s.tones
  c.clearRect(0,0,100,f.h)
  if(t>=1)return
  c.save()
  c.beginPath();c.rect(0,f.h*.18,100,f.h*.82);c.clip()
  if(s.ult||s.finish){
   c.fillStyle='#070a23';c.globalAlpha=(s.ult?.19:.12)*sin(Math.PI*t);c.fillRect(0,0,100,f.h)
  }
  c.globalCompositeOperation='lighter'
  if(s.ult&&(!s.art||[17,34,35].includes(s.u.j)))ultimate(c,f,s,t,q,detail)
  if(s.art){
   actions.draw(c,s,f,t,q,detail)
   if(t>=.39)for(const a of s.allies)support(c,a,q,false,s.seed+a.i)
   c.restore();return
  }
  if(t<.54&&(s.targets.length||s.allies.length)){
   const a=sin(Math.PI*t/.54)
   if(s.special&&!s.melee){
    glow(c,source.x,source.y,12,tones[0],a*.64)
    if(s.ult||detail||s.targets.length>1)sigil(c,source.x,source.y,10.5*ease(t/.28),t*2,tones,a*.8)
   }
   if(s.melee){
    const k=ease((t-.17)/.24),to=s.end
    if(k>0)for(let j=-1;j<=1;j++)ray(c,source.x,source.y+j*2,source.x+(to.x-source.x)*k,source.y+(to.y-source.y)*k+j*1.4,1.08,tones,a*.87)
   }else{
    for(const target of s.targets)if(target.i!==s.index)flight(c,s,target,t,tones)
    if(s.support)for(const target of s.allies)flight(c,s,target,t,['#53ffd6','#fffdd6','#a5ffff'])
   }
  }
  if(s.ritual){
   const x=50,y=f.h*.46,a=sin(Math.PI*t)
   hoop(c,x,y,10+t*34,'#d891ff',.46,a)
   hoop(c,x,y,7+t*33,'#ffe5ff',.18,a)
  }
  if(t>=.39){
   const elapsed=clamp((t-.39)/.61)
   for(const a of s.targets)strike(c,s,a,elapsed,detail)
   for(const a of s.allies)support(c,a,elapsed,detail,s.seed+a.i)
  }
  c.restore()
 }
 return {mount,configure,reset,dispose,begin,contact,freeze,tick,prime:actions.prime}
})()
