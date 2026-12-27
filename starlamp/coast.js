// 近岸部分使用原有挑战编号。外海地图只提供推关、编队和战利品预览。
const coasts=[
 ['晨风牧场',[0,16,2,6,26],12,'风行','speed',12,'速度 +12'],
 ['珍珠浅滩',[4,2,18,24,3],14,'潮衣','guard',5,'减伤 +5%'],
 ['熔铁港',[9,1,5,17,21],13,'炉火','crit',9,'暴击 +9%'],
 ['雨月神殿',[3,7,27,23,11],15,'月蚀','control',10,'控制命中 +10%'],
 ['菌光密林',[6,10,18,22,26],30,'生长','hp',11,'生命 +11%'],
 ['鎏金城',[20,8,16,4,24],28,'耀日','hit',14,'命中 +14%'],
 ['极光渔村',[11,19,27,7,23],31,'凝霜','resist',18,'控制抵抗 +18%'],
 ['云上齿轮',[8,21,9,22,0],13,'机芯','follow',10,'追击 +10%'],
 ['千樱桥',[25,26,17,10,5],29,'血樱','leech',9,'吸血 +9%'],
 ['沉蓝古迹',[3,24,4,2,11],15,'深潜','dodge',7,'闪避 +7%'],
 ['枫叶山径',[1,16,5,6,19],12,'山脊','def',25,'防御 +25%'],
 ['极星天仪',[8,0,20,7,27],31,'星裂','pierce',22,'穿透 +22%']
]
const storyMax=18+20*coasts.length
const coastId=n=>Math.floor((n-19)/20)
const coastStep=n=>(n-19)%20+1
const sectorTitle=n=>n<=18?ledger[n-1][0]:coasts[coastId(n)][0]
const sectorCode=n=>n<=18?stageCode(n):(coastId(n)+4)+' - '+coastStep(n)
const chapterTitle=n=>n<=18?chapters[chapterOf(n)][0]:sectorTitle(n)
const coastPower=n=>Math.round(118000*1.015**(n-19)*(coastStep(n)%10?1:1.075))
const coastLoot=n=>{
 const z=coastId(n),p=coastStep(n),boss=p%10===0
 return {gold:Math.round(16500*1.18**z)*(boss?4:1),stone:boss?15:3,shards:boss?24:5,['nx'+((n-19)%12)]:boss?6:2,...(boss?{tickets:10,['nx'+(p===20?35:31)]:1}:{})}
}
function coastFleet(n){
 const z=coastId(n),step=coastStep(n),[,pool,lord,,key,gain]=coasts[z],q=coastPower(n)/5
 const ids=pool.slice()
 for(let i=4;i;i--){const pick=(n*13+z*7+i*i)%(i+1);[ids[i],ids[pick]]=[ids[pick],ids[i]]}
 if(step%10===0)ids[0]=step===20?lord:nightBosses[(nightBosses.indexOf(lord)+3)%8]
 if(step%5===0)ids[2]=nightMinions.find(k=>!ids.includes(k)&&k%4===(z+2)%4)
 return ids.map((k,i)=>{
  const chief=i===0&&step%10===0,front=i<2,m=q*(chief?1.54:1)
  const u=assignBreed({side:1,id:'b'+i,index:i,chief,front,atk:Math.round(m*(front?.301:.337)),hp:Math.round(m*(front?2.95:2.4)),def:Math.round(m*(front?.185:.13)),
   speed:shoal[k].speed+43+z*3,crit:11+z,anti:6+Math.floor(z/2),critDmg:150,dodge:6,hit:104,pierce:6+z,control:5,resist:chief?52:10,guard:0,follow:0,leech:0},k)
  if(key==='hp'||key==='def')u[key]=Math.round(u[key]*(100+gain)/100)
  else u[key]+=gain
  return u
 })
}
// 每张航图依照区域改变节点弧度。点击区域保持足够大，键盘顺序始终从 1 到 20。
function coastRoute(z,from,cleared,live){
 const points=Array.from({length:20},(_,i)=>{
  const row=Math.floor(i/5),col=row%2?4-i%5:i%5
  const x=11+19.5*col+Math.sin(z*5+row*3+col)*1.8
  const y=11+19*row+Math.cos(z+row+col*1.43)*1.7
  return [x,y]
 })
 const trail=points.map(([x,y],i)=>{
  if(!i)return ''
  const [a,b]=points[i-1]
  const d=i%5?'M'+a+' '+b+' Q'+(a+x)/2+' '+((b+y)/2+Math.sin(i+z)*3)+' '+x+' '+y:'M'+a+' '+b+' C'+(a+(a>50?10:-10))+' '+(b+3)+' '+(x+(a>50?10:-10))+' '+(y-3)+' '+x+' '+y
  return `<path d="${d}" class="${i<=cleared?'sailed':''}"/>`
 }).join('')
 return `<div class="routeGrid seaTrail" style="--view:url(coast${z}.webp)">
 <svg aria-hidden="true" viewBox="0 0 100 80" preserveAspectRatio="none">${trail}</svg>
 ${points.map(([x,y],i)=>{
  const now=live&&i===cleared,chief=(i+1)%10===0
  return `<button aria-label="第${from+i}关" class="${i<cleared?'past':now?'here':''} ${chief?'lord':''}" style="left:${x}%;top:${y*1.25}%" data-go=航${from+i} ${now?'aria-current=step':''} ${from+i>S.stage?'disabled':''}><span>${i+1}</span><small aria-hidden="true">${chief?'♛':i<cleared?'✓':now?'▼':''}</small></button>`
 }).join('')}</div>`
}
function coastMap(z){
 const at=Math.min(storyMax,S.stage),current=at<=18?-1:coastId(at)
 if(!Number.isInteger(z))z=Math.max(0,current)
 const [name,,boss,effect,,,buff]=coasts[z],from=19+z*20
 const cleared=Math.max(0,Math.min(20,S.stage-from))
 const locked=from>S.stage,live=!locked&&cleared<20
 const focus=live?S.stage:from+Math.min(19,cleared)
 render('主线航图',`<div class=coastHero style="--view:url(coast${z}.webp)"><small>第 ${4+z} 区　/　${cleared} 关已通过</small>
 <h2>${name}</h2><div>${effect}　·　敌方${buff}</div>
 <div class=mapChief>${shoalSprite(boss)}<span>${shoal[boss].name}</span></div></div>
 <div class=changeMap><button data-go=海区${Math.max(0,z-1)} ${z?'':'disabled'} aria-label=上一区>‹</button>
 <button data-go=全图>全部地图　${z+1} / 12　⌄</button>
 <button data-go=海区${Math.min(11,z+1)} ${z<11?'':'disabled'} aria-label=下一区>›</button></div>
 ${coastRoute(z,from,cleared,live)}
 ${live?act('挑战 '+sectorCode(focus)+' · '+short(coastPower(focus))+' 战力','航'+focus)+passageLink('story'):locked?act('回到当前关卡','出征'):act('回顾区域首领','航'+(from+19))}
 <div class="mapNote byway"><span>每 10 关迎战首领</span>${back('海获'+z,'掉落一览 ›')}</div>
 ${flex(back('纪事','近岸航图')+back('夜航','夜巡群岛')+back('星穹塔','星穹塔'))}`,'关','waterway')
}
function coastList(){
 render('全部地图',`<div class=mapList>${coasts.map(([name],z)=>{
  const n=19+z*20,done=Math.min(20,Math.max(0,S.stage-n))
  return `<button data-go=海区${z} style="--view:url(coast${z}.webp)" class="${S.stage<n?'far':done<20?'here':''}"><small>${z+4}　/　${S.stage<n?'未抵达':done===20?'已通过':done+' / 20'}</small><b>${name}</b></button>`
 }).join('')}</div>${back('纪事','返回近岸航图')}`,'主线航图','waterway')
}
function coastPreview(n){
 if(n>storyMax||n>S.stage||n<19)return
 const z=coastId(n),[name,,,weather,,,note]=coasts[z],done=n<S.stage
 render(sectorCode(n)+'　'+name,`<div class=coastHero style="--view:url(coast${z}.webp)"><small>第 ${n} 关　/　${storyMax}</small>
 <h2>${coastStep(n)%10?'航线遭遇':'首领镇守'}</h2><div>${weather}　·　敌方${note}</div></div>
 <div class=lineTitle>敌阵　<small>点击查看技能和数值</small></div>${foeStrip('story',enemyFleet('story',n),n)}
 <div class=lineTitle>我方 ${fmt(power())}　<small>建议 ${fmt(coastPower(n))}</small>${back('编队','调整')}</div>
 <div class=runCrew>${S.team.map(j=>face(j)).join('')}</div>
 ${act(done?'重演 · 无奖励':'开始挑战','征'+n)}
 ${done?'':passageLink('story')+'<div class=lineTitle>首通奖励</div>'+drops(coastLoot(n))}
 ${flex(back('海区'+z,'区域航图')+back('全图','全部地图')+back('海获'+z,'掉落一览')+back('锻火坊','淬炼'))}`,'海区'+z,'waterway')
}
function coastUI(n){
 if(yieldUI(n))return true
 if(n==='主线航图'){coastMap();return true}
 if(n==='全图'){coastList();return true}
 if(/^海区\d+$/.test(n)){coastMap(+n.slice(2));return true}
 return false
}

