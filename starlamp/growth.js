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
const featured=[0,8,XIA]
passive[XIA]='霜夜守望'
growthType[XIA]=2
function upgradeSave(s){
 initLegacy(s)
 if(!s.heroes[XIA]){
  while(s.heroes.length<XIA)s.heroes.push(null)
  s.heroes[XIA]={own:false,stars:5,copies:0,level:1}
  s.pity[2]=0;s.luck[2]=0;s.bells=30;s.banner=2
  s.navXia=false
 }
}
function initLegacy(s){
 if(s.heroes)return
 s.heroes=quality.slice(0,9).map((q,j)=>({own:j<s.count,stars:startStar(j),copies:j===0?1:0,level:1}))
 s.sand=[4,0,0,0];s.tickets=30;s.pity=[0,0];s.luck=[0,0];s.hits=Array(8).fill(0)
 s.shards=0;s.total=0;s.banner=1
}
const heroBase=j=>j>=18?newcomers[j-18][4]:j===XIA?2860:[1680,1610,1470,1605,1740,1930,2010,2220,2820][j]
const growthScale=(j,star,level)=>(1+.16*(star-startStar(j))+.015*(level-1))*1.23**(tier(star))
function stats(j,star=S.heroes[j].stars,level=S.heroes[j].level,relic){
 let base=heroBase(j)
 let scale=growthScale(j,star,level)
 let pct=5*(1+tier(star)),k=growthType[j]
 let values=[.36,.22,3].map((x,i)=>Math.floor(base*x*scale*(i===k?1+pct/100:1)))
 let [a,d,h]=values
 let extra=S.heroes[j].path?pathStats(j,star,values,relic):{}
 return {values,pct,power:Math.round(a*1.25+d+h*.11),cap:10*star,...extra}
}
function fee(j,s=S.heroes[j].stars){
 let f=tier(s+1),cross=s%5===0
 return {copies:cross?Math.max(1,f-1):0,dust:s===4?2:4+2*Math.max(f-1,0)+(cross?0:(s%5-1)),gold:200*(f+1)+s*40}
}
function grow(j){
 let h=S.heroes[j];if(!h?.own||h.stars>=25)return false
 let {copies,dust,gold}=fee(j),e=element[j]
 if(S.sand[e]<dust||S.gold<gold||h.copies<copies)return false
 h.copies-=copies;S.sand[e]-=dust;S.gold-=gold;h.stars++;return true
}
function pull(s,banner,random=Math.random){
 let r=random(),pick=a=>a[Math.floor(random()*a.length)]
 let j=banner&&s.pity[banner]>=29?featured[banner]:!banner&&s.pity[0]>=29?pick([0,1,5,7]):
 banner&&r<.01?featured[banner]:r<.05?pick([0,1,5,7]):r<.2||s.luck[banner]>=9?pick([2,3,4,6]):r<.5?pick([13,14,15,16]):pick([9,10,11,12])
 s.total++
 s.luck[banner]=s.heroes[j]?0:s.luck[banner]+1
 s.pity[banner]=(banner?j===featured[banner]:quality[j]==='UR')?0:s.pity[banner]+1
 let fresh=false,qty=0
 if(s.heroes[j]){
  let h=s.heroes[j];fresh=!h.own;if(fresh)h.own=true;else h.copies++
 }else{
  s.hits[j-9]++;qty=j<13?1:3;s.sand[element[j]]+=qty;s.shards+=qty
 }
 return {j,fresh,qty}
}
function multi(n){
 if(n!==1&&n!==10)return
 let free=bellSpend(n),charge=Math.max(n-free-S.tickets,0)*300
 if(S.gem<charge)return
 S.gem-=charge;S.tickets=Math.max(S.tickets-(n-free),0);S.bells-=free
 return Array.from({length:n},()=>pull(S,S.banner))
}

function bellSpend(n){return S.banner===2?Math.min(S.bells,n):0}
function echoBonus(s){
 if(!s.team.includes(XIA))return 0
 let rank=tier(s.heroes[XIA].stars)
 return 5+rank*2+(s.team.includes(0)?3:0)
}
function power(team=S.team){
 let sum=team.reduce((a,n)=>a+stats(n).power,0)+S.atk
 return sum+Math.floor(sum*echoBonus({team,heroes:S.heroes})/100)+(S.beacon?lightPower(S.beacon.lights,team):0)
}
