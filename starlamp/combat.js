// Team combat is simulated once. Playback, skip and reports share this trace.
const forms=[
 {name:'双桅阵',front:2,note:'前二位减伤 +12%',boost:'guard',gain:12},
 {name:'孤灯阵',front:1,note:'首位生命 +35%，其余速度 +10',boost:'hp',gain:35},
 {name:'破浪阵',front:3,note:'前三位攻击 +12%',boost:'atk',gain:12}
]
const stances=['疾行','强袭','守势']
const stanceNotes=['速度 +25 · 命中 +8%','暴击 +12% · 爆伤 +25%','抗暴 +15% · 控制抵抗 +20%']
const kits=[
 ['引航星图','群攻辅助','敌方前列各 90%，我方全体下回合速度 +20','星灯照夜','开局全队获得各自生命 8% 的护盾','speed',18],
 ['燃羽突刺','灼烧强攻','前方单体 145%，附带两次灼烧','烬中剑','对灼烧目标伤害 +35%','crit',10],
 ['薄荷清风','治疗净化','回复生命比例最低的两位队友各 165% 攻击，净化灼烧和冰封','药圃','每次行动后为最虚弱友方恢复 60% 攻击','resist',15],
 ['逆风箭','后排狙击','后排单体 155%，55% 基础概率冰封一次行动','听风','敌方生命低于一半时，伤害 +40%','hit',10],
 ['护港壁垒','承伤护盾','我方前列各获得施法者生命 18% 的护盾','不卸甲','首次低于半血，立刻回复自身 30% 生命','anti',15],
 ['月相倒影','群体控制','敌方后列各 85%，各有 40% 基础概率冰封一次行动','月蚀','每次行动后为自身附加 8% 生命护盾','control',15],
 ['焰火信标','群体灼烧','所有敌人各 65%，附带两次灼烧','复燃','对灼烧目标暴击率 +30%','pierce',12],
 ['断潮斩','防御反击','敌方前列各 100%，附加自身 60% 防御伤害','守夜','受直接伤害后向攻击者反击 50% 攻击','guard',8],
 ['时线穿梭','残血收割','生命比例最低的敌人受到 165% 伤害，无视护盾','弦外回声','每次击倒敌人后回复自身 25% 生命','critDmg',35],
 ['静夜祷歌','群盾续航','全队获得施法者生命 11% 的护盾，净化冰封','归航约定','首位受到致命伤的友方保留 1 生命，回复 25% 生命。全战一次','resist',20]
]
const attrs={speed:'速度',crit:'暴击',critDmg:'暴伤',anti:'抗暴',hit:'命中',dodge:'闪避',pierce:'穿透',control:'控制命中',resist:'控制抵抗',guard:'减伤',follow:'追击',leech:'吸血'}
const beasts=['雾滴','夜翼','棘木灵','炽岩魔','沉锚卫','噬灯龙']
const beastMoves=['潮汐弹','夜袭','缠根','熔火','封港','蚀月龙息']
function initWar(s){
 s.form??=0;s.pace??=2
 s.heroes.forEach((h,j)=>{if(h)h.style??=(j>=18?[1,2,0][growthType[j]]:[0,1,0,0,2,0,1,2,1,2][heroIcon(j)])})
}
function heroSheet(j){
 const h=S.heroes[j],p=h.path,a=stats(j),i=heroIcon(j),k=kits[i],l=tier(h.stars)
 const [atk,def,hp]=a.values
 const v={atk,def,hp,speed:(j>=18?newcomers[j-18][5]:[116,110,119,130,85,109,105,91,124,115][i])+Math.floor(h.level/3)+l*5+2*(p.gear[3]?.lv||0),
 crit:8+l*2+(p.gear[0]?.lv||0),anti:4+(p.gear[2]?.lv||0),critDmg:150,hit:100+2*p.rank,dodge:5+l,pierce:3*l,
 control:4*p.rank,resist:8+(p.gear[1]?.lv||0),guard:a.guard,follow:a.follow,leech:a.leech}
 v[k[5]]+=k[6]
 if(h.style===0){v.speed+=25;v.hit+=8}
 if(h.style===1){v.crit+=12;v.critDmg+=25}
 if(h.style===2){v.anti+=15;v.resist+=20}
 for(let key in a.mods)if(!['guard','follow','leech'].includes(key))v[key]+=a.mods[key]
 if(j>=18&&h.stars>=6){let [key,n]=awaken[j];v[key]+=n}
 return bounded(v)
}
const threat=(mode,n)=>mode==='story'&&n>18&&typeof coastPower==='function'?coastPower(n):mode==='tide'?tideThreat(n):mode==='tower'?enemy(n):Math.round(3600*1.225**(n-1)*(n%6?1:1.12))
function enemyFleet(mode,n){
 if(mode==='hunt')return huntFleet(n)
 if(mode==='night')return nightFleet(n)
 if(mode==='story'&&n>18&&typeof coastFleet==='function')return coastFleet(n)
 if(mode==='sea')return seaFleet(n)
 let tide=mode==='tide',tower=mode==='tower',boss=tide?n%5===0:n%(tower?10:6)===0
 let count=tide?Math.min(5,3+Math.floor(n/6)):tower?Math.min(5,3+Math.floor(n/8)):Math.min(5,2+Math.floor(n/3))
 let value=threat(mode,n)/count
 let types=Array.from({length:count},(_,i)=>(n-1+i*2+Math.floor(i/2))%5)
 if(n===1&&mode==='story')types=[0,1]
 if(boss)types[0]=tide||tower||n===18?5:n===6?4:3
 const foes=types.map((i,idx)=>{
  let chief=boss&&!idx,q=value*(chief?1.48:1)
  return {id:'b'+idx,img:i+10,name:beasts[i]+(types.filter(x=>x===i).length>1?'甲乙丙丁戊'[types.slice(0,idx).filter(x=>x===i).length]:''),side:1,index:idx,e:[3,0,2,1,3,0][i],front:idx<(count>=4?2:1),chief,
   hp:Math.round(q*[2.5,2.05,2.8,2.6,3.2,2.9][i]),atk:Math.round(q*[.31,.36,.32,.34,.29,.37][i]),def:Math.round(q*(i===4?.24:.14)),
   speed:[92,129,87,101,82,117][i]+Math.round(Math.sqrt(n)*(tower?6:13)),crit:10,anti:6,critDmg:150,dodge:6,hit:102,pierce:4,control:4,resist:chief?48:10,guard:0,follow:0,leech:0}
 })
 if(typeof wildPack==='function')wildPack(foes,mode,n)
 if(tide)applyTide(foes,n)
 return foes
}
function crew(boost=0,team=S.team,form=S.form){
 let f=forms[form],scale=1+S.atk/team.reduce((sum,j)=>sum+stats(j).power,0)
 scale*=(1+echoBonus({team,heroes:S.heroes})/100)*(1+boost/100)
 return team.map((j,index)=>{
  let v=heroSheet(j),front=index<f.front
  if(front){
   if(f.boost==='guard')v.guard+=f.gain
   else v[f.boost]*=1+f.gain/100
  }else if(form===1)v.speed+=10
  for(let [i,x] of ['atk','def','hp'].entries())v[x]=Math.round(v[x]*scale*(1+(S.beacon?.lights[i]||0)/100))
  return {...v,id:'a'+index,img:j>=18?j+20:heroIcon(j),side:0,j,index,e:element[j],name:names[j],front,awake:S.heroes[j].stars>=6,ult:pathOf(j).rank>=1}
 })
}
const alive=u=>u.life>0
const weak=(a,b)=>a.life/a.hp-b.life/b.hp
const rowTargets=(list,front=true)=>{
 let line=list.filter(v=>v.front===front)
 return line.length?line:list
}
// Simulations and live battles use the same iterator. Only the caller controls time.
function finishCombat(iterator){
 let result
 do{result=iterator.next()}while(!result.done)
 return result.value
}
function combat(...args){return finishCombat(combatSteps(...args))}
function* combatSteps(mode,n,boost=0,random=Math.random,trace=true){
 const roster=[...(mode==='sea'?useFinds(crew(boost)):crew(boost)),...enemyFleet(mode,n)]
 if(mode==='night')applyNightFood(roster)
 for(let u of roster)Object.assign(bounded(u),{life:u.hp,shield:0,freeze:false,burn:0,haste:0,damage:0,taken:0,heals:0,blocked:0,kills:0})
 const living=side=>roster.filter(u=>u.side===side&&alive(u))
 const snapshot=()=>roster.map(u=>({life:u.life,shield:u.shield,burn:u.burn,freeze:u.freeze,haste:u.haste,damage:u.damage,taken:u.taken,heals:u.heals,blocked:u.blocked,kills:u.kills}))
 let events=[],round=1,revived=false,actor,marks,connected
 const note=(u,s,kind)=>{if(trace)marks.push({id:u.id,s,kind})}
 const odds=p=>random()*100<Math.max(0,Math.min(100,p))
 function shield(from,u,amount){
  let gain=Math.min(Math.floor(amount),u.hp-u.shield)
  u.shield+=gain;if(gain)note(u,'盾+'+gain,'barrier')
 }
 function heal(from,u,amount){
  let gain=Math.min(Math.floor(amount),u.hp-u.life)
  u.life+=gain;from.heals+=gain;if(gain)note(u,'+'+gain,'healing')
 }
 function damage(from,u,raw,style='normal',piercing=false){
  let abs=piercing?0:Math.min(raw,u.shield)
  u.shield-=abs;u.blocked+=abs
  let loss=Math.min(u.life,raw-abs)
  u.life-=loss;from.damage+=loss;u.taken+=loss
  if(abs)note(u,'吸收 '+abs,'barrier')
  if(loss)note(u,(style==='critical'?'暴击 ':style==='fire'?'灼烧 ':style==='riposte'?'反击 ':'')+'−'+loss,style)
  if(!u.life&&!u.side&&!revived){
   let bell=roster.find(v=>v.j===XIA&&v.awake&&(alive(v)||v===u))
   if(bell){revived=true;u.life=1;note(u,'归航约定','barrier');heal(bell,u,u.hp*.25)}
  }
  if(!u.life){
   from.kills++
   if(from.j===8&&from.awake&&alive(from))heal(from,from,from.hp*.25)
  }else if(u.j===4&&u.awake&&!u.saved&&u.life<u.hp*.5){
   u.saved=true;heal(u,u,u.hp*.3)
  }
  return loss
 }
 function hit(t,ratio,extra=0,fx='',chance=0){
  if(!alive(t)||!alive(actor))return
  if(!odds(actor.hit-t.dodge)){note(t,'闪避','miss');return}
  let adv=(actor.e+1)%4===t.e,crit=odds(actor.crit-t.anti+(actor.awake&&actor.j===6&&t.burn?30:0))
  let mul=(adv?1.2:1)*(crit?Math.min(300,actor.critDmg)/100:1)
  if(actor.awake&&actor.j===1&&t.burn)mul*=1.35
  if(actor.awake&&actor.j===3&&t.life<t.hp/2)mul*=1.4
  let dmg=directDamage(actor,t,ratio,extra,mul)
  if(adv)note(t,'克制','advantage')
  connected=true;let loss=damage(actor,t,dmg,crit?'critical':'normal',fx==='pierce')
  if(actor.leech||fx==='drain')heal(actor,actor,loss*Math.min(80,actor.leech+(fx==='drain'?chance:0))/100)
  if(!alive(t))return
  if(fx==='burn'){t.burn=chance||2;t.source=actor;note(t,'点燃','fire')}
  if(fx==='freeze'&&odds(chance+actor.control-t.resist)){t.freeze=true;note(t,'冰封','barrier')}
  if(t.j===7&&t.awake)damage(t,actor,directDamage(t,actor,50),'riposte')
 }
 function move(allies,foes){
  let j=actor.j,i=actor.side?actor.img:heroIcon(j),front=rowTargets(foes),rear=rowTargets(foes,false),first=front[0],hurt=[...foes].sort(weak)[0]
  let ability='',special=false
  if(actor.breed!=null&&round%3===1){
   special=true;ability=shoal[actor.breed].move;shoalCast(actor,allies,foes,{hit,heal,shield,note})
  }else if(actor.side&&round%3===1){
   ability=i>=16?species[i-16][2]:beastMoves[i-10];special=true
   if(i===16){shield(actor,actor,actor.hp*.18);hit(first,115)}
   if(i===17)rear.forEach(t=>hit(t,82,0,'freeze',35))
   if(i===18)front.forEach(t=>hit(t,108,0,'burn'))
   if(i===19)hit(hurt,140,0,'pierce')
   if(i===20)[...allies].sort(weak).slice(0,2).forEach(t=>{heal(actor,t,actor.atk*1.4);t.freeze=false;t.burn=0;note(t,'净化','healing')})
   if(i===21){hit(rear[0],83);hit(rear[0],83)}
   if(i===22)foes.forEach(t=>hit(t,75,0,t===hurt?'burn':''))
   if(i===23){front.forEach(t=>hit(t,108));allies.forEach(t=>{t.haste=2;note(t,'加速','barrier')})}
   if(i===24){foes.forEach(t=>hit(t,85));allies.forEach(t=>heal(actor,t,actor.atk*.6))}
   if(i===25){front.forEach(t=>hit(t,135));allies.forEach(t=>shield(actor,t,t.hp*.1))}
   if(i===26){hit(hurt,130,0,'pierce');rear.forEach(t=>hit(t,65,0,'freeze',44))}
   if(i===27)foes.forEach(t=>hit(t,actor.life<actor.hp/2?128:92,0,'burn'))
   if(i===10)hit(first,130)
   if(i===11)hit(rear.at(-1),130)
   if(i===12)hit(first,110,0,'freeze',36)
   if(i===13)front.forEach(t=>hit(t,95,0,'burn'))
   if(i===14){shield(actor,actor,actor.hp*.16);hit(first,115)}
   if(i===15)foes.forEach(t=>hit(t,90,0,'burn'))
  }else if(!actor.side&&round%3===1){
   const lv=relicLevel(j),a=lv>=5,b=lv>=15
   ability=kits[i][0]+(a?' · 星器':'');special=true
   if(j>=18)festivalCast(j,actor,allies,foes,a,b,{hit,heal,shield,note})
   if(j===0){
    (b?foes:front).forEach(t=>hit(t,a?115:90))
    allies.forEach(t=>{t.haste=2;note(t,'加速','barrier')})
   }
   if(j===1){hit(first,a?185:145,0,'burn');if(b)hit(foes.find(alive)||first,80,0,'burn')}
   if(j===2)[...allies].sort(weak).slice(0,b?3:2).forEach(t=>{t.freeze=false;t.burn=0;heal(actor,t,actor.atk*(a?2:1.65));note(t,'净化','healing')})
   if(j===3)rear.slice(0,b?2:1).forEach(t=>hit(t,a?190:155,0,'freeze',55))
   if(j===4)(b?allies:rowTargets(allies)).forEach(t=>shield(actor,t,actor.hp*(a ? .24 : .18)))
   if(j===5)(b?foes:rear).forEach(t=>hit(t,a?105:85,0,'freeze',40))
   if(j===6)foes.forEach(t=>hit(t,a?85:65,0,'burn',b?3:2))
   if(j===7){front.forEach(t=>hit(t,100,actor.def*(a?1:.6)));if(b)rowTargets(allies).forEach(t=>shield(actor,t,actor.def))}
   if(j===8){hit(hurt,a?205:165,0,'pierce');if(b)hit(foes.filter(alive).sort(weak)[0]||hurt,95,0,'pierce')}
   if(j===XIA)allies.forEach(t=>{t.freeze=false;shield(actor,t,actor.hp*(a ? .15 : .11));if(b){t.burn=0;heal(actor,t,actor.atk*.8)}})
  }else if(actor.ult&&round%3===2){
   let sk=signature(j)
   special=true;ability=sk.name
   let t=j===8?hurt:j===3?rear[0]:first
   for(let k=0;k<sk.hits;k++)hit(t,sk.ratio,k?0:actor.def*sk.flat/100,'drain',sk.drain)
   if(alive(actor)){
    if(sk.heal)heal(actor,actor,actor.hp*sk.heal/100)
    if(sk.armor)shield(actor,actor,actor.hp*sk.armor/100)
   }
  }else{ability='普通攻击';hit(first,100)}
  if(alive(actor)){
   if(connected&&actor.follow&&odds(actor.follow)&&living(1-actor.side).length){
    hit(rowTargets(living(1-actor.side))[0],60);ability+=' · 追击'
   }
   if(j===2&&actor.awake)heal(actor,[...allies].sort(weak)[0],actor.atk*.6)
   if(j===5&&actor.awake)shield(actor,actor,actor.hp*.08)
  }
  return {ability,special}
 }
 marks=[]
 const navigator=roster.find(u=>u.j===0&&u.awake)
 if(navigator)living(0).forEach(u=>shield(navigator,u,u.hp*.08))
 const start=snapshot()
 if(trace)yield {roster,start,events}
 for(;round<=15;round++){
  // 星兽的战果记在领队名下，回放共用同一条记录。
  if(round%3===2&&S.ocean?.pet>=0){
   const o=S.ocean,k=o.pet,m=mascots[k],ratio=(m[3]+m[4]*o.pets[k])/100
   const allies=living(0),foes=living(1),mean=allies.reduce((v,u)=>v+u.atk,0)/allies.length
   actor=allies[0];marks=[]
   if(k===0)allies.forEach(u=>shield(actor,u,u.hp*ratio))
   if(k===1)foes.forEach(u=>damage(actor,u,directDamage({atk:mean},u,ratio*100)))
   if(k===2)allies.forEach(u=>{u.burn=0;heal(actor,u,u.hp*ratio);note(u,'净化','healing')})
   if(k===3){allies.forEach(u=>{u.haste=1;note(u,'加速','barrier')});let t=foes.sort(weak)[0];damage(actor,t,directDamage({atk:mean},t,ratio*100))}
   if(trace){events.push({actor:actor.id,round,marks,ability:m[0]+' · '+m[1],special:true,states:snapshot()});yield events[events.length-1]}
   if(!living(1).length)break
  }
  let speed=u=>u.speed+(u.haste?20:0)
  let order=roster.filter(alive).sort((a,b)=>speed(b)-speed(a))
  for(let u of order)if(u.haste)u.haste--
  for(let u of order){
   if(!alive(u))continue
   if(!living(0).length||!living(1).length)break
   actor=u;marks=[];connected=false
   if(u.burn){u.burn--;damage(u.source,u,Math.ceil(u.source.atk*.28),'fire')}
   let effect={ability:'灼烧倒下',special:false}
   if(alive(u)){
    if(u.freeze){u.freeze=false;effect.ability='冰封 · 跳过行动';note(u,'冰封','barrier')}
    else effect=move(living(u.side),living(1-u.side))
   }
   if(trace){events.push({actor:u.id,round,marks,...effect,states:snapshot()});yield events[events.length-1]}
  }
  if(!living(0).length||!living(1).length)break
 }
 for(let u of roster)delete u.source
 return {roster,start,events,rounds:Math.min(15,round),won:!living(1).length&&!!living(0).length,timeout:round>15}
}
function settleWar(mode,n,won,roster=[]){
 if(!won)return
 if(mode==='hunt')return huntReward(n,roster)
 if(mode==='night')return nightWon(n)
 if(mode==='sea')return settleSea(n,roster)
 if(mode==='tide')return settleTide(n)
 if(mode==='story'&&n===S.stage&&n>=1&&n<=(typeof storyMax==='number'?storyMax:18)){
  S.stage++;return grant(storyLoot(n))
 }
 if(mode==='tower'&&n===S.port.floor+1&&n<=floorCap){
  S.port.floor=n;return grant(floorLoot(n))
 }
}
