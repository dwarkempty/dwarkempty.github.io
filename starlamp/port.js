// 星灯宝库 — all prices are fictional points. Rewards and dates live in the local save.
const packs=[
 [1,'启航礼袋',{gem:100,tickets:10,gold:8000}],
 [6,'星砂匣',{gem:600,shards:48,gold:30000}],
 [30,'十连手札',{gem:3000,tickets:30,shards:60}],
 [98,'锻星宝箱',{gem:9800,gold:200000,shards:180}],
 [328,'月华秘藏',{gem:32800,tickets:80,shards:300}],
 [648,'群星盛宴',{gem:64800,tickets:150,gold:1000000,shards:600}]
]
const vipSteps=[1,6,30,98,328,648,1280,2000,3280,6480]
const prizes={stone:['晶','进阶石'],gem:['晶','星晶'],gold:['币','金币'],tickets:['卷','唤星券'],shards:['星','星尘'],choice:['礼','自选箱']}
const vipGift=i=>({tickets:i*5,shards:i*12,gold:i*20000})
const dailyGift={gem:888,tickets:10,shards:24}
const dayKey=()=>new Date().toDateString()
function portInit(now=Date.now()){
 if(!S.port){
  S.port={value:0,claimed:0,bought:[],choice:0,floor:0,pass:false}
  if(!S.loot)S.loot=now
 }
 return resetDaily()
}
function resetDaily(today=dayKey()){
 if(S.port.day===today)return false
 Object.assign(S.port,{day:today,fast:0,swept:false,collected:false})
 return true
}
const vip=()=>vipSteps.filter(x=>x<=S.port.value).length
const fastLimit=()=>3+Math.floor(vip()/2)
const giftReady=()=>S.port.choice||S.port.claimed<vip()||S.port.pass&&!S.port.collected
function combine(to,items){
 for(let [key,n] of Object.entries(items))to[key]=(to[key]||0)+n
 return to
}
function grant(items){
 for(let [key,n] of Object.entries(items)){
  const dest=key==='choice'?S.port:S
  dest[key]=(dest[key]||0)+n
 }
 return items
}
function buyPack(i){
 const p=S.port,first=!p.value,was=vip(),card=i===6
 if(card?p.pass:!packs[i])return
 let [value,name,items]=card?[68,'星灯终身卡',{...dailyGift}]:packs[i]
 let bonus=!card&&!p.bought.includes(i),loot={...items}
 if(bonus){loot.gem*=2;p.bought.push(i)}
 if(first)combine(loot,{choice:1,tickets:10})
 if(card){p.pass=true;p.collected=true}
 p.value+=value
 return {loot:grant(loot),name,first,bonus,up:vip()>was}
}
function collectVIP(){
 let items={},p=S.port
 if(p.claimed>=vip())return
 while(p.claimed<vip())combine(items,vipGift(++p.claimed))
 return grant(items)
}
function collectPass(){
 if(!S.port.pass||S.port.collected)return
 S.port.collected=true
 return grant(dailyGift)
}
function pickCopy(j){
 if(!S.port.choice||!S.heroes[j]?.own)return false
 S.port.choice--;S.heroes[j].copies++;S.sand[element[j]]+=20
 return true
}
const floorCap=200
const enemy=n=>3100+310*n+7*n*n
const floorLoot=n=>n%10?{gold:2000+100*n,gem:100,shards:3}:{gold:n*500+10000,tickets:10,gem:1000,shards:24}
function climb(boost=0){
 let n=S.port.floor+1
 if(n>floorCap)return
 return settleWar('tower',n,combat('tower',n,boost,Math.random,false).won)
}
function sweepLoot(){
 let f=S.port.floor
 return {stone:5+Math.ceil(f/4),gold:1000*f,shards:Math.ceil(f/2),tickets:Math.ceil(f/10)}
}
function sweep(){
 if(!S.port.floor||S.port.swept)return
 S.port.swept=true;return grant(sweepLoot())
}
const goldRate=()=>800+100*(S.stage-1)+10*S.port.floor
const minutesAt=now=>Math.min(720,Math.max(0,Math.floor((now-S.loot)/60000)+1))
const voyage=m=>({...(S.night&&m>=5?{['nx'+(S.night.visits%12)]:Math.min(24,Math.floor(m/5)*2)}:{}),...(S.jewels&&m>=5?freight(Math.floor(m/5)):{}),gold:goldRate()*m,tickets:m,...(S.stone!=null&&m>=10?{stone:Math.floor(m/10)}:{})})
function collectVoyage(now=Date.now()){
 let m=minutesAt(now)
 if(!m)return
 S.loot=m===720?now+60000:S.loot+m*60000
 const loot=grant(voyage(m))
 if(S.night&&m>=5)S.night.visits++
 return loot
}
function quickBattle(){
 if(S.port.fast>=fastLimit())return
 S.port.fast++;const loot=grant(voyage(120))
 if(S.night)S.night.visits++
 return loot
}
function levelBatch(j){
 let h=S.heroes[j],fee=0,count=0
 while(count<10&&h.level+count<trainCap(j)&&fee+80*(h.level+count)<=S.gold){
  fee+=80*(h.level+count);count++
 }
 return {count,fee}
}
const fmt=x=>x.toLocaleString('en-US')
const short=x=>x>=1e8?(x/1e8).toFixed(2)+'亿':x>=1e6?(x/1e4).toFixed(1)+'万':fmt(x)
const desc=items=>Object.entries(items).map(([k,v])=>prizes[k][1]+' ×'+fmt(v)).join('　')
function drops(items){
 return '<div class=drops>'+Object.entries(items).map(([k,v],i)=>`<div class="drop ${k}" style="--delay:${70*i}ms">${k.startsWith('nx')?goodsPic(+k.slice(2)):k==="stone"?gearIcon(12):typeof stockKeys!=="undefined"&&stockKeys.includes(k)?itemsPic(4+stockKeys.indexOf(k)):icon(prizes[k][0])}<b>+${fmt(v)}</b><small>${prizes[k][1]}</small></div>`).join('')+'</div>'
}
function celebrate(title,sub,items,to,more=''){
 const label=({'星灯宝库':'返回宝库','星穹塔':'返回星穹塔','巡游宝箱':'返回巡游','终身卡':'查看终身卡','累充好礼':'查看累充进度'})[to]||'收下奖励'
 draw();chime()
 show(title,`<div class=prizelight><div class=burst></div>${art('箱')}</div><center class=won>${sub}</center>${drops(items)}${more}${act(label,to)}`)
 document.querySelector('.box').classList.add('prize')
 document.querySelector('.prizelight').insertAdjacentHTML('beforeend',repeat(18,i=>'<span aria-hidden=true style="--angle:'+20*i+'deg;--reach:'+(14+7*(i%3))+'cqw;--wait:'+(i%5)*48+'ms">✦</span>'))
 document.querySelector('.prize .row button').dataset.go=to
}
const shelf=['星灯宝库','累充好礼','终身卡','自选箱']
function shop(tab=0){
 const p=S.port,rank=vip(),pending=rank-p.claimed
 let body=`<div class=treasure><small>暮星港 · VIP ${rank}</small><strong>${!p.value?'首购赠自选箱':'星灯宝库'}</strong><span>${!p.value?'另赠 10 张唤星券':'模拟累充 ¥'+fmt(p.value)}</span></div>
 <div class=safe>✦ 模拟内购 · 全部免费 · 点击即得，绝不扣款 ✦</div>
 <div class=tabs>${['超值礼包','累充好礼','终身卡','自选箱'].map((t,i)=>`<button class="${tab===i?'selected':''} ${[false,pending,p.pass&&!p.collected,p.choice][i]?'dot':''}" data-go=${shelf[i]}>${t}</button>`).join('')}</div>`
 if(!tab){
  body+='<div class=packs>'+packs.map(([v,name,items],i)=>{
   let fresh=!p.bought.includes(i)
   return `<button data-go=购${i} class="bundle pack${i}"><strong>${name}</strong><span>${icon('晶')}${fmt(items.gem*(fresh?2:1))} <small>${fresh?'首购双倍':'星晶'}</small></span>${Object.entries(items).slice(1).map(([k,n])=>'<span>'+icon(prizes[k][0])+prizes[k][1]+' ×'+fmt(n)+'</span>').join('')}<b>模拟 ¥${v}　购买</b></button>`
  }).join('')+'</div><center class=fine>礼包可重复购买，每档首次购买星晶翻倍。</center>'
 }else if(tab===1){
  body+=`<article><div class=row><strong>VIP ${rank}　·　每日快战 ${fastLimit()} 次</strong>${pending?back('领取累充','一键领 '+pending+' 档'):'<small>已领 '+p.claimed+' 档</small>'}</div><div class=meter><div style="width:${rank===10?100:100*p.value/vipSteps[rank]}%"></div></div><p>${rank===10?'星灯全亮 · 已满级':'模拟累充 ¥'+fmt(p.value)+' / ¥'+fmt(vipSteps[rank])+'　每两级多 1 次快战'}</p></article>`
  body+=vipSteps.map((v,i)=>`<div class=viprow><div><b>VIP ${i+1}　模拟 ¥${v}</b><small>${desc(vipGift(i+1))}</small></div><span>${p.claimed>i?'✓ 已领':i<rank?'可领取':'未达成'}</span></div>`).join('')
 }else if(tab===2){
  body+=`<article class=pass><h2>✦ 星灯终身卡 ✦</h2><center>每日补给 · 本地存档永久有效</center>${drops(dailyGift)}<p>开通时立即发放当天补给，之后每天零点刷新。无需续费，不会扣款。</p>${!p.pass?act('模拟 ¥68 · 免费开通','购6'):p.collected?'<center>✓ 今日已领取</center>':act('领取今日补给','领卡')}</article>`
 }else{
  body+=`<article><div class=row>首购自选箱 × ${p.choice} ${art('礼')}</div><p>任选一位已结识的旅伴，获得同名本体 ×1 和同系星砂 ×20。可留给以后结识的限定旅伴。</p></article>`
  body+=p.choice?'<div class=deck>'+sorted(true).map(j=>card(j,'择'+j,'预览奖励')).join('')+'</div>':p.value?'<p>自选箱已使用。</p>'+back('材料','星砂工坊'):'<p>首次模拟购买任意礼包或终身卡即可获得。</p>'+act('挑选礼包','星灯宝库')
 }
 render('星灯商会',body,'关','store')
}
function purchase(i){
 let r=buyPack(i);if(!r)return
 let sub=[r.name,r.first?'首购赠礼':'',r.bonus?'星晶双倍':'',r.up?'升至 VIP '+vip():'',i===6?'今日已领':''].filter(Boolean).join(' · ')
 let next=S.port.choice?back('自选箱','打开自选箱'):S.port.claimed<vip()?back('累充好礼','领取累充礼'):back('唤星塔','前往唤星塔')
 celebrate('模拟购买成功',sub,r.loot,i===6?'终身卡':'星灯宝库','<center class=fine>本次实际扣款 ¥0</center><div class=shortcuts>'+next+(i===6?'':back('购'+i,'免费再买一次'))+'</div>')
}
function harborClock(){
 let c=document.querySelector('#cover'),chest=document.querySelector('.chest')
 if(resetDaily()){
  localStorage.setItem(key,JSON.stringify(S))
  if(!c.hidden&&c.querySelector('.store,.voyage,.ascent')&&!runTower)go(c.querySelector('.store .selected')?.dataset.go|| (c.querySelector('.ascent')?'星穹塔':'巡游宝箱'))
 }
 let now=Date.now(),m=minutesAt(now)
 chest.classList.toggle('dot',!!m)
 document.querySelector('.buyEntry').classList.toggle('dot',!S.port.value||!!giftReady())
 if(!c.hidden&&c.querySelector('#elapsed')){
  document.querySelector('#elapsed').textContent=m?'已积累 '+Math.floor(m/60)+' 小时 '+m%60+' 分钟'+(m===720?' · 已满':''):Math.ceil((S.loot-now)/1000)+' 秒后靠岸'
  let btn=c.querySelector('[data-go="收"]')
  btn.disabled=!m
  btn.textContent=m?'领取 '+fmt(m*goldRate())+' 金币 · '+m+' 券'+(m>=10?' · '+Math.floor(m/10)+' 石':''):'等待巡游船靠岸'
 }
}
function voyages(){
 render('巡游宝箱',`<div class="patrol warPage"><div class="warzone seaField"></div><div class=warPulse></div><div class=warNotes hidden></div></div><div class=cruise>${art('箱')}<strong id=elapsed></strong></div><article><div class=row><b>巡游积累上限 12 小时</b>${back('巡获','掉落一览 ›')}</div><p>每分钟 ${fmt(goldRate())} 金币和 1 张唤星券<br>每满 10 分钟领 1 颗进阶石与 1 份辉露<br>每满 5 分钟领 2 星铁与 1 潮印，另加 2 份轮换材料（上限 24 份）。每过一关 +100 金币，每登一层 +10 金币。</p>${act('领取','收')}</article>
 <article><div class=row>快速作战 <small>今日剩余 ${fastLimit()-S.port.fast} / ${fastLimit()} 次</small></div>
 <p>立即获得 2 小时收益，不影响巡游进度。</p>${drops(voyage(120))}${S.port.fast<fastLimit()?act('免费快速作战','快战'):'<center>今日次数用完 · 零点刷新</center>'}</article><div class=shortcuts>${back('累充好礼','提升快战次数')}${back('星穹塔','挑战星穹塔')}</div>`,'关','voyage')
 patrolWave(document.querySelector('.patrol'))
 harborClock()
}
let runTower=null
function tower(){
 let p=S.port,n=p.floor+1,win=n>floorCap,need=enemy(n)
 let title=win?'星穹之巅':(n%10?'星阶试炼':'守关试炼')+' · '+n+' 层'
 let hint=win?'所有星灯已点亮':'五人队战 · 战力仅供参考'
 render('星穹塔',`<div class=sky>
 <div class=row><span>登塔 ${p.floor} / ${floorCap}</span><span>挂机 +${10*p.floor} 金币 / 分</span></div>
 <div class=towerStage><strong>${title}</strong><div>战力 ${fmt(power())}　${win?'✦':'建议 '+fmt(need)}</div><small>${hint}</small></div></div>
 ${win?'':foeStrip('tower',enemyFleet('tower',n))}
 <article>${win?'<h2>✦ 二百层通关 ✦</h2>':'<div class=row>本层奖励<small>每 10 层有宝库 · 回合战斗</small></div>'+drops(floorLoot(n))+'<div class=climbBtns>'+act('挑战本层','登塔')+act('自动连战','连战')+'</div>'+flex(back('灯战','点灯挑战 · 最高 +25%')+back('战法0','战斗规则'))}
 <div class=shortcuts>${back('塔阵','调整编队')}${back('旅伴','升级旅伴')}${back('锻火坊','淬炼武器')}</div></article>
 <article><div class=row>每日扫荡 <small>${p.swept?'今日已扫荡':'每日一次 · 零点刷新'}</small></div>${p.floor?'<p>'+desc(sweepLoot())+'</p>'+(!p.swept?act('扫荡至 '+p.floor+' 层','扫荡'):''):'<p>通关第 1 层后解锁，层数越高，奖励越多。</p>'}</article>`,'关','ascent')
}
function stopTower(){
 if(!runTower)return
 clearTimeout(runTower.timer);runTower=null
}
function towerEnd(note){
 let {items,start}=runTower
 stopTower()
 if(S.port.floor>start)return celebrate('连破 '+(S.port.floor-start)+' 层',note,items,'星穹塔',(S.port.floor<floorCap&&enemy(S.port.floor+1)<=power()*1.25?back('登塔','挑战下一层'):back('锻火坊','淬炼武器')))
 tower();msg(note)
}
function autoTower(){
 let n=S.port.floor+1
 if(n>floorCap)return towerEnd('二百层通关 · 星穹之巅')
 let earned=climb()
 if(!earned)return towerEnd('第 '+n+' 层未通过，可调整编队或点灯')
 combine(runTower.items,earned)
 localStorage.setItem(key,JSON.stringify(S))
 let panel=document.querySelector('.running')
 panel.innerHTML=`<div class=cleared>✦ 第 ${n} 层突破 ✦</div><strong>${n-runTower.start} 连胜</strong>${drops(runTower.items)}`
 let wallet=document.querySelector('.streak .wallet')
 wallet.innerHTML=icon('币')+' '+fmt(S.gold)+'　'+icon('晶')+' '+fmt(S.gem)+'<span>✦ 唤星券 '+S.tickets+'</span>'
 paint()
 runTower.timer=setTimeout(autoTower,n%10?475:850)
}
function startTower(){
 if(S.port.floor===floorCap)return
 runTower={items:{},start:S.port.floor}
 render('自动连战','<div class=running aria-live=polite></div>'+act('停止并结算','停止连战'),'停止连战','ascent streak')
 autoTower()
}
function lamps(){
 let clicks=runTower.clicks
 if(clicks===5)return lampEnd()
 let [x,y]=[[50,45],[24,65],[76,32],[23,23],[66,69]][clicks]
 document.querySelector('.starsky').innerHTML=`<button aria-label="点灯" style="left:${x}%;top:${y}%" data-go=点灯>✦</button>`
 document.querySelector('.lampcount').textContent='已点亮 '+clicks+' / 5　战力 +'+clicks*5+'%'
}
function lampEnd(){
 let boost=runTower.clicks*5
 stopTower()
 return launch('tower',S.port.floor+1,boost)
}
function challenge(){return launch('tower',S.port.floor+1)}
function lampTrial(){
 if(S.port.floor>=floorCap)return
 runTower={clicks:0,until:Date.now()+5000,timer:setTimeout(lampEnd,5000)}
 render('星灯试炼','<center>5 秒内追点星灯，每盏提高攻防生命 5%</center><div class=fuse></div><div class=starsky></div><center class=lampcount></center>'+act('退出试炼','星穹塔'),'星穹塔','ascent')
 lamps()
}
function portUI(n){
 if(runTower){
  if((n==='停止连战'||n==='关')&&runTower.items)return towerEnd('已到达第 '+S.port.floor+' 层')
  if(n==='点灯'&&'clicks' in runTower){
   if(Date.now()>=runTower.until)return lampEnd()
   runTower.clicks++;return lamps()
  }
  stopTower();draw()
 }
 resetDaily()
 if(shelf.includes(n))return shop(shelf.indexOf(n))
 if(/^购[0-6]$/.test(n))return purchase(+n[1])
 if(/^择\d+$/.test(n)){
  let j=+n.slice(1)
  return show('自选箱预览','<div class=portrait>'+face(j)+'</div><center>'+names[j]+'本体 ×1 · '+houses[element[j]]+'星砂 ×20</center>'+act('使用 1 个自选箱','使用箱'+j)+back('自选箱','返回选择'))
 }
 if(n.startsWith('使用箱')){
  let j=+n.slice(3)
  if(!pickCopy(j))return shop(3)
  draw();chime();detail(j,'自选箱');return msg(names[j]+'本体 +1 · '+houses[element[j]]+'星砂 +20')
 }
 if(n==='星穹塔')return tower()
 if(n==='连战')return startTower()
 if(n==='登塔')return challenge()
 if(n==='巡游宝箱')return voyages()
 if(n==='批量升级'){
  let j=current,{fee,count}=levelBatch(j),before=stats(j).power
  if(!count||!S.heroes[j].own)return msg('金币不足或已满级')
  S.gold-=fee;S.heroes[j].level+=count
  refreshAcademy();return msg('等级 +'+count+' · 战力 +'+(stats(j).power-before))
 }
 if(n==='百炼'||n==='十炼'){
  let count=n==='百炼'?100:10
  if(S.gold<800*count)return msg('金币不足')
  S.gold-=800*count;S.atk+=200*count
  draw();go('锻火坊');return msg('淬炼成功 · 全队战力 +'+fmt(200*count))
 }
 const claims={
  '领取累充':[collectVIP,'累充好礼','VIP '+vip()+' · 累充奖励','累充好礼'],
  '领卡':[collectPass,'星灯终身卡','今日补给已送达','终身卡'],
  '收':[collectVoyage,'巡游归来','离线收益已到账','巡游宝箱'],
  '快战':[quickBattle,'快速作战完成','已获得 2 小时巡游收益','巡游宝箱'],
  '扫荡':[sweep,'扫荡完成','星穹塔 · 第 '+S.port.floor+' 层','星穹塔']
 }
 if(claims[n]){
  let [fn,title,sub,to]=claims[n],items=fn()
  if(!items)return go(to)
  let next=n==='快战'&&S.port.fast<fastLimit()?back('快战','再战 2 小时'):back('唤星塔','前往唤星塔')
  return celebrate(title,sub,items,to,next)
 }
 return false
}
