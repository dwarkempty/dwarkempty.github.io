// 夜潮异种。每一行动用目标、倍率、附效和次数描述，战斗与图鉴共用。
const shoal=[
 ['引风貂','顺风信使',134,'后单/119 友后/速','让有减伤的旅伴守住后排。'],
 ['熔角羊','熔核冲撞',94,'首位/133/燃','让净化旅伴在它之后行动。'],
 ['木面鲀','鼓刺',87,'前列/91 自身/盾16','用穿盾技能越过鼓起的尖刺。'],
 ['雾灯灵','灯下雪',112,'后单/112/冻45 弱友/疗68','守势战术可以减少冰封。'],
 ['珍珠卫','合贝',84,'首位/98 友前/盾12','集中处理它的后排同伴。'],
 ['小焰翎','烬星雨',126,'全体/52 残血/65/燃','群盾可以抵消飞火的余温。'],
 ['芽角兽','春芽初绽',86,'弱友/疗150/净 友前/盾8','冰封它，打断治疗。'],
 ['眠月蛾','细鳞梦',114,'后列/72/冻31','把高抗控旅伴安排在后排。'],
 ['发条鸮','分针双响',122,'迅敌/68//2','速度最快的旅伴需要保护。'],
 ['炉居蟹','灼铁钳',80,'首位/126/吸45 自身/盾8','叠甲能减少实际吸血量。'],
 ['花尾蜥','藏叶刺',125,'残血/125/穿','提前治疗，不要只依靠护盾。'],
 ['冰角鲸','撞碎浮冰',97,'前列/90/冻32 自身/盾10','守势前排可以稳住阵线。'],
 ['星冠鹿','群星巡礼',127,'全体/72 全友/盾9 全友/速','它的护盾每三回合刷新，优先集火。'],
 ['黑曜将','熔岩断崖',90,'前列/120/燃 最高/92','主力输出需要一层护盾。'],
 ['碧浪蛟','回澜',119,'全体/70/吸25 双弱/疗100/净','在它的治疗回合前处理残血敌人。'],
 ['沉月王','月落深渊',116,'后列/87/冻42 残血/109/穿','后排优先抗控，留好治疗。'],
 ['向阳狮','破晓扑击',118,'最高/109/穿 自身/盾10','输出旅伴也需要生命加成。'],
 ['绯帆蜥','钩索飞斩',129,'后单/81 残血/74/吸30','及时抬起后排血线。'],
 ['莲盏蛙','甘露',91,'双弱/疗105/净 首位/64','单点突破，别让它轮流救援。'],
 ['雪弓兔','冰晶连珠',135,'迅敌/57/冻18/2','给高速旅伴配备抗控。'],
 ['飞宝箱','吞金',93,'首位/145/吸55','减伤与护盾都能防止它回复。'],
 ['汽笛车','燃煤奔袭',101,'前列/85/燃 自身/速','前排需要及时净化。'],
 ['行灯塔','照潮',79,'友后/盾16 全友/疗43','穿盾或控制能阻止它拖延。'],
 ['弦月狼','月锋',127,'残血/82 残血/68/穿','多段攻击尤其擅长收割残血。'],
 ['日珀母','金缕网',105,'全体/46 全友/盾7','提高伤害，尽快破盾。'],
 ['蔷薇螳','双棘',130,'最高/68/燃 后单/72','攻击最高的旅伴宜带吸血。'],
 ['竹翁','横扫千竹',97,'前列/87 弱友/疗82/净','从后方切入，避开它的攻势。'],
 ['极地使','白夜',104,'全体/52 首位/70/冻50','控制它或提高前排抵抗。'],
 ['金砂谜兽','正午之问',124,'最高/101/穿 全体/62 全友/盾6','均衡全队输出，避免过于依赖单人。'],
 ['赤甲修罗','三重红莲',120,'首位/62/吸19/3 后列/60/燃','把最强守卫放在首位，净化后排。'],
 ['松岛龟','万古松涛',76,'前列/120 全友/疗65/净 友前/盾8','留意回合限制，使用高爆发阵容。'],
 ['霜晶龙','镜海裂隙',128,'全体/79/冻26 迅敌/108/穿','速度最快者也要能承受穿盾攻击。']
].map(([name,move,speed,pattern,tip],id)=>{
 const commands=pattern.split(' ').map(x=>x.split('/'))
 return {name,move,id,e:id%4,speed,commands,tip,boss:id%16>=12,text:commands.map(skillLine).join('。')+'。'}
})


