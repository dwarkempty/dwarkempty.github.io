// Stable numeric keys link combat, artwork, recruitment and save migration.
// [file stem, face center X/Y, zoom, grade, role, gallery text, skill cooldown, ultimate cooldown]
const crewBook={
0:['领航员',46,24,2.7,'UR','星盘领航员','她把黄铜星盘托在掌心，用另一只手上的金星去对准海平线。星仪转完半圈，回港的航线便亮了。',3,4],
1:['绯羽',41,18,3.4,'UR','赤翎剑士','高马尾和红围巾一同扬起。听见剑鞘的轻响时，她已经越过了甲板上的第一道浪。',2,4],
2:['晴岚',48,16,3.3,'SR','提灯药师','白花藏在薄荷色的长发间。每当她合起眼，掌中的小灯就会引着金色的蝶飞向伤员。',2,4],
5:['露娜',42,25,3,'SSR','月镜术师','她坐在一弯新月上，指尖抬起宽檐帽。金边镜里先是映出夜空，随后一颗黑星遮住了月光。',2,4],
6:['千灯',40,21,2.8,'SSR','灯弓射手','她把护目镜推到额头，眨着眼向岸边打了个招呼。腰间两盏小灯一晃，红弓上便搭好了箭。',2,4],
7:['凛',47,14,3.5,'UR','霜纹重卫','风雪灌进白毛领，凛仍把双手叠在剑柄上。冰蓝的剑心照着披风上的雪纹，身后的人可以放心歇一会儿。',2,4],
8:['伊莉丝',41,15,3.4,'UR','时弦射手','金色卷发掠过尖耳。她提起蓝裙回首，翼弓上的两枚蓝宝石，一枚映着此刻，一枚还停在昨日。',2,4],
17:['夏音璃守钟人',44,15,3.3,'UR','守钟人','银灰短发下，她竖起食指，示意你听。绛红缎带绕过铜钟，第三声钟响时，最后一艘船也该到家了。',3,5],
18:['绯鸢',29,23,3,'SR','飞邮使','红兜帽下的护目镜还沾着海雾。她从挎包里抽出一封火漆信，特意把收件人的名字转向你。',2,4],
21:['霜弦',37,24,2.7,'SSR','雪线猎人','她压低红斗篷，单膝跪入雪地。弓臂上的蓝晶映出风向，银枝发饰连一下也没有晃。',2,4],
22:['弥尔',37,21,2.6,'SSR','星图测绘师','绿披肩铺在膝上，他就着黄铜灯摊开海图。图上那条短短的铅笔线，是今晨才露出水面的浅滩。',3,4],
23:['宵绫',43,19,3.1,'SR','灯市舞者','紫花系住长长的马尾，她踩着鼓点跃起。两道薄纱从指间绕回时，台下的人也跟着迈出了舞步。',2,4],
24:['茜朗',47,20,2.45,'SSR','灯塔骑士','金发骑士把白金大盾偏向身侧，替同行的人挡下碎石。她的剑始终向下，直到最后一人走过拱门。',3,4],
25:['沧翎',38,19,2.65,'SSR','索具师','青色发辫顺着风向飘起。他只用一只戴黑手套的手握住缆绳，就知道该收哪一面帆。',2,4],
26:['伊诺',47,15,2.45,'SR','键琴师','紫发下只露出一只眼睛，白色礼服前的蓝宝石轻轻一颤。伊诺把肩背键琴拨到身前，接住雨点漏掉的半拍。',2,4],
27:['焰梨',49,24,3.1,'SSR','焰彩师','她举起火花棒，红外套下的彩瓶叮当作响。孩子们刚数到三，金色的弧光已经在夜空里画完了。',2,4],
29:['赫铎',48,13,3.3,'SSR','熔炉匠','白发匠人拎起炉锤，橙色的火光从锤头裂隙里透出来。他敲了敲护腕，笑着问你想打把什么。',3,4],
32:['铃芽',52,23,2.85,'UR','花铃琴师','她的薄荷色发辫垂在金竖琴旁。最后一根弦停下来，窗边紫花下的小铃又替她续了两个音。',3,5],
33:['维尔汐',48,18,2.9,'UR','鲸庭女王','珊瑚冠上的水珠顺着浅蓝发梢落下。她倚着那面深海色的盾，正听一头小鲸从浪花里报平安。',2,4],
34:['希罗·玛利亚',36,21,2.4,'UR','星环织梦师','粉发辫上的星环歪了一点，她笑着比了个剪刀手。金杖上的星球随之一转，满天的梦都有了去处。',3,5],
35:['阿特亚',49,21,2.5,'UR','烬日行者','白发遮住半张脸，他蹲下身，将一轮黑日稳稳悬在掌上。红衬兜帽的边缘亮起了一圈细火。',2,4]
}
const crewIds=Object.keys(crewBook).map(Number)
const crewHas=j=>Object.hasOwn(crewBook,j)
const crewByGrade=q=>crewIds.filter(i=>quality[i]===q)
function launchCrew(s){
 showIds.splice(0,showIds.length,...crewIds)
 for(const region of waters)region[1]=({3:21,4:24})[region[1]]??region[1]
 for(const j of crewIds){
  let [name,,,,grade,job,line]=crewBook[j]
  
  names[j]=j===0?'夏音璃·领航员':j===17?'夏音璃·守钟人':name
  jobs[j]=job;quality[j]=grade;tales[j]=mates[heroIcon(j)]=line
 }
 const from=s.heroes[20],to=s.heroes[26]
 if(!s.harbor21){
  if(from?.own&&!to.own){
   s.heroes[26]=structuredClone(from)
   s.heroes[26].orbit.baseStar=4
   if(from.orbit)for(let h of s.heroes)if(h?.orbit?.owner===20)h.orbit.owner=26
  }
  if(s.heroes[3].own)s.heroes[21].own=true
  if(s.heroes[4].own)s.heroes[24].own=true
  s.harbor21=1
 }
 s.heroes.forEach((h,j)=>{if(h&&!crewHas(j))h.own=false})
 const clean=xs=>[...new Set(xs.map(j=>({20:26,3:21,4:24}[j]??j)).filter(j=>crewHas(j)&&s.heroes[j].own))].slice(0,5)
 s.team=clean(s.team)
 if(!s.team.length){
  const roster=crewIds.filter(j=>s.heroes[j]?.own)
  if(roster.length)s.team=roster.slice(0,5)
  else{
   s.firstWish=true;s.banner=0
   lastLoot=Array.from({length:10},()=>crewPull(s,0))
   s.team=[...new Set(lastLoot.map(x=>x.j))].slice(0,5)
   s.count=s.team.length
  }
 }
 for(const row of Object.values(s.fleetBook||{}))if(row?.team){row.team=clean(row.team);if(!row.team.length)row.team=[...s.team]}
 const used=new Set()
 for(const j of crewIds){
  let o=s.heroes[j].orbit
  if(!o)continue
  if(!crewHas(o.owner)||used.has(o.owner)||element[o.owner]!==element[j])o.owner=-1
  else used.add(o.owner)
 }
 for(const j of crewIds)if(s.heroes[j].orbit?.owner===-1){
  let free=crewIds.find(k=>!used.has(k)&&element[k]===element[j]);used.add(free);s.heroes[j].orbit.owner=free
 }
}
const portraitFile=j=>'crew'+j+'.webp'+(j===17?'?v=hand046':'')
function crewArt(j){
 const [,x,y,z]=crewBook[j],v=z*1.5
 const pic='url('+portraitFile(j)+')'
 return `--pic:${pic};--side:50%;--fx:${(x*z-50)/(z-1)}%;--fy:${Math.max(0,(y*v-50)/(v-1))}%;--zoom:${z*100}%`
}
// pity counts prior non-UR draws in this banner.
function nextUR(pity){return pity>=79?100:2+3*Math.max(0,pity-63)}
function crewPull(s,banner,random=Math.random){
 if(!poolOrder.includes(banner))return null
 const pick=ids=>ids[Math.floor(random()*ids.length)]
 s.guaranteed??=featured.map(()=>false)
 const hard=s.pity[banner]>=79
 const roll=random()
 const chance=nextUR(s.pity[banner])
 const ur=hard||roll<chance/100
 let j,secured=false
 if(ur){
  secured=!!banner&&s.guaranteed[banner]
  const limited=!!banner&&(secured||random()<.75)
  j=limited?featured[banner]:pick(standardUR)
  s.guaranteed[banner]=!!banner&&!limited
 }else j=pick(crewByGrade(roll<(chance+8)/100||s.luck[banner]>=9?'SSR':'SR'))
 const h=s.heroes[j],fresh=!h.own
 if(fresh)h.own=true;else h.copies++
 s.total++;s.luck[banner]=quality[j]==='SR'?s.luck[banner]+1:0
 s.pity[banner]=ur?0:s.pity[banner]+1
 s.sand[element[j]]+=2;s.shards+=2
 return {j,fresh,qty:0,hard,secured}
}
function crewMatch(from,to){
 if(to.damageRates||from.damageRates)return echoes.factor(from,to)
 if(from.neutral||to.neutral)return 1
 if(!from.side&&quality[from.j]==='SR')return 1
 return (from.e+1)%4===to.e?1.3:(to.e+1)%4===from.e ? .7 : 1
}
// Each rank has one name and one effect. The four equipment stats are not orbit nodes.
function crewTalentText(j,i,withName=true){
 const [title,desc]=travellerData[j].tracks[i]
 const limit=i===2?'普攻与战技等级上限由 10 级提高至 12 级。':i===5?'终结技与通用被动等级上限由 10 级提高至 12 级。':''
 return (withName?'【'+title+'】':'')+terms(desc)+(limit?'<br><small>'+limit+'</small>':'')
}
