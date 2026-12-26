// 第二卷 · 没有影子的海。每条航线单独保存选择与遗物。
const waters=[
 ['风邮屿',0,8,'今天的邮袋里有十二封信，邮戳全是明天。第一封写着你的名字。','风车背面刻了寄信人的身高。三道划痕，和你家门框上的一样。','信里掉出一片晒干的潮水。你把它贴在窗上，看见一座倒着下雨的岛。'],
 ['玻璃雨庭',2,10,'雨滴碰到屋檐才开始往天上落。晴岚把药匣撑在头顶，接住了一尾银鱼。','银鱼的肚子里有一只小小的玻璃瓶，瓶中装着一场还没有落下的雨。','瓶塞一开，整条街都闻到了十年前面包房的香气。鱼游回了天上。'],
 ['鲸骨栈桥',3,9,'暮雪摘下耳罩。桥下的鲸骨还在唱歌，歌词是每个经过这里的人的脚步。','桥正中缺了一段声音。你们把船抬起来，踮着脚走过那处空白。','鲸歌里多了一段轻轻的呼吸。桥的另一头，一艘空船第一次有了影子。'],
 ['绯焰船坞',1,11,'锻炉每敲一下，就有一艘船在远海生锈。绯羽认出炉火里有她旧剑上的缺口。','铁匠说他在锻造明天的锚，可他的围裙上积了足足十年的灰。','你们把最后一炉铁水浇成一口锅。火熄了，工人们终于吃上了一顿晚饭。'],
 ['眠潮书院',7,10,'书院每晚会借走一名读者。凛递来借阅卡，卡上的归还日期已经是昨天。','被借走的人都在空白页上睡觉。凛合上书时，特意夹进一枚柔软的羽毛。','他们醒来后，各自记得同一个梦。梦里太阳沉了下去，海面却没有变暗。'],
 ['白昼暗礁',4,8,'岛民把灯塔漆成黑色。珀尔说这里没有夜晚，孩子们已经忘了星星长什么样。','你在守望室发现一只会漏光的布袋。每个针孔都准确对着一颗星。','珀尔把布袋套上塔灯。满城的孩子跑出家门，把新生的黑夜叫作节日。'],
 ['镜月市场',5,11,'露娜用一面空镜换回了你的倒影。它比你先一步开口，说自己不愿意回去。','倒影拿出十二张收据。每一座岛都向某个人出售过自己的影子。','你让倒影自己掌舵。它在航海图的背面画出了另一条路。'],
 ['烟花列岛',6,9,'千灯把弓指向海底。烟花在那里盛开，每朵花心都有一枚尚未寄出的印章。','第七发焰火迟迟没有炸开。你捞起它，里面是一张写着停战的纸条。','千灯用最后一支箭把纸条钉在云上。沉船的炮口里长出了红色的花。'],
 ['逆时冰川',8,10,'冰川每融化一寸，昨天就缩短一分钟。伊莉丝把沙漏平放，借给你一刻钟。','冰层里冻着一封正在书写的信。笔尖停在一句道歉的最后一笔。','箭矢割开了冰。笔尖落下句号，第一封信的邮戳终于变成了今天。'],
 ['纸鸢海眼',0,8,'海眼吐出成百上千只纸鸢。领航员夏音璃发现牵线的另一端都系在她的帽檐上。','剪断一根线，航图上就少一座岛。你们只好把每根线重新打成水手结。','最后一个结系好，十二座岛拼成一艘船。整片海原来是一张展开的帆。'],
 ['失声钟港',17,9,'守钟人夏音璃用手指敲了敲钟壁。没有声音，所有人的影子却同时转过了头。','钟舌上缠满了影子。它们从十年前起就轮流守在这里，替主人承担告别。','守钟人轻声念完每一个名字。影子们沿着码头排队上船，只剩下了一个。'],
 ['明日灯塔',17,11,'最后的影子和你一样高。它摊开手，掌心是十二封信的底稿。','它说，明天我就要消失了，所以想让今天的你，替我去看看海。','你把船灯放到身后。两个影子在甲板上连在一起。明天的第一班邮船，载着你们一起出发。']
]
const species=[
 ['铜礁蟹',1,'钳锁','痛击前排并为自己套盾','用穿盾技能优先突破。'],
 ['溯潮母',3,'寒丝','冰封后排并造成伤害','优先控制后排，选守势抗控。'],
 ['火炮匠',1,'散射','炮火灼烧前排','携带净化，或用群盾消耗。'],
 ['白骨梭',0,'穿骨','穿盾追击最虚弱者','注意残血，尽早回复。'],
 ['藻婆婆',2,'缝叶','治疗两位伤员并净化','集火或冰封，避免拖长战局。'],
 ['霜牙狼',3,'逐月','连续两次撕咬后排','保护后排或用减伤抵消。'],
 ['焰翎隼',1,'流火','群攻并灼烧最虚弱者','适合带上晴岚。'],
 ['夜幕鳐',0,'暗涌','攻击前排并加速全队','用疾行抢先手。'],
 ['潮冠龙',2,'万叶归潮','向全体喷吐潮水并治疗同伴','优先削减随从，阻止续航。'],
 ['熔港君',1,'燃城','重击前排并给全队套盾','破浪阵集中火力，配合穿盾。'],
 ['深渊织者',3,'沉睡之网','穿盾攻击残血并尝试冰封后排','用净化和控制抵抗破局。'],
 ['昼轮天龙',0,'日蚀','全体灼烧，半血后伤害提高','保留治疗，速战或用星兽净化。']
]
const mascots=[
 ['云团','星绒守护','全队护盾',8,1,'生命'],
 ['炭栗','燃尾','攻击全体',36,4,'攻击'],
 ['小屿','鲸歌','群体治疗并清除灼烧',5,1,'生命'],
 ['金梭','夜巡','加速全队并攻击最虚弱敌人',90,10,'攻击']
]
const finds=[
 ['逐风帆','攻击 +16%','atk',16],['鲸骨甲','生命 +22%','hp',22],['月岩锚','防御 +35%','def',35],
 ['琉璃瞳','暴击 +18%','crit',18],['潮声螺','吸血 +12%','leech',12],['火鸟羽','追击 +25%','follow',25],
 ['避雷针','减伤 +12%','guard',12],['破浪锥','穿透 +28%','pierce',28],['沙漏','速度 +35，命中 +18%','speed',35],
 ['解梦花','抗控 +40%，抗暴 +15%','resist',40],['燧石','暴伤 +55%','critDmg',55],['雾灯芯','闪避 +12%','dodge',12]
]
const seas=['晴海','暮潮','蚀夜']
const omens=['逆风 · 敌方速度 +20','暗礁 · 敌方减伤 +8%','炽浪 · 敌方攻击 +10%','浓雾 · 敌方闪避 +9%','寒潮 · 敌方生命 +15%','惊雷 · 敌方暴击 +12%']
function initOcean(s){
 s.ocean??={at:0,route:0,bag:[],offers:[],pets:[0,0,0,0],pet:-1,kills:Array(12).fill(0),won:[],puzzle:0,boards:{},badge:[]}
 s.ocean.hull??=Array(6).fill(0);s.ocean.mounted??=[]
 s.pearl??=0
}
const oceanTotal=360
const seaInfo=n=>({zone:Math.floor((n-1)/10)%12,rank:Math.floor((n-1)/120),step:(n-1)%10+1})
const seaTitle=n=>{let {zone,rank,step}=seaInfo(n);return seas[rank]+' · '+waters[zone][0]+' '+step}
const nextSea=()=>S.ocean.at+1
const seaLimit=n=>Math.round(3550*Math.pow(1.018,n-1)*(n%10?1:1.09))
const forecast=(n,r)=>(n+seaInfo(n).zone+3*r+Math.floor(n/8))%6
function seaFleet(n,r=S.ocean.route){
 const {zone,rank,step}=seaInfo(n),boss=step===10
 const number=n<=4?3:n<16?4:5,q=seaLimit(n)/number
 const ids=[0,1,2,3,4,5,6,7],weather=forecast(n,r)
 let seed=n*391+zone*239+31*r+1
 const pick=()=>ids.splice((seed=seed*16807%2147483647)%ids.length,1)[0]
 return Array.from({length:number},(_,i)=>{
  const chief=boss&&i===0,k=chief?(waters[zone][2]-8+rank)%4+8:pick()
  const scale=q*(chief?1.52:1)*(r?1.09:1)
  const tank=k===0||k===9
  let u={id:'b'+i,index:i,side:1,img:k+16,e:species[k][1],name:species[k][0],chief,front:i<(number===3?1:2),
   atk:Math.round(scale*(tank ? .275 : .325)),hp:Math.round(scale*(tank?3.2:2.5)),def:Math.round(scale*(tank ? .21 : .14)),
   speed:[79,116,88,130,93,122,116,125,103,96,115,132][k]+Math.floor(Math.sqrt(n)*2.8),hit:103,crit:10,dodge:6,anti:6,critDmg:150,control:6,resist:chief?52:10,pierce:5,guard:0,follow:0,leech:0}
  if(weather===0)u.speed+=20
  if(weather===1)u.guard+=8
  if(weather===2)u.atk=Math.round(u.atk*1.1)
  if(weather===3)u.dodge+=9
  if(weather===4)u.hp=Math.round(u.hp*1.15)
  if(weather===5)u.crit+=12
  if(rank>=1)u.pierce+=14
  if(rank>=2)u.leech+=10
  return u
 })
}
function useFinds(team){
 for(const u of team)for(const k of S.ocean.mounted){
  const [,,stat,x]=fittings[k],lv=S.ocean.hull[k]
  if(k<2)u[stat]=Math.round(u[stat]*(1+lv*x/100))
  else u[stat]+=x*lv
  if(k===2)u.hit+=2*lv
  if(k===3)u.critDmg+=4*lv
  if(k===5)u.guard+=lv
 }
 for(const u of team)for(const k of S.ocean.bag){
  let [,,stat,x]=finds[k]
  if(k<3)u[stat]=Math.round(u[stat]*(1+x/100))
  else u[stat]+=x
  if(k===8)u.hit+=18
  if(k===9)u.anti+=15
 }
 return team
}
function seaGift(n,r=S.ocean.route){
 let boss=n%10===0,f=1+Math.floor((n-1)/120)
 return {...(S.jewels?{ore:2,seal:1,dew:1}:{}),pearl:(boss?10:2)+(r?2:0),gold:(boss?30000:6000)*(f===3?7:f),shards:(boss?30:6)*f,...(boss?{crystal:16,stone:20}:{})}
}
function settleSea(n,roster){
 const o=S.ocean
 if(n!==nextSea()||n>oceanTotal||o.offers.length)return
 let reward=seaGift(n)
 for(const u of roster)if(u.side&&u.img>=16&&!u.life)o.kills[u.img-16]++
 o.at++;o.route=0
 if(n%10===0)o.bag=[]
 else if(n%2){
  let pool=finds.map((_,i)=>i).filter(i=>!o.bag.includes(i))
  for(let i=0;i<3;i++)o.offers.push(pool.splice((n*11+i*7+o.bag.length)%pool.length,1)[0])
 }
 return grant(reward)
}
function chooseFind(i){
 const o=S.ocean
 if(!o.offers.includes(i))return false
 o.bag.push(i);o.offers=[];return true
}
const petCost=l=>3+l*2
function growPet(i){
 const o=S.ocean,l=o.pets[i]
 if(l==null||l>=12||S.pearl<petCost(l))return false
 S.pearl-=petCost(l);o.pets[i]++;return true
}
function awardBook(i){
 const o=S.ocean
 if(!o.kills[i]||o.badge.includes(i))return
 o.badge.push(i);return grant({pearl:6,shards:15})
}
// 灯阵存储从全亮状态到当前状态的按键集合，任意一步后都可提示一条复原路线。
const boardSize=k=>k<12?3:k<48?4:5
function touchCells(k,j){
 const size=boardSize(k),row=Math.floor(j/size),col=j%size
 const offsets=k>=96?[[0,0],[1,1],[-1,-1],[1,-1],[-1,1]]:[[0,0],[1,0],[-1,0],[0,1],[0,-1]]
 return offsets.map(([a,b])=>[row+a,col+b]).filter(([a,b])=>a>=0&&b>=0&&a<size&&b<size).map(([a,b])=>a*size+b)
}
function toggleSet(list,id){let i=list.indexOf(id);if(i<0)list.push(id);else list.splice(i,1)}
function darkCells(k,moves){
 let dark=[]
 for(let id of moves)for(let idx of touchCells(k,id))toggleSet(dark,idx)
 return dark
}
function newBoard(k){
 let size=boardSize(k),seed=(k+1)*8719,pool=Array.from({length:size*size},(_,i)=>i),moves=[]
 for(let j=0;j<Math.min(2+Math.floor(k/5),Math.floor(size*size*.6));j++)moves.push(pool.splice((seed=seed*16807%2147483647)%pool.length,1)[0])
 if(!darkCells(k,moves).length)toggleSet(moves,0)
 return {moves,count:0}
}
function pressLamp(k,i){
 const o=S.ocean
 if(k!==o.puzzle||o.won.includes(k)||k<0||k>=120||!Number.isInteger(i)||i<0||i>=boardSize(k)**2)return
 const b=o.boards[k]??=newBoard(k)
 toggleSet(b.moves,i);b.count++
 if(darkCells(k,b.moves).length)return
 o.won.push(k);delete o.boards[k]
 return grant({pearl:4,gold:8000,crystal:2})
}

