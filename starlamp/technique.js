// 星灯纪行 · 旅伴动作表。以战斗回放的时钟为准，停帧和倍速下也不再开计时器。
function techniques57({line,ray,gem,glow,hoop,sparkle,slash,sparks,sigil}){
 const tau=Math.PI*2,{sin,cos}=Math
 const clamp=t=>Math.max(0,Math.min(1,t)),ease=t=>1-(1-clamp(t))**3
 // 三色、起手重心和倾角、出手重心和倾角、抛物线高度、出手时刻。
 const moves={
  0:['#439bff','#ffefa2','#fffbd5',-1,-2,-8,4,-4,6,5,.25],
  1:['#ff3822','#ffdd78','#ff8183',-4,1,-12,0,0,9,0,.30],
  2:['#46cb79','#fffaca','#c2ff84',-1,1,5,1,-5,-7,8,.19],
  5:['#9952ff','#ffdeff','#68cdff',-3,-2,-8,4,-6,7,-6,.23],
  6:['#ff8331','#ffed9c','#ef3e53',-3,-1,-8,1,-1,3,10,.215],
  7:['#4899f4','#d9fffe','#a5c8ff',-1,1,-6,0,1,10,0,.32],
  8:['#fcaa39','#ffffba','#97d7ff',-2,-3,-12,3,-3,4,2,.235],
  17:['#f3a14e','#fff5b4','#d8adff',0,1,8,-1,-4,-4,4,.21],
  18:['#ff4c49','#ffe9a1','#ffab3c',-3,1,-6,6,-3,9,7,.18],
  21:['#528bff','#dbfaff','#92edff',-1,1,6,4,-7,1,0,.23],
  22:['#17bb91','#ffef8c','#8cffee',-2,0,6,3,-1,1,4,.24],
  23:['#c456ff','#ffccfe','#ff78a9',-2,0,-15,5,-6,5,9,.20],
  24:['#e4a647','#fff9c8','#81ceff',-2,1,-7,0,0,11,0,.30],
  25:['#23afa9','#d2fffc','#ffcb73',-3,0,-11,3,1,9,-5,.19],
  26:['#8946ff','#f3f3ff','#61dcff',-1,1,9,1,-2,-7,4,.21],
  27:['#ff4f28','#fff6a0','#ff73bc',-2,1,7,4,-8,-8,16,.19],
  29:['#ff6415','#fff395','#ffb329',-1,-4,-12,0,3,7,0,.33],
  32:['#40d0a8','#ffefd1','#f2a7ff',0,0,6,0,-3,-7,11,.21],
  33:['#1a8ee7','#b7ffff','#38eec3',-1,1,8,1,-4,-3,-4,.23],
  34:['#e776fe','#ffffd2','#63e3ff',-2,-2,-8,5,-4,10,6,.24],
  35:['#ff4b12','#fff19b','#ff9241',-2,1,9,2,-3,-8,5,.23]
 }
 const melee=new Set([1,7,24,29])
 let image,visions
 function prime(){
  if(image)return image
  image=new Image();image.decoding='async';image.src=localAsset('actions57.webp')
  visions=new Image();visions.decoding='async';visions.src=localAsset('visions57.webp')
  return image
 }
 function vision(c,cell,x,y,width,angle,opacity){
  if(!visions?.naturalWidth||width<=0||opacity<=0)return
  c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha=clamp(opacity)
  c.globalCompositeOperation='source-over'
  c.drawImage(visions,cell%4*192,cell<4?0:192,192,192,-width/2,-width/2,width,width)
  c.restore()
 }
 function make(w,s,e){
  const j=s.u.j,slot=['basic','skill','ult'].indexOf(e.category)
  if(s.u.side||!moves[j]||slot<0)return
  const el=w.units[s.index].querySelector('.harborUnit')
  if(!el)return
  const tile=inDress(j)?(j===17?21:22):party21Order.indexOf(j)
  const [a,b,c,bx,by,br,hx,hy,hr,arc,release]=moves[j]
  const p=slot===0?.68:slot===1?1:1.18
  const start=s.src,goal=s.main
  const direct=melee.has(j)&&s.targets.length>0
  const dx=goal.x-start.x,dy=goal.y-start.y
  const close=direct?Math.max(0,1-(w.demo?20:13)/Math.max(1,Math.hypot(dx,dy))):0
  const ax=direct?dx*close:hx*p,ay=direct?dy*close+hy:hy*p
  const frames=[[0,0,0,0],[.135,bx*p,by*p,br*p]]
  if(direct){
   const leap=j===29?10:j===24?1:j===7?3:5
   frames.push([.266,ax*.37,ay*.37-leap*p,-br*.23],[.38,ax,ay,hr])
   if(j===1&&slot===2)frames.push([.48,ax-3,ay-3,-13],[.58,ax+2,ay+1,9])
   else frames.push([.51,ax-1,ay+1,hr*.42])
   frames.push([.72,ax*.48,ay*.48-4*p,-6],[.87,-1,.6,2])
  }else{
   frames.push([release+.025,ax,ay,hr])
   if(j===23)frames.push([.37,ax+2,ay-1,-16],[.5,ax-1,ay+1,11],[.61,ax-2,ay-1,-7])
   else if(j===6||j===8||j===21)frames.push([.355,ax-3,ay-1,-6],[.54,ax-2,ay+1,1])
   else if(j===17||j===26||j===32)frames.push([.38,ax,ay-1,hr-6],[.51,ax,ay,hr+7],[.65,ax,ay-1,hr-3])
   else frames.push([.43,ax+1,ay-1,hr*.52],[.61,ax*.56,ay*.65,0])
   frames.push([.82,0,.55,1])
  }
  frames.push([1,0,0,0])
  const player=w.units[s.index].querySelector('.motion')
  warMotion(w,player,frames.map(([offset,x,y,rot])=>({offset,transform:'translate3d('+x+'cqw,'+y+'cqw,0) rotate('+rot+'deg)',easing:'cubic-bezier(.27,.54,.45,1)'})))
  el.style.setProperty('--col57',(tile%6*20)+'%')
  s.art={j,slot,p,el,row:Math.floor(tile/6),mode:0,release,arc,ax,ay,direct}
  s.tones=[a,b,c];s.melee=direct
  prime()
 }
 function step(s,t){
  const m=s.art
  if(!m||!image?.naturalWidth)return
  let pose=t<.038||t>.8?0:t<m.release?1:2
  if(t>.69&&t<.8&&m.direct)pose=1
  if(m.mode===pose)return
  m.mode=pose
  m.el.classList.toggle('pose57',pose>0)
  if(pose)m.el.style.setProperty('--row57',(m.row+(pose-1)*4)*100/7+'%')
 }
 function reset(s){
  if(s?.art)s.art.el.classList.remove('pose57')
 }
 function petal(c,x,y,size,angle,color,a){
  c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha=clamp(a);c.fillStyle=color
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(size*.2,-size*.64,size,0)
  c.quadraticCurveTo(size*.45,size*.69,0,0);c.fill();c.restore()
 }
 function flower(c,x,y,r,turn,tones,a){
  for(let i=0;i<6;i++)petal(c,x,y,r,turn+tau*i/6,tones[i%2?1:2],a)
  glow(c,x,y,r*.82,tones[0],a);sparkle(c,x,y,r*.44,turn,'#ffffde',a)
 }
 function path(c,points,width,color,a,fill=false){
  c.beginPath();c.moveTo(...points[0])
  for(let i=1;i<points.length;i++)c.lineTo(...points[i])
  c.globalAlpha=clamp(a);c.lineWidth=width
  if(fill){c.closePath();c.fillStyle=color;c.fill()}
  else{c.strokeStyle=color;c.stroke()}
 }
 function kite(c,x,y,r,tones,a){
  const P=[[-.78,-.61],[0,-1],[.78,-.61],[.63,.39],[0,1],[-.63,.39],[-.78,-.61]].map(([X,Y])=>[x+X*r,y+Y*r])
  path(c,P,.1,tones[0],a*.24,true);path(c,P,.52,tones[1],a)
  path(c,P.map(([X,Y])=>[x+(X-x)*.8,y+(Y-y)*.8]),.25,tones[2],a)
  sparkle(c,x,y-r*.1,r*.61,0,tones[1],a)
 }
 function note(c,x,y,r,ink,a){
  c.save();c.translate(x,y);c.rotate(-.23);c.fillStyle=ink;c.globalAlpha=clamp(a)
  c.beginPath();c.ellipse(0,0,r*.51,r*.34,-.25,0,tau);c.fill()
  line(c,.39*r,0,.39*r,-1.65*r,.16*r,ink,a)
  path(c,[[.39*r,-1.65*r],[1.12*r,-.94*r],[.39*r,-1.22*r]],.15,ink,a,true)
  c.restore()
 }
 function bird(c,x,y,r,t,tones,a){
  c.save();c.translate(x,y);c.scale(r,r)
  const flap=sin(t*21)*.43
  for(const side of [1,-1]){
   const span=side*(1.2+flap)
   path(c,[[.5,0],[-.22,span*.78],[-1.13,span],[-.46,span*.6],[-.95,span*.65],[-.35,span*.31],[-.9,span*.3],[-.1,0]],.1,tones[1],a,true)
   line(c,-.11,0,-.95,span,.039,tones[2],a)
  }
  gem(c,0,0,1.1,.23,0,tones[1],a);gem(c,-.8,0,.55,.17,0,tones[2],a)
  c.restore()
 }
 function arrow(c,x,y,ang,r,tones,a){
  c.save();c.translate(x,y);c.rotate(ang)
  ray(c,-r*2.8,0,0,0,r*.19,tones,a)
  path(c,[[0,0],[-r*.88,-r*.32],[-r*.58,0],[-r*.88,r*.32]],.1,tones[1],a,true)
  for(const d of [-1,1])line(c,-r*1.72,0,-r*2.14,d*r*.32,r*.12,tones[2],a)
  c.restore()
 }
 function mail(c,x,y,r,t,tones,a){
  c.save();c.translate(x,y);c.rotate(.24*sin(t*17)-.28)
  c.globalAlpha=clamp(a);c.fillStyle='#fff3c9';c.fillRect(-r,-r*.63,2*r,r*1.26)
  path(c,[[-r,-r*.63],[0,.15*r],[r,-r*.63]],.29,tones[0],a)
  gem(c,0,r*.16,r*.34,r*.28,0,'#ff4561',a)
  c.restore()
 }
 function stamp(c,x,y,r,t,tones,a){
  const [edge,light]=tones
  hoop(c,x,y,r,edge,.55,a);hoop(c,x,y,r*.8,light,.2,a)
  for(let i=0;i<4;i++){
   const u=t+i*tau/4
   gem(c,x+cos(u)*r,y+sin(u)*r,r*.42,r*.098,u,light,a)
  }
  sparkle(c,x,y,r*.58,t,light,a)
 }
 function travel(c,s,to,t,main){
  const {j,slot,p,release,arc,ax,ay}=s.art
  const k=clamp((t-release+.02)/(.405-release))
  if(!k||k===1)return
  const from=s.src,dx=to.x-from.x-ax-3,dy=to.y-from.y-ay+2
  const point=z=>[from.x+ax+3+dx*z,from.y+ay-2+dy*z-sin(z*Math.PI)*arc*p]
  const [x,y]=point(k),[X,Y]=point(Math.max(0,k-.44)),[edge,light,alt]=s.tones
  const angle=Math.atan2(dy-cos(k*Math.PI)*Math.PI*arc*p,dx)
  if(j===25){
   const start=point(0)
   line(c,...start,x,y,.6,'#9b672d',1);line(c,start[0],start[1]-.25,x,y-.25,.23,light,1)
   for(let i=1;i<8;i++)gem(c,start[0]+(x-start[0])*i/8,start[1]+(y-start[1])*i/8,.67,.29,angle,alt,1)
   hoop(c,x,y,2.1,light,.75,1,angle-2.4,4.56);gem(c,x+1.4,y+1.8,1.35,.58,angle-.8,alt,1);return
  }
  ray(c,X,Y,x,y,.98*p,s.tones,.92)
  glow(c,x,y,5*p,edge,.82)
  if(!main&&slot===2){sparkle(c,x,y,2.8,k*2,light,.9);return}
  switch(j){
   case 0:stamp(c,x,y,2.8*p,t*7,s.tones,1);break
   case 2:flower(c,x,y,3.4*p,t*9,s.tones,1);break
   case 5:hoop(c,x,y,3.1*p,light,1.35,1,-1.42,3.5);break
   case 6:case 8:case 21:arrow(c,x,y,angle,4.8*p,s.tones,1);break
   case 18:mail(c,x,y,3.7*p,t,s.tones,1);break
   case 22:gem(c,x,y,4*p,1.65,angle,alt,1);line(c,X,Y,x,y,.38,light,1);break
   case 23:slash(c,x,y,6.8*p,t*13,1,s.tones);break
   case 26:case 34:note(c,x,y,2.6*p,light,1);break
   case 27:sparkle(c,x,y,4,t*12,light,1);break
   case 32:bird(c,x,y,4*p,t,s.tones,1);break
   case 33:hoop(c,x,y,3*p,light,.59,1);hoop(c,x-3,y+3,1.4,alt,.34,.8);break
   case 35:gem(c,x,y,4*p,1.3,angle,edge,1);hoop(c,x,y,2.4*p,light,.4,1);break
   default:sparkle(c,x,y,3.7*p,t*5,light,1)
  }
 }

 // Each motif follows an actual contact point. The first target carries the large finisher.
 function land(c,s,target,q,detail,isMain){
  const {j,slot,p}=s.art,{x,y}=target,tones=s.tones,[edge,light,alt]=tones
  const u=slot===2,k=ease(q*1.76),a=1-q,h=p*(isMain?1:.74),r=(4+9*k)*h
  const count=detail&&isMain?10:6
  glow(c,x,y,r*1.35,edge,.72*a)
  if(!slot){
   if([6,8,21].includes(j))arrow(c,x+7*k,y-2,-.18,5,tones,a)
   else if(j===18)mail(c,x,y,2.8,q,tones,a)
   else if(j===32)bird(c,x+5*k,y-2,3.2,q,tones,a)
   else if(j===26||j===34)note(c,x,y-5*k,3.8,light,a)
   else if(j===0||j===17)stamp(c,x,y,r*.76,q,tones,a)
   else if(j===2)flower(c,x,y,r*.8,q,tones,a)
   else if(j===35){hoop(c,x,y,r*.68,edge,.7,a);ray(c,x-4,y-12*k,x+1,y+4,1.45,tones,a)}
   else if(j===7){slash(c,x,y,r,.76-q*1.2,a,tones);hoop(c,x,y,r*.8,light,.42,a,.8,2.6)}
   else if(j===22){line(c,x-r,y,x+r,y,.42,light,a);gem(c,x,y,r*.83,1.6,.75-q,alt,a)}
   else if(j===23){for(let i=0;i<3;i++)petal(c,x,y,r,i*tau/3+q*5,tones[i],a*.9)}
   else if(j===24)kite(c,x,y,r*.87,tones,a)
   else if(j===25)hoop(c,x,y,r*.62,light,.9,a,q*6,5.1)
   else if(j===27)for(let i=0;i<6;i++)sparkle(c,x+r*cos(i*1.05),y+r*sin(i*1.05),1.6,i,tones[i%3],a)
   else if(j===29){for(let i=-1;i<=1;i++)gem(c,x+3*i,y+1,r*.72,.91,1.56+i*.41,light,a)}
   else if(j===33)for(let i=-1;i<=1;i++)hoop(c,x+i*3,y+3*i-r*.6,r*.48,alt,.4,a)
   else slash(c,x,y,r,q*1.8-1,a,tones)
   return
  }
  switch(j){
   case 0: // 航标星盘，三向归港齐射
    stamp(c,x,y,r*.83,-q*1.6,tones,a)
    if(u)for(let i=-1;i<=1;i++)ray(c,x-24*h,y+12*i,x+1,y,1.14,tones,a)
    break
   case 1: // 剑印与交叉火斩
    ray(c,x-20*h,y+5,x+13*k,y-3,2.4,tones,a)
    slash(c,x,y,r*1.32,-.94+q*.43,a,tones)
    if(u&&q>.13)slash(c,x,y,r*1.35,1.05-q*.48,a*1.4,tones)
    for(let i=0;i<count;i++)petal(c,x-3+sin(i*7)*r,y-cos(i*4)*r*.72,3.7*a,-q*4+i,i%2?light:edge,a)
    break
   case 2: // 薄荷糖与叶脉
    for(let i=0;i<5;i++)petal(c,x,y,1.08*r,tau*i/5+q,edge,a*.6)
    flower(c,x,y,r*.6,-q,tones,a)
    break
   case 5: // 月相与镜面
    for(let i=0;i<(u?3:1);i++){
     const turn=i*tau/3+q*2
     hoop(c,x,y,r,edge,2.15,a,turn,1.71)
     hoop(c,x,y,r-.85,light,.37,a,turn,1.87)
     sparkle(c,x+r*cos(turn),y+r*sin(turn),2.5,q,alt,a)
    }
    gem(c,x,y,r*.83,r*.24,tau/4,alt,a*.74)
    break
   case 6: // 灯阵与火箭
    for(let i=0;i<(u?5:2);i++){
     const d=i*2.4+q,ex=x+r*cos(d),ey=y+r*sin(d)
     gem(c,ex,ey,2.7,1.82,tau/4,edge,a);gem(c,ex,ey,2,.78,tau/4,light,a)
     line(c,ex,ey+2,ex,ey+4,.27,edge,a)
     ray(c,ex,ey,x,y,.71,tones,a*.8)
    }
    break
   case 7: // 逆潮剑压
    slash(c,x,y,r*1.26,.93-q*1.5,a,tones)
    for(let i=-2;i<=2;i++){
     const X=x+i*r*.42,Y=y+6
     gem(c,X,Y-r*.4,r*(.9-.15*Math.abs(i)),1.7,1.52+.12*i,i%2?edge:light,a*.85)
    }
    if(u)kite(c,x,y,r*.68,tones,a)
    break
   case 8: // 时线与箭影
    for(let i=0;i<3;i++){
     const rad=r*(.5+i*.26)
     hoop(c,x,y,rad,i===1?light:edge,.29,a,q*5+i,4.9)
     const dy=(i-1)*4
     if(u||i===1)arrow(c,x+10*ease(q*2-i*.15),y+dy,0,6.8,tones,a)
    }
    break
   case 17:
    hoop(c,x,y,r,light,.41,a)
    for(let i=0;i<12;i++)gem(c,x+r*cos(i*tau/12),y+r*sin(i*tau/12),1.35,.24,i*tau/12,alt,a)
    line(c,x,y,x+r*cos(-q*8),y+r*sin(-q*8),.47,light,a)
    break
   case 18: // 破蜡与信隼
    for(let i=0;i<(u?4:2);i++)mail(c,x+cos(i*2.3)*r*.75,y+sin(i*2.3)*r*.66-2*q,2.48,q+i,tones,a)
    hoop(c,x,y,r*.48,edge,1.1,a);sparkle(c,x,y,r*.65,.25,light,a)
    if(u&&isMain)bird(c,x+12*k-4,y-12*q,5.5,q,tones,a)
    break
   case 21:
    if(isMain&&!u)bird(c,x-9+14*k,y-10,6,q,tones,a)
    for(let i=-2;i<=2;i++)gem(c,x+i*r*.49,y+3-r*.3,r*(.98-.19*Math.abs(i)),1.4,1.61+i*.31,i%2?light:edge,a)
    if(u)ray(c,x-23*h,y+8,x+15*k,y-6,2.3,tones,a)
    break
   case 22:
    hoop(c,x,y,r,alt,.45,a)
    for(let i=0;i<4;i++){
     const d=tau*i/4-q*.6
     gem(c,x+r*.51*cos(d),y+r*.51*sin(d),r*.66,1.6,d,i%2?light:edge,a)
    }
    if(u){line(c,x,20,x,y+23,.52,light,a);line(c,x-19,y,x+19,y,.32,alt,a)}
    break
   case 23:
    for(let i=0;i<(u?3:2);i++){
     const d=q*6+i*tau/3
     slash(c,x,y,r,d,a,tones)
     flower(c,x+r*cos(d),y+r*sin(d),2.24,d,tones,a)
    }
    break
   case 24:
    kite(c,x,y,r*.94,tones,a)
    if(u)for(let i=-1;i<=1;i++)ray(c,x+i*6,y-23*k,x+i*6,y+5,1.39,tones,a)
    break
   case 25: // 钩索回收
    for(let i=0;i<(u?3:1);i++){
     const X=s.src.x+4,Y=s.src.y+4*(i-1)
     c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo((X+x)/2,(Y+y)/2+sin(q*9+i)*6,x,y)
     c.globalAlpha=a;c.strokeStyle=i?alt:light;c.lineWidth=.42;c.stroke()
     hoop(c,x,y,4+i*2,light,.54,a,q*4+i,4)
    }
    slash(c,x,y,r,-.63,a,tones)
    break
   case 26:
    for(let i=0;i<(u?3:1);i++){
     const X=x+(i-1)*6
     path(c,[[X+6,y-r*1.7],[X-3,y-7],[X+2,y-8],[X-2,y+4]],.85,i===1?light:alt,a)
    }
    for(let i=0;i<4;i++)note(c,x+r*cos(i*1.65),y+r*sin(i*1.65),1.78,i%2?light:alt,a)
    break
   case 27:
    for(let i=0;i<(detail&&isMain?20:11);i++){
     const d=i*2.4,X=x+r*cos(d),Y=y+r*sin(d)+9*q*q
     ray(c,x+cos(d)*r*.68,y+sin(d)*r*.68+5*q*q,X,Y,.53,tones,a)
     sparkle(c,X,Y,1.5,d,tones[i%3],a)
    }
    break
   case 29: // 炉锤落地
    for(let i=-2;i<=2;i++){
     const X=x+i*4,Y=y+6
     path(c,[[X,Y],[X-1.6,Y-r*.25],[X+i*.85,Y-r*.42],[X+i*.62,Y-r*(1.3-Math.abs(i)*.32)]],i===0?1:.6,i%2?edge:light,a)
    }
    c.save();c.translate(x,y+6);c.scale(1,.23);hoop(c,0,0,r*1.57,edge,1.6,a);c.restore()
    break
   case 32:
    bird(c,x+10*k-5,y-6*q,r*.54,q,tones,a)
    for(let i=0;i<4;i++)flower(c,x+r*cos(i*1.6),y+r*sin(i*1.6),2.5,q+i,tones,a)
    break
   case 33:
    for(let i=0;i<4;i++){
     hoop(c,x+i*1.4,y,r-i*.85,i%2?alt:light,.74,a,2.5+q*1.8,3.8)
     hoop(c,x+r*cos(i*1.9),y-11*q+r*.36*sin(i*1.9),1.3+i*.38,light,.39,a)
    }
    if(u)kite(c,x,y,r*.56,tones,a)
    break
   case 34:
    for(let i=0;i<5;i++)sparkle(c,x+r*.69*cos(i*tau/5+q),y+r*.69*sin(i*tau/5+q),i===1?4:2,q,tones[i%3],a)
    hoop(c,x,y,r*.74,alt,.42,a)
    sparkle(c,x,y,r*.82,q*.7,light,a)
    break
   case 35:
    for(let i=-1;i<=1;i++)ray(c,x+i*5+6,y-r*(i?1.14:1.82),x+i*4,y+4,i?1.6:3.3,tones,a)
    hoop(c,x,y,r,edge,.9,a);hoop(c,x,y,r*.75,light,.37,a,q*3,4.6)
    break
  }
 }
 function aura(c,s,o,q){
  const {j,p,slot}=s.art,tones=s.tones,[edge,light,alt]=tones
  const a=1-q,r=(4+ease(q)*6)*p,x=o.x,y=o.y
  switch(j){
   case 2:case 32:
    for(let i=0;i<4;i++){
     const d=tau*i/4+q*2,X=x+cos(d)*r,Y=y+sin(d)*r*.5-6*q
     if(j===32&&i%2)note(c,X,Y,1.8,light,a)
     else flower(c,X,Y,2.6,d,tones,a)
    }
    break
   case 7:case 24:case 33:kite(c,x,y,r,tones,a);break
   case 17:
    for(let i=0;i<2;i++)hoop(c,x,y,r*(.75+.3*i),light,.34,a,i*tau/2-q*5,4.2)
    sparkle(c,x,y-6*q,4,-q,light,a);break
   case 22:
    for(let i=0;i<2;i++){
     const Y=y+5-10*q-i*3
     path(c,[[x-4,Y],[x,Y-2.8],[x+4,Y]],.9,alt,a)
    }
    break
   case 26:case 34:note(c,x+5,y-5*q,2.36,alt,a);break
   case 23:petal(c,x,y,6,q*3,alt,a);break
   default:if(slot)sparkle(c,x,y,r*.56,q,light,a)
  }
 }
 function draw(c,s,f,t,q,detail){
  const {j,slot,p,release,direct,ax,ay}=s.art,tones=s.tones,[edge,light,alt]=tones
  const x=s.src.x,y=s.src.y
  const charge=sin(Math.PI*clamp(t/.43)),v=1-q
  if(t<.43){
   glow(c,x+3,y-1,8*p,edge,.56*charge)
   if(slot){
    c.save();c.translate(x,y+6);c.scale(1,.29)
    hoop(c,0,0,10*ease(t/.24),light,.47,charge)
    hoop(c,0,0,8*ease(t/.24),edge,.9,charge,t*11,4.8);c.restore()
    if(j===5||j===17||j===0||j===8)stamp(c,x+5,y-5,6*p*ease(t/.18),t*5,tones,charge)
    if([6,8,21].includes(j))line(c,x+6,y-8,x+6,y+6,.36,light,charge)
    if(j===2||j===32)flower(c,x+4,y-6,4.6,t*6,tones,charge)
    if(j===26||j===34)for(let i=0;i<3;i++)note(c,x+4+i*3,y-20*t-i,1.7,tones[i],charge)
   }
   if(direct){
    const d=clamp((t-.14)/.24)
    if(d>0)for(let i=-1;i<=1;i++)ray(c,x,y+i*2,x+ax*d,y+ay*d+i*1.6,1.1*p,tones,charge)
   }else for(const o of s.targets)if(o.i!==s.index)travel(c,s,o,t,o===s.main)
  }
  if(slot===2&&j!==35&&j!==17&&j!==34){
   const a=sin(Math.PI*clamp(t*1.15)),F=f.h*.58
   if(j===33){
    const X=14+72*ease(t*.8),Y=F+12-24*sin(Math.PI*t)
    for(let i=0;i<3;i++)hoop(c,X-17-i*2,Y+14,10+i*3,alt,.53,a,1.1,1.84)
    glow(c,X,Y,29,edge,a*.62)
    vision(c,0,X,Y,39+7*a,-.32+t*.91,a)
    for(let i=0;i<7;i++)sparkle(c,X-12-i*3,Y+9+6*sin(i+7*t),.93+i%3*.63,t,light,a)
   }else if(j===1){
    vision(c,3,18+69*t,F-17*sin(t*3.14),32+6*a,-.32+t*.48,a*.93)
   }else if(j===24){
    vision(c,6,x+6,F-8,32+7*a,0,a)
   }else if(j===22||j===0){
    if(j===0)vision(c,4,51,F,31*ease(t/.32),t*.61-.3,a)
    stamp(c,51,F,21*ease(t/.39),q*.88,tones,a*.68)
    if(j===22)for(let i=0;i<5;i++)line(c,22,32+i*14,83,29+i*14,.21,alt,a*.6)
   }else if(j===5){
    vision(c,5,51,F,34*ease(t/.27),-.23+q*.48,a)
    for(let i=-2;i<=2;i++){
     const X=51+i*13,Y=F-13+Math.abs(i)*4
     hoop(c,X,Y,4.5,light,1.32,a,i*.48+t*3,3.7)
     glow(c,X,Y,8,edge,a*.65)
    }
   }else if(j===26||j===32||j===23){
    for(let i=0;i<(detail?5:3);i++){
     c.beginPath();c.moveTo(x,y+i)
     c.bezierCurveTo(42,F-33+i,63,F+22+i*2,91,F-4+i)
     c.strokeStyle=i%2?alt:light;c.lineWidth=j===23?.78:.23;c.globalAlpha=a*.78;c.stroke()
    }
    if(j===32)vision(c,2,23+61*t,F-13*sin(t*5),29,-.18+t*.33,a)
    else if(j===26)hoop(c,31,F+10,26*ease(t/.42),alt,1.13,a,Math.PI,Math.PI)
   }else if(j===6||j===8||j===21||j===18){
    if(j===21)vision(c,1,15+75*ease(t*.81),F-16+12*q,35,-.24+.67*q,a)
    if(j===6)for(let b=-1;b<=1;b++)vision(c,7,47+b*15,F-20*t+4*Math.abs(b),14-3*Math.abs(b),.16*sin(b+7*t),a)
    for(let i=-2;i<=2;i++){
     const k=clamp((t-.19-i*.025)/.34)
     if(k>0&&k<1){
      const X=x+(s.main.x-x)*k,Y=y+(s.main.y-y)*k+sin(k*Math.PI)*(i*7-8)
      if(j===18)mail(c,X,Y,2.8,t+i,tones,a)
      else arrow(c,X,Y,Math.atan2(s.main.y-y+cos(k*Math.PI)*(i*7-8)*Math.PI,s.main.x-x),4.5,tones,a)
     }
    }
   }
  }
  if(t<.39)return
  for(const o of s.targets){
   if(o.i===s.index)continue
   if(o.break)breakGlass(c,o,q)
   land(c,s,o,q,detail,o===s.main)
   sparkle(c,o.x,o.y,Math.max(0,1-2*q)*6.5*p,.11,light,v)
   sparks(c,o,q,tones,(detail?10:5)+(o.dead?4:0),p,s.seed+o.i)
   if(o.dead)sparks(c,o,q,['#ffcd57','#fff9d8','#daabff'],6,1,s.seed,true)
  }
  for(const ally of s.allies)aura(c,s,ally,q)
 }
 function breakGlass(c,o,q){
  for(let i=0;i<8;i++){
   const d=i*tau/8,r=8+ease(q)*8
   gem(c,o.x+cos(d)*r,o.y+sin(d)*r+4*q*q,3*(1-q),.92,d+q*4,'#c9ffff',1-q)
  }
 }
 return {make,step,reset,draw,prime}
}
