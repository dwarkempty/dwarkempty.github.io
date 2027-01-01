// Forge, tune and transfer in place. Only an explicit decision commits an affix.
const markModes=['强化','词条调谐','套装与主属性','交换']
const markBonuses=[['攻击 +10%','暴击 +12%'],['生命 +12%','治疗 +18%'],['速度 +8','效果抵抗 +20%'],['防御 +14%','护盾 +18%']]
const markTypeColors=['#ffcf72','#63e5d8','#99c7ff','#d4b1ff']
const markKey=k=>orbitKeys[k].replace('%','比例')
const markPool=(m,idx)=>Array.from({length:12},(_,k)=>k).filter(k=>k!==m.main&&!m.sub.some(([key],i)=>key===k&&i!==idx))
const markFlat=k=>k<3||k===6
const subValue=([k,t])=>Math.max(1,Math.round(orbitMax[k]*(7+t)/100))+(markFlat(k)?'':'%')
const markMain=m=>m?orbitKeys[m.main].replace('%','')+' +'+Math.round(orbitMax[m.main]*(.2+.8*m.lv/25))+(markFlat(m.main)?'':'%'):'空位'
const markTitle=(m,i)=>m?orbitSets[m.set]+' · '+orbitSlots[i]+'　+'+m.lv:'未装备'
let studio
function resetStudio(mode=0){
 studio={mode,index:0,wish:-1,grade:5,notice:'',hint:'',latest:null,spent:0}
}
resetStudio()
function markSelection(){
 const m=orb(current).marks[orbitPick]
 if(m?.pending){
  const p=m.pending
  studio.index=p.index
  studio.wish=p.wish??-1;studio.grade=p.grade??5
 }else{
  studio.index=Math.min(studio.index,Math.max(0,(m?.sub.length||1)-1))
  if(!m||!markPool(m,studio.index).includes(studio.wish))studio.wish=-1
 }
}
function offers(p){
 return p?(p.options||[p.value]):[]
}
function rollSeries(j,i,k,count,wish=-1,grade=5,random=Math.random){
 const m=S.heroes[j]?.orbit?.marks?.[i]
 if(!S.heroes[j]?.own||!m||!Number.isInteger(k)||!m.sub[k]||![1,5,10,30].includes(count))return false
 if(m.pending&&m.pending.index!==k)return false
 if(!Number.isInteger(grade)||grade<1||grade>8||(wish!==-1&&!markPool(m,k).includes(wish)))return false
 const price=orbitQuote(j,'roll',i)?.shards,limit=Math.min(count,Math.floor(S.shards/price))
 if(!(limit>0))return false
 const choices=new Map(offers(m.pending).map(v=>[v[0],v]))
 // Stop as soon as a specified match appears. Keep the highest tier of each type.
 let seen=0,last,winner=m.pending?.value,matched=false
 const weight=v=>v[1]+(v[0]===wish?10:0)
 if(wish!==-1&&choices.get(wish)?.[1]>=grade&&count>1)return false
 for(let n=0;n<limit;n++){
  const pick=orbitRoll(m,random,k)
  seen++;last=pick
  if(!choices.has(pick[0])||choices.get(pick[0])[1]<pick[1])choices.set(pick[0],pick)
  if(!winner||weight(pick)>weight(winner))winner=pick
  if(pick[0]===wish&&pick[1]>=grade){matched=true;break}
 }
 if(wish!==-1&&choices.has(wish))winner=choices.get(wish)
 if(count===1&&wish===-1)winner=choices.get(last[0])
 const pricePaid=seen*price
 S.shards-=pricePaid
 m.pending={index:k,options:[...choices.values()],value:winner,wish,grade,draws:(m.pending?.draws??(m.pending?1:0))+seen}
 return {last,seen,matched,pricePaid}
}
function enhancePrice(m){
 let sum=0
 if(m&&!m.pending)for(let v=m.lv;v<25;v+=5)sum+=500+100*v
 return sum
}
function strengthenAll(j,i){
 const m=orb(j).marks[i],need=enhancePrice(m)
 if(!S.heroes[j].own||!need||S.gold<need)return false
 while(m.lv<25)if(!orbitAct(j,'enhance',i,0))return false
 return true
}
// Reconcile only changed nodes. In particular the scroll containers, action targets,
// focused selects and preview layer stay mounted during a series of mutations.
function patchGrowth(node,newer){
 if(node.nodeType!==newer.nodeType||node.nodeName!==newer.nodeName||node.nodeType===1&&node.dataset.part!==newer.dataset.part){
  node.replaceWith(newer);return
 }
 if(node.nodeType===3){if(node.data!==newer.data)node.data=newer.data;return}
 if(node.nodeType!==1||node.isEqualNode(newer))return
 const selected=node.tagName==='SELECT'?newer.value:null
 for(const attr of [...node.attributes])if(!newer.hasAttribute(attr.name))node.removeAttribute(attr.name)
 for(const {name,value} of newer.attributes)if(node.getAttribute(name)!==value)node.setAttribute(name,value)
 const a=[...node.childNodes],b=[...newer.childNodes]
 for(let i=0;i<b.length;i++)if(a[i])patchGrowth(a[i],b[i]);else node.append(b[i])
 for(let i=b.length;i<a.length;i++)a[i].remove()
 if(selected!==null&&node.value!==selected)node.value=selected
}
function routeGrowth(op,i,k){
 const j=current
 if(op==='tab'){
  if(orbitTab===i&&game.querySelector('.orbitView')){
   const target=game.querySelector('.obSheet');target.scrollTo({top:0,behavior:reducedUI()?'instant':'smooth'})
   return
  }
  return openOrbit(i)
 }
 if(op==='pick'){
  orbitPick=i;orbitMore=false
  if(orbitTab===4){resetStudio(studio.mode);markSelection()}
  return orbitPaint('pick')
 }
 if(op==='more'){
  if(orbitTab===4)return studioRoute('mode',studio.mode===1?'0':'1')
  orbitMore=!orbitMore;return orbitPaint('more')
 }
 if(op==='hero'){
  const ids=sorted(true)
  current=ids[(ids.indexOf(j)+i+ids.length)%ids.length]
  if(orbitTab===4){resetStudio(studio.mode);markSelection()}
  return orbitPaint('hero')
 }
 if(op==='stance'){S.heroes[j].style=i;saveTown();return orbitPaint('edit')}
 const was=heroSheet(j)
 let ok
 if(op==='max')ok=strengthenAll(j,i)
 else if(op==='roll')return studioRoute('spin','1')
 else ok=orbitAct(j,op,i,k)
 if(!ok)return msg('材料不足或条件未满足')
 if(op==='rank')orbitPick=orb(j).rank-1
 let text={craft:'星痕已装备',enhance:'强化成功',set:'已转换为'+orbitSets[k]+'套装',tune:'主属性已更换',use:'已采用候选词条',keep:'已保留原词条',max:'强化至 +25',move:'已与'+shortHero(k)+'交换',swap:'已与'+shortHero(k)+'交换',rank:'点亮「'+travellerData[j].tracks[orbitPick]?.[0]+'」',gate:'突破成功',skill:'技能提升',weapon:'星器强化',refine:'精炼成功',lv:'等级提升',batch:'等级提升'}[op]||'已保存'
 if(['use','keep','move','craft','tune','set','enhance','max'].includes(op)){
  let index=studio.index
  resetStudio(studio.mode);studio.index=index;markSelection()
 }
 studio.notice=text
 saveTown();orbitPaint('edit')
 growthFeedback(was,op)
 const target=game.querySelector('.markSlot.active,.obMap .focus,.obWeapon,.obName .crewBadge')
 if(!['move','swap','keep'].includes(op))glowBurst(target,['gate','rank','max'].includes(op))
 if(orbitTab===4){harborSound.cue(op==='keep'?'select':'forge')}
 else msg(studio.notice)
}
function studioRoute(cmd,x,y){
 const i=orbitPick,j=current,m=orb(j).marks[i],n=Number(x)
 switch(cmd){
 case 'choose':return openCopyFor(j)
 case 'claimCopy':
  if(j===n&&S.port.choice&&orb(j).rank<6&&pickCopy(j)){saveTown();finishLayer();orbitPaint('edit');msg('同名本体 +1　'+houses[element[j]]+'星砂 +20')}
  return
 case 'mode':
  resetStudio(n);markSelection()
  return orbitPaint('mode')
 case 'affix':
  if(!m?.sub[n]||m.pending&&m.pending.index!==n)return
  resetStudio(1);studio.index=n;markSelection()
  return orbitPaint('edit')
 case 'spin':{
  if(!m)return
  const result=rollSeries(j,i,studio.index,n,studio.wish,studio.grade)
  if(!result)return msg(S.shards<2?'星尘不足':'请先处理已有候选')
  studio.latest=result.last
  studio.spent+=result.pricePaid
  studio.notice=(result.matched?'命中目标 · ':'')+result.seen+' 次调谐　−'+result.pricePaid+' 星尘'
  saveTown();orbitPaint('roll')
  harborSound.cue(result.matched?'bell':'forge')
  glowBurst(game.querySelector('.candidate .tierPips'),result.matched)
  return
 }
 case 'offer':
  if(!m?.pending||!offers(m.pending)[n])return
  m.pending.value=offers(m.pending)[n];studio.notice='已选中候选，采用后生效'
  saveTown();return orbitPaint('edit')
 case 'options':return showOffers()
 case 'take':
  finishLayer();return studioRoute('offer',x)
 case 'max':return routeGrowth('max',i,0)
 case 'mark':resetStudio(n);markSelection();return orbitPaint('mode')
 }
}
function chooseGoal(e){
 const m=orb(current).marks[orbitPick]
 if(!e.target.matches('.goalPick select')||!m)return
 const n=Number(e.target.value),wish=e.target.name==='wish'
 if(wish&&n!==-1&&!markPool(m,studio.index).includes(n))return
 if(wish)studio.wish=n;else studio.grade=n
 let p=m.pending
 if(p){
  p.wish=studio.wish;p.grade=studio.grade
  const best=offers(p).find(v=>v[0]===p.wish)
  if(best)p.value=best
  saveTown()
 }
 studio.notice=''
 orbitPaint('edit')
}
function showOffers(){
 const m=orb(current).marks[orbitPick],p=m?.pending
 if(!p)return
 layerOpen('offerLayer','调谐候选',`<div class="uiSheet offerSheet"><div class=uiTitle><div><small>${p.draws||1} 次调谐 · 同类保留最高档</small><strong>挑选候选词条</strong></div>${uiKey('dismiss','关闭','close')}</div>
 <div class=offerList>${offers(p).map((v,i)=>uiCmd('take:'+i,statRow(v)+(v[0]===p.value[0]?uiIcon('check'):uiIcon('next')),v[0]===p.value[0]?'active':'')).join('')}</div></div>`)
}
function statRow(v){
 return `<strong>${markKey(v[0])}</strong><b>+${subValue(v)}</b>${tierPips(v[1])}`
}
function tierPips(t){
 return `<span class=tierPips style="--pc:${t*12.5}%;--level:${t===8?'#ffd481':t>=6?'#9aebdd':'#9abaf7'}"><i></i>${t}档</span>`
}