function skillLine([who,v,fx='',times]){
 const target={首位:'前排首位',前列:'前排全体',后列:'后排全体',后单:'后排末位',最高:'攻击最高的敌人',迅敌:'最快的敌人',残血:'生命比例最低的敌人',全体:'全体敌人',自身:'自身',友前:'己方前排',友后:'己方后排',全友:'全体同伴',双弱:'最虚弱的两位同伴',弱友:'最虚弱的同伴'}[who]
 if(v==='速')return target+'速度 +20'
 if(v[0]==='盾')return target+'获得各自生命 '+v.slice(1)+'% 的护盾'
 if(v[0]==='疗')return '为'+target+'回复攻击的 '+v.slice(1)+'%'+(fx==='净'?'，解除灼烧和冰封':'')
 return '攻击'+target+' '+v+'%'+(times?' × '+times:'')+({燃:'，附加两次灼烧',穿:'，无视护盾',冻:'，冰封基础概率 '+fx.slice(1)+'%',吸:'，额外吸血 '+fx.slice(1)+'%'}[fx[0]]||'')
}
function shoalCast(u,allies,foes,{hit,heal,shield,note}){
 for(const [who,v,fx='',times='1'] of shoal[u.breed].commands){
  if(!alive(u))break
  const a=allies.filter(alive),e=foes.filter(alive)
  const front=rowTargets(e),rear=rowTargets(e,false),low=[...a].sort(weak)
  const picked={
   首位:front.slice(0,1),前列:front,后列:rear,后单:rear.slice(-1),最高:[...e].sort((x,y)=>y.atk-x.atk).slice(0,1),
   迅敌:[...e].sort((x,y)=>y.speed+(y.haste?20:0)-x.speed-(x.haste?20:0)).slice(0,1),
   残血:[...e].sort(weak).slice(0,1),全体:e,自身:[u],友前:rowTargets(a),友后:rowTargets(a,false),
   全友:a,双弱:low.slice(0,2),弱友:low.slice(0,1)
  }[who]
  for(const t of picked){
   if(v==='速'){t.haste=2;note(t,'加速','barrier')}
   else if(v[0]==='盾')shield(u,t,t.hp*Number(v.slice(1))/100)
   else if(v[0]==='疗'){
    heal(u,t,u.atk*Number(v.slice(1))/100)
    if(fx==='净'){t.freeze=false;t.burn=0;note(t,'净化','healing')}
   }else for(let i=0;i<Number(times);i++)hit(t,Number(v),0,({燃:'burn',穿:'pierce',冻:'freeze',吸:'drain'})[fx[0]]||'',Number(fx.slice(1))||0)
  }
 }
}
const nightBosses=shoal.filter(x=>x.boss).map(x=>x.id)
const nightMinions=shoal.filter(x=>!x.boss).map(x=>x.id)
const nightCharts=[
 ['风铃小径','引风貂把铜铃藏进树梢。跟着声音走，就能找回失散的货船。','海风替我们敲响了第一声铃。'],
 ['炉火码头','炉居蟹拖着一排小烟囱走进码头，吓得修船师傅丢下了钳子。','它们在找一块能让炉火过冬的礁石。'],
 ['青隙花园','海水退到石阶下，花藤缠住了旧船锚。','船锚起了，花园顺着潮水飘向下一座岛。'],
 ['暮色钟渊','午夜的钟声从海底升上来。仔细听，钟声里还有脚步。','退潮后，我们在礁石上找到了敲得叮当响的小螃蟹。'],
 ['落日天秤','每到正午，岸边的石兽便会问一次谁更重，星光还是思念。','我们让它看了一眼载满家书的船。'],
 ['赤帆祭','绯帆绕着沉船转了三圈。赤甲武人仍在等一场公平的较量。','海上的灯火亮了一整夜。'],
 ['长青屿','岛在动。松树下，看林人打了一个长长的哈欠。','我们在龟背栽下了一棵新的小松树。'],
 ['雪尽回廊','龙翼掠过海面，冰镜里映出暮星港的万家灯火。','归航啦。窗口给你留的那盏灯，还亮着。']
]
const nightZone=n=>Math.floor((n-1)/12)
const nightTitle=n=>nightCharts[nightZone(n)][0]+' · '+((n-1)%12+1)
const nightPower=n=>battleBudget('night',n)
const shoalSprite=k=>`<span class="actor shoalSprite atlas${Math.floor(k/16)}" aria-hidden=true style="--x:${k%4*100/3}%;--y:${Math.floor(k%16/4)*100/3}%"></span>`
function assignBreed(u,k){
 const b=shoal[k]
 u.breed=k;u.e=b.e;u.name=b.name;u.img=64+k
 if(b.speed<90){u.hp=Math.round(u.hp*1.09);u.atk=Math.round(u.atk*.91)}
 if(b.speed>120)u.hp=Math.round(u.hp*.97)
 return u
}
function wildPack(units,mode,n){
 // 保留最初的教学敌阵和既有剧情首领。塔与航标每逢守关轮换头目。
 if(n<3||mode==='sea')return units
 const seed=n+(mode==='tower'?0:mode==='tide'?5:11)
 const used=[]
 for(const u of units){
  if(u.chief){
   if(mode!=='story'&&n%30)assignBreed(u,nightBosses[(Math.floor(n/(mode==='tower'?10:5))-1)%8])
   continue
  }
  if((u.index+seed)%3!==0&&!used.includes(u.name)){used.push(u.name);continue}
  const k=nightMinions[(seed*5+u.index*7)%24]
  u.speed+=Math.round((shoal[k].speed-104)*.5)
  assignBreed(u,k)
 }
 return units
}
function nightFleet(n){
 const z=nightZone(n),count=n<=3?3:n<=12?4:5,stage=(n-1)%12,q=nightPower(n)/count
 const heads=[z%4,z%4+4,z%4+8].map(k=>k+16*Math.floor(z/4))
 const pool=[...heads,...nightMinions.filter(k=>!heads.includes(k))]
 const ids=[stage===11?nightBosses[z]:heads[stage%3]]
 if(stage===11)ids.push(heads[0])
 for(let j=1;ids.length<count;j++){
  const k=pool[(n*5+j*7)%pool.length]
  if(!ids.includes(k))ids.push(k)
 }
 return tuneFoes(ids.map((k,i)=>{
  const chief=i===0&&stage===11,m=q*(chief?1.56:1),front=i<(count>=4?2:1)
  return assignBreed({side:1,id:'b'+i,index:i,chief,front,
   atk:Math.round(m*(front?.305:.333)),hp:Math.round(m*(front?2.85:2.46)),def:Math.round(m*(front?.17:.13)),
   speed:shoal[k].speed+Math.floor(Math.sqrt(n)*4),crit:10+z,anti:6,critDmg:150,dodge:6,hit:104,pierce:4+z*2,control:6,resist:chief?45:10,guard:0,follow:0,leech:0},k)
 }),'night',n)
}

