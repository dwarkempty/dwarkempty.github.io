function initStars(){
 names.push('伊莉丝','米洛','桃酥','阿铁','小汐','芙铃','夜鸦','海伦','森叶')
 jobs.push('时弦射手','行商','烘焙师','侍从','水手','魔法师','斥候','祭司','德鲁伊')
 tales.push('看见弓上这点蓝光了吗？我把我们初遇那天的黄昏留在里面了。')
 names[XIA]='夏音璃——守钟人';jobs[XIA]='守钟人';tales[XIA]='嘘，听。铜钟响过三声，最后一艘船就该回家了。'
 upgradeSave(S)
}
const shortHero=j=>j===0?'领航员':j===XIA?'守钟人':names[j]
let current=0,sourceView='旅伴',lastLoot=[],filter=0
const tagQ=j=>`<b class="badge ${band(j)}">${quality[j]}</b>`
function card(j,cmd,banner='',d=0){
 let h=S.heroes[j],owned=h?h.own:S.hits[j-9]>0
 return `<button data-go="${cmd}" class="hc ${band(j)} ${owned?'':'off'}" style="--d:${d}ms">${face(j)}${tagQ(j)}<span class="cap">${banner||(!owned?'未结识':S.team.includes(j)?'上阵':h?'Lv.'+h.level:'已转化')}</span><strong>${[0,XIA].includes(j)?'夏音璃<br>'+shortHero(j):names[j]}</strong></button>`
}
function render(title,body,to='关',cls=''){
 page(title,body,to,'starpage '+cls)
 let view=document.querySelector('.starpage')
 view.querySelector('.wallet').insertAdjacentHTML('beforeend','<span>✦ 唤星券 '+S.tickets+'</span>')
}
function sorted(team){
 return showIds.filter(j=>team?S.heroes[j].own:filter===0||filter===1&&S.team.includes(j)||filter===2&&!S.heroes[j].own)
 .sort((a,b)=>Number(!!S.heroes[b]?.own)-Number(!!S.heroes[a]?.own)||['UR','SSR','SR'].indexOf(quality[a])-['UR','SSR','SR'].indexOf(quality[b])||a-b)
}
function collection(team){
 if(team)return openFleet()
 return crewLibrary()
}
const infoLine=(name,value,delta=0)=>`<div>${name}<strong>${value}</strong>${delta?'<em>+'+delta+'</em>':''}</div>`
const price=(need,have,what)=>need?`<span class="${need>have?'lack':''}">${what}<b>${have}/${need}</b></span>`:''
function detail(j,from){
 if(!crewHas(j))return collection(false)
 current=j;if(from)sourceView=from
 let h=S.heroes[j],e=element[j],pool=limitedPool(j)
 if(h.own)return academy(0)
 const source=pool?poolNames[pool]+'限定池':'常驻池及各限定池'
 const body=`<div class="heroBanner ${band(j)}"><button class=fullpic data-go=赏图 aria-label=查看完整立绘>${face(j)}<span>查看立绘</span></button><div>${tagQ(j)}<h2>${names[j]}</h2><p style="color:${tints[e]}">${houses[e]} · ${jobs[j]} · ${poolLine(j)}</p></div></div>
 ${j===XIA?closetButton()+bellTrait(false):j===34?closetButton(34):''}<article>「${tales[j]}」<p>${kits[heroIcon(j)][0]} · ${terms(kits[heroIcon(j)][2])}</p>招募来源　${source}</article>
 ${act('前往'+poolNames[pool]+'池','池'+pool)}`
 return render('旅伴档案',body,sourceView)
}
let matReturn='背包',matIndex=0
function materials(){
 let h=S.heroes[matIndex],e=element[matIndex]
 let eligible=S.heroes.map((h,i)=>h?.own?i:-1).filter(i=>i>=0)
 render('星砂工坊',`<div class=row>星尘余额 <strong>${S.shards}</strong></div><div class=grades>${S.sand.map((q,i)=>`<span style="color:${tints[i]}">✦ ${houses[i]}<strong>${q}</strong></span>`).join('')}</div><p>选择已结识的旅伴，兑换对应材料。</p><div class=pick>${eligible.map(i=>`<button aria-label="${names[i]}" class="${i===matIndex?'sel':''}" data-go=选${i}>${face(i)}</button>`).join('')}</div><article>${names[matIndex]} · ${houses[e]}系<p>同名本体 × ${h.copies}　${houses[e]}星砂 × ${S.sand[e]}</p>${act('兑 1 份星砂 · 1 星尘','兑砂')}${act('兑 1 个本体 · '+copyCost()+' 星尘','兑卡')}</article><p>每抽获得 2 份同系星砂和 2 份星尘。重复旅伴保留为同名本体。</p><div class=shortcuts>${back('目标','查看养成')}${back('唤星塔','前往唤星塔')}</div>`,matReturn)
}
const copyCost=()=>({SR:4,SSR:6,UR:12,'UR+':24}[quality[matIndex]])
function exchange(card){
 if(!S.heroes[matIndex]?.own)return
 let fee=card?copyCost():1
 if(S.shards<fee)return msg('星尘不足，唤星可获得')
 S.shards-=fee
 if(card)S.heroes[matIndex].copies++;else S.sand[element[matIndex]]++
 draw();materials();msg(card?names[matIndex]+'本体 +1':houses[element[matIndex]]+'星砂 +1')
}
function cost(n){
 let free=bellSpend(n);n-=free;let used=Math.min(S.tickets,n)
 return [free?free+" 灯券":"",used?used+' 券':'',n>used?(n-used)*300+' 星晶':''].filter(Boolean).join(' + ')
}
function buttons(){
 return '<div class=draws>'+[1,10].map((n,i)=>`<button class=action data-go=抽${n}>${i?'十连唤星':'唤星一次'}<small>${cost(n)}</small></button>`).join('')+'</div>'
}
function results(instant=false){
 let loot=lastLoot,one=loot.length===1,hi=loot.find(r=>limitedPool(r.j))||loot.find(r=>quality[r.j]==='UR')
 render('唤星结果',`<div class="loot ${one?'single':''}">${loot.map(({j,fresh,qty},i)=>card(j,'看'+j,qty?'星砂 ×'+qty:fresh?'新旅伴':'本体 +1',i*95)).join('')}</div><center class=note>${hi?quality[hi.j]+' · '+names[hi.j]+' 降临！':'点击卡片查看详情'}</center><p>星砂 +${loot.length*2}　星尘 +${loot.length*2}　同名本体 +${loot.filter(r=>!r.qty&&!r.fresh).length}</p>${loot.some(r=>r.j===XIA)?back("看17","查看守钟人"):""}<button class=previewLamp data-go=重映星灯>✧　回放本次演出</button>${guaranteeBar()}${buttons()}${back('唤星塔','返回唤星塔')}`,'唤星塔',instant?'pool result instantLoot':'pool result')
}
function roll(n){
 let loot=multi(n)
 if(!loot)return msg('星晶不足，可通过星穹塔或星灯宝库获取')
 lastLoot=loot;draw()
 lanternShow.start(loot)
}
function starUI(n){
 if(n==='像素集')return render('像素小队',`<div class=crewShelf>${showIds.map((j,i)=>`<button data-go=画卷${i}>${sprite(j>=18?j+20:heroIcon(j))}${shortHero(j)}</button>`).join('')}</div>`,'名册','library')
 if(n==='旅伴'){filter=0;rosterHouse=-1;rosterReturn=0;return collection(false)}
 if(n==='名册')return collection(false)
 if(n[0]==='筛'){filter=+n[1];rosterReturn=0;return collection(false)}
 if(n==='编队')return collection(true)
 if(n[0]==='档')rosterReturn=document.querySelector('.crewBook')?.scrollTop||0
 if(/^[档看预]\d+$/.test(n))return detail(+n.slice(1),({档:'名册',看:'结果',预:'唤星塔'})[n[0]])
 if(n==='养成')return S.heroes[current]?.own?academy(atelierTab):detail(current)
 if(n==='目标')return detail(matIndex,'旅伴')
 if(n==='材料'){
  let inside=document.querySelector('.dossier,.orbitView')
  matReturn=document.querySelector('.orbitView')?'orb:resume':inside?'养成':document.querySelector('.pool')?'唤星塔':document.querySelector('.inventoryPage')?'背包':'名册'
  matIndex=inside&&S.heroes[current]?.own?current:S.team[0];return materials()
 }
 if(n[0]==='选'&&S.heroes[+n.slice(1)]?.own){matIndex=+n.slice(1);return materials()}
 if(n==='兑砂'||n==='兑卡')return exchange(n==='兑卡')
 if(n==='限定'||/^池[0-3]$/.test(n)){S.banner=n==='限定'?2:+n[1];localStorage.setItem(key,JSON.stringify(S));return summon()}
 if(n==='唤星塔')return summon()
 if(n==='概率')return odds()
 if(n==='抽10'||n==='抽1')return roll(+n.slice(1))
 if(n==='结果')return results()
 return false
}
