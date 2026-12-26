// v0.7 · 潮汐星灯。旧档保持零级，潮晶在首次领取补给时发放。
const relics=[
 ['归途罗盘','前列伤害提高到 115%','引航星图改为攻击全体敌人'],
 ['焰羽剑穗','突刺伤害提高到 185%','追加一次 80% 攻击的灼烧斩击'],
 ['薄荷药匣','治疗量提高到攻击的 200%','治疗和净化目标增加至 3 人'],
 ['逆风尾羽','狙击伤害提高到 190%','最多狙击 2 名后排敌人'],
 ['守夜灯芯','护盾提高到自身生命的 24%','护盾覆盖全队'],
 ['月蚀镜片','群攻伤害提高到 105%','月相倒影改为攻击全体敌人'],
 ['花火箭筒','全体伤害提高到 85%','灼烧持续时间延长到 3 次行动'],
 ['无字铁书','附加伤害提高到防御的 100%','为己方前列施加等于自身防御的护盾'],
 ['昨日弦轮','穿盾伤害提高到 205%','追加一次 95% 攻击的穿盾箭，追踪最虚弱敌人'],
 ['第十三枚钟舌','群盾提高到自身生命的 15%','额外净化全队灼烧，并为每人回复攻击的 80%']
]
const relicNote=j=>{
 const lv=relicLevel(j),[,a,b]=relics[heroIcon(j)]
 return lv<5?'':' 星器强化后：'+a+(lv>=15?'，'+b:'')+'。'
}
const lightNames=['晨曦','岩锚','长明'],tideCap=50
const tides=[
 ['风铃浅滩','迎风','敌军速度 +25','疾行抢先手，或用守卫保护后排。'],
 ['沉锚海沟','铁甲','敌军防御 +40%','千灯的灼烧可绕过防御。'],
 ['流火礁群','焰潮','敌军攻击 +18%','用双桅阵减伤，带上能净化灼烧的旅伴。'],
 ['雾镜回廊','迷航','敌军闪避 +12%','在属性与技能中切换疾行，提高命中。'],
 ['晚钟海峡','龙息','雾龙率队，敌军生命 +20%','优先提升群攻和续航，留意 15 回合上限。']
]
function initBeacon(s){
 s.beacon??={floor:0,lights:[0,0,0],claimed:''}
 s.crystal??=0
}
const tideTitle=n=>'潮汐 '+n+' · '+tides[(n-1)%5][0]
const tideThreat=n=>Math.round(4000*1.115**(n-1)*(n%5?1:1.12))
function applyTide(foes,n){
 for(const u of foes)switch(n%5){
  case 1:u.speed+=25;break
  case 2:u.def=Math.round(u.def*1.4);break
  case 3:u.atk=Math.round(u.atk*1.18);break
  case 4:u.dodge+=12;break
  case 0:u.hp=Math.round(u.hp*1.2);break
 }
}
const tideLoot=n=>({crystal:n%5?8:30,gold:2500*n,shards:n%5?5:25})
function settleTide(n){
 if(n!==S.beacon.floor+1||n>tideCap)return
 S.beacon.floor=n
 return grant(tideLoot(n))
}
const dailyCrystal=()=>20+Math.floor(S.beacon.floor/5)*4
function claimCrystal(){
 if(S.beacon.claimed===dayKey())return false
 S.beacon.claimed=dayKey();return grant({crystal:dailyCrystal()})
}
// 灯塔各属性按现有战力公式中的权重折算，实际出战分别乘到攻防生命。
function lightPower(lights=S.beacon.lights,team=S.team){
 if(!lights.some(Boolean))return 0
 let total=0
 for(let j of team){
  const a=stats(j),[atk,def,hp]=a.values
  const weights=[atk*1.25,def,hp*.11]
  total+=a.power*weights.reduce((v,w,i)=>v+w*lights[i],0)/weights.reduce((x,y)=>x+y)
 }
 return Math.floor(total*(1+echoBonus({team,heroes:S.heroes})/100)/100)
}
function quote(start,end,light=false){
 let gold=0,crystal=0
 for(let k=start;k<end;k++){
  gold+=(light?1000:500)*(1+k)
  crystal+=light?2+Math.floor(k/2):1+Math.floor(k/5)
 }
 return {gold,crystal}
}
function forgeRelic(j,end){
 let h=S.heroes[j]
 if(!h?.own||!Number.isInteger(end)||end<=relicLevel(j)||end>20)return false
 const bill=quote(relicLevel(j),end)
 if(S.gold<bill.gold||S.crystal<bill.crystal)return false
 S.gold-=bill.gold;S.crystal-=bill.crystal;h.path.relic=end
 return true
}
function lightUp(i){
 if(!Number.isInteger(i)||i<0||i>2)return false
 const k=S.beacon.lights[i],bill=quote(k,k+1,true)
 if(k>=20||S.gold<bill.gold||S.crystal<bill.crystal)return false
 S.gold-=bill.gold;S.crystal-=bill.crystal;S.beacon.lights[i]++
 return true
}
function refund(j){
 if(j===-1){
  const bills=S.beacon.lights.map(k=>quote(0,k,true))
  S.beacon.lights.fill(0)
  return grant(bills.reduce(combine,{}))
 }
 if(!S.heroes[j]?.own||!relicLevel(j))return
 const bill=quote(0,relicLevel(j))
 pathOf(j).relic=0
 return grant(bill)
}
prizes.crystal=['晶','潮晶']
const stations=['战力总览','旅伴星器','灯塔研修','潮汐航路']
let beaconHero=0,beaconBack='关'
function beaconPage(tab,body){
 const lights=S.beacon,available=lights.claimed!==dayKey()
 render('星灯台',`<div class="beaconHead bh${tab}">
 <div><small>暮星港　·　队伍战力</small><strong>${fmt(power())}</strong><small>金币 ${fmt(S.gold)}</small></div>
 <div class=crystal>♦ 潮晶 ${fmt(S.crystal)}<button data-go=领潮 ${available?'':'disabled'}>${available?'领取今日 +'+dailyCrystal():'今日已领取'}</button></div>
 </div><div class=tabs>${stations.map((s,i)=>`<button data-go="${s}" class="${i===tab?'selected':''}">${s}</button>`).join('')}</div>${body}`,beaconBack,'beacon')
}
function powerPage(){
 const rows=S.team.map(j=>{
  const a=stats(j),base=stats(j,undefined,undefined,0)
  return {j,rating:a.power,bonus:a.power-base.power}
 })
 const sum=rows.reduce((x,r)=>x+r.rating,0),high=Math.max(...rows.map(r=>r.rating))
 const values=[['旅伴合计',sum],['全队淬炼',S.atk],['晚钟共鸣 '+echoBonus(S)+'%',Math.floor((sum+S.atk)*echoBonus(S)/100)],['灯塔研修',lightPower()]]
 beaconPage(0,`<article class=powerSum>${values.map(([s,v])=>`<div>${s}<strong>${fmt(v)}</strong></div>`).join('')}</article>
 <div class=lineTitle>上阵旅伴 ${back('编队','调整编队')}</div>
 ${rows.map(({j,rating,bonus})=>`<button class=crewPower data-go=星器选${j}>${face(j)}<span>${names[j]}　<small>星器 +${relicLevel(j)}</small><div class=meter><div style="width:${100*rating/high}%"></div></div></span><strong>${fmt(rating)}<small>含星器 +${fmt(bonus)}</small></strong> ›</button>`).join('')}
 <p>点旅伴可强化星器。战力按个人属性和技能估算，阵型、克制与出手速度会影响实战。</p>
 ${flex(back('锻火坊','全队淬炼')+back('潮汐航路','挑战潮汐航路'))}`)
}
const costText=b=>`${fmt(b.gold)} 金币 · ${b.crystal} 潮晶`
function relicPage(){
 const j=beaconHero,h=S.heroes[j],lv=relicLevel(j),i=heroIcon(j),[name,skill,plus]=relics[i]
 const next=Math.min(20,lv+1),milestone=Math.min(20,5*(1+Math.floor(lv/5)))
 const base=stats(j,undefined,undefined,0),a=stats(j),t=stats(j,undefined,undefined,next)
 const nodes=[skill,'绝技每段倍率提高 12%',plus,'绝技每段倍率累计提高 24%']
 const options=[...new Set([next,milestone])]
 beaconPage(1,`<div class=heroStrip>${sorted(true).map(k=>`<button data-go=星器选${k} class="${j===k?'chosen':''}" aria-label="${names[k]}">${face(k)}</button>`).join('')}</div>
 <article class=relicCard><div class=relTitle>${skillTile(j)}<div><strong>${name}　+${lv}</strong><small>${names[j]} · ${kits[i][0]}　${S.team.includes(j)?'上阵中':'未上阵'}</small></div>${back('星器档案','养成')}</div>
 <div class=relPower>个人战力 ${fmt(a.power)}　<span>星器贡献 +${fmt(a.power-base.power)}</span></div>
 <div class=statline>${roles.map((s,x)=>infoLine(s,fmt(a.values[x]),t.values[x]-a.values[x])).join('')}</div>
 <div class=nodes>${nodes.map((s,k)=>`<div class="${lv>=(k+1)*5?'lit':''}"><b>+${(k+1)*5}</b><span>${s}</span>${lv>=(k+1)*5?'✓':''}</div>`).join('')}</div>
 ${lv===20?'<center class=boost>星器已满级</center>':options.map(end=>{
 const bill=quote(lv,end),up=stats(j,undefined,undefined,end)
 return act(`<span>强化至 +${end}　个人战力 +${fmt(up.power-a.power)}<small>${costText(bill)}</small></span>`,'升星器'+end)
 }).join('')}</article>
 ${flex(back('潮汐航路','获取潮晶')+(lv?back('重置星器','重置并返还'):''))}
 <p>每级${roles[growthType[j]]} +2%，其余两项 +1%。绿字为下一级提升。主动技能强化只在队战生效，绝技需 10 级进阶解锁，也适用于星镜试炼。</p>`)
}
function lightPage(){
 const levels=S.beacon.lights
 beaconPage(2,`<article class=lightBanner><strong>全队战力 +${fmt(lightPower())}</strong><p>每级提升全队对应属性 1%，换人后依然生效。仅用于主线、星穹塔与潮汐航路。</p></article>
 ${levels.map((lv,i)=>{
 let after=[...levels];after[i]++
 return `<article class=lightRow><div class=relTitle>${tile(i+10)}<div><strong>${lightNames[i]} · ${roles[i]} +${lv}%</strong><small>Lv.${lv} / 20</small></div>${lv<20?`<button class=ghost data-go=研灯${i}>研修 +1</button>`:'已满级'}</div><div class=meter><div style="width:${5*lv}%"></div></div>
 ${lv<20?`<div class=row><small>${costText(quote(lv,lv+1,true))}</small><small class=boost>战力 +${fmt(lightPower(after)-lightPower())}</small></div>`:''}</article>`
 }).join('')}
 ${flex(back('潮汐航路','获取潮晶')+(levels.some(Boolean)?back('重置灯塔','重置全部研修'):''))}
 <p>战力按上阵旅伴的攻防生命权重估算。各项研修独立，重置后全额返还金币和潮晶。</p>`)
}
function tidePage(){
 const floor=S.beacon.floor,n=floor+1,done=n>tideCap
 const [name,weather,rule,tip]=tides[floor%5]
 beaconPage(3,`<div class=lineTitle>航路进度　${floor} / ${tideCap}<small>每日潮晶 +${dailyCrystal()}</small></div>
 <div class=tideSteps>${Array.from({length:5},(_,i)=>{let k=Math.floor(Math.min(floor,49)/5)*5+i+1;return `<span class="${k<=floor?'lit':k===n?'next':''}">${k<=floor?'✓':k}</span>`}).join('')}</div>
 ${done?'<article class=lightBanner><strong>五十座航标已点亮</strong><p>归燕号穿过晚钟海峡，星灯照亮了整片暮海。每日补给已提升至 60 潮晶。</p></article>':`<article class=tideFight><h2>${n} · ${name}</h2><center>建议战力 ${fmt(tideThreat(n))}</center>
 <div class=foes>${enemyFleet('tide',n).map(u=>`<span>${sprite(u.img)}<small style="color:${tints[u.e]}">${u.name}</small></span>`).join('')}</div>
 <strong>${weather}　·　${rule}</strong><p>${tip}</p>
 <center>首胜补给</center>${drops(tideLoot(n))}${act('开始挑战','挑战潮汐')}</article>`}
 ${flex(back('潮阵','调整编队')+back('旅伴星器','强化星器'))}
 <p>每 5 关有雾龙镇守，通关后每日潮晶补给增加 4 枚。每日零点刷新，已领取的补给次日按新进度发放。挑战失败不消耗资源。</p>`)
}
function beaconUI(n){
 if(n==='星灯台'||n==='专属星器'||n==='战力总览'&&document.querySelector('.library')){
  beaconBack=n==='专属星器'?'养成':n==='战力总览'?'编队':'关'
  beaconHero=n==='专属星器'?current:S.team[0]
  return n==='专属星器'?relicPage():powerPage()
 }
 if(stations.includes(n))return [powerPage,relicPage,lightPage,tidePage][stations.indexOf(n)]()
 if(n==='领潮'){
  const tab=document.querySelector('.beacon .selected').dataset.go
  const got=claimCrystal();draw();go(tab);return msg(got?'潮晶 +'+got.crystal:'今天已领取')
 }
 if(n==='挑战潮汐')return launch('tide',S.beacon.floor+1)
 if(n==='星器档案'){beaconBack='关';return detail(beaconHero,'名册')}
 if(n.startsWith('星器选')){
  const j=+n.slice(3)
  if(S.heroes[j]?.own){beaconHero=j;return relicPage()}
  return
 }
 if(n==='重置灯塔'||n==='重置星器'){
  let tower=n==='重置灯塔',j=beaconHero
  let bill=tower?S.beacon.lights.map(k=>quote(0,k,true)).reduce(combine,{}):quote(0,relicLevel(j))
  return show(n,`<p>将${tower?'三项全队研修':names[j]+'的专属星器'}归零，返还 ${costText(bill)}。已通关的航路进度保留。</p>${act('确认重置',tower?'返灯':'返器')}${back(tower?'灯塔研修':'旅伴星器','取消')}`)
 }
 if(n==='返灯'||n==='返器'){
  const tower=n==='返灯';refund(tower?-1:beaconHero);draw();tower?lightPage():relicPage();return msg('已重置，材料全额返还')
 }
 if(n.startsWith('升星器')||n.startsWith('研灯')){
  let tower=n.startsWith('研灯'),before=power(),j=beaconHero,initial=stats(j).power
  const i=+n.slice(2),k=S.beacon.lights[i]
  const bill=tower?quote(k,k+1,true):quote(relicLevel(j),+n.slice(3))
  if(S.gold<bill.gold)return msg('还差 '+fmt(bill.gold-S.gold)+' 金币，可领取巡游宝箱')
  if(S.crystal<bill.crystal)return msg('还差 '+fmt(bill.crystal-S.crystal)+' 潮晶，可挑战潮汐航路')
  if(!(tower?lightUp(i):forgeRelic(j,+n.slice(3))))return
  draw();chime();tower?lightPage():relicPage()
  return msg(!tower&&!S.team.includes(j)?'个人战力 +'+fmt(stats(j).power-initial):'队伍战力 +'+fmt(power()-before))
 }
 return false
}