function initNight(s){
 s.night??={at:0,seen:[],chart:[],wards:[],visits:0,active:[null,null],plans:[0,1],collect:[]}
 s.night.seen=Array.from({length:32},(_,k)=>s.night.seen[k]||0)
 for(let i=0;i<36;i++){
  const k='nx'+i
  if(s[k]==null)s[k]=i<12?2:i===30?1:0
  prizes[k]=['星',goodsNames[i]]
 }
}
const nightLoot=n=>({gold:4500+600*n,shards:n%12?1:6,['nx'+((n-1)%12)]:5,['nx'+(n%12===0?35:n%3===0?30+n%5:12+(n*5)%18)]:1})
function nightWon(n){
 if(n!==S.night.at+1||n>96)return
 S.night.at=n
 for(let i=0;i<2;i++){
  const slot=S.night.active[i]
  if(slot&&--slot.left<=0)S.night.active[i]=null
 }
 return grant(nightLoot(n))
}
function logKills(units){
 for(let u of units)if(u.side&&u.breed!=null&&!u.life)S.night.seen[u.breed]++
}
const goodsNames='银丝 熔炭 青珊瑚 寒霜 铜齿轮 暖羽 贝珠 夜鳞 茶叶 迎星花 暮墨 晴缎 赤焰露 蓝月露 森息露 晨星露 幻紫露 飞羽露 苹果派 羊角包 鲷鱼烧 橙花茶 薄荷冰 心愿糖 钱袋 引荐信 望远镜 音叉 旧海图 指南针 苔木箱 潮音箱 幻梦匣 绯翼匣 日轮匣 虹晶匣'.split(' ')
function goodsPic(i){
 return `<span class="tile goodsPic" style="background-position:${i%6*20}% ${Math.floor(i/6)*20}%"></span>`
}


