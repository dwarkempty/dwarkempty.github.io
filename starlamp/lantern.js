/* 暮星港 · 逐灯。Only consumes the already settled results or a fixed cast preview. */
const lanternShow=(()=>{
 const tau=Math.PI*2,cos=Math.cos,sin=Math.sin
 const tones={R:['#65cfff','#bfefff'],SR:['#b38bff','#f0bfff'],SSR:['#ffc250','#fff6b5'],UR:['#ff5269','#ffb370'],EX:['#8bfaff','#ffacef','#ffe29a','#ae91ff']}
 const tower=new Image()

 let active
 function stop(){
  if(!active)return
  cancelAnimationFrame(active.frame)
  active.hush?.()
  active=null
 }
 function action(n){
  if(n==='映灯'){start([{j:featured[S.banner]}],true);return true}
  if(n==='重映星灯'&&lastLoot.length){start(lastLoot,false,true);return true}
  if(!active)return false
  const {preview,scene,items,index,replay}=active
  if(active.story){
   if(n==='续灯'||n==='关'){show(items,preview,replay,index,true);return true}
   return false
  }
  if(n==='下一灯'){
   if(index+1<items.length&&scene.classList.contains('lit'))show(items,preview,replay,index+1)
   return true
  }
  if(n==='观灯'){
   const clean=scene.classList.toggle('clearArt')
   const button=scene.querySelector('.lightView')
   button.setAttribute('aria-label',clean?'显示旅伴信息':'隐藏旅伴信息')
   button.setAttribute('aria-pressed',String(clean))
   return true
  }
  if(n==='再映'){start([{j:featured[S.banner]}],true);return true}
  if(n==='星灯钟楼'){
   if(items.length>1){
    active.story=true
    cancelAnimationFrame(active.frame)
    meetBell('续灯')
   }else{stop();meetBell(preview?'池2':'结果')}
   return true
  }
  if(n==='关'||n==='收灯'){
   stop()
   if(preview)summon()
   else results(items.length>1)
   return true
  }
  if(n==='快进星灯'){
   active.seek=true
   return true
  }
  return scene.isConnected
 }
 function start(items,preview=false,replay=false){
  show(items,preview,replay,0)
 }
 function show(items,preview,replay,index,resume=false){
  stop()
  if(!tower.src)tower.src='tower.webp'
  const lead=items[index],next=index+1<items.length
  const j=lead.j,material=!!lead.qty,colors=tones[band(j)],many=items.length>1
  const prism=band(j)==='EX'
  const reduced=harborSound.reduced()
  if(reduced&&!preview&&!replay&&!many)return results()
  const c=document.querySelector('#cover')
  c.hidden=false
  const title=preview?'演出预览':material?'星砂凝结':lead.fresh?'初次相遇':'故友重逢'
  c.innerHTML=`<section class="starlit ${band(j)} ${material?'sandLight':''}" role="dialog" aria-label="逐灯 · ${title}" style="--lit:${colors[0]};--lit2:${colors[1]}">
  ${prism?'<div class=prismRim aria-hidden=true></div>':''}<div class=lightImage>${material?face(j):poster(j)}</div>
  <button hidden class=lightView data-go=观灯 aria-label="隐藏旅伴信息" aria-pressed=false></button>
  <canvas class=lightFilm aria-hidden=true></canvas>
  <div class=lightHead><span>${many?(replay?'回放':'逐灯')+'　'+(index+1)+' / '+items.length:'✧　'+(preview?'演出预览':replay?'演出回放':'暮星港')+'　/　'+['星河','时弦','灯火'][S.banner]}</span><button data-go=收灯>${preview?'退出':many?'全部开启':'跳过'} 〉</button></div>
  <button class=lightSeek data-go=快进星灯 aria-label="直接揭晓"></button>
  <div class=lightIntro><strong>${prism?'虹 冕':'逐 灯'}</strong><span>${prism?(j===XIA?'等灯火亮起':'听时光回响'):'循星火，赴此约'}</span></div>
  <div class=lightReveal hidden aria-live=polite>
   <div class=lightTag>✦　${title}　·　${houses[element[j]]}　✦</div>
   <div class=lightName>${tagQ(j)} <strong>${names[j]}</strong></div>
   <div class=lightJob>${jobs[j]}${material?'　·　星砂 ×'+lead.qty:!preview&&!lead.fresh?'　·　同名本体 +1':''}</div>
   ${!material?'<div class=lightTale>'+tales[j]+'</div>':''}
   <div class=lightFoot>${j===XIA?'<button data-go=星灯钟楼>灯火短篇</button>':preview?'<button data-go=再映>重播</button>':''}
   <button data-go=${next?'下一灯':'收灯'}>${next?'下一位':preview?'返回唤星塔':'查看结果'}　›</button></div>
  </div></section>`
  const scene=c.firstElementChild,canvas=scene.querySelector('canvas')
  const state=active={scene,preview,replay,items,index,frame:0}
  const ctx=canvas.getContext('2d'),intro=scene.querySelector('.lightIntro')
  const reveal=scene.querySelector('.lightReveal'),seek=scene.querySelector('.lightSeek')
  const skip=scene.querySelector('.lightHead button')
  skip.focus({preventScroll:true})
  let shown=false
  function finish(){
   if(shown)return
   if(!resume)harborSound.cue('spark')
   shown=true;seek.remove();intro.remove();reveal.hidden=false
   scene.querySelector('.lightView').hidden=material
   scene.classList.add('lit')
   skip.textContent=preview?'退出 〉':next?'全部开启 〉':'结果 〉'
   if(skip===document.activeElement)reveal.querySelector('button:last-child').focus({preventScroll:true})
  }
  if(!ctx||reduced||resume){finish();canvas.hidden=true;return}
  const focus=material?[50,40]:artEdition()?[50,21]:urFocus[j]?urFocus[j].slice(0,2):[(faceFocus[heroIcon(j)][0]%50)*2,faceFocus[heroIcon(j)][1]]
  const paint=director(ctx,colors,many&&!index,focus,prism)
  // On later cards use only the short star aperture, with no flash of the uncovered portrait.
  const offset=index?(prism?1.49:2.86):0
  if(!index)harborSound.cue('light')
  paint(offset)
  let begin,previous=-100
  function tick(now){
   if(active!==state||!scene.isConnected)return
   begin??=now-offset*1000
   let t=(now-begin)/1000
   if(state.seek&&t<3.72){begin=now-3720;t=3.72}
   if(prism&&!state.chimed&&t>=1.64&&t<3.2){state.chimed=true;state.hush=harborSound.cue('prism')}
   if(!prism&&!state.ring&&t>=1.76&&t<2.8){state.ring=true;harborSound.cue('bell')}
   if(t>=3.25)finish()
   if(!shown)intro.style.opacity=String(1-smooth(.55,1.12,t))
   if(t<4.8||now-previous>40){
    paint(t)
    previous=now
   }
   if(t<12)state.frame=requestAnimationFrame(tick)
   else canvas.hidden=true
  }
  state.frame=requestAnimationFrame(tick)
 }
 const clamp=x=>Math.max(0,Math.min(x,1))
 function smooth(a,b,x){const p=clamp((x-a)/(b-a));return p*p*(3-2*p)}
 function director(g,palette,many,focus,prism){
  const canvas=g.canvas,W=400,C=200
  let H=720,Y=340
  const gold='#ffdc93',white='#fffde3',blue='#8dfaff',ink='#101334'
  let seed=415
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const dust=Array.from({length:175},()=>[random(),random(),random(),random()])
  const paintColor=(k)=>palette[k%palette.length]
  function gradient(x,y,r,col){
   const a=g.createRadialGradient(x,y,0,x,y,r)
   a.addColorStop(0,col);a.addColorStop(.25,col+'78');a.addColorStop(1,col+'00')
   return a
  }
  function halo(x,y,r,col,opacity=1){
   g.save();g.globalAlpha*=opacity;g.globalCompositeOperation='lighter'
   g.fillStyle=gradient(x,y,r,col);g.fillRect(x-r,y-r,2*r,2*r);g.restore()
  }
  function path(points,stroke,width=1,fill=null){
   g.beginPath()
   for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
   if(fill){g.fillStyle=fill;g.fill()}
   if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke()}
  }
  function star(x,y,r,col,aspect=1){
   path([x,y-r,x+r*.14,y-r*.13,x+r*aspect,y,x+r*.14,y+r*.13,x,y+r,x-r*.14,y+r*.13,x-r*aspect,y,x-r*.14,y-r*.13],null,0,col)
  }
  function ring(r,col,w=1){
   g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.arc(0,0,r,0,tau);g.stroke()
  }
  // Project a hexagonal glass lantern. Each face and roof panel turns at its own depth.
  function lamp(x,y,s,turn,tilt){
   g.save();g.translate(x,y);g.rotate(tilt);g.scale(s,s)
   halo(0,0,125,'#ff983f',.68)
   const point=(i,r,h)=>[sin(turn+i*tau/6)*r,h+cos(turn+i*tau/6)*r*.23]
   const panels=[0,1,2,3,4,5].sort((a,b)=>cos(turn+(a+.5)*tau/6)-cos(turn+(b+.5)*tau/6))
   path([0,42,0,101],gold,1.4)
   path([0,70,4,80,0,99,-4,80,0,70],gold,1,'#ff8353')
   star(0,104,7,white)
   for(const i of panels){
    const z=cos(turn+(i+.5)*tau/6),edge='#f7bd72'
    const a=point(i,33,-31),b=point(i+1,33,-31),d=point(i,25,34),e=point(i+1,25,34)
    const light=g.createLinearGradient(0,-32,0,44)
    light.addColorStop(0,'#ee7751');light.addColorStop(.43,z>.55?'#ffffbf':'#ffca6b');light.addColorStop(1,'#cb482f')
    path([...a,...b,...e,...d,...a],'#502140',2,light)
    path([...d,...e,...point(i+1,31,43),...point(i,31,43),...d],edge,1,'#1d2148')
    path([...point(i,31,43),...point(i+1,31,43),0,59],edge,1,'#213b5b')
    path([...a,...point(i,29,0),...d],gold,1.7)
    if(z>.35){
     const [mx,my]=point(i+.5,25,0)
     star(mx,my,14,'#e67e32',.56*z);star(mx,my,9,white,.5*z)
    }
    const p=point(i,43,-34),q=point(i+1,43,-34)
    path([...p,...q,...point(i+1,15,-51),...point(i,15,-51),...p],gold,1,z>.6?'#274468':'#191b44')
    path([...p,...q,...b,...a,...p],gold,.9,'#7c4138')
    if(z>.35)path([...point(i+.5,32,-40),...point(i+.5,19,-48)],blue,1.6)
   }
   path([-14,-51,0,-65,14,-51,-14,-51],gold,1,'#3783a1')
   g.translate(0,-69);ring(7,gold,2);g.translate(0,69)
   halo(0,1,42,'#ffb039',.73)
   g.restore()
  }
  function dial(r,rot,tilt,col,detail){
   g.save();g.rotate(rot);g.scale(1,Math.max(.025,Math.abs(tilt)))
   ring(r,col,1.25);ring(r*.969,col,.55)
   for(let k=0;k<72;k++){
    g.rotate(tau/72)
    if(k%6===0){
     path([0,-r-9,4,-r,0,-r+9,-4,-r,0,-r-9],col,.9,ink)
     star(0,-r,4,white)
     if(detail)path([0,-r*.86,r*.43,-r*.745,r*.745,-r*.43],col,.7)
    }else if(detail)path([0,-r*.94,0,-r*(k%3?.915:.88)],col,.7)
   }
   g.restore()
  }
  function flight(t){
   const rise=smooth(.42,1.84,t),lift=smooth(.64,2.3,t)
   const zoom=1+.26*t+1.8*lift**4
   let anchor=H*(.065+.37*lift)
   const w=Math.max(W,H*.535)*zoom
   g.fillStyle='#100e33';g.fillRect(0,0,W,H)
   const top=anchor-.092*w
   if(tower.naturalWidth){
    g.drawImage(tower,C-w/2,top,w,w*1672/940)
    // Feather the edge of the painted sky as the camera clears the spire.
    const veil=g.createLinearGradient(0,top+1,0,top+.086*w)
    veil.addColorStop(0,'#100e33');veil.addColorStop(1,'#100e3300')
    g.fillStyle=veil;g.fillRect(0,0,W,top+.086*w)
   }
   const sky=g.createLinearGradient(0,0,0,H)
   sky.addColorStop(0,'#04082500');sky.addColorStop(.55,'#18103946');sky.addColorStop(1,'#090625ec')
   g.fillStyle=sky;g.fillRect(0,0,W,H)
   const night=smooth(1.52,2.24,t)
   if(night){
    g.globalAlpha=night;g.fillStyle='#080d29';g.fillRect(0,0,W,H)
    halo(C,Y,310,'#41358c',.8);g.globalAlpha=1
   }
   if(night>.1){
    g.save();g.translate(C,H*.43);g.rotate(.27*t)
    g.globalAlpha=night*.32
    for(let i=0;i<72;i++){
     const [a,b,z]=dust[i],r=186+170*a
     g.rotate(tau/72)
     path([0,r,0,r+8+z*85],i%3?'#918ce1':paintColor(i),.3+.6*b)
    }
    g.restore()
   }
   for(const [a,b,z,v] of dust){
    const x=C+(a-.5)*W*(1+lift*z),y=(H*(b+1+lift*.14-z*t*.13))%H
    g.globalAlpha=.5+.43*sin(v*14+t*3)
    star(x,y,1+z*z*3,z>.67?gold:'#e1faff',.66)
   }
   g.globalAlpha=1
   halo(C,anchor,40+rise*82,gold,.74)
   star(C,anchor,22+13*rise,white,1.45)
   function pos(k,p){
    const a=k*2.4+p*6,v=(k===0?60:106+30*sin(k))
    return [C+sin(a)*v*sin(Math.PI*p)+(k===0?0:cos(k*2.4)*153*(1-p)),H*(k===0?.61:.94)*(1-p)+anchor*p]
   }
   const count=many?10:1
   for(let k=count-1;k>=0;k--){
    const p=k===0?rise:smooth(.28+k*.042,1.45+k*.05,t)
    if(p>=1)continue
    const [x,y]=pos(k,p)
    for(let i=1;i<=24;i++){
     const u=Math.max(0,p-i*.009)
     g.globalAlpha=(1-i/25)*.88
     path([...pos(k,u),...pos(k,Math.min(p,u+.01))],i%4?gold:white,(1-i/25)*(k?2:4))
    }
    g.globalAlpha=1
    if(k===0)lamp(x,y,(1.1+.04*sin(6*t))*(1-p)**.74,t*1.45,.13*sin(t*5))
    else{halo(x,y,18,gold);star(x,y,7,white)}
   }
  }
  function portal(t){
   const open=smooth(1.48,2.28,t),burst=smooth(2.72,3.62,t),spin=t-1.48
   const color=paintColor(0)
   g.save();g.translate(cx,Y);g.globalAlpha=open
   const r=152*(.1+.9*open)*(1+burst**2*3.6)
   halo(0,0,240,color,.45)
   dial(r,spin*.67,1,gold,true)
   dial(r*.78,-spin*1.32,cos((1-open)*5+burst*3),paintColor(1),true)
   dial(r*1.16,spin*.83+.5,cos(spin*3.6),color,false)
   for(let k=0;k<(many?10:1);k++){
    const a=k*tau/10+spin*2.8,rad=many?r*(.71-.69*smooth(2.32,2.85,t)):0
    halo(cos(a)*rad,sin(a)*rad,25,paintColor(k))
    star(cos(a)*rad,sin(a)*rad,11,white)
   }
   g.rotate(-spin*.6)
   for(let k=0;k<8;k++){
    g.rotate(tau/8)
    path([0,-r*.1,0,-r*(k%2?.28:.52)],paintColor(k),1.2)
    star(0,-r*(k%2?.28:.52),k%2?5:10,paintColor(k))
   }
   g.rotate(spin*.6)
   const big=1+burst*3
   halo(0,0,98*big,color)
   star(0,0,72*big,paintColor(1),.74);star(0,0,54*big,white,.65)
   g.restore()
  }
  let cx=C
  return t=>{
   const width=canvas.clientWidth||400,height=canvas.clientHeight||720
   const px=Math.min(2,window.devicePixelRatio||1,880/width)
   if(canvas.width!==Math.round(width*px)||canvas.height!==Math.round(height*px)){
    canvas.width=Math.round(width*px);canvas.height=Math.round(height*px)
   }
   H=W*canvas.height/canvas.width
   const lock=smooth(2.44,3.05,t),imageW=Math.min(W,H/2)
   cx=C+lock*(focus[0]/100-.5)*imageW
   Y=H*.435+lock*(H*.065+imageW*2*(focus[1]/100-.5))
   g.setTransform(canvas.width/W,0,0,canvas.width/W,0,0)
   g.clearRect(0,0,W,H)
   if(t<3.75){
    flight(Math.min(2.38,t))
    if(t>1.48){if(prism)prismClock(g,t,cx,Y,H);else portal(t)}
    if(t>2.92){
     const radius=(H+W)*.72*smooth(2.92,3.75,t)
     g.save();g.translate(cx,Y);g.rotate(Math.PI/4)
     g.globalCompositeOperation='destination-out';g.fillStyle='#000'
     g.fillRect(-radius,-radius,2*radius,2*radius)
     g.globalCompositeOperation='source-over'
     g.strokeStyle=prism?prismPaint(g,t,2*radius):gold;g.lineWidth=prism?6:3;g.strokeRect(-radius,-radius,2*radius,2*radius)
     g.restore()
    }
   }
   if(prism&&t>2.7)prismFall(g,t,cx,Y,H)
   if(t>2.76){
    const elapsed=t-2.76,fade=(1-smooth(10,12,t))
    g.save();g.translate(cx,Y)
    for(const [a,b,z,v] of dust){
     const angle=a*tau,dist=(1-Math.exp(-elapsed*2.3))*(34+500*b)
     const x=cos(angle)*dist,y=sin(angle)*dist
     const col=paintColor(Math.floor(v*8))
     g.globalAlpha=fade*(.4+.38*cos(t*3+v*6))
     if(elapsed<1.2)path([x,y,x*(.6+.4*elapsed/1.2),y*(.6+.4*elapsed/1.2)],col,z*2)
     if(z>.52)star(x,y-elapsed*11,2+z*3,col,.65)
    }
    g.restore()
   }
  }
 }
 return {action,start}
})()

