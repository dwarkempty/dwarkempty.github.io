// Index 6 is the historical lifetime pass. Never renumber saved purchase flags.
const provisionPacks={
 7:[18,'逐光突破礼',{gem:180,gold:400000,stone:65}],
 8:[28,'四季星砂匣',{gem:280,sand0:120,sand1:120,sand2:120,sand3:120,gold:120000}],
 9:[12,'星痕调谐礼',{gem:120,shards:300,gold:100000}],
 10:[30,'潮晶精炼礼',{gem:300,crystal:80,gold:60000}],
 11:[48,'星轨自选礼',{gem:480,choice:3,shards:72}],
 12:[68,'旅伴养成箱',{gem:680,stone:65,crystal:80,shards:360,gold:650000,choice:1}],
 13:[12,'灯火邀约礼',{gem:120,bells:30,tickets:10}],
 14:[18,'星光补给礼',{gem:180,seal:48,tickets:20}],
 15:[30,'百连唤星礼',{gem:300,tickets:100,bells:30}],
 16:[12,'星痕强化箱',{gem:120,shards:160,stone:30,crystal:40,gold:80000}],
 17:[18,'群星远航箱',{gem:180,pearl:120,seal:36,crystal:25}],
 18:[30,'夜巡采集箱',{gem:300,...Object.fromEntries(Array.from({length:12},(_,i)=>['nx'+i,36]))}],
 19:[6,'金币满舱礼',{gem:60,gold:1000000}],
 20:[30,'夜巡补给箱',{gem:300,...Object.fromEntries(Array.from({length:12},(_,i)=>['nx'+(i+12),8]))}]
}
const packSections=[['养成',[7,8,9,10,11,12]],['招募',[13,14,15]],['补给与远航',[16,17,18,19,20]],['星晶',[0,1,2,3,4,5]]]
const packBadge=[15,12,13,5,10,11,15,6,12,7,10,11,15,8,13,8,14,10,12,5,7]
const supplyLinks={level:7,skill:8,mark:9,weapon:10,rank:11}
let supplyGroup=0,packAmount=1,selectedPack=7,lastDelivery=null
const packInfo=i=>i===6?[68,'星灯终身卡',dailyGift]:packs[i]||provisionPacks[i]
function initProvisions(){
 prizes.bells=['卷','灯券']
 houses.forEach((house,i)=>prizes['sand'+i]=['星',house+'星砂'])
}
function quotePack(i,count=1){
 const data=packInfo(i),card=i===6,p=S.port
 if(!data||!Number.isInteger(i)||![1,5,10].includes(count)||card&&(p.pass||count!==1))return
 const [price,name,goods]=data,bonus=!card&&!p.bought.includes(i),first=!p.value
 const loot=Object.fromEntries(Object.entries(goods).map(([k,v])=>[k,v*count]))
 if(bonus)loot.gem+=goods.gem
 if(first)combine(loot,{choice:1,tickets:10})
 return {loot,first,bonus,value:price*count,name,count}
}
function packItem(k){
 if(currency.icon(k))return currency.icon(k)
 if(k.startsWith('nx'))return goodsPic(+k.slice(2))
 const iconId={gem:11,gold:5,shards:7,stone:6,seal:13,tickets:8,bells:8,choice:15,pearl:10,crystal:10,sand0:12,sand1:12,sand2:12,sand3:12}[k]
 return treasureIcon(iconId??15)
}
function provisionCatalog(){
 const [,ids]=packSections[supplyGroup]
 return `<div class=packBoard><div class=supplyTabs>${packSections.map(([t],i)=>uiCmd('shopFilter:'+i,t,i===supplyGroup?'on':'')).join('')}</div>
 <div class=supplyHint><strong>${packSections[supplyGroup][0]}礼包</strong><small>首份星晶翻倍 · 可重复领取</small></div>
 <div class=goodsGrid>${ids.map(i=>{
  const [price,name,goods]=packInfo(i),newOne=!S.port.bought.includes(i)
  let desc=Object.entries(goods).filter(([k])=>k!=='gem').slice(0,3).map(([k,v])=>`<span>${itemName(k)} ×${fmt(v)}</span>`).join('')
  if(i===8)desc='<span>四系星砂 各 120</span><span>金币 ×120,000</span>'
  if(i===18||i===20)desc='<span>12 种'+(i===18?'材料 各 36':'药剂及点心 各 8')+'</span>'
  if(i===12)desc='<span>进阶石、潮晶、星尘</span><span>金币、本体自选箱</span>'
  return `<button class="giftBox grade${i%3}" data-go="ui:shopOffer:${i}" aria-label="${name} · 查看内容">
  ${newOne?'<em>星晶双倍</em>':''}<div class=packOrb>${i<6?currency.icon('gem'):treasureIcon(packBadge[i])}</div><strong>${name}</strong>
  <div class=packItems><span>星晶 ×${fmt(goods.gem*(newOne?2:1))}</span>${desc}</div>
  <div class=offerCost>模拟 ¥${price}<b>领取 ›</b></div></button>`
 }).join('')}</div></div>`
}
function packOrderBody(){
 const i=selectedPack,proposal=quotePack(i,packAmount)
 if(!proposal)return ''
 const {value,first,bonus,loot,name}=proposal
 const status=lastDelivery?'已领取 ×'+lastDelivery.count+'　·　物品已入账':first?'首次加赠自选箱 ×1 和唤星券 ×10':bonus?'本档第一份星晶双倍':'可重复领取'
 const details=Object.entries(loot).map(([k,v])=>`<div class=parcel>
 ${packItem(k)}<div><strong>${itemName(k)}</strong><small>持有 ${fmt(cargoValue(k)||0)}</small></div><b>+${fmt(v)}</b></div>`).join('')
 return `<div class="uiSheet orderSheet"><div class=uiTitle><div><small>星灯宝库　/　模拟内购</small><strong>${name}</strong></div>${uiKey('dismiss','关闭','close')}</div>
 <div class=orderHero>${treasureIcon(packBadge[i])}<div><strong>免费模拟 · 实际扣款 ¥0</strong>
 <small role=status>${status}</small></div></div>
 <div class=orderAmount><b>${lastDelivery?'再次领取':'领取数量'}</b>${[1,5,10].map(n=>uiCmd('shopAmount:'+n,'×'+n,n===packAmount?'chosen':'')).join('')}</div>
 <div class=parcelList>${details}</div>
 <div class=orderSum><span>模拟累充　¥${fmt(S.port.value)} → ¥${fmt(S.port.value+value)}</span><b>VIP ${vip()}</b></div>
 <div class=hostFoot>${uiCmd('dismiss',lastDelivery?'完成':'返回','quietBtn')}${uiCmd('shopBuy:'+i,'免费领取 ×'+packAmount+'　·　模拟 ¥'+fmt(value),'lightBtn')}</div>
 </div>`
}
function provisionRoute(cmd,x){
 let n=Number(x)
 if(cmd==='shopFilter'&&packSections[n]){
  supplyGroup=n
  const wrap=game.querySelector('.packBoard')
  wrap.outerHTML=provisionCatalog()
  uiMotion(game.querySelector('.goodsGrid'),[{opacity:.3,translate:'0 2cqw'},{opacity:1,translate:'0'}])
  return
 }
 if(cmd==='shopOffer'||cmd==='shopQuick'){
  selectedPack=cmd==='shopOffer'?n:supplyLinks[x]
  if(selectedPack===6||!quotePack(selectedPack)||game.querySelector('.uiLayer'))return
  packAmount=1;lastDelivery=null
  const box=layerOpen('shopLayer',packInfo(selectedPack)[1],packOrderBody())
  box._done=()=>{
   if(!lastDelivery)return
   const store=game.querySelector('#cover:not([hidden]) .store')
   if(store){
    const pos=store.scrollTop
    shop(0);game.querySelector('.store').scrollTop=pos
   }else if(game.querySelector('#cover:not([hidden]) .orbitView')){
    studio.notice=lastDelivery.name+' 已到账'
    orbitPaint('supply')
   }
  }
  return
 }
 let box=game.querySelector('.shopLayer')
 if(!box)return
 if(cmd==='shopAmount'&&[1,5,10].includes(n))packAmount=n
 else if(cmd==='shopBuy'&&n===selectedPack){
  lastDelivery=buyPack(n,packAmount)
  if(!lastDelivery)return
  saveTown();chime()
 }else return
 const tpl=document.createElement('template')
 tpl.innerHTML=packOrderBody()
 patchGrowth(box.firstElementChild,tpl.content.firstElementChild)
 if(cmd==='shopBuy'){
  glowBurst(box.querySelector('.orderHero .treasureIcon'),true)
  uiMotion(box.querySelector('.orderHero'),[{filter:'brightness(1.6)'},{filter:'brightness(1)'}],410)
 }
}