// 归燕号的改造只在远航内生效，使用独立的龙骨点数。
const fittings=[
 ['裂潮炮','攻击','atk',3,'火力覆盖，优先击溃敌方前排。'],
 ['鲸骨舷','生命','hp',4,'以耐久抵挡穿盾与灼烧。'],
 ['琥珀帆','速度','speed',5,'抢占先机，每级另加 2% 命中。'],
 ['引雷桅','暴击','crit',3,'每级另加 4% 暴伤。'],
 ['回春舱','吸血','leech',2,'造成直接伤害时持续回复。'],
 ['雾灯塔','控制抵抗','resist',5,'每级另加 1% 减伤。']
]
const hullFree=()=>Math.floor(S.ocean.at/10)*2-S.ocean.hull.reduce((s,x)=>s+x,0)
function improveHull(i){
 const o=S.ocean
 if(!fittings[i]||hullFree()<=0||o.hull[i]>=12)return false
 o.hull[i]++
 if(!o.mounted.includes(i)&&o.mounted.length<2)o.mounted.push(i)
 return true
}
function fitHull(i){
 const o=S.ocean
 if(!o.hull[i])return false
 if(o.mounted.includes(i)){o.mounted=o.mounted.filter(v=>v!==i);return true}
 if(o.mounted.length>=2)return false
 o.mounted.push(i);return true
}
function sailQuote(){
 let gap=seaLimit(nextSea())*(S.ocean.route?1.09:1)-power()
 let count=Math.max(0,Math.min(Math.ceil(gap/(200*(1+echoBonus(S)/100))),Math.floor(S.gold/800)))
 return {count,cost:count*800}
}
function sailForge(){
 const x=sailQuote()
 if(!x.count||S.ocean.at>=oceanTotal)return false
 S.gold-=x.cost;S.atk+=200*x.count
 return true
}
