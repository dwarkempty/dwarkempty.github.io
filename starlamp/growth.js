// V0.3: the permanent card id is independent of rarity, star rank and party slot.
const quality=['UR','UR','SSR','SSR','SSR','UR','SSR','UR','UR+','R','R','R','R','SR','SR','SR','SR','UR+']
const element=[0,1,2,3,1,3,0,2,0,0,1,2,3,0,1,2,3,3]
const houses=['星辉','炎阳','森风','霜月'], tints=['#ffde85','#ff9a78','#94f6c4','#a6ceff']
const rankNames=['金辉','紫曜','翠焰','绯红','虹冕']
const startStar=j=>({'UR+':5,UR:5,SSR:4,SR:3,R:2}[quality[j]])
const tier=s=>Math.floor((s-1)/5)
const band=j=>quality[j]==='UR+'?'EX':quality[j]
const passive=['星河指引','赤羽剑意','碧叶祝福','雪境追踪','日轮庇护','月光幻境','流火花信','极夜誓言','光阴回响']
const growthType=[1,0,2,0,2,1,0,2,0]
const roles=['攻击','防御','生命']
const XIA=17
const featured=[0,34,XIA,35]
const standardUR=[0,1,7,8,32,33]
const poolOrder=[0,2,1,3]
const limitedPool=j=>featured.slice(1).includes(j)?featured.indexOf(j):0
const canInvite=j=>crewHas(j)&&j>=18&&!limitedPool(j)
passive[XIA]='霜夜守望'
growthType[XIA]=2
function upgradeSave(s){
 initLegacy(s)
 if(!s.heroes[XIA]){
  while(s.heroes.length<XIA)s.heroes.push(null)
  s.heroes[XIA]={own:false,stars:5,copies:0,level:1}
  s.pity[2]=0;s.luck[2]=0;s.bells=30;s.banner=s.total?2:0
  s.navXia=false
 }
}
function initLegacy(s){
 if(s.heroes)return
 s.heroes=quality.slice(0,9).map((q,j)=>({own:j<s.count,stars:startStar(j),copies:j===0?1:0,level:1}))
 s.sand=[4,0,0,0];s.tickets=30;s.pity=[0,0];s.luck=[0,0];s.hits=Array(8).fill(0)
 s.shards=0;s.total=0;s.banner=0
}
const heroBase=j=>j>=18?newcomers[j-18][4]:j===XIA?2860:[1680,1610,1470,1605,1740,1930,2010,2220,2820][j]
function stats(j){
 const h=S.heroes[j],base=heroBase(j),level=h.level,k=growthType[j],pct=12
 const values=[4,2.65,104].map((x,i)=>Math.floor(base*x*(1+.035*(level-1))*(i===k?1+pct/100:1)))
 const [atk,def,hp]=values
 return orbitStats(j,{values,pct,cap:100,guard:0,follow:0,leech:0,mods:{},power:Math.round(atk*1.25+def+hp*.11)})
}
function pull(s,banner,random=Math.random){
 return crewPull(s,banner,random)
}
function multi(n){
 if(!poolOrder.includes(S.banner)||n!==1&&n!==10)return
 let free=bellSpend(n),charge=Math.max(n-free-S.tickets,0)*300
 if(S.gem<charge)return
 S.gem-=charge;S.tickets=Math.max(S.tickets-(n-free),0);S.bells-=free
 return Array.from({length:n},()=>pull(S,S.banner))
}

function bellSpend(n){return S.banner===2?Math.min(S.bells,n):0}
function echoBonus(s){
 if(!s.team.includes(XIA))return 0
 let rank=s.heroes[XIA].orbit?.rank||0
 return 5+rank*2+(s.team.includes(0)?3:0)
}
function power(team=S.team){
 let sum=team.reduce((a,n)=>a+stats(n).power,0)
 return sum+Math.floor(sum*echoBonus({team,heroes:S.heroes})/100)+(S.beacon?lightPower(S.beacon.lights,team):0)
}
