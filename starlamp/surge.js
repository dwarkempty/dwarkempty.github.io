// All damage percentages below are multiplied by the active skill's displayed coefficient.
// Skill info, combat inspection, signature previews and the action bar share these records.
const surgeBook=Object.fromEntries(Object.entries(travellerData).map(([id,c])=>{
 const [,skill,ult,passive]=c.skills
 return [id,[c.role,skill[0],skill[2],ult[0],ult[2],passive[0],passive[2],c.weapon,parseInt(c.mirror)]]
}))
function installSurge(){
 for(const j of crewIds){
  const [role,name,desc,ult,,talent,effect,weapon]=surgeBook[j],i=heroIcon(j)
  const kit=kits[i],data=travellerData[j]
  crewBook[j][7]=data.skills[1][1]; crewBook[j][8]=data.skills[2][1]
  if(orb(j).rank===undefined)throw Error('旅伴星轨缺失')
  
  kit.splice(0,5,name,role,desc,talent,effect)
  sigNames[i]=ult
  relics[i]=[relics[i][0],weapon]
 }
}
const normalRatio=185,followRatio=125
function activeDescription(j,slot){
 const data=travellerData[j],v=data.skills[[0,1,2,4,3][slot]][2]
 return v+(slot===1&&!classicStar()?' 星器效果详见星器页。':slot===1&&orb(j).owner===j?' 原配星器 · '+data.weapon:'')
}
function skillGain(slot){return [.105,.12,.145][slot]||0}
function boostedSkill(j,slot){
 const factor=orbitFactor(j,slot)
 return activeDescription(j,slot)+(slot<3?' 当前系数 ×'+factor.toFixed(3).replace(/0$/,'')+'。':'')
}


function burnTick(t){return Math.ceil(t.source.atk*(t.source.side ? .28 : .95)*crewMatch(t.source,t))}


function surgeStatus(u,r){
 return [
  u.rage?'蓄势':null,u.beacon>=r?'航标':null,u.sight>=r?'弱点':null,u.hook>=r?'钩索':null,
  u.letter>=r?'破防':null,u.postEnd>=r?'易伤':null,u.moons?'月重'+u.moons:null,
  u.tide?'潮声'+u.tide:null,u.domain>=r?'鲸庭':null,u.candy?'糖':null,u.heat?'炉温'+u.heat:null,
  u.lamps?'灯'+u.lamps:null,u.eclipse?'日蚀':null,u.nuclei?'日核'+u.nuclei:null,u.lead?'首席':null,u.ticket?'借时':null,u.reserve?'余盾':null,u.imprint?'守夜印':null,u.ribbon?'烬羽':null,u.sword>=r?'剑印':null,u.sunMark?'日痕':null,u.license?'收索凭证':null,u.rope?'余索'+u.rope:null,u.dew?'花露':null,
  u.ward>=r?'代守':null,u.dance?'邀舞':null,u.encore?'安可':null,u.fuse>=r?'引线':null
 ].filter(Boolean).join(' · ')
}

