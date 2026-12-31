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
 ['防波堤提灯','群盾提高到自身生命的 15%','额外净化全队灼烧，并为每人回复攻击的 80%']
]
const relicNote=j=>orb(j).owner===j?' 星器 · '+relics[heroIcon(j)].slice(1).join('，'):''
const lightNames=['晨曦','岩锚','长明'],tideCap=50
const tides=[
 ['风铃浅滩','迎风','敌军速度 +25','疾行抢先手，或用守卫保护后排。'],
 ['沉锚海沟','铁甲','敌军防御 +40%','千灯的灼烧可绕过防御。'],
 ['流火礁群','焰潮','敌军攻击 +18%','用双桅阵减伤，带上能净化灼烧的旅伴。'],
 ['雾镜回廊','迷航','敌军闪避 +12%','在属性与技能中切换疾行，提高命中。'],
 ['灯火海峡','龙息','雾龙率队，敌军生命 +20%','优先提升群攻和续航，留意 15 回合上限。']
]
function initBeacon(s){
 s.beacon??={floor:0,lights:[0,0,0],claimed:''}
 s.crystal??=0
}
const tideTitle=n=>'潮汐 '+n+' · '+tides[(n-1)%5][0]
const tideThreat=n=>battleBudget('tide',n)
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
function lightUp(i){
 if(!Number.isInteger(i)||i<0||i>2)return false
 const k=S.beacon.lights[i],bill=quote(k,k+1,true)
 if(k>=20||S.gold<bill.gold||S.crystal<bill.crystal)return false
 S.gold-=bill.gold;S.crystal-=bill.crystal;S.beacon.lights[i]++
 return true
}
prizes.crystal=['晶','潮晶']
const stations=['队伍总览','旅伴星器','灯塔研修','潮汐航路']
let beaconHero=0,beaconBack='关'
function beaconPage(tab,body){
 const lights=S.beacon,available=lights.claimed!==dayKey()
 render('星灯台',`<div class="beaconHead bh${tab}">
 <div><small>暮星港　·　星灯台</small><strong>${forms[S.form].name} · ${S.team.length} 人</strong><small>金币 ${fmt(S.gold)}</small></div>
 <div class=crystal>♦ 潮晶 ${fmt(S.crystal)}<button data-go=领潮 ${available?'':'disabled'}>${available?'领取今日 +'+dailyCrystal():'今日已领取'}</button></div>
 </div><div class=tabs>${stations.map((s,i)=>`<button data-go="${s}" class="${i===tab?'selected':''}">${s}</button>`).join('')}</div>${body}`,beaconBack,'beacon')
}
function powerPage(){
 const party=crew().sort((a,b)=>b.speed-a.speed)
 beaconPage(0,`<div class=lineTitle>出手顺序 ${back('编队','调整编队')}</div>
 ${party.map(({j,front,speed,atk,def,hp})=>`<button class=crewPower data-go=星器选${j}>${face(j)}<span>${shortHero(j)} · ${front?'前排':'后排'}<small class=partyNumbers><span>攻 <b>${battleNumber(atk)}</b></span><span>防 <b>${battleNumber(def)}</b></span><span>生命 <b>${battleNumber(hp)}</b></span></small></span><strong>速 ${speed}</strong> ›</button>`).join('')}
 <p>点击旅伴调整星器。这里已计入阵型、灯火共鸣与灯塔，不含关卡临时加成。</p>
 ${flex(back('星痕工坊','星痕工坊')+back('潮汐航路','挑战潮汐航路'))}`)
}
const costText=b=>`${fmt(b.gold)} 金币 · ${b.crystal} 潮晶`
function relicPage(){
 if(!S.heroes[beaconHero]?.own)beaconHero=S.team[0]
 current=beaconHero;sourceView='星灯台';return openOrbit(3)
}
function lightPage(){
 const levels=S.beacon.lights
 beaconPage(2,`<article class=lightBanner><strong>灯塔研修　${levels.reduce((a,b)=>a+b,0)} / 60</strong><p>每级提升全队对应属性 1%，换人后依然生效。在队伍战斗中生效。</p></article>
 ${levels.map((lv,i)=>{
 let after=[...levels];after[i]++
 return `<article class=lightRow><div class=relTitle>${tile(i+10)}<div><strong>${lightNames[i]} · ${roles[i]} +${lv}%</strong><small>Lv.${lv} / 20</small></div>${lv<20?`<button class=ghost data-go=研灯${i}>研修 +1</button>`:'已满级'}</div><div class=meter><div style="width:${5*lv}%"></div></div>
 ${lv<20?`<div class=row><small>${costText(quote(lv,lv+1,true))}</small><small class=boost>${roles[i]} +1%</small></div>`:''}</article>`
 }).join('')}
 ${flex(back('潮汐航路','获取潮晶')+(levels.some(Boolean)?back('重置灯塔','重置全部研修'):''))}
 <p>各项研修独立，重置后全额返还金币和潮晶。</p>`)
}
function tidePage(){
 const floor=S.beacon.floor,n=floor+1,done=n>tideCap
 const [name,weather,rule,tip]=tides[floor%5]
 beaconPage(3,`<div class=lineTitle>航路进度　${floor} / ${tideCap}<small>每日潮晶 +${dailyCrystal()}</small></div>
 <div class=tideSteps>${Array.from({length:5},(_,i)=>{let k=Math.floor(Math.min(floor,49)/5)*5+i+1;return `<span class="${k<=floor?'lit':k===n?'next':''}">${k<=floor?'✓':k}</span>`}).join('')}</div>
 ${done?'<article class=lightBanner><strong>五十座航标已点亮</strong><p>远航船穿过灯火海峡，星灯照亮了整片暮海。每日补给已提升至 60 潮晶。</p></article>':`<article class=tideFight><h2>${n} · ${name}</h2><center>${n%5?'潮汐试炼':'守关首领'}</center>
 ${foeStrip('tide',enemyFleet('tide',n))}
 <strong>${weather}　·　${rule}</strong><p>${tip}</p>
 <center>首胜补给</center>${drops(tideLoot(n))}${act('开始挑战','挑战潮汐')}${passageLink('tide')}</article>`}
 ${flex(back('潮阵','调整编队')+back('旅伴星器','强化星器'))}
 <p>每 5 关有雾龙镇守，通关后每日潮晶补给增加 4 枚。每日零点刷新，已领取的补给次日按新进度发放。挑战失败不消耗资源。</p>`)
}
function beaconUI(n){
 if(n==='星灯台'||n==='专属星器'||n==='队伍总览'&&document.querySelector('.library')){
  beaconBack=n==='专属星器'?'养成':n==='队伍总览'?'编队':'关'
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
 if(n==='重置灯塔'){
  const bill=S.beacon.lights.map(k=>quote(0,k,true)).reduce(combine,{})
  return show(n,'<p>将三项全队研修归零，返还 '+costText(bill)+'。已通过的航路进度保留。</p>'+act('确认重置','返灯')+back('灯塔研修','取消'))
 }
 if(n==='返灯'){
  const bill=S.beacon.lights.map(k=>quote(0,k,true)).reduce(combine,{})
  S.beacon.lights.fill(0);grant(bill)
  draw();lightPage();return msg('已重置，材料全额返还')
 }
 if(/^研灯[012]$/.test(n)){
  const i=+n.slice(2),k=S.beacon.lights[i],bill=quote(k,k+1,true)
  if(S.gold<bill.gold)return msg('还差 '+fmt(bill.gold-S.gold)+' 金币，可领取巡游宝箱')
  if(S.crystal<bill.crystal)return msg('还差 '+fmt(bill.crystal-S.crystal)+' 潮晶，可挑战潮汐航路')
  if(!lightUp(i))return
  draw();chime();lightPage();return msg(roles[i]+'研修 · Lv.'+S.beacon.lights[i])
 }
 return false
}
