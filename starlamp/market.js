// 船上补给与委托。库存沿用 grant / pay 的整数账本，开启前预览全部产出。
const provisions=[
 {gold:12000},{seal:6},{stone:8,ore:4},{crystal:10,dew:2},{shards:12,pearl:4},{tickets:3,gem:160},
 {ore:9,hammer:2,dew:4},{pearl:12,crystal:10,seal:3},{shards:24,stone:12,tickets:2},
 {gold:40000,hammer:8,dew:12},{gem:500,tickets:8,seal:10},{choice:1,gem:800,tickets:10,shards:30}
]
const freshRank=i=>[1,1,1,1,1,2,2,2,0,1,2,0,2,2,2,2,2,2,1,1,1,1,1,1,0,1,1,2,2,3,1,2,2,3,3,4][i]
const rawCost=i=>({['nx'+(i-12)]:2,['nx'+((i+5)%12)]:1})
const addGoods=goods=>{
 for(let i=0;i<36;i++){
  const id='nx'+i
  goods.push({id,key:200+i,pic:200+i,rank:freshRank(i),name:goodsNames[i],count:S[id],tab:i<12?2:i<30?5:4,
   src:i<12?'夜巡、主线外海、巡游箱和委托':i<24?'补给铺调制或夜巡首通':'港务委托、夜巡及外海首通',
   use:i<12?'解锁套装或制作'+goodsNames[i+12]:i<24?'夜巡全队'+buffLabel(i)+'，持续 5 次胜利':desc(provisions[i-24]),
   dest:i<12?'配方'+(i+12):'物品'+i,action:i<12?'制作':i<24?'使用':i<30?'兑换':'开启'})
 }
}
const packArt=n=>n>=200?goodsPic(n-200):itemsPic(n)
let useQty=1,useId=12,makeItem=12,makeQty=1,makeFrom='夜航'
const costTimes=(items,n)=>Object.fromEntries(Object.entries(items).map(([k,v])=>[k,v*n]))
function stockBoard(cost){
 return `<div class=stockBoard>${Object.entries(cost).map(([id,v])=>`<button data-go="采集${id.slice(2)}" aria-label="采集${prizes[id][1]}，持有${S[id]}，需要${v}">${goodsPic(+id.slice(2))}<span>${prizes[id][1]} ›<b class="${S[id]>=v?'rich':'poor'}">${S[id]} / ${v}</b></span></button>`).join('')}</div>`
}
function qtyBar(op,count,max){
 return `<div class=qtyBar><button data-go="${op}减" aria-label="减少" ${count<=1?'disabled':''}>−</button><b>${count}</b><button data-go="${op}加" aria-label="增加" ${count>=max?'disabled':''}>＋</button><button data-go="${op}满" ${count>=max?'disabled':''}>最多</button></div>`
}
const quantity=(q,k,max)=>Math.max(1,Math.min(max,k==='满'?max:q+(k==='加'?1:-1)))
const recipeMax=i=>Math.min(99,...Object.entries(rawCost(i)).map(([k,n])=>Math.floor(S[k]/n)))
function provisionsPage(){
 const i=makeItem,count=recipeMax(i),active=S.night.active
 makeQty=Math.max(1,Math.min(count,makeQty))
 render('船上补给铺',`<div class=nightBonus>${active.map((s,h)=>`<button data-go=物品${s?.id??(h?18:12)}>${goodsPic(s?.id??(h?18:12))}${s?goodsNames[s.id]+' · '+s.left+' 战':h?'尚无点心':'尚无药剂'}</button>`).join('')}</div>
 <div class=lineTitle>药剂与点心　<small>各可携带一份</small></div>
 <div class=recipeGrid>${Array.from({length:12},(_,k)=>`<button data-go=配方${k+12} aria-pressed="${i===k+12}">${goodsPic(k+12)}<span>${goodsNames[k+12]}</span><b>${S['nx'+(k+12)]}</b></button>`).join('')}</div>
 <article><div class=recipeTitle>${goodsPic(i)}<div><b>${goodsNames[i]}</b>　× ${S['nx'+i]}<p>全队${buffLabel(i)}　·　夜巡 5 胜</p></div></div>
 ${stockBoard(costTimes(rawCost(i),makeQty))}${qtyBar('调量',makeQty,count)}
 <div class=summaryButtons>${count?act('制作 '+makeQty+' 份','造物'+i):act('定向采集','采集'+Object.keys(rawCost(i)).find(id=>S[id]<rawCost(i)[id]).slice(2))}${back('物品'+i,'使用')}</div></article>
 <p>仅在夜巡群岛生效。胜利扣除一次，失败和回放不扣次数。相同补给可以延长持续时间。</p>
 ${flex(back('背包','背包')+back('委托','委托')+back('巡游宝箱','巡游'))}`,makeFrom,'waterway nightPage')
}
function itemDetail(){
 const i=useId,k='nx'+i,max=S[k],snack=i<24,slot=i<18?0:1,a=S.night.active[slot]
 useQty=Math.min(Math.max(1,max),useQty)
 const verb=snack?'使用':i>=30?'开启':'兑换'
 render(goodsNames[i],`<div class="largeItem rare${freshRank(i)}">${goodsPic(i)}<b>${cargoRanks[freshRank(i)]}　·　持有 ${fmt(max)}</b></div>
 <article>${snack?`<h2>夜巡全队${buffLabel(i)}</h2>
 <p>${a&&i!==a.id?'会替换'+goodsNames[a.id]+'，原有效果剩余 '+a.left+' 次将失效。':a?'当前剩余 '+a.left+' 次，使用后合计 '+(a.left+useQty*5)+' 次。':'生效至 '+useQty*5+' 次夜巡胜利。'}</p>`:
 `<div class=lineTitle>可获得</div>${drops(costTimes(provisions[i-24],useQty))}`}
 ${max?qtyBar('用量',useQty,max)+act((snack&&a&&i!==a.id?'确认替换并':'')+verb+' × '+useQty,'取物'+i):'<center>尚未持有</center>'}</article>
 ${snack?back('配方'+i,'查看配方'):''}
 ${flex(back('夜航','夜巡群岛')+back('背包','背包'))}`,makeFrom==='背包'?'背包':'补给铺','waterway nightPage')
}
function useSupply(i,q){
 const k='nx'+i
 if(!Number.isInteger(i)||i<12||i>35||!Number.isSafeInteger(q)||q<1||S[k]<q)return false
 S[k]-=q
 if(i<24){
  const slot=i<18?0:1,old=S.night.active[slot]
  S.night.active[slot]={id:i,left:q*5+(old?.id===i?old.left:0)}
  return true
 }
 return grant(costTimes(provisions[i-24],q))
}
function mixSupply(i,q){
 if(!Number.isInteger(i)||i<12||i>=24||!Number.isSafeInteger(q)||q<1||q>recipeMax(i))return false
 if(!pay(costTimes(rawCost(i),q)))return false
 S['nx'+i]+=q
 return true
}