function studioSlots(j){
 const o=orb(j)
 return `<div class=markSlots>${o.marks.map((m,i)=>`<button class="markSlot ${i===orbitPick?'active':''}" data-go="orb:pick:${i}" aria-pressed="${i===orbitPick}" style="--set:${m?markTypeColors[m.set]:'#92abcb'}">${treasureIcon(i)}<span>${orbitSlots[i]} <b>${m?'+'+m.lv:'未装'}</b></span>${m?.pending?'<i class=waiting></i>':''}</button>`).join('')}</div>`
}
function studioHead(j,i){
 const m=orb(j).marks[i]
 return `<div class=markSummary><strong>${m?markTitle(m,i):orbitSlots[i]+' · 未装备'}</strong><b>${m?markMain(m):'可打造或交换'}</b></div>
 <div class=markTabs>${markModes.map((t,k)=>`<button class="${studio.mode===k?'active':''}" aria-pressed="${studio.mode===k}" data-go="ui:mode:${k}">${t}${k===1&&m?.pending?'<i class=waiting></i>':''}</button>`).join('')}</div>`
}
function setCards(m,i,counts){
 return `<div class=setCards>${orbitSets.map((s,k)=>{
  const q=counts[k],chosen=m?.set===k
  return orbitBtn((m?'set':'craft')+':'+i+':'+k,`
   <span><strong>${s}</strong><em>${q} 件</em></span>
   <small class="${q>=2?'met':''}">2 件　${markBonuses[k][0]}</small>
   <small class="${q>=4?'met':''}">4 件　${markBonuses[k][1]}</small>
   <b>${chosen?'当前套装':(m?'转换':'打造')+' · 600 金币'}</b>`,chosen?'selected':'',chosen||S.gold<600||!!m?.pending)
 }).join('')}</div>`
}
function markStats(m,select=false){
 return `<div class=subStats>${m.sub.map((v,k)=>select?`<button data-go="ui:affix:${k}" aria-pressed="${k===studio.index}" class="${k===studio.index?'chosen':''}" ${m.pending&&k!==studio.index?'disabled':''}><i>${k+1}</i>${statRow(v)}</button>`:`<div><i>${k+1}</i>${statRow(v)}</div>`).join('')}</div>`
}
function studioUpgrade(m,i,counts){
 const max=enhancePrice(m)
 return `<div class=setStrip><b>${orbitSets[m.set]}　${counts[m.set]} 件</b>${markBonuses[m.set].map((s,n)=>`<span class="${counts[m.set]>=2+2*n?'met':''}">${2+n*2}件 · ${s}</span>`).join('')}</div>
 <div class=markLabel>副词条 <small>${m.sub.length} / 5　每 5 级解锁一条</small></div>
 ${markStats(m)}
 ${m.lv<25?`<div class=lockedRows>${Array.from({length:5-m.sub.length},(_,k)=>`<span>◇　+${m.lv+(k+1)*5} 解锁</span>`).join('')}</div>`:''}
 <div class="obRow growMark">
 ${m.pending?uiCmd('mode:1','查看待选词条','obGold'):m.lv===25?uiCmd('mode:1',uiIcon('tune')+' 开始调谐','obGold'):
 orbitPay('enhance','强化至 +'+(m.lv+5),i)+(m.lv<20?uiCmd('max','一键 +25<small>'+fmt(max)+' 金币</small>','obGhost',S.gold<max):'')}
 </div>`
}
function studioTune(m,i){
 const p=m.pending,idx=studio.index,vals=offers(p),hasTarget=studio.wish>=0
 const reached=hasTarget&&vals.some(([k,t])=>k===studio.wish&&t>=studio.grade)
 const goalKeys=markPool(m,idx),selected=(n,k)=>n===k?'selected':''
 if(!m.sub.length)return `<div class=studioEmpty>${treasureIcon(i)}<b>先开启第一条副词条</b><small>强化至 +5 后，就可以选择调谐目标了。</small><div class=obRow>${orbitPay('enhance','强化至 +5',i)}</div></div>`
 return `<div class=rollBody><div class=markLabel>选择要替换的词条<small>${p?'采用或保留后可换行':'每次消耗 2 星尘'}</small></div>
 ${markStats(m,true)}
 </div><div class=rollActions><div class=goalPick><span>目标</span><select name=wish aria-label="目标词条"><option value="-1">不限类型</option>${goalKeys.map(k=>`<option value="${k}" ${selected(k,studio.wish)}>${markKey(k)}</option>`).join('')}</select>
 <select name=grade aria-label="最低档位" ${hasTarget?'':'disabled'}>${Array.from({length:8},(_,k)=>`<option value="${k+1}" ${selected(k+1,studio.grade)}>至少 ${k+1} 档</option>`).join('')}</select></div>
 <div class="candidate ${reached?'matched':''}"><div class=markLabel><span>${p?reached?'✦ 已达目标':'候选词条':'保留原值，手动采用'}</span>
 ${p?uiCmd('options','全部候选 '+vals.length+' ›','optionCount'):'<small>同类保留最高档</small>'}</div>
 <div class=pickValue>${p?statRow(p.value):`<small>${hasTarget?'达到目标即停，按实际次数扣费':'选定类型和最低档位，命中时自动停止'}</small>`}</div></div>
 <div class=obRow>${[1,5,10,30].map(n=>{
 const cap=Math.min(n,Math.floor(S.shards/2))
 return uiCmd('spin:'+n,(n===1?(p?'再抽一次':'调谐一次'):n+' 次')+'<small>'+(n===1?'2 星尘':'≤ '+n*2+' 星尘')+'</small>',n===1?'obGold':'',cap<1||n>1&&(reached||cap!==n))
 }).join('')}</div>
 <div class=obRow>${orbitBtn('keep:'+i,'保留原值','',!p)}${orbitBtn('use:'+i,'采用候选','obGold',!p)}</div></div>`
}
function studioChange(m,i,counts){
 const blocked=!!m.pending
 return `${blocked?uiCmd('mode:1','先处理待选词条，再转换套装或更换主属性 ›','reviewPending'):''}
 <div class=markLabel>主属性 <small>${orbitMain[i].length>1?'每次 3 星尘 · 与副词条互斥':'此部位主属性固定'}</small></div>
 <div class=mainPick>${orbitMain[i].map(k=>{
 const clash=m.sub.some(v=>v[0]===k)
 return orbitBtn('tune:'+i+':'+k,markKey(k)+(clash?' · 已有':''),k===m.main?'selected':'',blocked||k===m.main||clash||S.shards<3)
 }).join('')}</div>
 <div class=markLabel>更换套装 <small>保留等级、主属性和副词条</small></div>${setCards(m,i,counts)}`
}
function studioMove(j,i,m){
 let ids=sorted(true).filter(id=>id!==j)
 return `<div class=markLabel>同部位交换 <small>含强化进度和待选词条</small></div>
 <div class=moveList>${ids.map(k=>{
 const t=orb(k).marks[i]
 return `<div class=swapRow>${face(k)}<div><strong>${shortHero(k)}</strong>　<span>${t?markTitle(t,i):'空位'}</span>
 <small>${t?markMain(t)+(t.pending?' · 有待选':''):m?'可移交当前星痕':'双方均未装备'}</small>
 ${t?.sub?.length?`<small>${t.sub.map(v=>markKey(v[0])+' '+v[1]+'档').join(' · ')}</small>`:''}</div>
 ${orbitBtn('move:'+i+':'+k,uiIcon('swap')+(m&&t?'互换':t?'取回':'移交'),'',!m&&!t)}</div>`
 }).join('')||'<p>暂时没有其他已结识旅伴。</p>'}</div>`
}
function orbitMark(j,i){
 const m=orb(j).marks[i],{counts}=orbBonus(j)
 let content
 if(studio.mode===3)content=studioMove(j,i,m)
 else if(!m)content=`<div class=markLabel>选择套装 <small>打造后自动装备 · 600 金币</small></div>${setCards(m,i,counts)}`
 else if(studio.mode===1)content=studioTune(m,i)
 else if(studio.mode===2)content=studioChange(m,i,counts)
 else content=studioUpgrade(m,i,counts)
 return `<div class=markScroll data-part="slot-${i}-${studio.mode}">${content}</div>
 <div class=markWallet><span>${currency.icon('gold')}${currency.count('gold')} 金币</span><span>${currency.icon('shards')}${currency.count('shards')} 星尘</span>${uiCmd('shopQuick:mark','补给 +')}</div>
 <div class=markNotice role=status>${studio.notice||(studio.mode===1?'可连续调谐，候选会自动保存。':'强化与交换即时保存')}</div>`
}


