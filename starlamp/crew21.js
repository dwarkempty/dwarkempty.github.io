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
 if(!s.team.length){s.heroes[0].own=true;s.team=[0]}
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
function crewArt(j){
 const [,x,y,z]=crewBook[j],v=z*1.5
 const pic=S.showSource?`url(source${j}.png)`:`url(crew${j}.webp)`
 return `--pic:${pic};--side:50%;--fx:${(x*z-50)/(z-1)}%;--fy:${Math.max(0,(y*v-50)/(v-1))}%;--zoom:${z*100}%`
}
function crewPull(s,banner,random=Math.random){
 if(!poolOrder.includes(banner))return null
 const pick=ids=>ids[Math.floor(random()*ids.length)]
 s.guaranteed??=featured.map(()=>false)
 const hard=s.pity[banner]>=79
 const roll=random()
 const ur=hard||roll<.02
 let j,secured=false
 if(ur){
  secured=!!banner&&s.guaranteed[banner]
  const limited=!!banner&&(secured||random()<.75)
  j=limited?featured[banner]:pick(standardUR)
  s.guaranteed[banner]=!!banner&&!limited
 }else j=pick(crewByGrade(roll<.10||s.luck[banner]>=9?'SSR':'SR'))
 const h=s.heroes[j],fresh=!h.own
 if(fresh)h.own=true;else h.copies++
 s.total++;s.luck[banner]=quality[j]==='SR'?s.luck[banner]+1:0
 s.pity[banner]=ur?0:s.pity[banner]+1
 s.sand[element[j]]+=2;s.shards+=2
 return {j,fresh,qty:0,hard,secured}
}
function crewMatch(from,to){
 if(!from.side&&quality[from.j]==='SR')return 1
 return (from.e+1)%4===to.e?1.3:(to.e+1)%4===from.e ? .7 : 1
}
function crewUlt(u,allies,round){
 if(u.side||round<u.nextUlt)return false
 if(u.j===6)return (u.lamps||0)>=3
 if(u.j===17)return allies.some(t=>t.freeze||t.life<t.hp*.5)
 return true
}

// Per-character second track. The fourth track grants a party effect on casting.
const crewTalents={
 0:[6,15,'星盘校准','speed'],1:[7,12,'赤翎出鞘','attack'],2:[13,20,'萤灯不灭','heal'],
 5:[9,18,'镜中月','control'],6:[8,24,'百灯齐明','attack'],7:[5,20,'雪纹壁垒','shield'],
 8:[8,28,'昨日回声','attack'],17:[14,20,'第三声钟','shield'],18:[6,18,'加急投递','control'],
 21:[7,14,'白霜标线','attack'],22:[14,16,'测绘风向','speed'],23:[6,16,'旋绫邀舞','attack'],
 24:[3,18,'金盾宣誓','shield'],25:[11,14,'收紧缆绳','attack'],26:[9,18,'雨幕和声','shield'],
 27:[4,16,'金焰弧光','attack'],29:[5,22,'炉火锻心','shield'],32:[13,18,'花铃合奏','heal'],
 33:[5,20,'鲸庭潮汐','shield'],34:[9,16,'星环许愿','heal'],35:[12,16,'黑日临界','attack']
}
function crewTalentText(j,i){
 const [k,n,title,kind]=crewTalents[j]
 if(i===1)return title+' · '+orbitKeys[k].replace('%','')+' +'+n+(k===6?'':'%')
 if(i===3)return '战技后，'+({speed:'全队下一回合速度提高 20，不重复叠加',attack:'攻击最高的其他队友下一次主动攻击增伤 30%，不可叠加',heal:'为生命比例最低的队友额外恢复施法者攻击的 160%',shield:'为生命比例最低的队友额外提供施法者最大生命 10% 的护盾',control:'使速度最快的敌人本轮和下一轮受到的直接攻击伤害提高 15%'})[kind]
 return orbitEffects[i]
}
function castResonance(u,allies,foes,round,{note,heal,shield}){
 if(!alive(u))return
 const low=allies.filter(alive).sort(weak)[0]
 if(u.j===26&&low){
  shield(u,low,u.hp*.16);note(low,'琴弦守护','barrier')
 }
 if(u.j===23){
  const pair=allies.filter(v=>alive(v)&&v!==u).sort((a,b)=>b.atk-a.atk).slice(0,2)
  for(const v of pair){v.dance=true;note(v,'邀舞 · 暴击','advantage')}
 }
 if(u.j===18){
  const target=foes.filter(alive).sort((a,b)=>b.def-a.def)[0]
  if(target){target.letter=round+1;note(target,'急件 · 破防','advantage')}
 }
 if(orb(u.j).rank<4)return
 const kind=crewTalents[u.j][3]
 if(kind==='speed')for(const t of allies.filter(alive)){t.haste=2;note(t,'顺风','barrier')}
 if(kind==='heal'&&low)heal(u,low,u.atk*1.60)
 if(kind==='shield'&&low)shield(u,low,u.hp*.1)
 if(kind==='attack'){
  let t=allies.filter(v=>alive(v)&&v!==u).sort((a,b)=>b.atk-a.atk)[0]
  if(t){t.resonance=true;note(t,'协力 · 增伤','advantage')}
 }
 if(kind==='control'){
  let t=foes.filter(alive).sort((a,b)=>b.speed-a.speed)[0]
  if(t){if(!(t.exposed>=round))t.exposure=.15;t.exposed=round+1;note(t,'易伤','advantage')}
 }
}
function crewSkillText(j){
 return ({26:'为生命比例最低者提供自身最大生命 16% 的护盾。',23:'攻击最高的两位其他队友下次主动攻击暴击率提高 25%，不可叠加。',18:'防御最高的敌人本轮和下一轮被攻击时防御降低 20%。'})[j]||''
}
