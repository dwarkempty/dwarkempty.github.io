function initStars(){
 names.push('伊莉丝','米洛','桃酥','阿铁','小汐','芙铃','夜鸦','海伦','森叶')
 jobs.push('时弦射手','行商','烘焙师','侍从','水手','魔法师','斥候','祭司','德鲁伊')
 tales.push('若能把时间拨回初遇那天，我还是会为你拉开这张弓。')
 names[XIA]='夏音璃——守钟人';jobs[XIA]='守钟人';tales[XIA]='我把最后一盏灯留在了这里。你看，果然等到你了。'
 upgradeSave(S)
}
const shortHero=j=>j===0?'领航员':j===XIA?'守钟人':names[j]
let current=0,sourceView='旅伴',lastLoot=[],filter=0
const tagQ=j=>`<b class="badge ${band(j)}">${quality[j]}</b>`
function stars(s){
 return `<span class="stars tier${tier(s)}" aria-label="${s}星"><span>${'★'.repeat((s-1)%5+1)}</span> <b>${s}星</b></span>`
}
function card(j,cmd,banner='',d=0){
 let h=S.heroes[j],owned=h?h.own:S.hits[j-9]>0
 return `<button data-go="${cmd}" class="hc ${band(j)} ${owned?'':'off'}" style="--d:${d}ms">${face(j)}${tagQ(j)}<span class="cap">${banner||(!owned?'未结识':S.team.includes(j)?'上阵':h?'Lv.'+h.level:'已转化')}</span><strong>${[0,XIA].includes(j)?'夏音璃<br>'+shortHero(j):names[j]}</strong>${stars(h&&!banner?h.stars:startStar(j))}</button>`
}
function render(title,body,to='关',cls=''){
 page(title,body,to,'starpage '+cls)
 let view=document.querySelector('.starpage')
 view.querySelector('.wallet').insertAdjacentHTML('beforeend','<span>✦ 唤星券 '+S.tickets+'</span>')
}
function sorted(team){
 return quality.map((_,j)=>j).filter(j=>team?S.heroes[j]?.own:filter===0?!!S.heroes[j]:filter===1?S.team.includes(j):filter===2?S.heroes[j]&&!S.heroes[j].own:!S.heroes[j])
 .sort((a,b)=>Number(!!S.heroes[b]?.own)-Number(!!S.heroes[a]?.own)||(S.heroes[b]?.stars||startStar(b))-(S.heroes[a]?.stars||startStar(a))||quality[b].length-quality[a].length||a-b)
}
function collection(team){
 if(team)return openFleet()
 let list=sorted(team)
 render('旅伴名册',`<div class=row>已结识 ${S.heroes.filter(h=>h?.own).length}/${showIds.length} ${back('图谱','星阶')}${back('试炼入口','星镜试炼')}${back('编队','编队')}</div><div class=tabs>${['旅伴','上阵中','未结识','素材'].map((t,j)=>`<button class="${j===filter?'selected':''}" data-go=筛${j}>${t}</button>`).join('')}</div>${filter===3?'<p>R、SR 抽到时自动转化为同系星砂和星尘，不占队伍位置。</p>':''}`,'关','library')
 document.querySelector('.page').insertAdjacentHTML('beforeend',''+(team?'':'<button class=newMail data-go=星潮>✦　星潮来信 · 18 位新旅伴　›</button><button class=galleryLink data-go=画廊>✦　旅伴画廊　·　浏览全部立绘</button>')+'<div class=deck>'+list.map(j=>card(j,(team?'队':'档')+j)).join('')+'</div>'+(!list.length?'<p>所有旅伴均已结识。</p>':''))
}
const infoLine=(name,value,delta=0)=>`<div>${name}<strong>${value}</strong>${delta?'<em>+'+delta+'</em>':''}</div>`
const price=(need,have,what)=>need?`<span class="${need>have?'lack':''}">${what}<b>${have}/${need}</b></span>`:''
function detail(j,from){
 current=j;if(from)sourceView=from
 let h=S.heroes[j],e=element[j],s=h?.stars||startStar(j),a=h?stats(j):null,now=h?.own
 let body=`<div class="heroBanner ${band(j)}">${h?'<button class=fullpic data-go=赏图 aria-label="查看完整立绘">'+face(j)+'<span>查看立绘</span></button>':face(j)}<div>${tagQ(j)}<h2>${names[j]}</h2><div style="color:${tints[e]}">${houses[e]} · ${jobs[j]}</div>${stars(s)}</div></div>`
 if(!h){
  let amt=j>=13?3:1
  return render('素材图鉴',body+`<article>已召唤 ${S.hits[j-9]} 次<p>每次获得时自动转为 ${amt} 份${houses[e]}星砂和 ${amt} 份星尘，可用于主力旅伴升星。</p>现有${houses[e]}星砂 × ${S.sand[e]}</article>${act('查看材料','材料')}`,sourceView)
 }
 if(j===XIA)body+=bellTrait(now)
 if(!now&&j>=18)return render('旅伴档案',body+`<article>「${tales[j]}」<p>${kits[heroIcon(j)][0]} · ${kits[heroIcon(j)][2]}</p>仅通过星潮来信定向结识。首次邀请消耗 ${invitePrice(j)} 潮印。</article>${act('前往星潮来信','来信'+j)}`,sourceView)
 if(!now)return render('旅伴档案',body+`<article>「${tales[j]}」<p>天赋 · ${passive[j]}　${roles[growthType[j]]} +${a.pct}%</p>${quality[j]==='UR+'?'仅在对应限定唤星中出现。':'可通过常驻或限定唤星结识。'}</article>${act(quality[j]==='UR+'?'前往限定唤星':'前往唤星塔',j===XIA?'池2':j===8?'池1':'唤星塔')}`,sourceView)
 planEnd=0;slot=0;return academy(0)
}
function train(){
 let h=S.heroes[current],a=stats(current),cost=h.level*80
 if(!h.own||h.level>=trainCap(current))return
 if(S.gold<cost)return msg('金币不足，可领取巡游宝箱')
 S.gold-=cost;h.level++;refreshAcademy();msg('Lv.'+h.level+'　战力 +'+(stats(current).power-a.power))
}
function guideStars(to){
 render('星阶图谱',`<h3>卡面品质</h3><div class=grades>${[9,13,2,0,8].map((j,i)=>`<span>${tagQ(j)}<small>${['蓝 · 素材','紫 · 素材','金 · 4星','红 · 5星','彩 · 限定'][i]}</small></span>`).join('')}</div><h3>五颗星为一阶</h3>${rankNames.map((r,i)=>`<div class="bandrow tier${i}"><strong>${r}</strong> ${i*5+1}–${i*5+5} 星 ${stars((i+1)*5)}</div>`).join('')}<p>卡面品质固定。每升一星，等级上限提高 10 级。达到 10、30、60 级时还需进阶。升到 6、11、16、21 星时换色，强化天赋与绝技。</p><p>跨阶需要同名本体，其余升星消耗同系星砂与金币。只消耗额外本体，已结识的旅伴会一直保留。</p>${act('知道了',to)}`,to)
}
let matReturn='背包',matIndex=0
function materials(){
 let h=S.heroes[matIndex],e=element[matIndex]
 let eligible=S.heroes.map((h,i)=>h?.own?i:-1).filter(i=>i>=0)
 render('星砂工坊',`<div class=row>星尘余额 <strong>${S.shards}</strong></div><div class=grades>${S.sand.map((q,i)=>`<span style="color:${tints[i]}">✦ ${houses[i]}<strong>${q}</strong></span>`).join('')}</div><p>选择已结识的旅伴，兑换对应材料。</p><div class=pick>${eligible.map(i=>`<button aria-label="${names[i]}" class="${i===matIndex?'sel':''}" data-go=选${i}>${face(i)}</button>`).join('')}</div><article>${names[matIndex]} · ${houses[e]}系<p>同名本体 × ${h.copies}　${houses[e]}星砂 × ${S.sand[e]}</p>${act('兑 1 份星砂 · 1 星尘','兑砂')}${act('兑 1 个本体 · '+copyCost()+' 星尘','兑卡')}</article><p>R、SR 分别产出 1、3 份同系星砂和等量星尘。重复的 SSR 及以上旅伴会保留为同名本体。</p><div class=shortcuts>${back('目标','查看养成')}${back('唤星塔','前往唤星塔')}</div>`,matReturn)
}
const copyCost=()=>({SSR:6,UR:12,'UR+':24}[quality[matIndex]])
function exchange(card){
 let fee=card?copyCost():1
 if(S.shards<fee)return msg('星尘不足，唤星可获得')
 S.shards-=fee
 if(card)S.heroes[matIndex].copies++;else S.sand[element[matIndex]]++
 draw();materials();msg(card?names[matIndex]+'本体 +1':houses[element[matIndex]]+'星砂 +1')
}
function cost(n){
 let free=bellSpend(n);n-=free;let used=Math.min(S.tickets,n)
 return [free?free+" 钟券":"",used?used+' 券':'',n>used?(n-used)*300+' 星晶':''].filter(Boolean).join(' + ')
}
function buttons(){
 return '<div class=draws>'+[1,10].map((n,i)=>`<button class=action data-go=抽${n}>${i?'十连唤星':'唤星一次'}<small>${cost(n)}</small></button>`).join('')+'</div>'
}
function summon(){
 let b=S.banner
 render('唤星塔',`<div class=tabs>${['常驻','时弦限定','晚钟限定'].map((n,i)=>`<button class="${i===b?'selected':''}" data-go=池${i}>${n}</button>`).join('')}</div>
 <button class="banner ${b===2?'bellspecial':b?'special':'regular'}" data-go=预${featured[b]}>${b?'':'<img src="guide.webp" alt="">'}<span class=bcopy>${tagQ(featured[b])}<strong>${b===2?'夏音璃——守钟人':b?'时弦 · 伊莉丝':'夏音璃——领航员'}</strong><span>${b?'限定登场':'常驻旅伴'}　查看档案 ›</span></span></button>
 <button class=previewLamp data-go=映灯>✧　逐灯 · 演出预览　/　不消耗资源</button>
 ${b===2?bellStrip():""}<div class=row><span>再抽 <b>${30-S.pity[b]}</b> 次内必得 ${b?names[featured[b]]:'UR'}</span>${back('概率','概率详情')}</div>
 <div class=meter><div style="width:${100*S.pity[b]/30}%"></div></div>
 ${buttons()}<center>至多 ${10-S.luck[b]} 抽获得 SSR 或以上</center>
 <div class=shortcuts>${back('材料','星砂工坊')}${back('云集市','兑换星晶')}${back('星灯宝库','免费礼包')}</div>`,'关','pool')
}
function odds(){
 let b=S.banner
 render('唤星说明',`<h3>${b===2?'晚钟限定':b?'时弦限定':'群星常驻'} · 基础概率</h3>${[9,13,2,0,8].map((j,i)=>`<div class=bandrow>${tagQ(j)}<span>${['转化 1 份','转化 3 份','初始 4 星','初始 5 星',b?names[featured[b]]+' · 5 星':'限定不入池'][i]}</span><b>${[50,30,15,b?4:5,b?1:0][i]}%</b></div>`).join('')}
 <p>同品质内等概率。每池独立计数。连续 9 次未获得 SSR 或以上，第 10 次将 R、SR 结果提升为 SSR。</p><p>连续 29 次未获得${b?names[featured[b]]:'UR'}，第 30 次必得${b?names[featured[b]]:'UR'}，优先于十抽规则。提前获得对应奖励会重置计数。</p>
 <p>晚钟限定优先消耗专属钟券。其余每抽使用一张唤星券，不足时每抽扣 300 星晶。重复高品质卡转为同名本体。R、SR 自动转为同系星砂与等量星尘。</p><p>限定旅伴不进入常驻池。本期限定池暂未设结束日期。</p>${act('返回唤星塔','唤星塔')}`,'唤星塔')
}
function results(instant=false){
 let loot=lastLoot,one=loot.length===1,hi=loot.find(r=>quality[r.j]==="UR+")||loot.find(r=>quality[r.j]==='UR')
 render('唤星结果',`<div class="loot ${one?'single':''}">${loot.map(({j,fresh,qty},i)=>card(j,'看'+j,qty?'星砂 ×'+qty:fresh?'新旅伴':'本体 +1',i*95)).join('')}</div><center class=note>${hi?quality[hi.j]+' · '+names[hi.j]+' 降临！':'点击卡片查看详情'}</center><p>星砂 +${loot.reduce((a,b)=>a+b.qty,0)}　星尘 +${loot.reduce((a,b)=>a+b.qty,0)}　同名本体 +${loot.filter(r=>!r.qty&&!r.fresh).length}</p>${loot.some(r=>r.j===XIA)?back("看17","查看守钟人"):""}<button class=previewLamp data-go=重映星灯>✧　回放本次演出</button>${buttons()}${back('唤星塔','返回唤星塔')}`,'唤星塔',instant?'pool result instantLoot':'pool result')
}
function roll(n){
 let loot=multi(n)
 if(!loot)return msg('星晶不足，请前往云集市')
 lastLoot=loot;draw()
 lanternShow.start(loot)
}
function starUI(n){
 if(n==='旅伴'){filter=0;return collection(false)}
 if(n==='名册')return collection(false)
 if(n[0]==='筛'){filter=+n[1];return collection(false)}
 if(n==='编队'||n==='骑士殿')return collection(true)
 if(/^[档看预]\d+$/.test(n))return detail(+n.slice(1),({档:'名册',看:'结果',预:'唤星塔'})[n[0]])
 if(n==='养成')return S.heroes[current]?.own?academy(atelierTab):detail(current)
 if(n==='目标')return detail(matIndex,'旅伴')
 if(n==='训练')return train()
 if(n==='升星')return academy(1)
 if(n==='图谱')return guideStars(document.querySelector('.dossier')?'养成':'名册')
 if(n==='材料'){
  let inside=document.querySelector('.dossier')
  matReturn=inside?'养成':document.querySelector('.pool')?'唤星塔':document.querySelector('.inventoryPage')?'背包':'名册'
  matIndex=inside?current:0;return materials()
 }
 if(n[0]==='选'){matIndex=+n.slice(1);return materials()}
 if(n==='兑砂'||n==='兑卡')return exchange(n==='兑卡')
 if(n==='限定'||n[0]==='池'){S.banner=n==='限定'?2:+n[1];localStorage.setItem(key,JSON.stringify(S));return summon()}
 if(n==='唤星塔')return summon()
 if(n==='概率')return odds()
 if(n==='抽10'||n==='抽1')return roll(+n.slice(1))
 if(n==='结果')return results()
 return false
}