const fieldMaps=[0,2,4,3,5,8,10,6]
function battleField(mode,n){
 if(mode==='divine')return n>=10?'coastField map'+funeral.gates[n-10].map:n>=7?'divineField funeralField':n<=3?'divineField':'coastField map'+[2,6,11][n-4]
 if(mode==='supply')return portEvents.field(n)
 if(mode==='hunt')return 'coastField map'+huntMap(n)
 if(mode==='night')return 'coastField map'+fieldMaps[nightZone(n)]
 if(mode==='story'&&n>18)return 'coastField map'+coastId(n)
 if(mode==='tower')return 'coastField map'+[7,10,3,11,2][Math.floor((n-1)/10)%5]
 if(mode==='tide')return 'coastField map'+[1,9,3,6,11][Math.floor((n-1)/5)%5]
 if(mode==='sea')return 'coastField map'+[1,0,8,4,7,10,2,9,3,6,5,11][seaInfo(n).zone]
 return 'field'+chapterOf(n)
}
function nightHome(){
 const r=S.night,n=r.at+1,done=r.at===96,z=nightZone(Math.min(96,n)),[name,pre,post]=nightCharts[z]
 const squad=done?[]:nightFleet(n)
 const unlocked=shoal.filter(b=>r.seen[b.id]).length
 const open=pendingCharts().length
 const ready=workOrders().filter(([, ,v,need],k)=>v>=need&&!r.dayClaims.includes(k)).length
 render('夜巡群岛',`<div class=coastHero style="--view:url(coast${fieldMaps[z]}.webp)"><small>暮星港夜巡队　·　${r.at} / 96</small>
 <h2>${name}</h2><div>${done?'群岛全通':nightTitle(n).split(' · ')[1]+' / 12　·　'+(n%12?'巡航':'首领战')}</div>
 <div class=mapChief>${shoalSprite(nightBosses[z])}<span>${shoal[nightBosses[z]].name}</span></div></div>
 <div class=nightMenu>${[['图志','异种图志',open?'可领 '+open:unlocked+'/32',26],['星痕工坊','星痕工坊','调谐',4],['补给铺','补给铺','调制',13],['委托','港务委托',ready?'可领 '+ready:'今日',25]].map(([cmd,title,sub,k])=>`<button data-go=${cmd}>${goodsPic(k)}<b>${title}</b><small>${sub}</small></button>`).join('')}</div>
 <div class=huntLinks>${back('悬赏','巡航悬赏　'+huntToday().at+' / 3')}${back('采集0','定向采集　'+(r.at?surveyLeft()+' 次':'未开启'))}</div>
 ${done?`<article>${post}</article>`:`<div class=lineTitle>${n%12?'海雾敌阵':'岛屿首领'} <small>${squad.length} 名敌人</small></div>
 ${foeStrip('night',squad)}
 <div class=nightBonus>${r.active.map((slot,i)=>`<button data-go=补给铺>${goodsPic(slot?.id??(i?18:12))}${slot?goodsNames[slot.id]+' · '+slot.left+' 战':i?'带上点心 ＋':'使用药剂 ＋'}</button>`).join('')}</div>
 <div class=row><b>我方 · ${forms[S.form].name}</b>${back('夜阵','调整编队')}</div>
 ${act('开始夜巡','夜战')}${passageLink('night')}
 <div class=lineTitle>首通奖励${back('夜获','掉落一览 ›')}</div>${drops(nightLoot(n))}
 <p>${n%12===1&&z?nightCharts[z-1][2]+' ':''}${pre}</p>`}
 ${flex(back('主线航图','主线航图')+back('背包','背包')+back('星痕工坊','星痕'))}`,'关','waterway nightPage')
}
let monsterPick=0,monsterFilter=-1
function pendingCharts(){
 return shoal.filter(b=>S.night.seen[b.id]&&!S.night.chart.includes(b.id)).map(b=>b.id)
}
function claimCharts(ids){
 const r=S.night,rewards={}
 for(const k of new Set(ids)){
  if(!shoal[k]||!r.seen[k]||r.chart.includes(k))continue
  r.chart.push(k)
  const key='nx'+k%12
  rewards[key]=(rewards[key]||0)+3
 }
 if(!Object.keys(rewards).length)return
 return grant(rewards)
}
function catalogue(){
 const r=S.night,records=shoal.filter(b=>monsterFilter<0||b.e===monsterFilter)
 if(!records.some(b=>b.id===monsterPick))monsterPick=records[0].id
 const b=shoal[monsterPick],k=b.id
 render('夜巡异种图志',`<div class=choiceLine>${['全部',...houses].map((s,i)=>`<button data-go=异筛${i} aria-pressed="${monsterFilter===i-1}">${s}</button>`).join('')}</div>
 <div class=specimen><div class=specView>${shoalSprite(k)}<div><small style="color:${tints[b.e]}">${houses[b.e]}　·　${b.boss?'首领':'异种'}</small><h2>${b.name}</h2>讨伐 ${r.seen[k]} 次</div></div>
 <b>${b.move}</b><p>${b.text}</p><p>应对　${b.tip}</p>
 ${r.chart.includes(k)?'<small>观察奖励已领取</small>':r.seen[k]?act('领取观察奖励　·　'+goodsNames[k%12]+' × 3','图奖'+k):'<small>首次击败后可领取观察奖励</small>'}</div>
 ${pendingCharts().length>1?act('一键领取全部观察奖励　·　'+pendingCharts().length+' 种','图齐'):''}
 <div class=monsterGrid>${records.map(b=>`<button class="${r.seen[b.id]?'known':''}" aria-pressed="${b.id===k}" data-go=异种${b.id}>${shoalSprite(b.id)}${b.name}${r.seen[b.id]&&!r.chart.includes(b.id)?'<em>✦</em>':''}</button>`).join('')}</div>`,'夜航','waterway nightPage')
}
function nightUI(n){
 if(n==='图齐'){
  const ids=pendingCharts()
  if(claimCharts(ids)){draw();catalogue();harborSound.cue('collect');msg('已收入 '+ids.length*3+' 份观察材料')}
 }
 else if(n==='悬赏')huntView()
 else if(n==='赏阵'){formationTo='悬赏';collection(true)}
 else if(/^赏战[1-3]$/.test(n)){if(!launch('hunt',+n[2]))huntView()}
 else if(n==='夜航')nightHome()
 else if(n==='夜战')launch('night',S.night.at+1)
 else if(n==='图志')catalogue()
 else if(n.startsWith('异筛')){monsterFilter=+n.slice(2)-1;catalogue()}
 else if(n.startsWith('异种')){monsterPick=+n.slice(2);catalogue()}
 else if(n.startsWith('图奖')){
  const k=+n.slice(2)
  if(claimCharts([k])){draw();catalogue();harborSound.cue('collect')}
 }
 else return false
 return true
}
const nightBuffs=[['atk',12],['def',22],['hp',16],['crit',12],['control',16],['speed',20],['leech',10],['guard',8],['pierce',14],['resist',20],['anti',16],['follow',14]]
const buffLabel=i=>{let [k,v]=nightBuffs[i-12];return ({atk:'攻击',def:'防御',hp:'生命',...attrs})[k]+' +'+v+(k==='speed'?'':'%')}
function applyNightFood(roster){
 for(const slot of S.night.active)if(slot)for(const u of roster)if(!u.side){
  const [k,v]=nightBuffs[slot.id-12]
  if(['hp','def','atk'].includes(k))u[k]=Math.round(u[k]*(100+v)/100)
  else u[k]+=v
 }
}


