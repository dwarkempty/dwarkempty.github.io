const sigNames=['星轨坠落','焰羽二式','风息回春','雪线狙击','耀阳盾击','幻月蚀','流火三叠','夜幕重斩','逆时弦','暮雪灯火']
const heroIcon=j=>j>=17?j-8:j
function initPath(s){
 s.stone??=20
 for(const h of s.heroes)if(h){h.path??={};h.path.trial??=0}
}
const pathOf=j=>S.heroes[j].path
const trainCap=j=>orbCap(j)
function signature(j){
 const lv=effectiveSkill(j,2),i=heroIcon(j)
 // The solo arena uses a normalized finisher even for support heroes.
 const ratio=surgeBook[j][8]
 return {name:sigNames[i],lv,ratio,hits:1,heal:0,armor:0,drain:0,flat:0,text:surgeBook[j][4]}
}
function trialTarget(n){
 const f=1+(n-1)*.25+Math.pow((n-1)/29,2.1)*18
 return {hp:Math.round(112000*f),atk:Math.round(21000*(1+.19*(n-1))),name:['焰核','霜核','风核'][(n-1)%3]}
}
function simulate(j,n,random=Math.random){
 const a=stats(j),[atk,def,hp]=a.values,p=pathOf(j),sk=signature(j)
 const enemy=trialTarget(n),rounds=[]
 let life=hp,left=enemy.hp,shield=0
 for(let turn=1;turn<=10&&life&&left;turn++){
  let special=turn%3===1,combo=random()*100<a.follow
  let dmg=directDamage({atk},{def:0},special?sk.ratio*sk.hits*orbitFactor(j,2):normalRatio*orbitFactor(j,0),special?def*sk.flat/100:0)+(combo?directDamage({atk},{def:0},followRatio):0)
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
 const effective=Math.max(0,t.def||0)*(1-restrictPct(a.pierce))
 return a.atk/(a.atk+.65*effective)
}
function directDamage(a,t,ratio=100,extra=0,mul=1){
 if(!(a.atk>0))return 0
 return Math.max(1,Math.floor((a.atk*ratio/100+extra)*mul*armorFactor(a,t)*(1-restrictPct(t.guard,65))))
}

const statCaps={guard:65,leech:80}
function bounded(v){
 for(let k in statCaps)v[k]=Math.min(statCaps[k],Math.max(0,v[k]||0))
 return v
}