const growthLabels=['属性成长','技能升级','星轨点亮','星器精炼','星痕工坊']
function growthHeader(j,tab){
 return `<header class=obBar><button data-go="${sourceView}" aria-label="返回">${uiIcon('back')}</button>
 <span>${dresses[j]?dresses[j].owner:houses[element[j]]+'　<i>✦</i>　'+growthLabels[tab]}</span>
 ${dresses[j]?'<button data-go='+ (j===34?'衣装34':'衣装')+' class=dressTab>时装</button>':''}${uiCmd('view',uiIcon('art')+'立绘预览','openView')}
 <button data-go=关 aria-label="关闭">${uiIcon('close')}</button></header>`
}
function growthName(j){
 const title=[0,XIA].includes(j)?'夏音璃 · '+shortHero(j):shortHero(j)
 return `<div class=obName>${orbitBtn('hero:-1',uiIcon('back'))}
 <div class=crewBadge>${sprite(j>=18?j+20:heroIcon(j))}<div><strong>${title}</strong>
 <small><b>${poolLine(j)}</b>　${kits[heroIcon(j)][1]}　<em>Lv.${S.heroes[j].level}</em></small></div></div>
 ${orbitBtn('hero:1',uiIcon('next'))}</div>`
}
function growthStage(j,tab){
 if(tab===0&&inDress(j)){const d=dresses[j];return `<button class=costumeStage data-go=时装全图><img src="${localAsset(d.id+"-wide.webp")}" alt="${d.name}"><small>${d.title}</small><b>${d.name}</b><span>${uiIcon("expand")} 横屏欣赏</span></button>`}
 if(tab===0)return `<button class=artHotspot data-go="ui:view" aria-label="查看完整立绘"></button>`
 if(tab===4)return studioSlots(j)+studioHead(j,orbitPick)
 if(tab===3){
  const id=orb(j).owner
  return `<div class=obWeapon><i class=weaponHalo></i><div class=weaponDisc>${orbitEmblem(id)}</div>
  <small>✦　${shortHero(id)}　✦</small></div>`
 }
 return orbitMap(j)
}
function orbitPaint(reason='edit'){
 const j=current,tab=orbitTab,i=orbitPick
 const c=document.querySelector('#cover');c.hidden=false
 const template=document.createElement('template')
 template.innerHTML=`<section class="orbitView ob${tab}" data-mode="${studio.mode}" data-part="growth-${tab}" role=dialog aria-label="旅伴养成" style="--accent:${tints[element[j]]}">
 <div class="obArt ${inDress(j)?'inHymn '+dresses[j].id:''}">${inDress(j)?'<span class=hymnBackdrop></span>':poster(j)}</div>
 ${growthHeader(j,tab)}
 ${growthName(j)}
 <div class=obStage>${growthStage(j,tab)}</div>
 <section class=obSheet>${[orbitInfo,orbitSkill,orbitTrackPage,orbitWeapon,orbitMark][tab](j,i)}
 ${tab===4?'':`<div class=extraLine>${uiCmd('shopQuick:'+['level','skill','rank','weapon'][tab],uiIcon('present')+'材料补给 ›')}</div>`}
 </section>
 <div class=obNav>${orbitTabs.map((t,k)=>`<button aria-pressed="${k===tab}" class="${k===tab?'on':''}" data-go="orb:tab:${k}">${orbitGlyph([3,1,4,0,5][k])}${t}</button>`).join('')}</div></section>`
 const old=c.querySelector('.orbitView'),fresh=template.content.firstElementChild
 if(old&&old.dataset.part===fresh.dataset.part){
  patchGrowth(old,fresh)
 }else c.replaceChildren(fresh)
 const view=c.querySelector('.orbitView'),sheet=view.querySelector('.obSheet')
 view.onchange=chooseGoal
 const target=s=>view.querySelector(s)
 target('.obName button:first-child').setAttribute('aria-label','上一位旅伴')
 target('.obName button:last-child').setAttribute('aria-label','下一位旅伴')
 if(reason==='tab'||reason==='hero'){
  sheet.scrollTop=0
  uiMotion(target('.obArt .poster'),[{opacity:.15,scale:'1.038'},{opacity:1,scale:'1'}],400)
  uiMotion(target('.obName .crewBadge'),[{opacity:.2,translate:'3cqw 0'},{opacity:1,translate:'0'}],300)
  uiMotion(sheet,[{opacity:.25,translate:'0 2.6cqw'},{opacity:1,translate:'0 0'}],290)
  target('.markScroll')?.scrollTo(0,0)
 }else if(reason==='pick'||reason==='mode'){
  sheet.scrollTop=0
  uiMotion(target('.markScroll')||sheet,[{opacity:.55,translate:'0 1.5cqw'},{opacity:1,translate:'0'}])
  uiMotion(target('.obMap .focus>span'),[{filter:'brightness(1.6)'},{filter:'brightness(1)'}])
 }else if(reason==='roll'){
  uiMotion(target('.pickValue'),[{opacity:.2,transform:'translateY(-4px)'},{opacity:1,transform:'none'}],170)
  uiMotion(target('.markNotice'),[{opacity:.2},{opacity:1}],170)
 }else if(reason==='edit'){
  uiMotion(target('.crewBadge em'),[{color:'#fff3ac',textShadow:'0 0 10px #ffbe47'},{color:'#fff3bb'}],400)
 }
}