// 悬赏与夜巡独立。第一场开始时锁定当天难度，阵容强化不会使敌人跟着变强。
function huntToday(){
 const d=new Date(),date=d.toDateString()
 if(S.night.hunt?.date===date)return S.night.hunt
 return {date,seed:Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000),at:0,rank:Math.max(1,S.night.at)}
}
const huntNext=()=>huntToday().at+1
const huntBoss=(n,h=huntToday())=>nightBosses[(h.seed+3*n)%nightBosses.length]
const huntMap=(n,h=huntToday())=>(h.seed+5*n)%12
const huntPower=(n,h=huntToday())=>Math.round(nightPower(h.rank)*[.43,.62,.8][n-1])
function huntFleet(n,h=huntToday()){
 const k=huntBoss(n,h),side=[1,2,3][n-1],q=huntPower(n,h)/(side+1.6)
 const ids=[k,...Array.from({length:side},(_,i)=>nightMinions[(h.seed+n*7+i*5)%nightMinions.length])]
 return tuneFoes(ids.map((id,i)=>{
  const chief=i===0,front=i<(side===3?2:1),scale=q*(chief?1.6:1)
  return assignBreed({id:'b'+i,index:i,chief,contract:h.date,side:1,front,
   hp:Math.round(scale*(chief?3.35:2.4)),atk:Math.round(scale*(chief?.285:.32)),def:Math.round(scale*(front?.175:.12)),
   speed:shoal[id].speed+Math.floor(Math.sqrt(h.rank)*3),crit:12,anti:6,critDmg:150,dodge:5,hit:104,pierce:8,control:7,resist:chief?40:8,guard:0,follow:0,leech:0},id)
 }),'hunt',h.rank)
}
const huntLoot=(n,h=huntToday())=>({gold:3200+800*n+200*h.rank,['nx'+((h.seed+n*5)%12)]:2+n,['nx'+[24,27,32][n-1]]:1,...(n===3?{tickets:1}:{})})
function huntReward(n,roster){
 const h=S.night.hunt
 if(!h||n!==h.at+1||n>3||roster.find(u=>u.side)?.contract!==h.date)return
 h.at=n
 return grant(huntLoot(n,h))
}
function huntView(){
 const h=huntToday(),done=h.at===3,n=Math.min(3,h.at+1)
 render('巡航悬赏',`<div class=coastHero style="--view:url(coast${huntMap(n)}.webp)">
 <small>今日 ${h.at} / 3　·　零点换班</small><h2>${done?'委托已结清':shoal[huntBoss(n)].name}</h2>
 <div>${coasts[huntMap(n)][0]}　·　${done?'明日再会':'第 '+n+' 场'}</div>
 <div class=mapChief>${shoalSprite(huntBoss(n))}<span>${done?'已讨伐':'悬赏首领'}</span></div></div>
 <div class=huntDeck>${[1,2,3].map(i=>`<div class="${i<=h.at?'paid':n===i?'here':''}">${shoalSprite(huntBoss(i))}<strong>${shoal[huntBoss(i)].name}</strong><small>${i<=h.at?'已领取':i===n?'正在追踪':'第 '+i+' 场'}</small></div>`).join('')}</div>
 ${done?act('查看港务委托','委托'):`<div class=lineTitle>目标与同伴 <small>巡航悬赏</small></div>
 ${foeStrip('hunt',huntFleet(n,h),n)}<div class=row><b>我方 · ${forms[S.form].name}</b>${back('赏阵','调整编队')}</div>
 ${act('讨伐 '+shoal[huntBoss(n)].name,'赏战'+n)}${passageLink('hunt')}
 <div class=lineTitle>本场赏金　<small>胜利后自动发放</small></div>${drops(huntLoot(n,h))}`}
 <p>每天轮换三个目标。按开战时的夜巡进度确定当天难度，失败可免费再战。此处不使用夜巡补给。</p>
 ${flex(back('图志','图志')+back('委托','港务委托')+back('夜航','夜巡群岛'))}`,'夜航','waterway nightPage')
}
