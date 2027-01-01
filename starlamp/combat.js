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
 const h=S.heroes[j],a=stats(j),i=heroIcon(j),k=kits[i],g=orb(j).gate
 const [atk,def,hp]=a.values
 const v={atk,def,hp,speed:(j>=18?newcomers[j-18][5]:[116,110,119,130,85,109,105,91,124,115][i])+Math.floor(h.level*.55),
 crit:15+g*2,anti:8,critDmg:185+g*7,hit:100+2*g,dodge:5,pierce:0,
 control:4*g,resist:8,guard:a.guard,follow:a.follow,leech:a.leech}
 v[k[5]]+=k[6]
 if(h.style===0){v.speed+=25;v.hit+=8}
 if(h.style===1){v.crit+=12;v.critDmg+=25}
 if(h.style===2){v.anti+=15;v.resist+=20}
 for(let key in a.mods)if(!['guard','follow','leech'].includes(key))v[key]+=a.mods[key]
 if(j>=18){let [key,n]=awaken[j];v[key]+=n}
 if(j===25&&orb(j).rank>=1)v.hit+=8
 return bounded(v)
}
const threat=(mode,n)=>battleBudget(mode,n)
function enemyFleet(mode,n){
 if(mode==='divine')return echoes.fleet(n)
 if(mode==='supply')return portEvents.fleet(n)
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
   speed:[92,129,87,101,82,117][i]+Math.round(48*n/(tower?200:tide?50:65)),crit:10,anti:6,critDmg:150,dodge:6,hit:102,pierce:4,control:4,resist:chief?48:10,guard:0,follow:0,leech:0}
 })
 if(typeof wildPack==='function')wildPack(foes,mode,n)
 if(tide)applyTide(foes,n)
 return tuneFoes(foes,mode,n)
}
function crew(boost=0,team=S.team,form=S.form){
 const f=forms[form],scale=1+boost/100
 return team.map((j,index)=>{
  let v=heroSheet(j),front=index<f.front
  if(front){
   if(f.boost==='guard')v.guard+=f.gain
   else v[f.boost]*=1+f.gain/100
  }else if(form===1)v.speed+=10
  for(let [i,x] of ['atk','def','hp'].entries())v[x]=Math.round(v[x]*scale*(1+(S.beacon?.lights[i]||0)/100))
  return {...v,id:'a'+index,img:j>=18?j+20:heroIcon(j),side:0,j,index,e:element[j],name:names[j],front,awake:true,ult:true,nextSkill:1,nextUlt:2,bonuses:orbBonus(j).b}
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
function settleWar(mode,n,won,roster=[]){
 if(!won)return
 if(mode==='supply')return portEvents.award(n)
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