// All in-battle movement uses the existing playback clock, including pause and replay.
function burstFrame(w,actor,e){
 if(w.reduced||w.patrol||actor.side||e.category!=='ult'||S.pace===4)return
 const veil=sigilNode(w.zone,'surgeVeil')
 const panel=sigilNode(w.zone,'surgePanel')
 panel.style.setProperty('--flare',tints[actor.e])
 const [,cx,cy]=inDress(actor.j)?[0,dresses[actor.j].x,dresses[actor.j].y]:crewBook[actor.j]
 const zoom=inDress(actor.j)?2.1:[0,5,21,23,26,34,35].includes(actor.j)?1.53:1.72
 const aspect=inDress(actor.j) ? .563 : 1.5
 const frameHeight=21.6/(1.04*.63*100)
 const clip=(x)=>Math.min(100,Math.max(0,x))+'%'
 panel.style.setProperty('--sweepX',clip((cx*zoom-39)/(zoom-1)))
 panel.style.setProperty('--sweepY',clip((cy*aspect*zoom-48*frameHeight)/(aspect*zoom-frameHeight)))
 panel.style.setProperty('--sweepZoom',zoom*100+'%')
 panel.innerHTML=`<span class=heroSweep style="${inDress(actor.j)?dressFace(actor.j):crewArt(actor.j)}"></span>
 <span class=burstWords><small>${houses[actor.e]}　/　${shortHero(actor.j)}</small><b>${e.ability}</b></span>
 <span class=flareStreak></span>`
 warMotion(w,veil,[{opacity:0},{opacity:.54,offset:.29},{opacity:0}],0,.55)
 warMotion(w,panel,[
  {opacity:0,transform:'translateX(-32%)'},
  {opacity:1,transform:'translateX(0)',offset:.19},
  {opacity:1,transform:'translateX(1.2%)',offset:.74},
  {opacity:0,transform:'translateX(20%)'}
 ],0,.45)
 warMotion(w,panel.querySelector('.heroSweep'),[{transform:'translateX(-5%) scale(1.075)'},{transform:'translateX(4%) scale(1.01)'}],0,.45)
 warMotion(w,panel.querySelector('.flareStreak'),[{transform:'translateX(-10%) skewX(-30deg)'},{transform:'translateX(510%) skewX(-30deg)'}],.05,.38)
 if(w.fx)return
 const nova=sigilNode(w.zone,'seaNova')
 warMotion(w,nova,[{opacity:0,transform:'scale(.18)'},{opacity:.8,transform:'scale(.62)',offset:.24},{opacity:0,transform:'scale(1.5)'}],.32,.9)
}
function surgeImpact(w,el,marks,e){
 if(w.reduced||w.patrol||S.pace===4)return
 if(!marks.some(m=>m.kind==='critical'||m.kind==='proc')&&e.category!=='ult')return
 const fx=el.querySelector('.bursts'),count=e.category==='ult'?8:4
 for(let n=0;n<count;n++){
  const spark=sigilNode(fx,'novaShard')
  const angle=n*360/count+15
  const start='rotate('+angle+'deg) translateX(1.5cqw) scale(.15)'
  const end='rotate('+angle+'deg) translateX('+(10+3*(n%2))+'cqw) scaleX(1.7)'
  warMotion(w,spark,[{opacity:0,transform:start},{opacity:1,offset:.2},{opacity:0,transform:end}],.39,.84+.12*(n%2))
 }
}
function battleNumber(n){
 return n>=1e8?+(n/1e8).toFixed(2)+'亿':n>=10000?+(n/1e4).toFixed(2)+'万':fmt(n)
}
function compactMarks(parts){
 const data=Array.from(parts,([label,m])=>({label,...m}))
 const values=data.filter(o=>o.value&&['normal','critical','fire','riposte'].includes(o.kind))
 const normal=values.reduce((s,p)=>s+p.value,0)
 const crit=values.some(v=>v.kind==='critical')
 const cast=data.find(m=>m.kind==='proc')||data.find(m=>['冰封','闪避','归航约定','点燃','净化'].includes(m.label))
 const support=data.find(m=>m.kind==='healing'&&m.value)||data.find(m=>m.kind==='barrier'&&m.value)
 const amount=normal?`<b class="${crit?'critical':'normal'}">${crit?'暴击 ':'−'}${battleNumber(normal)}</b>`:''
 const buff=support?`<b class="${support.kind}">${support.label}${battleNumber(support.value)}</b>`:''
 const info=cast?`<b class=proc>${cast.label}${cast.value||''}</b>`:''
 return [info,amount,buff].filter(Boolean).slice(0,2).join('')||data.slice(0,1).map(m=>'<b class="'+m.kind+'">'+m.label+'</b>').join('')
}
function battleLogCard(w,e){
 const present=w.roster.map((u,i)=>e.states?.[i]?.skin?{...u,...e.states[i].skin}:u)
 const own=id=>present.find(u=>u.id===id)
 const unit=own(e.actor)
 const chunks=[]
 for(const t of present){
  const lines=e.marks.filter(m=>m.id===t.id)
  if(!lines.length)continue
  const text=lines.map(m=>`<span class="${m.kind}">${m.s}</span>`).join('')
  chunks.push(`<div><b>${t.side?t.name:shortHero(t.j)}</b><div>${text}</div></div>`)
 }
 return `<article class="turnCard ${unit.side?'them':'us'}"><header class="turnHead">${unit.side?sprite(unit.img):face(unit.j)}<strong>${unit.side?unit.name:shortHero(unit.j)}</strong><em>${e.ability}</em></header>${chunks.join('')||'<small>行动结束</small>'}</article>`
}

