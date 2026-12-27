// Per-hero progression. Old saves keep their level and bypass any gates already crossed.
const gates=[10,30,60],stoneFees=[5,15,30]
const themes=['赤焰','霜卫','翠风','猎日','夜咏','鲸歌'],parts=['长剑','头冠','战衣','短靴']
const cuts=['锋刃','坚壁','长青','连斩','铁鳞','汲取']
const sigNames=['星轨坠落','焰羽二式','风息回春','雪线狙击','耀阳盾击','幻月蚀','流火三叠','夜幕重斩','逆时弦','暮雪灯火']
const heroIcon=j=>j>=17?j-8:j
function initPath(s){
 s.stone??=20
 for(const h of s.heroes)if(h&&!h.path){
  h.path={rank:gates.filter(n=>h.level>n).length,gear:[null,null,null,null],talent:0,points:0,runes:[null,null],trial:0}
 }
}
const pathOf=j=>S.heroes[j].path
const stoneNeed=j=>stoneFees[pathOf(j).rank]
const trainCap=j=>Math.min(stats(j).cap,gates[pathOf(j).rank]||Infinity)
function promote(j){
 let h=S.heroes[j],p=h.path,bill=stoneNeed(j)
 if(!h.own||!bill||S.stone<bill||h.level<gates[p.rank])return false
 S.stone-=bill;p.rank++;return true
}
function stepPlan(j,end){
 let h=S.heroes[j],total={gold:0,copies:0,dust:0}
 for(let s=h.stars;s<end;s++){
  let price=fee(j,s)
  for(let k in total)total[k]+=price[k]
 }
 total.missing=Math.max(0,total.copies-h.copies)
 total.sand=Math.max(0,total.dust-S.sand[element[j]])
 total.shards=total.sand+total.missing*({SSR:6,UR:12,'UR+':24}[quality[j]])
 return total
}
function riseTo(j,end){
 let h=S.heroes[j]
 if(!h?.own||!Number.isInteger(end)||end<=h.stars||end>25)return false
 let x=stepPlan(j,end)
 if(S.gold<x.gold||S.shards<x.shards)return false
 S.gold-=x.gold;S.shards-=x.shards
 h.copies-=x.copies-x.missing;S.sand[element[j]]-=x.dust-x.sand
 h.stars=end;return true
}
function equipBill(j,slot){
 let item=pathOf(j).gear[slot]
 return !item?1000:item.lv<10?1500*item.lv:0
}
function smith(j,slot,set){
 const p=pathOf(j),indices=slot===4?[0,1,2,3]:[slot]
 const empty=indices.some(i=>!p.gear[i])
 const targets=indices.filter(i=>empty?!p.gear[i]:p.gear[i].lv<10)
 let bill=targets.reduce((v,i)=>v+equipBill(j,i),0)
 if(!S.heroes[j].own||!bill||S.gold<bill||!themes[set])return false
 S.gold-=bill
 for(let i of targets)if(!p.gear[i])p.gear[i]={set,lv:1};else p.gear[i].lv++
 return true
}
const setSize=(p,i)=>p.gear.filter(g=>g?.set===i).length
const effect=(id,lv)=>[4,6,4,5,3,4][id]*lv
const effectLabel=(id,lv)=>[...roles,'追击率','减伤','吸血'][id]+' +'+effect(id,lv)+'%'
function passives(p){
 let levels=Array(6).fill(0)
 levels[p.talent]=p.points
 for(let r of p.runes)if(r)levels[r.id]=Math.max(levels[r.id],r.lv)
 return levels
}
function carve(j,k,random=Math.random){
 const p=pathOf(j)
 if(p.pending||!S.heroes[j].own||![0,1].includes(k)||k*2>p.rank||S.shards<5)return false
 const before=p.runes[k]
 let pool=cuts.map((_,i)=>i).filter(i=>i!==before?.id&&i!==p.runes[1-k]?.id)
 S.shards-=5
 p.pending={slot:k,id:pool[Math.floor(random()*pool.length)],lv:1+Math.floor(random()*3)}
 return true
}
function acceptRune(j){
 let p=pathOf(j)
 if(!p.pending)return false
 let {slot,id,lv}=p.pending
 p.runes[slot]={id,lv};delete p.pending;return true
}
function study(j){
 let p=pathOf(j),fee=(p.points+1)*8
 if(!S.heroes[j].own||p.points>=5||S.shards<fee)return false
 p.points++;S.shards-=fee;return true
}
const relicLevel=j=>pathOf(j).relic||0
function pathStats(j,star,base,lv=relicLevel(j)){
 const p=pathOf(j),levels=passives(p),r=p.rank
 const pct=levels.map((v,i)=>effect(i,v))
 const sets=themes.map((_,i)=>setSize(p,i))
 for(let i=0;i<3;i++)pct[i]+=r*5+(sets[i]>=2?[10,16,12][i]:0)
 p.gear.forEach((g,i)=>{if(g)pct[[0,1,2,0][i]]+=(2+g.lv)*(i===1?2:1)})
 const forged=typeof forgeStats==='function'?forgeStats(p.gear):{primary:[0,0,0],mods:{}}
 const {mods}=forged
 forged.primary.forEach((x,k)=>pct[k]+=x)
 if(r===3)pct[0]+=10
 const values=base.map((v,i)=>Math.floor(v*(100+pct[i])/100))
 for(let i=0;i<3;i++)values[i]=Math.floor(values[i]*(100+lv*(i===growthType[j]?2:1))/100)
 const follow=Math.min(80,pct[3]+(sets[0]===4?25:0)+(mods.follow||0))
 const guard=Math.min(65,pct[4]+(sets[1]===4?15:0)+(mods.guard||0))
 const leech=Math.min(80,pct[5]+(sets[2]===4?18:0)+(mods.leech||0))
 const [a,d,h]=values
 const bonus=Object.entries(mods).reduce((t,[key,x])=>t+x*({crit:.5,critDmg:.2,pierce:.4,control:.3,resist:.25,anti:.25,hit:.2,dodge:.5,speed:.18}[key]||0),0)
 const rating=Math.round((a*1.25+d+h*.11)*(1+(bonus+follow*.5+guard+leech*.6+r*(3+tier(star))+Math.floor(lv/5)*3)/100))
 return {values,power:rating,follow,guard,leech,mods}
}
// A skill fires on turns 1, 4, 7, 10. Parameters drive both preview and simulation.
function signature(j,s=S.heroes[j].stars){
 let lv=tier(s)+1,i=heroIcon(j)
 let [ratio,hits,heal,armor,drain,flat]=j>=18?newcomers[j-18][15]:[
  [175,1,0,12,0,0],[105,2,0,0,0,0],[145,1,24,0,0,0],[240,1,0,0,0,0],
  [145,1,0,18,0,80],[185,1,0,0,40,0],[77,3,0,0,0,0],[160,1,10,0,0,100],
  [120,2,0,0,15,0],[190,1,12,16,0,0]
 ][i]
 ratio+=Math.round(30*(lv-1)/hits)
 let boost=Math.floor(relicLevel(j)/10)
 if(boost)ratio=Math.round(ratio*(1+boost*.12))
 let text='攻击的 '+ratio+'% × '+hits+' 段'+(flat?'，附加防御的 '+flat+'%':'')+(heal?'，回复 '+heal+'% 最大生命':'')+(armor?'，获得 '+armor+'% 最大生命护盾':'')+(drain?'，吸血 '+drain+'%':'')
 return {name:sigNames[i],lv,ratio,hits,heal,armor,drain,flat,text}
}
function trialTarget(n){
 let f=1.145**(n-1)
 return {hp:Math.round(3250*f),atk:Math.round(820*f),name:['焰核','霜核','风核'][(n-1)%3]}
}
function simulate(j,n,random=Math.random){
 const a=stats(j),[atk,def,hp]=a.values,p=pathOf(j),sk=signature(j)
 const enemy=trialTarget(n),rounds=[]
 let life=hp,left=enemy.hp,shield=0
 for(let turn=1;turn<=10&&life&&left;turn++){
  let special=p.rank>0&&turn%3===1,combo=random()*100<a.follow
  let dmg=directDamage({atk},{def:0},special?sk.ratio*sk.hits:100,special?def*sk.flat/100:0)+(combo?directDamage({atk},{def:0},60):0)
  left=Math.max(0,left-dmg)
  let heal=Math.min(hp-life,Math.floor((special?hp*sk.heal/100:0)+dmg*Math.min(80,a.leech+(special?sk.drain:0))/100))
  life+=heal
  if(special)shield+=Math.floor(hp*sk.armor/100)
  let incoming=left?directDamage(enemy,{def,guard:a.guard}):0
  let blocked=Math.min(shield,incoming);shield-=blocked
  let hurt=incoming-blocked
  life=Math.max(0,life-hurt)
  rounds.push({life,left,dmg,heal,hurt,shield,special,combo,blocked,turn})
 }
 return {rounds,hp,enemy,won:left===0}
}
const trialGift=n=>({gold:2000+n*350,stone:n%5===0?10:3,shards:n%5===0?20:5})
function clearTrial(j,n){
 let p=pathOf(j)
 if(p.trial+1!==n||n>30||!S.heroes[j].own)return
 p.trial=n;return grant(trialGift(n))
}

// 百分数统一以百分点传入。固定伤害与攻击倍率相加后，共享防御、增伤和减伤区。
const restrictPct=(n,cap=100)=>Math.min(cap,Math.max(0,n||0))/100
function armorFactor(a,t){
 const effective=Math.max(0,t.def||0)*(1-restrictPct(a.pierce,80))
 return a.atk/(a.atk+.65*effective)
}
function directDamage(a,t,ratio=100,extra=0,mul=1){
 if(!(a.atk>0))return 0
 return Math.max(1,Math.floor((a.atk*ratio/100+extra)*mul*armorFactor(a,t)*(1-restrictPct(t.guard,65))))
}

const statCaps={guard:65,critDmg:300,pierce:80,leech:80,follow:80}
function bounded(v){
 for(let k in statCaps)v[k]=Math.min(statCaps[k],Math.max(0,v[k]||0))
 return v
}