function openCopyFor(j){
 if(!S.port.choice||!S.heroes[j].own||orb(j).rank>=6)return
 layerOpen('chooseLayer','本体自选箱',`<div class="uiSheet">
 <div class=uiTitle><div><small>持有 ${S.port.choice} 个</small><strong>使用一个本体自选箱</strong></div>${uiKey('dismiss','关闭','close')}</div>
 <div class=orderHero>${face(j)}<div><strong>${names[j]}</strong><small>同名本体 ×1　${houses[element[j]]}星砂 ×20</small></div></div>
 <div class=hostFoot>${uiCmd('dismiss','取消','quietBtn')}${uiCmd('claimCopy:'+j,'兑换给当前旅伴','lightBtn')}</div></div>`)
}
function growthFeedback(before,op){
 if(reducedUI())return
 const after=heroSheet(current),root=game.querySelector('.orbitView')
 for(const row of root.querySelectorAll('[data-attr]')){
  const id=row.dataset.attr,delta=after[id]-before[id]
  if(delta<=0)continue
  const tag=document.createElement('span')
  tag.className='statGain';tag.textContent='+'+fmt(delta);tag.setAttribute('aria-hidden','true')
  row.append(tag)
  uiMotion(row,[{boxShadow:'inset 0 0 0 26px #74e7d030'},{boxShadow:'inset 0 0 0 0 #74e7d000'}],550)
  setTimeout(()=>tag.remove(),950)
 }
 if(['rank','skill','refine','gate','max'].includes(op)){
  let el=root.querySelector('.obMap .focus>span,.weaponDisc,.markSlot.active,.obName .crewBadge')
  uiMotion(el,[{filter:'brightness(.92)'},{filter:'brightness(1.65)',offset:.45},{filter:'brightness(1)'}],480)
  const path=root.querySelector('.obLines path')
  uiMotion(path,[{stroke:'#fff2ad',strokeWidth:1,strokeOpacity:1},{stroke:'#f2deac',strokeWidth:.4,strokeOpacity:.7}],550)
 }
}
function initGrowthSwipe(){
 let start=null,swallow=false
 game.addEventListener('pointerdown',e=>{
  start=null;swallow=false
  if(!e.isPrimary||!e.target.closest('.obName,.ob0 .obStage')||e.target.closest('.obName button'))return
  start=[e.clientX,e.clientY,e.pointerId]
 },{passive:true})
 game.addEventListener('pointercancel',()=>start=null)
 game.addEventListener('pointerup',e=>{
  if(!start||start[2]!==e.pointerId)return
  const dx=e.clientX-start[0],dy=e.clientY-start[1]
  start=null
  if(Math.abs(dx)>Math.max(38,game.clientWidth*.13)&&Math.abs(dx)>1.65*Math.abs(dy)){
   swallow=true
   go('orb:hero:'+(dx<0?1:-1))
   setTimeout(()=>swallow=false,350)
  }
 },{passive:true})
 game.addEventListener('click',e=>{if(swallow&&e.detail){e.stopImmediatePropagation();e.preventDefault();swallow=false}},true)
}