function workOrders(){
 const r=S.night,now=dayKey()
 if(r.today!==now){r.today=now;r.dayWins=0;r.dayCraft=0;r.dayClaims=[]}
 return [
 ['清理航道','队战首胜或定向采集',r.dayWins+(r.survey?.date===now?r.survey.used:0),1,{nx24:1,nx28:1,nx29:1}],
 ['整备补给','制作任意药剂或点心',r.dayCraft,1,{nx25:1,nx27:1,nx33:1}],
 ['探索海域','累计通过夜巡关卡',r.at,1,{nx26:1,nx31:1}],
 ['记录异种','累计见证不同异种被击败',r.seen.filter(Boolean).length,6,{nx32:1,nx34:1}]
 ]
}
function ordersPage(){
 const orders=workOrders(),ready=orders.filter(([, ,v,need],k)=>v>=need&&!S.night.dayClaims.includes(k)).length
 render('港务委托',`<div class=lineTitle>今日委托 <small>零点刷新</small>${ready?back('委齐','一键领取 · '+ready):''}</div>
 ${orders.map(([name,goal,v,need,gift],k)=>`<article class=orderCard><div class=row><b>${name}</b>${S.night.dayClaims.includes(k)?'<small>已领取</small>':v>=need?back('委领'+k,'领取'):back(['夜航','补给铺','夜航','图志'][k],'前往')}</div>
 <p>${goal}　${Math.min(v,need)} / ${need}</p>${drops(gift)}</article>`).join('')}`,'夜航','waterway nightPage')
}
function finishOrder(k){
 const [, ,n,target,gift]=workOrders()[k]
 if(n<target||S.night.dayClaims.includes(k))return false
 S.night.dayClaims.push(k)
 return grant(gift)
}


