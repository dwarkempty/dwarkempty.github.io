// Orbit v1. The original save stays in starport01. Pre-migration gear is archival only.
const orbitSlots=['花','羽','砂','杯','冠'],orbitSets=['逐日','归潮','长风','坚岩']
const orbitKeys=['生命','攻击','防御','生命%','攻击%','防御%','速度','暴击率','暴击伤害','效果命中','效果抵抗','穿透','属性增伤','治疗加成','护盾加成']
const orbitMain=[[0],[1],[3,4,5,6,9,10],[3,4,5,12],[3,4,5,7,8,13,14]]
const orbitMax=[125000,6500,4100,40,40,50,30,32,80,42,42,32,38,45,45]
function initOrbit(s){
 if(s.orbitVersion)return
 s.heroes.forEach((h,j)=>{
  if(!h)return
  const r=h.path.relic||0
  h.orbit={rank:Math.min(6,[6,10,15,20,23,25].filter(n=>h.stars>=n).length),
   gate:[20,40,60,80].filter(n=>h.level>n).length,skills:[1,1,1,1],owner:j,
   weapon:{lv:Math.max(1,r*5),refine:Math.min(5,1+Math.floor(r/5))},marks:Array(5).fill(null)}
  h.orbit.legacyLevel=h.level
  h.level=Math.min(h.level,100)
 })
 s.orbitVersion=1
}
const orb=j=>S.heroes[j].orbit
const orbCap=j=>20*(1+orb(j).gate)
const orbSkillCap=(j,i)=>i===4?0:orb(j).rank >= (i<2?3:6)?12:10
// Keep past training intact. Only the unlocked portion takes effect.
const effectiveSkill=(j,i)=>Math.min(orb(j).skills[i]||0,orbSkillCap(j,i))
function orbBonus(j){
 let o=orb(j),w=orb(o.owner).weapon,own=o.owner===j
 let b=Array(15).fill(0),counts=[0,0,0,0]
 for(let item of o.marks)if(item){
  counts[item.set]++
  b[item.main]+=Math.round(orbitMax[item.main]*(.2+.8*item.lv/25))
  for(let [k,t] of item.sub)b[k]+=Math.max(1,Math.round(orbitMax[k]*(7+t)/100))
 }
 counts.forEach((n,i)=>{if(n>=2)b[[4,3,6,5][i]]+=[10,12,8,14][i]
  if(n>=4)b[[7,13,10,14][i]]+=[12,18,20,18][i]})
 if(classicStar())b[4]+=4*w.refine
 b[[4,5,3][growthType[o.owner]]]+=Math.ceil(w.lv*.35)
 b[[4,5,3][growthType[j]]]+=3*(effectiveSkill(j,3)-1)
 const r=o.rank
 if(r>=1){
  const gift={17:[3,12],35:[8,20],8:[8,10],1:[4,10],0:[6,8],33:[14,12],7:[3,12],32:[13,10],6:[7,6],25:[15,8],21:[8,12],5:[9,8],27:[7,6],29:[5,10],24:[14,8],22:[6,8],18:[6,6],23:[4,6],26:[5,8],2:[13,8]}[j]
  if(gift&&gift[0]<15)b[gift[0]]+=gift[1]
 }
 if(j===33&&r>=5)b[14]+=15
 return {b,counts,w,own}
}
function orbitStats(j,a,level){
 const {b,w}=orbBonus(j),o=orb(j)
 // Only current growth contributes to the combat sheet.
 const scale=(1+o.gate*.12)*(1+w.lv*.004)
 const values=a.values.map((x,i)=>Math.floor(x*(scale+b[[4,5,3][i]]/100)+b[[1,2,0][i]]))
 let [atk,def,hp]=values
 const mods={...a.mods}
 ;['speed','crit','critDmg','control','resist','pierce'].forEach((key,i)=>mods[key]=(mods[key]||0)+b[6+i])
 let rating=values.reduce((sum,v,i)=>sum+(v-a.values[i])*[1.25,1,.11][i],a.power)
 return {...a,values,mods,cap:100,guard:a.guard,follow:a.follow,
 power:Math.round(rating*(1+([0,1,2].reduce((n,i)=>n+effectiveSkill(j,i)-1,0)+b.slice(6).reduce((n,v)=>n+v,0)*.32)/100))}
}
function orbitFactor(j,i){
 let o=orb(j),w=orb(o.owner).weapon
 return 1+skillGain(i)*(effectiveSkill(j,i)-1)+(classicStar()&&i===1&&j===o.owner?.08*w.refine:0)
}
function orbitRoll(m,random=Math.random,replace=-1){
 let pool=Array.from({length:12},(_,i)=>i).filter(i=>m.main!==i&&!m.sub.some(([k],slot)=>slot!==replace&&k===i))
 return [pool[Math.floor(random()*pool.length)],1+Math.floor(random()*8)]
}
function orbitQuote(j,op,i){
 let h=S.heroes[j],o=h?.orbit
 if(!h?.own||!o)return
 let m=o.marks[i],w=orb(o.owner).weapon
 if(op==='lv'&&h.level<orbCap(j))return {gold:h.level*80}
 if(op==='batch'&&h.level<orbCap(j)){
  let n=Math.min(10,orbCap(j)-h.level)
  return {gold:40*n*(2*h.level+n-1)}
 }
 if(op==='gate'&&h.level===orbCap(j)&&o.gate<4)return {stone:[5,10,20,30][o.gate]}
 if(op==='rank'&&o.rank<6)return {copies:1}
 if(op==='skill'&&i>=0&&i<4&&o.skills[i]<orbSkillCap(j,i))return {gold:200*o.skills[i],sand:o.skills[i]}
 if(op==='weapon'&&w.lv<100)return {gold:200*Math.min(5,100-w.lv),crystal:1}
 if(op==='refine'&&w.refine<5)return {crystal:5*w.refine}
 if(op==='craft'&&m===null)return {gold:600}
 if(op==='enhance'&&m&&!m.pending&&m.lv<25)return {gold:500+100*m.lv}
 if(op==='set'&&m&&!m.pending)return {gold:600}
 if(op==='tune'&&m&&!m.pending&&orbitMain[i].length>1)return {shards:3}
 if(op==='roll'&&m&&m.sub.length)return {shards:2}
}
function orbitAct(j,op,i,k){
 const h=S.heroes[j],o=h?.orbit
 if(!h?.own||!o||!Number.isInteger(i)||i<0||i>4)return false
 if(op==='roll')return !!rollSeries(j,i,k,1)
 const m=o.marks[i],w=orb(o.owner).weapon
 if(op==='swap'||op==='move'){
  if(j===k||!S.heroes[k]?.own)return false
  const t=orb(k)
  if(op==='swap'){
   if(element[k]!==element[j])return false
   ;[o.owner,t.owner]=[t.owner,o.owner]
  }else{
   if(!t.marks[i]&&!m)return false
   ;[o.marks[i],t.marks[i]]=[t.marks[i],m]
  }
  return true
 }
 if(op==='keep'||op==='use'){
  if(!m?.pending)return false
  if(op==='use')m.sub[m.pending.index]=m.pending.value
  delete m.pending;return true
 }
 const q=orbitQuote(j,op,i)
 if(!q||op==='set'&&(!orbitSets[k]||m.set===k)||op==='craft'&&!orbitSets[k]||op==='roll'&&!m.sub[k]||op==='tune'&&(!orbitMain[i].includes(k)||k===m.main||m.sub.some(v=>v[0]===k)))return false
 const money={...S,copies:h.copies,sand:S.sand[element[j]]}
 for(let key in q)if(!(money[key]>=q[key]))return false
 for(let key in q)if(key==='copies')h.copies-=q[key];else if(key==='sand')S.sand[element[j]]-=q[key];else S[key]-=q[key]
 switch(op){
  case 'lv':h.level++;break
  case 'batch':h.level=Math.min(orbCap(j),h.level+10);break
  case 'gate':o.gate++;break
  case 'rank':o.rank++;break
  case 'skill':o.skills[i]++;break
  case 'weapon':w.lv=Math.min(100,w.lv+5);break
  case 'refine':w.refine++;break
  case 'craft':{let pool=orbitMain[i];o.marks[i]={set:k,lv:0,main:pool[Math.floor(Math.random()*pool.length)],sub:[]};break}
  case 'enhance':m.lv+=5;m.sub.push(orbitRoll(m));break
  
  case 'set':m.set=k;break
  case 'tune':m.main=k;break
 }
 return true
}

