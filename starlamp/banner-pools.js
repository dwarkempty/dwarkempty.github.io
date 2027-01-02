// Permanent banner ids. Slot 1 inherits the former Iris limited counter.
const bannerText=['群星同行','星环织梦','灯火归航','黑日临界']
const poolNames=bannerText
const poolFocus=b=>featured[b]
function initEdition(s){
 s.pity=featured.map((_,i)=>Math.min(79,Math.max(0,Math.trunc(s.pity?.[i])||0)))
 s.guaranteed=featured.map((_,i)=>!!i&&s.guaranteed?.[i]===true)
 s.luck=featured.map((_,i)=>Math.min(9,Math.max(0,Math.trunc(s.luck?.[i])||0)))
 if(!poolOrder.includes(s.banner))s.banner=0
 if(!s.harborBalance){
  s.harborBalance=1
  // The legacy fields are archival only. No old equipment, currency or investment is consumed.
  s.heroes.forEach(h=>{if(h?.path)h.trialWins??=h.path.trial||0})
 }
}
const poolLine=j=>quality[j]!=='UR'?quality[j]:limitedPool(j)?'限定 UR':'常驻 UR'
function guaranteeBar(b=S.banner){
 const progress=S.pity[b],locked=b&&S.guaranteed[b],left=80-progress
 return `<section class="pityTrack ${locked?'assured':''}">
 <div><span>UR <b>${progress}</b> / 80 · 下抽 ${nextUR(progress)}%</span><strong>${left===1?'下一抽必出 UR':'至多 '+left+' 抽'}</strong></div>
 <div class=pityRail><i style="width:${progress*100/80}%"></i></div>
 <div class=pityRule><span>${locked?'✦ 下次 UR 必得'+shortHero(featured[b]):b?'限定占 UR 的 75%':'六位常驻 UR 等概率'}</span><small>${S.luck[b]===9?'下一抽至少 SSR':'SSR 及以上 ≤ '+(10-S.luck[b])+' 抽'}</small></div>
 </section>`
}
function summon(){
 const b=S.banner,id=poolFocus(b)
 render('唤星塔',`<div class="tabs summonTabs">${poolOrder.map(k=>`<button data-go="池${k}" aria-pressed="${k===b}" class="${k===b?'selected':''}">${bannerText[k]}<small>${S.guaranteed[k]?'已锁定':k?['','希罗','守钟人','阿特亚'][k]+' · 限定':'常驻六人'}</small></button>`).join('')}</div>
 <section class="gachaArt theme${b}" style="${crewArt(id)}">
 <button data-go="预${id}" class=featuredHero aria-label="查看${names[id]}详情"><span class=skyRing></span><span class=starDust></span>
 <span class=gachaTitle><small>${poolLine(id)}　/　${bannerText[b]}</small><strong>${names[id]}</strong><span>${jobs[id]}　›</span></span></button>
 <button class=showReel data-go=映灯>▷ 演出预览</button></section>
 ${b===1?`<div class="callRow holidayCall"><span>希罗 · 新时装</span>${back('衣装34','天使休假日　›')}</div>`:b===2?`<div class=callRow><span>灯券 × ${currency.count('bells')}</span>${back('衣装','月下圣咏')}${back('试映','专属演出')}</div>`:''}
 ${guaranteeBar(b)}
 <div class=pay49><button data-go=切换唤星支付 aria-pressed="${!S.glowOnly}">${S.glowOnly?'◇ 仅用星芒':'◆ 优先用券'}</button><button data-go=星芒兑换>${currency.icon('glow')} 星芒兑换 ＋</button></div>
 ${buttons()}
 <div class=callRow><b>常驻 UR</b>${back('概率','概率与保底')}</div>
 <div class=urLine>${standardUR.map(j=>`<button aria-label="${names[j]}" data-go=预${j}>${face(j)}<small>${shortHero(j)}</small></button>`).join('')}</div>
 <div class=shortcuts>${back('材料','星砂兑换')}${back('星灯宝库','免费礼包')}</div>`,'关','pool pool21')
}
function odds(){
 const b=S.banner,locked=b&&S.guaranteed[b]
 const row=(grade,ids,prob)=>`<article><b>${grade}　${prob}%</b><p>${ids.map(j=>names[j]).join('、')}</p></article>`
 render('唤星说明',`<h3>${bannerText[b]} · 基础概率</h3>
 <p>本池下一抽为第 ${S.pity[b]+1} 抽，UR 概率 <b>${nextUR(S.pity[b])}%</b>。</p>
 <p>前 64 抽基础概率为 SR 90%、SSR 8%、UR 2%。第 65 抽起，UR 概率每抽提高 3 个百分点。第 65 抽 5%，第 66 抽 8%，第 79 抽 47%，第 80 抽必出。增加的概率从 SR 中扣除，抽到 UR 后重置。下列为基础概率。</p>
 ${b?row('当期限定 UR',[featured[b]],1.5):''}${row('常驻 UR',standardUR,b?0.5:2)}
 ${row('SSR',crewByGrade('SSR'),8)}${row('SR',crewByGrade('SR'),90)}
 <p>每档内等概率。四个卡池各自累计，单抽与十连共用本池进度。切换卡池、退出游戏均保留进度。</p>
 <p>连续 9 抽未获 SSR 或 UR，下次至少 SSR。若原结果是 SR 则提升为 SSR。连续 79 抽未获 UR，第 80 抽必得 UR。任意 UR 重置两个计数，SSR 只重置十抽计数。</p>
 ${b?`<p>本池抽到 UR 时，75% 是${names[featured[b]]}，25% 是常驻 UR。若获得常驻 UR，本池下次 UR 必得当期限定。获得限定后恢复 75%。第 80 抽同样遵守此规则。${locked?'当前已锁定当期限定。':''}</p>`:''}
 <p>重复旅伴获得同名本体。每抽另赠 2 份同系星砂与 2 份星尘。灯券仅用于守钟人池。优先用券时先扣灯券，再扣唤星券，每缺1张补160星芒。仅用星芒时单抽160，十连1600。星晶不会自动扣除。</p>
 ${act('返回唤星塔','唤星塔')}`,'唤星塔')
}

