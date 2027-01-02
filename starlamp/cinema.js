// All shots and hit reactions use the combat clock. No timeouts or extra battle events.
const theater58=(()=>{
 const cache=new Map()
 const gods={
  sun:['于是，便有了光','一切所得，皆有所归','九重日冕'],
  funeral:['吉时已至','一拜天地，二拜亡魂','历史从未改变','阖目']
 }
 const labels={
  17:['夏音璃 · 守钟人','夜还长，跟着钟声回来。','#ffda8a','#ef7b67','#33132e','bell'],
  34:['希罗 · 玛利亚','这一拍，交给你。','#ffdaff','#ec7be5','#412385','prism'],
  35:['阿特亚','以此身，划开永夜。','#ffda87','#ff5b20','#501023','flame'],
  sun:['神明虚影 · 无量大日','众生皆在日冕之下。','#ffedab','#ff8d17','#590d08','boss'],
  funeral:['神明虚影 · 万世终丧','长钟既鸣，万籁归寂。','#e7dcff','#9783ff','#241556','bell']
 }
 const digits=['','Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ','Ⅵ','Ⅶ','Ⅷ','Ⅸ','Ⅹ','Ⅺ','Ⅻ','XIII']
 const {sin,cos,PI}=Math,TAU=2*PI
 const sat=x=>Math.min(1,Math.max(0,x)),out=x=>1-(1-sat(x))**3
 function img(name){
  if(!cache.has(name)){
   const im=new Image()
   im.decoding='async';im.src=localAsset(name+'.webp')
   cache.set(name,im)
  }
  return cache.get(name)
 }
 function art(id){
  if(id==='sun')return img('sun-echo')
  if(id==='funeral')return img('funeral')
  return img(inDress(id)?dresses[id].id+'-wide':'portrait58-'+id)
 }
 function prime(w){
  const files=[img('hurt58')]
  for(const u of w.roster)if(u.divine||!u.side&&labels[u.j]){
   files.push(art(u.divine||u.j))
   if(u.divine==='sun')files.push(img('sun-hands'))
  }
  return files
 }
 function divine(u,e){return !!gods[u.divine]?.some(v=>e.ability.startsWith(v))}
 function attach(w,s,e){
  const id=s.u.divine||(s.ult?s.u.j:null)
  s.reactions=[]
  if(s.u.divine==='funeral'&&e.category==='toll53'){
   s.bell=e.ability.startsWith('丧钟')?digits[e.states[s.index].bells]:''
  }
  if(e.marks.some(m=>m.s.startsWith('拔钉')))s.chain=true
  if(!labels[id]||(s.u.divine&&!divine(s.u,e)))return
  s.signature=id
  s.act=gods[id]?.findIndex(v=>e.ability.startsWith(v))??0
  if(!w.demo&&S.pace===4)return
  const dur=w.demo?2160:s.u.divine?1700:1410
  w.preroll58=dur
  w.elapsed-=dur
  s.intro={id,ability:e.ability,art:art(id),dress:!s.u.divine&&inDress(id)}
  w.zone.classList.add('rolling58')
  harborSound.cue(labels[id][5])
 }
 function leave(w){
  w.zone.classList.remove('rolling58')
  if(w.elapsed<0)w.elapsed=0
  w.preroll58=0
  const s=w.fx?.scene
  if(!s)return
  for(const a of s.reactions||[]){
   a.el?.classList.remove('hurt58')
   a.node.classList.remove('fall58')
  }
 }
 function react(w,i){
  const f=w.fx,s=f?.scene,a=s?.byIndex[i]
  if(!a?.hit||a.reacted||w.reduced)return
  a.reacted=true
  const unit=w.units[i],u=w.roster[i],el=unit.querySelector('.harborUnit')
  const hp=a.pieces.length>0,guard=!hp&&a.absorb>0,dir=u.side?1:-1
  const hard=a.crit||a.break||a.dead||s.ult||s.signature!=null
  const dist=(u.divine?.78:guard?1:hard?3.8:2.25)*dir
  const times=Math.min(3,Math.max(1,a.pieces.length))
  const moving=unit.querySelector('.motion'),sprite=unit.querySelector('.actor')
  const end=a.dead?.98:guard?.66:hard?.88:.78
  const hitEl=hp&&el&&img('hurt58').naturalWidth?el:null
  if(hitEl){
   const tile=inDress(u.j)?u.j===17?21:22:party21Order.indexOf(u.j)
   hitEl.style.setProperty('--hurtX',tile%6*20+'%')
   hitEl.style.setProperty('--hurtY',Math.floor(tile/6)*100/3+'%')
   hitEl.classList.add('hurt58')
  }
  const node=unit
  if(a.dead)node.classList.add('fall58')
  s.reactions.push({node,el:hitEl,until:a.dead?1:guard?.56:hard?.74:.65})
  if(i!==s.index){
   const frames=[{offset:0,transform:'none'}]
   const kick=(x,h)=>'translate3d('+x+'cqw,'+h+'cqw,0) rotate('+x*2.5+'deg)'
   for(let n=0;n<times;n++){
    const at=n*.17
    frames.push({offset:at+.08,transform:kick(dist*(1-.13*n),guard?0:-Math.abs(dist)*.49)})
    frames.push({offset:at+.16,transform:kick(dist*.57,.28)})
   }
   if(a.dead){
    frames.push({offset:.62,transform:kick(dist,2),opacity:1},{offset:1,transform:kick(dist*1.2,5),opacity:0})
   }else{
    frames.push({offset:.72,transform:kick(-dist*.16,.35)},{offset:1,transform:'none'})
   }
   warMotion(w,moving,frames,.39,end)
  }
  if(sprite)warMotion(w,sprite,[
   {filter:'brightness(1)'},{filter:guard?'brightness(1.35) saturate(.5)':hard?'brightness(2.2) saturate(.78)':'brightness(1.52)',offset:.15},
   {filter:'brightness(1.03)',offset:.66},{filter:'brightness(1)'}
  ],.39,.57)
 }
 function ring(c,x,y,r,col,w,a=1,from=0,len=TAU){
  if(r<=0||a<=0)return
  c.beginPath();c.strokeStyle=col;c.globalAlpha=sat(a);c.lineWidth=w;c.arc(x,y,r,from,from+len);c.stroke()
 }
 function stroke(c,x,y,X,Y,col,w,a=1){
  c.globalAlpha=sat(a);c.beginPath();c.strokeStyle=col;c.lineWidth=w;c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 }
 function star(c,x,y,r,col,a,angle=0){
  c.save();c.translate(x,y);c.rotate(angle)
  c.fillStyle=col;c.globalAlpha=sat(a);c.beginPath()
  for(let i=0;i<8;i++){
   const d=i*PI/4,l=i%2?r*.19:r
   c.lineTo(cos(d)*l,sin(d)*l)
  }
  c.closePath();c.fill();c.restore()
 }
 function mist(c,x,y,r,col,a){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col);g.addColorStop(1,col+'00')
  c.globalAlpha=sat(a);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function gear(c,x,y,r,turn,color,detail){
  c.save();c.translate(x,y);c.rotate(turn)
  const n=detail?24:14
  ring(c,0,0,r,color,r*.13,.65)
  ring(c,0,0,r*.76,color,.39,.8)
  ring(c,0,0,r*.17,color,.52,.9)
  for(let i=0;i<n;i++){
   const d=i*TAU/n,X=cos(d),Y=sin(d)
   stroke(c,X*r,Y*r,X*r*1.14,Y*r*1.14,color,r*.105,.83)
   if(i%4===0)stroke(c,X*r*.17,Y*r*.17,X*r*.74,Y*r*.74,color,r*.082,.68)
  }
  c.restore()
 }
 function clock(c,h,t,light,detail){
  const R=31+4*out(t/.64)
  gear(c,8,h*.7,17,t*2,light,detail);gear(c,96,h*.25,12,-t*3,light,detail)
  c.save();c.translate(65,h*.41);c.rotate(-.42+t*.3)
  ring(c,0,0,R,light,.48);ring(c,0,0,R*.87,light,.17)
  ring(c,0,0,R*1.09,light,.22,.8)
  c.fillStyle=light;c.textAlign='center';c.textBaseline='middle';c.font='bold 3.6px Georgia,serif'
  for(let i=0;i<60;i++){
   const d=i*TAU/60-PI/2,f=i%5===0
   if(!detail&&!f)continue
   stroke(c,R*cos(d),R*sin(d),R*cos(d)*(f?.88:.96),R*sin(d)*(f?.88:.96),light,f?.56:.21,.93)
   if(f)c.fillText(digits[i/5||12],cos(d)*R*.77,sin(d)*R*.77)
  }
  for(const [d,l] of [[-1.6-t*8.5,.83],[-.3-t*1.7,.58]]){
   stroke(c,-cos(d)*4,-sin(d)*4,R*l*cos(d),R*l*sin(d),light,.69)
   star(c,R*l*cos(d),R*l*sin(d),2.4,light,1,d)
  }
  c.restore()
 }
 function song(c,h,t,colors,front){
  const top=front?h*.68:h*.24
  for(let n=0;n<5;n++){
   c.beginPath();c.globalAlpha=front?.68:.84;c.lineWidth=.24;c.strokeStyle=colors[n%2?0:1]
   for(let i=0;i<=40;i++){
    const x=i*2.5
    c.lineTo(x,top+n*1.13+9*sin(x*.06-t*4.5+Number(front)*3)-x*.03)
   }
   c.stroke()
  }
  for(let n=0;n<9;n++){
   const x=(n*14+t*35)%117-8,y=top+(n%5)*1.13+9*sin(x*.06-t*4.5+Number(front)*3)-x*.03
   const col=colors[n%2]
   c.save();c.translate(x,y);c.rotate(-.22)
   c.fillStyle=col;c.globalAlpha=.98;c.beginPath();c.ellipse(0,0,1.6,.92,-.5,0,TAU);c.fill()
   stroke(c,1.21,0,1.21,-5.1,col,.43)
   stroke(c,1.21,-5.1,3.2,-3.85,col,.65)
   c.restore()
  }
 }
 function solar(c,x,y,r,t,col,detail){
  c.save();c.translate(x,y)
  mist(c,0,0,r*1.7,'#ff761d',.85)
  for(let n=0;n<(detail?56:28);n++){
   const a=n*2.4+t*1.56,R=r*(1.02+.13*sin(n*9+t*9))
   c.strokeStyle=n%3?'#fe6923':col;c.lineWidth=.27+n%3*.2;c.globalAlpha=.82
   c.beginPath();c.moveTo(cos(a)*R,sin(a)*R)
   c.quadraticCurveTo(cos(a+.19)*r*1.51,sin(a+.19)*r*1.51,cos(a+.46)*r*.87,sin(a+.46)*r*.87);c.stroke()
  }
  c.globalAlpha=1;c.fillStyle='#090714';c.beginPath();c.arc(0,0,r,0,TAU);c.fill()
  ring(c,0,0,r,'#ff6323',1.5);ring(c,0,0,r*.986,col,.48)
  star(c,r*cos(t*4),r*sin(t*4),r*.26,'#fff9c0',1,.11)
  c.restore()
 }
 function chain(c,x,y,X,Y,col,t){
  const ang=Math.atan2(Y-y,X-x)
  for(let i=0;i<15;i++){
   const l=i/14,drop=out((t-.59-i*.016)/.24)
   c.save();c.translate(x+(X-x)*l+drop*sin(i*3)*10,y+(Y-y)*l+drop*23);c.rotate(ang+drop*i)
   c.globalAlpha=.94*(1-drop);c.lineWidth=.72;c.strokeStyle=col;c.beginPath()
   c.ellipse(0,0,2.45,i%2?.62:1.43,0,0,TAU);c.stroke();c.restore()
  }
 }
 function divinity(c,h,s,t,detail,light){
  const {id,art:picture}=s.intro
  const sun=id==='sun',x=50,y=h*(sun?.414:.43),r=34
  if(picture.naturalWidth){
   const width=100*(1+(sun?.14:.07)*t),H=width*picture.height/picture.width
   c.globalAlpha=1
   c.drawImage(picture,50-width/2,y-H*(sun?.356:.33),width,H)
  }
  c.globalCompositeOperation='lighter'
  if(sun){
   const hands=img('sun-hands')
   for(let i=0;i<9;i++){
    const theta=i*TAU/9+(s.act===1?-.64:.32)*t-PI/2
    const phase=sat((t-i*.04)/.19),R=45-11*out(phase)+7*out((t-.78)/.22)
    c.save();c.translate(x+cos(theta)*R,y+sin(theta)*R);c.rotate(theta-PI/2)
    const scale=(.35+.65*out(phase))*17
    c.globalCompositeOperation='source-over'
    c.globalAlpha=(s.act===2||Math.floor(i/3)===s.act?.97:.38)*phase
    if(hands.naturalWidth)c.drawImage(hands,i%3*hands.width/3,Math.floor(i/3)*hands.height/3,hands.width/3,hands.height/3,-scale/2,-scale/2,scale,scale)
    c.restore()
    ring(c,x,y,22+(i%3)*2.3+out((t-.55)/.43)*21,light,.61,phase,theta+.13,.51)
   }
   for(let i=0;i<(detail?28:14);i++){
    const d=i*2.4-t*.62,len=17+8*sin(i*5+t*4)
    stroke(c,x+cos(d)*4,y+sin(d)*4,x+cos(d)*len,y+sin(d)*len,light,.24,.45)
   }
   if(s.act===0){
    const radius=out(t/.8)*40
    for(let i=1;i<=3;i++)ring(c,x,y,radius*i*.65,light,.68,.85-t)
    stroke(c,x-50,y,x+50,y,light,.35+2*t,.79)
   }else if(s.act===1){
    for(let i=0;i<9;i++){
     const ang=i*TAU/9-t*.64-PI/2,L=40*(1-sat((t-.15)/.7))
     star(c,x+L*cos(ang),y+L*sin(ang),2.8,light,1,t)
     stroke(c,x+L*cos(ang),y+L*sin(ang),x+(L+14)*cos(ang),y+(L+14)*sin(ang),light,.58,.94)
    }
   }
   mist(c,x,y,32,light,Math.max(0,t-.71)*2.1)
  }else{
   if(s.act===0)for(let i=0;i<5;i++){
    const l=(i+1)*16.7,Y=(h*.47)*out(t*2-i*.08)
    stroke(c,l,0,l,Y,light,.28,.76);star(c,l,Y,3,light,.88)
   }
   if(s.act===1)for(let i=0;i<5;i++){
    const X=50+(i-2)*17,Y=h*(.58+Math.abs(i-2)*.025)+8*(1-out(t*3))
    c.save();c.globalAlpha=.83;c.globalCompositeOperation='source-over';c.fillStyle='#170e29';c.fillRect(X-4,Y-12,8,14)
    stroke(c,X-4,Y-12,X+4,Y-12,light,.26);star(c,X,Y-8,1.4,light,.99);c.restore()
   }
   if(s.act===2)clock(c,h,1-t,light,false)
   if(s.act===3)for(const dx of [-1,1]){
    chain(c,50+dx*9,y-14,50+dx*53,y-40,'#b1a2ff',t)
    chain(c,50+dx*19,y,50+dx*54,y+31,'#9077cd',t)
   }
   for(let i=0;i<3;i++){
    const phase=(t*1.4+i/3)%1
    c.save();c.translate(50,y+1);c.scale(1,.41)
    ring(c,0,0,12+phase*48,light,.92,1-phase);c.restore()
   }
   for(let i=0;i<(detail?28:15);i++){
    const k=((s.act===2?1-t:t)+(i*13%37)/37)%1
    c.save();c.translate(50+sin(i*8+k*3.6)*(13+44*k),h*(.81-k*.8));c.rotate(i+t*4)
    c.globalAlpha=sin(PI*k)*.85;c.fillStyle=i%3?'#e5dfff':'#a5aafe'
    c.fillRect(-1,-1.4,1.72,.55+3*Math.abs(cos(i+t*7)));c.restore()
   }
  }
  c.globalCompositeOperation='source-over'
 }

 function cut(w,t){
  const f=w.fx,s=f.scene,c=f.pen,h=f.h,detail=f.tier===2
  const {id,ability,art:picture,dress}=s.intro
  const [name,quote,light,mid,dark]=labels[id],divine=!!s.u.divine
  const a=out(t/.13),b=out((t-.83)/.17)
  c.clearRect(0,0,100,h);c.save()
  const inset=Math.max(2,h*(.06+.42*(1-a+b)))
  c.beginPath();c.rect(0,inset,100,h-2*inset);c.clip()
  c.fillStyle='#070619';c.globalAlpha=1;c.fillRect(0,0,100,h)
  if(divine)divinity(c,h,s,t,detail,light)
  else{
   mist(c,65,h*.47,71,dark,1)
   mist(c,27,h*.37,37,mid,.45)
   const k=out(t/.36),height=id===35?Math.min(h*(1.005+.028*t),96):h*(1.08+.13*(1-k)+.085*t),width=picture.naturalWidth?height*picture.naturalWidth/picture.naturalHeight:0
   if(id===17)clock(c,h,t,light,detail)
   if(id===34){
    song(c,h,t,['#f6cfff','#a2f6ff'],false)
    for(let i=0;i<5;i++)ring(c,50,h*.42,22+4*i,light,.36,.71,t*2+i*1.7,PI*1.18)
   }
   if(id===35)solar(c,27,h*.34,20+4*out(t/.45),t,light,detail)
   if(width){
    c.save()
    const left=id===17?-3-(1-k)*22:id===34?22+(1-k)*23:103-width+(1-k)*22
    c.globalAlpha=k
    if(dress){
     const d=dresses[id],ww=Math.max(100,h*picture.naturalWidth/picture.naturalHeight)
     c.drawImage(picture,(100-ww)*d.x/100,0,ww,h)
    }else c.drawImage(picture,left,id===35?h*.082:h*(.083-.06*t),width,height)
    c.restore()
   }
   c.globalCompositeOperation='lighter'
   if(id===17){
    for(let i=0;i<3;i++){
     const v=sat((t-.26-i*.12)/.46)
     ring(c,50,h*.57,2+47*v,light,.48,(1-v)*k)
    }
   }else if(id===34)song(c,h,t,['#fde2fd','#82e8ff'],true)
   else{
    const x=101-width*.67,y=h*.73
    for(let i=0;i<18;i++){
     const d=i*2.4+t*1.7,l=42*(1-sat((t-.18)/.64))
     stroke(c,x+l*cos(d),y+l*sin(d),x+1.2*l*cos(d),y+1.2*l*sin(d),mid,i%3?.32:.5,.83)
    }
    mist(c,x,y,15*sat(t*2),mid,t)
   }
   c.globalCompositeOperation='source-over'
  }
  c.globalCompositeOperation='lighter'
  const count=detail?49:24
  for(let i=0;i<count;i++){
   const x=(i*63.22+sin(t*3+i)*7+111)%111,y=h*((i*.637+t*(id===17?.3:-.47)+2)%1)
   star(c,x,y,.28+(i%5)*.28,i%3?mid:light,.58+.38*sin(t*12+i),id===35?.66:i+t)
  }
  c.globalCompositeOperation='source-over'
  const center=id===35&&!dress?23:50
  const foot=h-inset,shade=c.createLinearGradient(0,h*.52,0,h*.95)
  shade.addColorStop(0,'#05051600');shade.addColorStop(.64,'#080718cd');shade.addColorStop(1,'#060817ff')
  if(id===35){
   const local=c.createRadialGradient(17,h*.84,1,17,h*.84,43)
   local.addColorStop(0,'#050417ff');local.addColorStop(.6,'#09051ce6');local.addColorStop(1,'#09051c00')
   c.globalAlpha=1;c.fillStyle=local;c.fillRect(0,0,100,h)
   c.globalAlpha=.19
  }else c.globalAlpha=1
  c.fillStyle=shade;c.fillRect(0,h*.52,100,h*.5)
  const fade=out((t-.14)/.26)
  const Y=h*.77+6*(1-fade)
  c.textAlign='center';c.textBaseline='middle'
  function words(txt,y,size,col,family='serif'){
   c.font='700 '+size+'px '+family;c.globalAlpha=fade;c.fillStyle=col;c.fillText(txt,center,y,center===50?92:46)
  }
  words(divine?name+'　／　神罚':name,Y-9,3.4,light,'system-ui')
  words(ability,Y,ability.length>8?6.15:8.4,'#fff9e6')
  words(quote,Y+9.2,3.43,light)
  for(const sign of [-1,1]){
   const radius=divine?31:center===50?24:11
   stroke(c,center+sign*radius,Y-9,center+sign*(radius+12*fade),Y-9,light,.26,fade)
   star(c,center+sign*(radius+1),Y-9,1.38,light,fade,.06)
  }
  stroke(c,0,inset+.4,100,inset+.4,light,.38,.8)
  stroke(c,0,foot-.3,100,foot-.3,light,.38,.8)
  const flare=out((t-.74)/.26)
  if(flare)mist(c,50,h*.47,53*flare,light,.44*flare)
  c.restore()
 }
 function play(w,now){
  const f=w.fx,s=f.scene
  if(!s?.intro)return false
  if(!w.demo&&S.pace===4&&w.elapsed<0)w.elapsed=0
  if(w.elapsed>=0){
   w.zone.classList.remove('rolling58')
   s.intro=null;f.urgent=true
   return false
  }
  if(f.tier===2||now-f.last>=30||!f.last){
   f.last=now;cut(w,sat(1+w.elapsed/w.preroll58))
  }
  return true
 }
 function accents(f,s,t,q){
  const c=f.pen,h=f.h
  for(const a of s.reactions){
   if(a.el&&t>=a.until){a.el.classList.remove('hurt58');a.el=null}
  }
  if(t<.39&&s.signature==='sun'){
   for(let i=0;i<3;i++)ring(c,s.src.x,s.src.y,(16-i*2)*(1-.42*t),'#ffb743',.61,t*2.4,t*9+i*2,3.75)
  }
  if(s.bell){
   c.save();c.globalCompositeOperation='source-over';c.textAlign='center';c.globalAlpha=sin(PI*t)*.87
   c.fillStyle='#e3dcff';c.font='bold 13px Georgia,serif';c.fillText(s.bell,50,h*.39-3*t);c.restore()
  }
  if(s.chain)for(let j=0;j<2;j++)chain(c,74,h*.58,95,h*(.31+j*.5),'#ddd0ff',t*1.25)
  if(!q)return
  if(s.signature==='sun'){
   const n=[1,4,9][s.act]
   for(let i=0;i<n;i++){
    const k=sat((q*(n+2)-i)/3)
    if(k<=0||k>=1)continue
    const x=(s.targets[i%Math.max(1,s.targets.length)]?.x||26)+cos(i*2.4)*6
    const a=sin(PI*k)
    stroke(c,x+21,13,x-9,h*.94,'#ff6821',n===1?12:4.6,a*.5)
    stroke(c,x+21,13,x-9,h*.94,'#ffdc83',1.38,a)
    ring(c,x,h*.59,21*k,'#ffbe68',.42,a)
   }
  }
  if(s.signature==='funeral'){
   for(let i=0;i<=s.act;i++){
    const k=sat(q*(1+s.act*.26)-i*.26)
    if(k>0&&k<1)ring(c,82,h*.5,9+89*(s.act===2?1-k:k),'#bca3ff',1.3*(1-k),sin(k*PI))
   }
  }
  for(const o of s.targets){
   if(o.absorb){
    const a=Math.max(0,1-q*1.6)
    if(!a)continue
    const dir=o.x<50?1:-1
    ring(c,o.x,o.y,9+2*q,'#6ad9ff',.97,a,dir===1?-1.16:PI-1.16,2.32)
    ring(c,o.x,o.y,10+3*q,'#cffdff',.27,a,dir===1?-1.13:PI-1.13,2.26)
   }
   if(o.dead)for(let i=0;i<9;i++){
    star(c,o.x+sin(i*7+q)*10*q,o.y-q*(9+i*2),1.4-q,'#ffe6a9',sin(q*PI),q*3)
   }
  }
 }
 return {gods,prime,divine,attach,leave,react,play,accents}
})()