let orbitTab=0,orbitPick=0,orbitMore=false
const orbitTabs=['属性','技能','星轨','星器','星痕']
const orbitTypes=['普通攻击','战技','终结技','通用被动','专属被动']
const orbitIcons=[
'M5 27L24 8L29 6L27 12L9 30 M6 20L16 30 M4 32L10 26',
'M18 2L22 13L34 18L22 22L18 34L14 22L2 18L14 13Z M18 11V25 M11 18H25',
'M3 11L10 26H26L33 11L24 17L18 5L12 17Z M11 30H25 M18 15L20 19L18 22L16 19Z',
'M18 3L31 9L29 22L18 33L7 22L5 9Z M18 11V24 M12 17H24',
'M18 2L25 18L18 34L11 18Z M10 6L3 18L10 30 M26 6L33 18L26 30',
'M18 18C-5 22 7 2 18 18C3 -2 33 -2 18 18C33 0 42 26 18 18C40 26 15 43 18 18C22 40 -5 30 18 18Z',
'M5 31L25 10 M10 26Q4 6 30 4Q31 26 10 26 M15 21L16 12 M17 19H24',
'M7 4H29 M7 32H29 M10 4Q9 14 18 18Q27 22 26 32H10Q10 22 18 18Q27 14 26 4Z M15 27H21',
'M8 5H28Q28 22 18 22Q8 22 8 5Z M8 10H3Q3 18 11 18 M28 10H33Q33 18 25 18 M18 22V31 M11 31H25']
const orbitGlyph=i=>`<svg viewBox="0 0 36 36" aria-hidden="true"><path d="${orbitIcons[i]}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/></svg>`
const orbitBtn=(cmd,label,cls='',off=false)=>`<button class="${cls}" data-go="orb:${cmd}" ${off?'disabled':''}>${label}</button>`
function orbitRoute(n){
 let [,op,x,y]=n.split(':'),i=+x,k=+y,j=current
 if(op==='resume')return orbitPaint()
 return routeGrowth(op,i,k)
}
function openOrbit(i){
 orbitTab=i;orbitPick=i===2?Math.min(5,orb(current).rank):i===1?1:0;orbitMore=false
 atelierTab=[0,3,1,0,2][i];resetStudio();orbitPaint('tab')
}
function orbitPay(op,label,i=0,k=0,cls='obGold'){
 const j=current,q=orbitQuote(j,op,i)
 if(!q)return ''
 const have={gold:S.gold,stone:S.stone,sand:S.sand[element[j]],crystal:S.crystal,shards:S.shards,copies:S.heroes[j].copies}
 const labels={gold:'金币',stone:'进阶石',sand:houses[element[j]]+'星砂',crystal:'潮晶',shards:'星尘',copies:'同名本体'}
 return orbitBtn(op+':'+i+':'+k,label+'<small>'+Object.keys(q).map(t=>labels[t]+' '+fmt(q[t])).join(' · ')+'</small>',cls,Object.keys(q).some(t=>q[t]>have[t]))
}
function orbitMap(j){
 const o=orb(j),tab=orbitTab,idx=orbitPick
 const pts=tab===2?[[16,59],[23,20],[56,9],[83,32],[79,73],[43,84]]:[[21,67],[50,43],[50,10],[79,67],[50,86]]
 let path=tab===2?'16,59 23,20 56,9 83,32 79,73 43,84 16,59':'21,67 50,43 50,10 79,67 50,86 21,67 50,10 M50,43 79,67 M50,43 50,86'
 return `<div class=obMap>${tab===2?'<div class=obHeart>'+face(j)+'</div>':''}<svg class=obLines viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M${path}" fill="none" stroke="#efd9a2" stroke-opacity=".62" stroke-width=".4"/></svg>${pts.map(([x,y],i)=>{
 let title=tab===2?travellerData[j].tracks[i][0]:tab===1?orbitTypes[i]:orbitSlots[i]
 let grade=tab===2?(i<o.rank?'已点亮':(i+1)+' 阶'):tab===1?(i===4?'常驻':'Lv.'+effectiveSkill(j,i)):(o.marks[i]?'+'+o.marks[i].lv:'未装')
 let icon=tab===2?orbitGlyph([1,3,0,6,2,4][i]):orbitGlyph(tab===1?i:[5,6,7,8,2][i])
 return `<button aria-label="${title} ${grade}" data-go="orb:pick:${i}" style="left:${x}%;top:${y}%" class="${idx===i?'focus ':''}${tab===2&&i>=o.rank?'dim':tab===2?'lit':''}"><span>${icon}</span><small>${title} · ${grade}</small></button>`
 }).join('')}</div>`
}
function orbitInfo(j){
 const h=S.heroes[j],o=orb(j),v=heroSheet(j),cap=orbCap(j),level=h.level
 let rows=Object.entries({hp:'生命',atk:'攻击',def:'防御',speed:'速度',crit:'暴击率',critDmg:'暴击伤害',...attrs})
 return `<div class=obHead><strong>Lv. ${level} <small>/ ${cap}</small></strong><b>${'✦ '.repeat(o.gate)}${'✧ '.repeat(4-o.gate)}</b>${orbitBtn('more',orbitMore?'收起 ↑':'详情 ↓')}</div>
 <div class=obStats>${rows.slice(0,orbitMore?rows.length:6).map(([k,t])=>`<div data-attr="${k}">${t}<b>${fmt(v[k])}${['atk','def','hp','speed'].includes(k)?'':'%'}</b></div>`).join('')}</div>
 ${orbitMore?`<p>${tales[j]}</p><p>战术 · ${stanceNotes[h.style]}</p><div class=obRow>${stances.map((s,i)=>orbitBtn('stance:'+i,s,i===h.style?'on':'')).join('')}</div><p>装备与星轨 · 属性增伤 / 治疗 / 护盾　${orbBonus(j).b.slice(12).join('% / ')}%</p><div class=surgeActions><button data-go="研4">星镜试炼</button><button data-go="编队">编队</button><button data-go="验算">伤害试算</button><button data-go="ui:assign">设为看板</button></div>`:''}
 <div class=obRow>${level===100?'已达最高等级':level===cap?orbitPay('gate','突破至 '+(cap+20)+' 级'):orbitPay('lv','升级')+orbitPay('batch','升至 Lv.'+Math.min(cap,level+10),0,0,'obGhost')}</div>
 <small>${level===cap&&cap<100?'进阶石 '+S.stone+' · 星镜试炼可得':'金币 '+fmt(S.gold)+'　　突破上限与星轨独立'}</small>`
}
function orbitSkill(j,i){
 let o=orb(j),k=kits[heroIcon(j)],sk=signature(j),lv=effectiveSkill(j,i),g=growthType[j]
 let name=travellerData[j].skills[[0,1,2,4,3][i]][0]
 let desc=activeDescription(j,i)
 
 return `<div class=obHead><strong>${name}</strong><b>${lv?'Lv. '+lv+' / '+orbSkillCap(j,i):'已激活'}</b></div><small>${orbitTypes[i]}　${['技能冷却时','第 1 回合起 · 冷却 '+crewBook[j][7]+' 回合','第 2 回合起 · 冷却 '+crewBook[j][8]+' 回合','常驻','初始完整'][i]}</small>
 <p class=skillInfo>${terms(desc).replace(/(\d+(?:\.\d+)?%)/g,'<mark>$1</mark>')}</p>${i<3?'<small>零轨基础说明 · 已点亮的强化请查看星轨页。</small>':''}${i<3?`<div class=skillRatio>当前系数 <span>× ${orbitFactor(j,i).toFixed(3).replace(/0$/,'')}${lv<orbSkillCap(j,i)?'　→　× '+(orbitFactor(j,i)+skillGain(i)).toFixed(3).replace(/0$/,''):''}</span></div>`:''}
 ${i===4?'':lv<orbSkillCap(j,i)?`<div class=obRow>${orbitPay('skill','升级 · '+(i===3?roles[g]+' +3%':'系数 +'+skillGain(i)),i)}<button data-go=材料>兑换星砂</button></div><small>持有 ${fmt(S.gold)} 金币　${S.sand[element[j]]} 星砂</small>`:(orbSkillCap(j,i)===10?(i<2?'已达 10 级上限，点亮三轨可升至 12 级。':'已达 10 级上限，点亮六轨可升至 12 级。'):'已达 12 级上限')}`
}
function orbitTrackPage(j,i){
 let o=orb(j)
 return `<div class=obHead><strong>${['Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ','Ⅵ'][i]}　${travellerData[j].tracks[i][0]}</strong><b>${i<o.rank?"已点亮":"未点亮"}　${o.rank} / 6</b></div><p>${crewTalentText(j,i,false)}</p>
 <div class=obRow>${i===o.rank?orbitPay('rank','点亮星轨')+'<button data-go=材料>兑换本体</button>':i<o.rank?'✦ 已点亮':orbitBtn('pick:'+o.rank,'先点亮「'+travellerData[j].tracks[o.rank][0]+'」')}</div><small>持有同名本体 ${S.heroes[j].copies}　·　重复招募或星尘兑换</small>${S.port.choice&&o.rank<6?uiCmd('choose',treasureIcon(15)+'打开自选箱 ×'+S.port.choice+uiIcon('next'),'selectCopy'):''}`
}

