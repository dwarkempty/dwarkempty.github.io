// The projection and all particles are functions of movie time. No gameplay RNG is consumed.
function wishRenderer(g,art){
 const P=Math.PI,T=2*P,{sin,cos,pow,sqrt}=Math
 const W=540,H=1080
 const clamp=x=>Math.max(0,Math.min(1,x))
 const ease=(a,b,t)=>{let p=clamp((t-a)/(b-a));return p*p*(3-2*p)}
 const lerp=(a,b,t)=>a+(b-a)*t
 const peak=(t,at,width)=>Math.exp(-(((t-at)/width)**2))
 const hash=n=>{const x=sin(n*67.987+2.192)*3456.748;return x-Math.floor(x)}
 const stars=Array.from({length:240},(_,i)=>[hash(i),hash(i+312),hash(i+378),hash(i+615)])
 const put=(img,x,y,w,h)=>g.drawImage(img,x,y,w,h)
 function scene(img,scale=1,x=0,y=0,anchor=.5){
  let k=Math.max(W/img.width,H/img.height)*scale,w=k*img.width,h=k*img.height
  put(img,(W-w)*.5+x,(H-h)*anchor+y,w,h)
 }
 function layer(alpha,paint){
  if(alpha<=.001)return
  g.save();g.globalAlpha*=clamp(alpha);paint();g.restore()
 }
 function rect(c,x=0,y=0,w=W,h=H){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function grad(x,y,X,Y,c){
  const l=g.createLinearGradient(x,y,X,Y)
  c.forEach((v,i)=>l.addColorStop(i/(c.length-1),v))
  return l
 }
 function halo(x,y,r,c,alpha=1){
  if(r<=0||alpha<=.001)return
  const l=g.createRadialGradient(x,y,0,x,y,r)
  l.addColorStop(0,c);l.addColorStop(.24,c+'88');l.addColorStop(1,c+'00')
  layer(alpha,()=>rect(l,x-r,y-r,2*r,2*r))
 }
 function line(pts,color,w=1,fill=false,close=false){
  if(pts.length<2)return
  g.beginPath();g.moveTo(...pts[0])
  for(let i=1;i<pts.length;i++)g.lineTo(...pts[i])
  if(close)g.closePath()
  if(fill){g.fillStyle=color;g.fill()}
  else{g.lineWidth=w;g.strokeStyle=color;g.stroke()}
 }
 function glint(x,y,size,c='#fff4c2',rot=0){
  if(size<=0)return
  g.save();g.translate(x,y);g.rotate(rot);g.scale(size,size)
  g.beginPath();g.moveTo(0,-1.65);g.quadraticCurveTo(.075,-.09,1,0);g.quadraticCurveTo(.075,.09,0,1.65)
  g.quadraticCurveTo(-.075,.09,-1,0);g.quadraticCurveTo(-.075,-.09,0,-1.65)
  g.fillStyle=c;g.fill();g.restore()
 }
 function ring(x,y,r,c,l=1,q=1){
  if(r<=0)return
  g.beginPath();g.ellipse(x,y,r,r*q,0,0,T);g.lineWidth=l;g.strokeStyle=c;g.stroke()
 }
 function dust(t,tint,wind=0,snow=false,count=100){
  for(let i=0;i<count;i++){
   const [u,v,z,n]=stars[i],d=.25+z*1.3
   const x=(u*784+t*wind*d+sin(t*.9+v*17)*28+7840)%784-122
   const y=(v*1300+(snow?1:-1)*t*62*d+7800)%1300-112
   const a=.25+.65*(.5+.5*sin(t*(1.2+n*2)+u*36))
   const r=(.6+n*1.4)*d
   layer(a,()=>{
    if(snow){g.fillStyle=i%4?tint:'#ffedc7';g.beginPath();g.arc(x,y,r,0,T);g.fill()}
    else if(i%4===0)glint(x,y,r*2.7,tint,.15)
    else rect(tint,x,y,r,r)
   })
  }
 }
 function flash(t,at,color,span=.16){
  const n=peak(t,at,span)
  if(n<.003)return
  layer(n,()=>rect(color))
 }
 function shooting(t,count,palette){
  for(let i=0;i<count;i++){
   const n=count===1 ? .37 : i/(count-1),p=(t-.055*i)*.79
   if(p<=-.1||p>=1.48)continue
   const path=a=>{
    const k=clamp(a),b=n*2-1
    const x=270+(1-k)*(b*365+155*cos(a*3.7+.8+i*.35))+sin(k*P)*sin(i*.9+1)*58
    const y=1170-814*k-215*sin(k*P)
    return [x,y]
   }
   const q=path(p),c=palette[i]
   layer(ease(-.01,.14,p)*(1-ease(1,1.36,p)),()=>{
    g.globalCompositeOperation='lighter'
    const points=Array.from({length:29},(_,a)=>path(p-.42*(1-a/28)))
    const stroke=grad(...points[0],...q,[c+'00',c+'39',c+'ba','#ffffff'])
    line(points,stroke,count===1?6:2.3)
    line(points.map(([x,y],a)=>[x+sin(a*.46+i)*5,y]),c+'55',1.4)
    halo(...q,48,c,.75);glint(...q,10+4*sin(p*11),c,.3)
   })
  }
 }
 function port(t,count,palette){
  const dive=ease(.45,2.17,t),rise=ease(.78,2.18,t)
  g.save();g.translate(W/2,365);g.rotate(.045*sin(dive*P));g.translate(-W/2,-365)
  scene(art.harbor,1.03+.93*dive,0,17-90*rise,.39)
  g.globalCompositeOperation='lighter'
  for(let i=0;i<64;i++){
   const [a,b,c,d]=stars[i],z=1-((b+t*.36)%.99)
   const x=270+(a-.5)*190/z,y=641+100/z+dive*230
   if(y>H)continue
   layer((1-z)*.62,()=>rect(i%2?'#ffe29d':'#97dcff',x,y,c*14/z,.7/z))
  }
  shooting(t,count,palette)
  const r=6+ease(.7,1.7,t)*72
  glint(270,375-87*rise,r,'#ffed9d',t*.17)
  halo(270,375-87*rise,35+r*2.1,'#fdb347',.9)
  g.restore()
 }
 function project(x,y,z,f=700){const s=f/(f+z);return [x*s,y*s]}
 function astrolabe(t,accent,extra,palette){
  const p=ease(1.27,2.18,t),unfold=ease(1.55,2.9,t),rush=pow(ease(2.87,3.62,t),3)
  if(!p)return
  layer(p,()=>{
   g.save();g.translate(270,499);g.rotate((p-1)*.30+.095*(t-2));g.translate(-270,-499)
   scene(art.vortex,1.27-.14*p+.05*rush)
   g.restore()
   rect(grad(0,0,0,H,['#02092244','#12274e12','#251b5625','#090a2544']))
   g.globalCompositeOperation='lighter'
   halo(270,482,425,accent,.21)
   g.translate(270,475)
   for(let i=0;i<220;i++){
    const [a,b,c,d]=stars[i]
    const z=(a*1.9+3-t*.27-rush*.94)%1
    const rad=(48+216*c)/(.23+z),angle=T*b+t*.06
    const x=rad*cos(angle),y=rad*sin(angle)*1.54
    const speed=.005+(.027+rush*.13)/(.22+z)
    line([[x,y],[x+x*speed,y+y*speed]],i%4?'#b6dfff8c':accent+'ac',1.25*d+.25)
    if(i%15===0)glint(x,y,d*7,accent,angle)
   }
   g.globalCompositeOperation='source-over'
   const zoom=(.1+.9*p)*(1+3.5*rush)*.90
   g.scale(zoom,zoom)
   function circle3(n,r,phase=0){
    const tilt=(1-unfold)*(.96+n*.5)+.21*sin(t*2+n)
    const turn=(1-unfold)*(n%2?1:-1)*.9+.12*cos(t+n)
    const point=(a,rad)=>{
     const u=cos(a)*rad,v=sin(a)*rad
     const x=u*cos(turn)+v*sin(tilt)*sin(turn),y=v*cos(tilt),z=-u*sin(turn)+v*sin(tilt)*cos(turn)
     return project(x*cos(phase)-y*sin(phase),x*sin(phase)+y*cos(phase),z)
    }
    const arc=(radius,color,w,start=0,end=T)=>line(Array.from({length:121},(_,i)=>point(start+(end-start)*i/120,radius)),color,w)
    const gilt=grad(-190,-170,190,160,['#fff3ad','#965747','#f9d587','#fffcdc','#bb8545','#ffefac'])
    arc(r,'#070d27',n===0?10:5)
    arc(r,gilt,n===0?6:2.5)
    arc(r-6,'#ffda837a',.9)
    arc(r+6,'#fff1c8ab',1)
    const k=n?48:96
    for(let i=0;i<k;i++){
     const a=T*i/k+(n%2?-1:1)*t*(n?.53:.23)
     const s=i%4?5:13
     line([point(a,r-8),point(a,r-8-s)],i%4?'#ffdda786':'#fff2ce',i%4?1:2)
     if(i%12===0){
      const [x,y]=point(a,r);halo(x,y,16,accent,.8);glint(x,y,9,'#fff2bd',a)
     }
    }
    if(n===2||extra&&n===1){
     for(let i=0;i<8;i++){
      const a=t*(n===2?-.34:.28)+i*P/4
      line([point(a,r-4),point(a+P*.75,r-4)],'#ffe4a874',1.45)
     }
    }
   }
   circle3(0,230,t*.33);circle3(1,185,-t*.42);circle3(2,132,t*.14)
   // One gem per paid result. Their angular order is the settlement order.
   if(palette.length>1){
    const spread=ease(1.71,2.6,t),finish=ease(2.9,3.34,t)
    layer(spread*(1-finish),()=>{
     palette.forEach((col,i)=>{
      const a=T*i/palette.length-P/2+1.62*(1-spread)+finish*.75
      const rr=(146+58*spread)*(1-finish*.8)
      const x=rr*cos(a),y=rr*sin(a)*(.78+.22*spread)
      g.save();g.translate(x,y);g.rotate(a+P/2)
      const size=col==='#ffbe63'||col==='#ffd182'?1.38:col==='#dda1ff'?1.15:1
      g.scale(size,size)
      halo(0,0,33,col,.84)
      const v=[[0,-20],[12,0],[0,20],[-12,0]]
      line(v,'#081233',4,false,true)
      line(v,grad(-8,-16,8,16,['#fffceb',col,'#343772']),0,true)
      line([[0,-18],[0,16],[-9,0]],col,0,true)
      line(v,'#ffedc3',1.6,false,true)
      glint(0,0,5,'#fff',0)
      g.restore()
     })
    })
   }
   const g1=grad(-80,-88,90,90,['#fffffb',accent,'#2d318a',accent,'#ffffff'])
   const orbit=t*2.75
   for(let i=0;i<8;i++){
    const a=orbit+i*P/4,b=a+P/4
    const x=cos(a)*67,z=sin(a)*67,xx=cos(b)*67,zz=sin(b)*67
    if(z+zz>0)continue
    const m=project(x,0,z),k=project(xx,0,zz)
    line([[0,-108],m,k],i%2?g1:accent,1,true)
    line([[0,108],m,k],i%2?'#363973':g1,1,true)
    line([[0,-108],m,[0,108],k],'#fffbe6d4',1.3,false,true)
   }
   g.globalCompositeOperation='lighter'
   halo(0,0,120,accent,.64)
   const fire=ease(2.72,3.5,t)
   halo(0,0,42+340*fire,'#fff0bc',.27+fire*.7)
   glint(0,0,18+160*fire,'#ffffff',.14+t*.31)
   glint(0,0,12+190*fire,extra?'#fff7cc':accent,t*.31-.63)
  })
 }
 function ribbon(t,y,mag,phase,dir,front=false){
  // Sample a travelling strip, projecting the two edges independently for a silk twist.
  const pts=[]
  for(let i=0;i<=110;i++){
   let u=i/110,q=(u*8-t*4.4)*dir+phase,depth=sin(q)*145
   const x=(u-.5)*950,yy=sin(.84*q)*mag+(u-.5)*mag*.6
   const w=(front?31:17)*(1+.25*sin(q*1.7))
   const cross=cos(1.55*q+.4)
   pts.push([project(x,yy+w*cross,depth-w*sin(q)),project(x,yy-w*cross,depth+w*sin(q)),cross])
  }
  g.save();g.translate(W/2,y)
  for(let k=1;k<pts.length;k++){
   const [a,b,n]=pts[k-1],[c,d]=pts[k],light=Math.floor(30+20*(.5+.5*sin(k*.18-t*3))+(n<0?-11:0))
   const color='hsl(348,80%,'+light+'%)'
   line([a,b,d,c],color,1,true);line([a,b,d,c],color,.8,false,true)
   line([a,c],'#ffc476a8',.95)
  }
  g.restore()
 }


 function drawBell(t){
  const beat=peak(t,.24,.14)+peak(t,1.97,.145)
  const orbit=.38*sin(t*2-.8)
  const tilt=-.63+.45*ease(.1,1.13,t)-.43*ease(1.49,2.36,t)
  const swing=.28*sin(3.55*t-.83)*Math.exp(-.21*t)
  const clank=.48*sin(3.72*t+.89)*Math.exp(-.15*t)
  const zoom=.95+peak(t,0,.54)*.37+ease(1.43,2.48,t)*.84
  g.save();g.translate(267+orbit*95,473+23*sin(t*2.7));g.scale(zoom,zoom)
  g.translate(0,-153);g.rotate(swing);g.translate(0,153)
  const point=(a,r,y)=>{
   let X=r*sin(a+orbit),Z=-r*cos(a+orbit)
   return project(X,y*cos(tilt)-Z*sin(tilt),y*sin(tilt)+Z*cos(tilt),1050)
  }
  // The crown pivots with the bell, the clapper hangs from a separate pendulum.
  line([[0,-610],[0,-222]],'#4d2839',9);line([[-2,-610],[-2,-222]],'#ffd987',2)
  const gold=grad(-160,0,156,0,['#8e4235','#ffcc7a','#a35f31','#fff2b7','#c17437','#502438','#f9bf67','#fff9ca'])
  ring(0,-186,39,'#311c37',19);ring(0,-186,39,gold,14);ring(0,-186,43,'#fff5aa',2)
  const rim=(y,r,a=0,b=T)=>Array.from({length:89},(_,i)=>point(lerp(a,b,i/88),r,y))
  line(rim(144,170),'#432236',0,true);line(rim(139,168),gold,15,false,true)
  const inner=grad(0,62,0,196,['#34142b','#7d452f','#cc8750','#3a1930'])
  line(rim(140,155),inner,0,true)
  line(rim(141,140),'#ffd78577',3)
  const cx=224*sin(clank),cy=164+14*cos(clank)
  line([[0,0],[cx,cy]],'#4c2132',15);line([[-4,0],[cx-4,cy]],'#fcd776',4)
  const bud=g.createRadialGradient(cx-9,cy-11,0,cx,cy,26)
  bud.addColorStop(0,'#fffbe2');bud.addColorStop(.3,'#ffc566');bud.addColorStop(.78,'#87442c');bud.addColorStop(1,'#3c1630')
  g.beginPath();g.arc(cx,cy,26,0,T);g.fillStyle=bud;g.fill()
  const profile=[[-153,38],[-148,54],[-136,60],[-128,57],[-115,87],[-97,102],[-76,111],[-61,113],[-54,119],[-47,118],[-42,113],[-22,114],[9,116],[41,123],[67,134],[87,149],[95,160],[105,158],[118,173],[134,178],[145,174]]
  for(let k=1;k<profile.length;k++){
   const [y,r]=profile[k-1],[yy,rr]=profile[k]
   const a=-P/2-orbit-.13,b=P/2-orbit+.13
   const upper=rim(y,r,a,b),lower=rim(yy,rr,a,b)
   const edge=k===1||k===7||k===8||k===16||k===18||k===20
   const l=grad(-rr*1.03,0,rr*1.03,0,edge?
    ['#8a4438','#fff9b2','#cc8541','#fffbc4','#eaad51','#bd642f','#ffe1a2','#70363d']:
    ['#5c2941','#c5793a','#ffe5a1','#c77f43','#965537','#51283b','#6c3433','#d68f4d','#ffdda0'])
   const poly=upper.concat(lower.reverse())
   line(poly,l,0,true);line(poly,l,1.5,false,true)
   if(edge){line(upper,'#ffedb0',2);line(lower,'#633039',2)}
  }
  // Projected engraving loops follow the bell wall even when it rotates.
  for(let k=0;k<16;k++){
   const a=k*T/16
   if(cos(a+orbit)<.16)continue
   const s=Array.from({length:31},(_,i)=>{
    let v=i/30
    return point(a+(v-.5)*.36,117+16*sin(v*P),-35+96*sin(v*P))
   })
   line(s,'#542739b0',5);line(s.map(([x,y])=>[x,y-2]),'#ffdd85',2.3)
   glint(...point(a,118,-12),k%2?9:17,'#ffe5a0',0)
  }
  for(const y of [-98,83,112]){
   const r=y===-98?102:y===83?148:168
   line(rim(y,r,-P/2-orbit,P/2-orbit),'#fff0b3ae',1.5)
  }
  g.save();g.translate(0,-140)
  for(let d of [-1,1]){
   g.save();g.scale(d,1);g.rotate(swing*.45)
   g.fillStyle=grad(0,-55,18,32,['#ff8894','#cb1635','#600c27','#c21a45','#550c27'])
   g.strokeStyle='#5b1125';g.lineWidth=3
   g.beginPath();g.moveTo(0,1);g.bezierCurveTo(54,-81,142,-52,93,19);g.bezierCurveTo(90,43,52,10,0,9);g.fill();g.stroke()
   g.beginPath();g.moveTo(6,6);g.quadraticCurveTo(96,-7,99,19);g.stroke()
   g.restore()
  }
  g.fillStyle='#931236';g.beginPath();g.ellipse(0,0,24,21,0,0,T);g.fill()
  glint(0,1,19,'#ffd383',.32);g.restore()
  g.globalCompositeOperation='lighter'
  glint(-69+38*sin(t*3),-54,14+beat*18,'#fffcdc',.15)
  glint(129,126,12,'#fffab0',.4)
  halo(cx,cy,80+beat*143,'#ffb44d',.6+beat)
  g.restore()
 }
 function toll(t,at){
  const u=t-at
  if(u<0||u>1.45)return
  layer((1-u/1.45)**2,()=>{
   g.globalCompositeOperation='lighter'
   for(let i=0;i<3;i++)ring(270+60*sin(t*3.55-.83),608,Math.max(1,580*(1-(1-u/1.45)**2)-i*26),'#ffd882',i?1.4:4,.49)
   halo(270,590,260,'#ffdd9e',.65)
  })
 }
 function bellRoom(t){
  const rush=ease(1.88,2.5,t)
  scene(art.arch,1.08+rush*.34,cos(t*2.12)*52,18*sin(t*2.1))
  rect(grad(0,0,0,H,['#0b082d88','#10295817','#081633a6']))
  dust(t,'#eaf7ff',-38,true,126)
  ribbon(t,392,190,1.2,1)
  drawBell(t)
  toll(t,.18);toll(t,1.87)
  ribbon(t,864-rush*455,143,3,-1,true)
  flash(t,2.39,'#e8f4ff',.16)
 }
 function turn(t){
  let s=t-2.39
  const cut=s<1.03?0:s<1.94?1:2,reverse=ease(0,1.22,s)
  const img=art['turn'+cut]
  const closing=ease(2.87,3.43,s)
  scene(art.arch,1.24+.14*reverse,-63+reverse*124,15+31*reverse)
  rect(grad(0,0,0,H,['#12133937','#37478130','#0613329e']))
  dust(s,'#f1faff',-57,true,185)
  const size=cut===0?715+80*s:cut===1?1008-126*(s-1.03):888-149*ease(1.94,3.38,s)
  const x=cut===0?270+38*s:cut===1?245+30*(s-1.03):288
  const y=cut===0?243-35*s:cut===1?109+28*(s-1.03):131+54*ease(1.94,3.38,s)
  g.save()
  g.shadowColor='#bbebff';g.shadowBlur=21
  put(img,x-size*.5,y,size,size);g.restore()
  rect(grad(0,610,0,1020,['#12153600','#0a193e66','#08142ee6','#070d21']))
  if(s>.61&&s<1.45){
   const pos=ease(.61,1.45,s)
   ribbon(t,1375-1660*pos,128,1,1,true)
   layer(peak(s,1.03,.08),()=>rect('#810929'))
  }
  if(s>1.7){
   layer(peak(s,1.94,.07)*.85,()=>rect('#d3ecff'))
   if(s>=1.94){
    const p=peak(s,2.13,.19)
    layer(p,()=>{g.globalCompositeOperation='lighter';halo(x-.106*size,y+.31*size,49,'#ff567c',.56);glint(x-.106*size,y+.31*size,10,'#fff9e6')})
   }
  }
  if(s<.25)flash(s,0,'#e8f4ff',.16)
  dust(s+1,'#f8fcff',64,true,56)
  if(s>2.61){
   const p=ease(2.61,3.5,s)
   layer(p,()=>{g.globalCompositeOperation='lighter';halo(280,520,655*p,'#ffce97',.83);glint(284,522,205*p,'#fff2d3',p)})
   layer(closing,()=>rect('#fff6de'))
  }
 }
 function starDoor(t,col){
  layer(ease(2.82,3.46,t),()=>{
   g.globalCompositeOperation='lighter'
   for(let i=0;i<84;i++){
    const a=T*hash(i+8),s=sin(a),c=cos(a),r=pow(ease(2.7,3.83,t),2)*(245+915*hash(i+20))
    line([[270+c*r*.5,475+s*r*.5],[270+c*r,475+s*r]],col+'c0',hash(i)*2.8+.4)
   }
   halo(270,475,615,col,.75)
  })
  flash(t,3.54,'#fff5da',.135)
 }
 function opening(t,palette,hi){
  const c=hi==='UR'?'#ffbe63':hi==='SSR'?'#b683ff':'#54bdff'
  if(t<2.19)port(t,palette.length,palette)
  astrolabe(t,c,hi==='UR',palette)
  dust(t,c,-20,false,54)
  starDoor(t,c)
 }
 function arrival(t,img,col,keeper,full){
  const u=ease(0,1.1,t),zoom=1+(full ? .3 : .105)*(1-u)
  scene(img,zoom,0,0,.14)
  const y=H*.40
  layer(1-u,()=>{
   g.globalCompositeOperation='lighter'
   halo(270,y,490,col,.72)
   const r=130+t*390
   ring(270,y,r,'#ffe8bd',1.7);ring(270,y,r+14,col,4)
   for(let i=0;i<48;i++){
    const a=T*hash(i),rad=(130+hash(i+27)*450)*u
    glint(270+rad*cos(a),y+rad*sin(a),3+hash(i+9)*19,col,a+t)
   }
  })
  dust(t+5,keeper?'#fff5dd':col,12,keeper,54)
  layer(1-ease(0,.5,t),()=>rect(full?'#fff6de':'#a6b8eb'))
 }
 return {draw(state,t){
  g.save();g.setTransform(g.canvas.width/W,0,0,g.canvas.height/H,0,0)
  rect('#09162d')
  const {intro,keeper,colors,high,img,accent,arrivalAt}=state
  if(t<intro)opening(t,colors,high)
  else if(keeper&&t<arrivalAt){
   const dt=t-intro
   if(dt<2.39){bellRoom(dt);if(dt<.25)flash(dt,0,'#fff5da',.13)}
   else turn(dt)
  }else arrival(Math.max(0,t-arrivalAt),img,accent,keeper,!!intro||keeper)
  g.restore()
 }}
}