// Baselines belong to the stage, never to the currently equipped party.
const battleCurves={
 story:[[1,2950],[3,4300],[6,6500],[12,9250],[18,12200],[38,18500],[78,30500],[118,41700],[158,55500],[198,73800],[238,90900],[258,105000]],
 tower:[[1,2900],[10,7600],[30,14500],[80,32000],[130,53300],[170,82700],[200,111000]],
 tide:[[1,3450],[5,5800],[15,18800],[30,39500],[40,61400],[50,86500]],
 night:[[1,3200],[12,8200],[24,14800],[48,34100],[72,55800],[96,91800]],
 sea:[[1,3200],[10,6200],[40,11700],[120,29100],[180,46500],[240,67800],[300,91400],[360,129000]]
}
function battleBudget(mode,n){
 const curve=battleCurves[mode]
 if(!curve)return 0
 let idx=1
 while(idx<curve.length-1&&n>curve[idx][0])idx++
 const [a,x]=curve[idx-1],[b,y]=curve[idx]
 return Math.round(x+(y-x)*Math.min(1,Math.max(0,(n-a)/(b-a))))
}

function tuneFoes(foes,mode,n){
 const end={story:storyMax,tower:floorCap,tide:tideCap,sea:oceanTotal,night:96,hunt:96}[mode]
 const t=Math.min(1,n/end),v=t*t
 for(const u of foes){
  u.hp=Math.round(u.hp*(38+106*t+50*v)*(u.chief?1+.42*t:1)*(1+v*(mode==='sea'?2.7:mode==='hunt'?1.1:.82)))
  u.atk=Math.round(u.atk*(27+39*t)*(1-.22*v))
  if(u.chief&&t>=.35){u.breakwater=true;u.resist+=15}
  u.def=Math.round(u.def*(10+15*t)*(1+.15*v))
  u.anti+=Math.round(24*t)
  u.speed+=Math.round((mode==='story'?5:15)*t)
  u.hit+=Math.round(9*t);u.speed+=Math.round(23*t);u.critDmg+=Math.round(30*t)
 }
 return foes
}