function orbitExchange(j,i,weapon){
 const ids=sorted(true).filter(k=>j!==k&&(weapon?element[k]===element[j]:orb(k).marks[i]||orb(j).marks[i]))
 return `<p>与以下旅伴互换，强化进度随装备转移。</p>${ids.map(k=>orbitBtn((weapon?'swap':'move')+':'+i+':'+k,shortHero(k)+'　'+(weapon?relics[heroIcon(orb(k).owner)][0]+' Lv.'+orb(orb(k).owner).weapon.lv:orb(k).marks[i]?orbitSets[orb(k).marks[i].set]+orbitSlots[i]+' +'+orb(k).marks[i].lv:'空位'),'obList')).join('')||'<small>暂无可交换的旅伴</small>'}`
}
function orbitWeapon(j){
 let o=orb(j),id=o.owner,{w,own}=orbBonus(j)
 return `<div class=obHead><strong>星器属性</strong><b>Lv. ${w.lv} / 100</b></div>
 <small>强化与精炼进度随星器转移。点击虚线词条查看解释。</small>
 <p>基础攻防生命 +${(w.lv*.4).toFixed(1)}%　${roles[growthType[id]]} +${Math.ceil(w.lv*.35)}%</p>${starCard(j)}
 <div class=obRow>${orbitPay('weapon','强化至 '+Math.min(100,w.lv+5))}${orbitPay('refine','精炼',0,0,'obGhost')}${orbitBtn('more',orbitMore?'收起':'交换')}</div>
 <small>持有 ${fmt(S.gold)} 金币　${S.crystal} 潮晶　<button data-go=潮汐航路>前往获取 ›</button></small>${orbitMore?orbitExchange(j,0,true):''}`
}
function orbitAffix([key,t]){
 return orbitKeys[key]+' +'+Math.max(1,Math.round(orbitMax[key]*(7+t)/100))+(key<3||key===6?'':'%')+'　'+t+'档'
}
function orbitEmblem(id){
 const symbol=['M18 1V5M18 31V35M1 18H5M31 18H35M24 7L21 21L12 29L15 15Z M15 15L21 21',orbitIcons[6],orbitIcons[5],orbitIcons[4],orbitIcons[3],orbitIcons[1]]
 return `<svg viewBox="0 0 36 36" aria-hidden="true" stroke="currentColor" fill="none"><circle cx="18" cy="18" r="14"/><circle cx="18" cy="18" r="16" stroke-dasharray="1 2"/><path d="${symbol[heroIcon(id)%6]}" stroke-width="1.4"/></svg>`
}