function marketUI(n){
 if(gatherUI(n))return true
 if(n==='委齐'){
  const count=workOrders().filter((_,k)=>finishOrder(k)).length
  if(count){draw();harborSound.cue('collect');msg('已领取 '+count+' 份委托奖励')}
  ordersPage();return true
 }
 const k=+n.slice(2)
 if(n==='补给铺'||n.startsWith('配方')){
  if(n==='补给铺'||document.querySelector('.inventoryPage'))makeFrom=document.querySelector('.inventoryPage')?'背包':'夜航'
  if(n!=='补给铺')makeItem=k
  makeQty=1;provisionsPage()
 }else if(n.startsWith('调量')){
  makeQty=quantity(makeQty,n[2],recipeMax(makeItem));provisionsPage()
 }else if(n.startsWith('造物')){
  if(k!==makeItem||!mixSupply(k,makeQty))return true
  workOrders();S.night.dayCraft+=makeQty
  const amount=makeQty;makeQty=1;draw();provisionsPage()
  msg('已制作 '+goodsNames[k]+' × '+amount)
 }else if(n.startsWith('物品')){
  makeFrom=document.querySelector('.inventoryPage')?'背包':'夜航'
  useId=k;useQty=1;itemDetail()
 }else if(n.startsWith('用量')){
  useQty=quantity(useQty,n[2],S['nx'+useId]);itemDetail()
 }else if(n.startsWith('取物')){
  if(k!==useId)return true
  const out=useSupply(k,useQty)
  if(!out)return true
  draw();harborSound.cue('collect')
  if(out===true){nightHome();msg(goodsNames[k]+' 生效　'+buffLabel(k))}
  else celebrate(goodsNames[k]+' × '+useQty,'已存入背包',out,'背包')
 }else if(n==='委托')ordersPage()
 else if(n.startsWith('委领')){
  if(finishOrder(k)){draw();ordersPage();harborSound.cue('collect');msg('委托奖励已入包')}
 }else return false
 return true
}


// 定向采集只用已通关的夜巡航线，不重发首胜，不消耗料理和药剂。
const surveyLeft=()=>S.night.at?Math.max(0,3-(S.night.survey?.date===dayKey()?S.night.survey.used:0)):0
const surveyGain=()=>3+Math.floor(S.night.at/24)
function surveyMaterial(k,times){
 const n=S.night
 if(!Number.isInteger(k)||k<0||k>=12||!Number.isInteger(times)||times<1||times>surveyLeft())return false
 if(n.survey?.date!==dayKey())n.survey={date:dayKey(),used:0}
 n.survey.used+=times
 return grant({['nx'+k]:surveyGain()*times})
}
let gatherFrom='夜航',gatherPick=0,gatherQty=1
function gatherPage(){
 const n=S.night,remaining=surveyLeft(),gain=surveyGain()
 gatherQty=Math.max(1,Math.min(remaining,gatherQty))
 const next=Array.from({length:12},(_,i)=>n.at+i+1).find(i=>i<=96&&(i-1)%12===gatherPick)
 render('定向采集',`<div class=coastHero style="--view:url(coast${fieldMaps[Math.max(0,nightZone(n.at))]}.webp)">
 <small>夜巡扫荡　·　每日零点刷新</small><h2>${n.at?'今日剩余 '+remaining+' 次':'等待启航'}</h2>
 <div>${n.at?'每次 '+gain+' 份　·　每过 24 关多得 1 份':'夜巡通过第 1 关即可派船'}</div></div>
 <div class=lineTitle>本次带回　<small>点击材料选择</small></div>
 <div class=recipeGrid>${goodsNames.slice(0,12).map((name,k)=>`<button data-go=采料${k} aria-pressed="${k===gatherPick}">${goodsPic(k)}${name}<b>${S['nx'+k]}</b></button>`).join('')}</div>
 <article><div class=recipeTitle>${goodsPic(gatherPick)}<div><b>${goodsNames[gatherPick]}</b>　持有 ${S['nx'+gatherPick]}<p>${next?'夜巡第 '+next+' 关首通另得 5 份。':'也可以通过巡游或外海首胜获得。'}</p></div></div>
 ${remaining?qtyBar('采量',gatherQty,remaining)+act('免费采集 '+gatherQty+' 次　·　获得 '+gain*gatherQty+' 份','采定'+gatherPick):act(n.at?'前往巡游':'前往夜巡',n.at?'巡游宝箱':'夜航')}
 <p>只取所选材料。无需金币，不会消耗已装备的补给次数。</p></article>
 ${act('返回'+({返铸:'武库',返调:'补给铺',返藏:'背包',夜航:'夜巡'}[gatherFrom]||'夜巡'),gatherFrom)}`,gatherFrom,'waterway nightPage')
}
function gatherUI(n){
 const k=+n.slice(2)
 if(n.startsWith('采集')){
  if(!Number.isInteger(k)||k<0||k>=12)return true
  gatherFrom=document.querySelector('.armory')?'返铸':document.querySelector('.inventoryPage')?'返藏':document.querySelector('.recipeGrid')?'返调':'夜航'
  gatherPick=k;gatherQty=1;gatherPage()
 }else if(n.startsWith('采料')){gatherPick=k;gatherPage()}
 else if(n.startsWith('采量')){gatherQty=quantity(gatherQty,n[2],surveyLeft());gatherPage()}
 else if(n.startsWith('采定')){
  if(k!==gatherPick||!surveyMaterial(k,gatherQty))return true
  draw();harborSound.cue('collect')
  const total=surveyGain()*gatherQty
  go(gatherFrom);msg('已采集 '+goodsNames[k]+' × '+total)
 }else if(n==='返铸')armory()
 else if(n==='返调')provisionsPage()
 else if(n==='返藏')hold(200+gatherPick)
 else return false
 return true
}