// 掉落预览始终调用实际发奖公式，不写入存档。
let yieldZone=0,yieldIsland=0,yieldReturn='出征'
function yieldPage(tab){
 const night=tab===1,patrol=tab===2,z=night?yieldIsland:yieldZone
 const cap=night?7:11,title=(night?nightCharts:coasts)[z][0]
 let html=`<div class=choiceLine>${['主线外海','夜巡群岛','巡游收益'].map((t,i)=>`<button data-go=获页${i} aria-pressed="${tab===i}">${t}</button>`).join('')}</div>`
 if(patrol){
  const m=minutesAt(Date.now()),next=S.night.visits%12
  html+=`<article><div class=row><b>现在领取　·　${m} 分钟</b>${back('获页2','刷新')}</div>
  ${m?drops(voyage(m)):'<p>等待巡游船靠岸</p>'}
  <p>每分钟 ${fmt(goldRate())} 金币和 1 张唤星券，最多积累 12 小时。</p>${act('前往巡游','巡游宝箱')}</article>
  <article><b>轮换材料　·　本次及后两次</b><div class=haulNext>${[0,1,2].map(k=>`<span>${goodsPic((next+k)%12)}${goodsNames[(next+k)%12]}</span>`).join('')}</div>
  <p>每满 5 分钟多 2 份，单次最多 24 份。领取材料后或使用快速作战时轮换。</p></article>
  <article><b>两小时收益预览</b>${drops(voyage(120))}</article>`
 }else{
  const end=night?(z+1)*12:38+20*z,mid=end-(night?6:10),cur=night?S.night.at+1:S.stage
  const first=end-(night?11:19),view=night?fieldMaps[z]:z
  const rows=[...new Set([Math.max(first,Math.min(end,cur)),mid,end])].sort((a,b)=>a-b)
  html+=`<div class="changeMap haulChoose"><button aria-label=上一区 data-go=获区${tab}${z-1} ${z?'':'disabled'}>‹</button><button data-go="${night?'夜航':'海区'+z}">${title}　${z+1} / ${cap+1}</button><button aria-label=下一区 data-go=获区${tab}${z+1} ${z===cap?'disabled':''}>›</button></div>
  <div class=haulBanner style="--view:url(coast${view}.webp)">第 ${first} 至 ${end} 关　·　${cur>end?'本区已通过':cur<first?'未抵达':'当前在第 '+cur+' 关'}</div>
  ${rows.map(n=>`<article><div class=row><b>第 ${n} 关 · ${n===end||!night&&n===mid?'首领':n===mid?'中途补给':'遭遇'}</b><small>${cur>n?'已获得':cur===n?'当前关卡':'首通奖励'}</small></div>${drops(night?nightLoot(n):coastLoot(n))}</article>`).join('')}
  ${act(night?'前往夜巡':cur>storyMax?'回到航图':'前往当前主线',night?'夜航':'出征')}`
 }
 render('掉落一览',html,yieldReturn,'waterway yieldPage'+(night?' nightPage':''))
}
function yieldUI(n){
 if(/^海获\d+$/.test(n)||n==='夜获'||n==='巡获'){
  yieldIsland=Math.min(7,Math.floor(S.night.at/12))
  yieldZone=n.startsWith('海获')?+n.slice(2):Math.max(0,Math.min(11,coastId(S.stage)))
  yieldReturn=n==='夜获'?'夜航':n==='巡获'?'巡游宝箱':'海区'+yieldZone
  yieldPage(n==='夜获'?1:n==='巡获'?2:0)
 }else if(/^获页[012]$/.test(n))yieldPage(+n[2])
 else if(/^获区[01]\d+$/.test(n)){
  const tab=+n[2],z=+n.slice(3)
  if(tab)yieldIsland=Math.min(7,z);else yieldZone=Math.min(11,z)
  yieldPage(tab)
 }else return false
 return true
}