// 虹冕。投影进同一画布，镜头和逐灯的裁剪共用中心点。
function prismPaint(g,t,size){
 const gradient=g.createLinearGradient(-size*.7,0,size*.7,0)
 for(let k=0;k<=10;k++)gradient.addColorStop(k/10,'hsl('+((t*130+k*42)%360)+' 96% 77%)')
 return gradient
}
function prismClock(g,t,x,y,H){
 const pi=Math.PI,turn=pi*2,entry=Math.min(1,(t-1.48)/.55),burst=Math.max(0,(t-2.75)*1.68)
 const phase=t-1.48,r=145*(1-(1-entry)**3+burst**3*1.9)
 g.save();g.translate(x,y);g.globalAlpha=entry
 const color=prismPaint(g,t,r*2),gold='#ffe9ae'
 function poly(points,fill,outline,width=1){
  g.beginPath()
  for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
  if(fill){g.closePath();g.fillStyle=fill;g.fill()}
  if(outline){g.strokeStyle=outline;g.lineWidth=width;g.stroke()}
 }
 function orbit(rad,width,c){
  g.beginPath();g.arc(0,0,rad,0,turn);g.strokeStyle=c;g.lineWidth=width;g.stroke()
 }
 g.fillStyle='#070922dc';g.fillRect(-400,-H,800,H*2)
 g.save();g.globalCompositeOperation='lighter'
 for(let i=0;i<3;i++){
  g.rotate(.84+t*.12)
  for(let a=0;a<28;a++){
   const f=a/28
   g.beginPath();g.moveTo(-H,r*f)
   g.bezierCurveTo(-r,-r*(2+f),r,r*(1.6-.6*f+Math.sin(t*3)),H,-r)
   g.lineWidth=2+f*3;g.strokeStyle='hsla('+(t*140+i*100+f*95)+' 85% 57% / '+(.09*(1-f))+')';g.stroke()
  }
 }
 g.restore()
 const disc=g.createRadialGradient(0,0,0,0,0,r*1.7+.01)
 for(const [stop,c] of [[0,'#fdfffd'],[.11,'#8892ff'],[.32,'#272060'],[.48,'#171c43'],[.57,'#4c409b'],[.66,'#68adff22'],[1,'#00000000']])disc.addColorStop(stop,c)
 g.fillStyle=disc;g.fillRect(-2*r,-2*r,4*r,4*r)
 g.save();g.rotate(phase*.4)
 for(let i=0;i<24;i++){
  g.rotate(pi/12)
  const len=r*(1.1+.13*Math.cos(phase*5+i*.52)+(i%2?.08:.32))
  poly([-r*.073,-r*.94,0,-len,r*.073,-r*.94,0,-r*.86],'hsla('+(15*i+t*140)+' 91% 65% / .5)',color,1.1)
  poly([0,-len,0,-r*.86,r*.073,-r*.94],'#ffffff52')
 }
 g.restore()
 orbit(r,4,color);orbit(r*.96,1,gold);orbit(r*.73,1,gold);orbit(r*.62,1,color)
 g.save()
 for(let k=0;k<60;k++){
  g.rotate(pi/30)
  if(k%5)poly([0,-r*.96,0,-r*.91],null,gold)
  else{
   poly([0,-r*.94,r*.04,-r*.84,0,-r*.74,-r*.04,-r*.84],k%15?color:'#ffef95',gold)
   poly([0,-r*.62,0,-r*.52],null,color,1.4)
  }
 }
 g.restore()
 const left=Math.max(0,1-phase/1.23)
 for(const a of [1,-1]){
  g.save();g.rotate(a*(left**2*turn*(a>0?2:1)+.26*(1-entry)))
  let len=r*(a===1?.85:.62)
  poly([0,-len,5,-len*.72,2,-len*.47,2,17,0,28,-2,17,-2,-len*.47,-5,-len*.72],a===1?'#fff9bf':'#aeffff',gold)
  g.restore()
 }
 const flare=r*(.17+.23*Math.max(0,phase-.68)+.72*burst)
 for(let i=0;i<8;i++){
  g.rotate(pi/4)
  poly([0,-flare*(i%2?1.85:1),flare*.21,0,-flare*.21,0],i%2?'#fffce4':color)
 }
 g.restore()
}
function prismFall(g,t,x,y,H){
 const f=t-2.7
 if(f>5)return
 g.save();g.translate(x,y)
 for(let i=0;i<40;i++){
  const a=i*2.399963+f*.1,rad=(1-Math.exp(-2*f))*(155+i*57%300)
  g.save();g.translate(Math.cos(a)*rad,Math.sin(a)*rad+f*f*15)
  g.rotate(a+f);g.scale(Math.cos(a+f*4),1)
  const s=3+(i*7%13)
  g.globalAlpha=Math.min(.85,(5-f)/4)*.88
  g.fillStyle='hsl('+(t*125+67*i)+' 96% 78%)'
  g.beginPath();g.moveTo(0,-s);g.lineTo(s*.41,0);g.lineTo(0,s);g.lineTo(-s*.41,0);g.closePath();g.fill()
  g.fillStyle='#fff9';g.beginPath();g.moveTo(0,-s);g.lineTo(s*.41,0);g.lineTo(0,s);g.fill()
  g.restore()
 }
 g.restore()
}
