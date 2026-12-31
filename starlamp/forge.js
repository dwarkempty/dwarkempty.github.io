// Inventory and invitations. Legacy equipment crafting is retired.
const stockKeys=['seal']
function initSupplies(s){prizes.seal=['星','潮印'];s.seal??=90}
const freight=m=>({seal:m,shards:Math.floor(m/2)})
const itemsPic=n=>tile(n,'cargo')
const skillTile=j=>crewHas(j)?`<span class="tile cameo" style="${flashArt(j)}"></span>`:tile(heroIcon(j))
const invitePrice=j=>({UR:24,SSR:12,SR:6})[quality[j]]
function invite(j){
 let h=S.heroes[j]
 if(!canInvite(j)||!h||h.own||S.seal<invitePrice(j))return false
 S.seal-=invitePrice(j);h.own=true;return true
}
function pay(cost){
 if(Object.entries(cost).some(([k,n])=>!(n>0&&S[k]>=n)))return false
 for(let k in cost)S[k]-=cost[k]
 return true
}
function cargoValue(id){return id==='choice'?S.port.choice:id.startsWith('sand')?S.sand[+id[4]]:S[id]}
const goodsList=[
 ['seal',14,'巡游每 5 分钟 1 枚，远航首胜 1 枚','定向邀请 11 位常驻旅伴','星潮'],
 ['gold',7,'巡游、冒险与试炼','强化星痕与升级','星痕工坊'],
 ['gem',11,'初遇礼与云集市','兑换进阶石或唤星','唤星塔'],
 ['tickets',15,'巡游、星穹塔扫荡','唤星塔结识旅伴','唤星塔'],
 ['bells',12,'灯火初遇赠礼','仅供守钟人限定池使用','池2'],
 ['stone',9,'巡游每 10 分钟 1 颗、星镜与塔','在 20、40、60、80 级突破','旅伴'],
 ['shards',8,'唤星、远航与试炼','星痕调谐、兑换本体及星砂','材料'],
 ['crystal',10,'星灯台补给、潮汐航路','专属星器与灯塔研修','星灯台'],
 ['pearl',14,'远航首胜、灯阵与异兽志','培养随队星兽','星兽'],
 ['choice',13,'星灯宝库的模拟奖励','自选已结识旅伴的本体和星砂','自选箱'],
 ...houses.map((h,i)=>['sand'+i,[11,8,10,9][i],'唤星、星尘兑换','同系技能升级','材料'])
]
const itemName=k=>k==='bells'?'灯券':k.startsWith('sand')?houses[+k[4]]+'星砂':prizes[k][1]
let joinFocus=33,bench=0,trialRatio=185
let bagTab=0,bagDesc=true,bagOnly=false,bagPick=null
const cargoRanks=['普通','精良','稀有','史诗','传说']
const cargoStyle={gold:[0,1],gem:[3,1],tickets:[2,1],bells:[4,1],seal:[3,1],stone:[1,2],shards:[1,2],crystal:[2,2],pearl:[3,2],choice:[4,4]}
function hold(pick){
 const goods=goodsList.map(([id,pic,src,use,dest],key)=>{
  const [rank,tab]=cargoStyle[id]||[2,3]
  return {key,pic,src,use,dest,rank,tab,name:itemName(id),count:cargoValue(id)}
 })
 addGoods(goods)
 const list=goods.filter(g=>(!bagTab||g.tab===bagTab)&&(!bagOnly||g.count>0)).sort((a,b)=>(Number(!a.count)-Number(!b.count))||(bagDesc?b.rank-a.rank:a.rank-b.rank)||a.key-b.key)
 const chosen=list.find(g=>g.key===pick)||list[0]
 bagPick=chosen?.key
 const panel=document.querySelector('.inventoryPage .packGrid')
 const y=pick!=null&&panel?panel.scrollTop:0
 const title=g=>g.name+'，'+cargoRanks[g.rank]+'，持有 '+fmt(g.count)
 const tabs=['全部','货币','材料','星砂','礼盒','补给']
 render('旅行背包',`<div class=packTabs>${tabs.map((name,i)=>`<button data-go=藏页${i} aria-pressed="${bagTab===i}">${name}</button>`).join('')}</div>
 <div class=packTools><span>持有 ${list.filter(x=>x.count).length} 种</span><button data-go=藏有 aria-pressed="${bagOnly}">${bagOnly?'☑':'☐'} 仅持有</button><button data-go=藏序>品质 ${bagDesc?'↓ 高到低':'↑ 低到高'}</button></div>
 ${!chosen?`<div class="packGrid packEmpty"><p>暂时没有这类物品</p>${back('藏有','查看全部来源')}${back(bagTab===3?'材料':bagTab===4?'委托':'夜航',bagTab===3?'星砂工坊':bagTab===4?'港务委托':'夜巡群岛')}</div>`:`<div class=packGrid>${list.map(g=>`<button class="packItem rare${g.rank} ${g.count?'':'depleted'}" aria-label="${title(g)}" aria-pressed="${g===chosen}" data-go=货${g.key} style="--delay:-${g.key*.37}s">
 <span class=packIcon>${packArt(g.pic)}<b>${short(g.count)}</b></span><span>${g.name.replace(' · ','')}</span></button>`).join('')}</div>
 <div class="packInfo rare${chosen.rank}" aria-live=polite><div class=packTop>${packArt(chosen.pic)}<div><strong>${chosen.name}</strong><small>${cargoRanks[chosen.rank]}　× ${fmt(chosen.count)}</small></div>${back(chosen.dest,chosen.action||'前往 ›')}</div>
 <div><em>来源</em>${chosen.key>=200&&chosen.key<212?back('采集'+(chosen.key-200),'定向采集 › '):''}${chosen.src}</div><div><em>用途</em>${chosen.use}</div></div>`}
 <div class=packLinks>${back('星潮','星潮来信')}${back('星痕工坊','星痕工坊')}${back('星灯台','星灯台')}${back('材料','星砂工坊')}${back('巡游宝箱','巡游')}</div>`,'关','forge inventoryPage')
 document.querySelector('.packGrid').scrollTop=y
}

function recruit(){
 let j=joinFocus,h=S.heroes[j],k=kits[heroIcon(j)]
 render('星潮来信',`<div class=row>潮印 × ${S.seal}　<small>巡游、远航首胜获得</small>${back('远航','远航')}</div>
 <article class=invite>${poster(j)}<div>${tagQ(j)}　${houses[element[j]]}<h3>${names[j]}</h3><small>${jobs[j]} · ${k[1]}</small><p>${k[0]}　${k[2]}</p>${h.own?act('查看养成','访'+j):act('邀请 · '+invitePrice(j)+' 潮印','定邀'+j)}</div></article>
 <div class=forgeNav>${back('画卷'+showIds.indexOf(j),'完整立绘')}${back('编队','前往编队')}${back('巡游宝箱','领取巡游')}</div>
 ${['UR','SSR','SR'].map(q=>`<div class=lineTitle>${q}　<small>${showIds.filter(i=>canInvite(i)&&quality[i]===q&&S.heroes[i].own).length} / ${showIds.filter(i=>canInvite(i)&&quality[i]===q).length} 已结识</small></div><div class=guests>${showIds.filter(i=>canInvite(i)&&quality[i]===q).map(i=>`<button data-go=来信${i} class="${j===i?'marked':''}">${face(i)}<span>${names[i]}</span><small>${S.heroes[i].own?'已结识':invitePrice(i)+' 潮印'}</small></button>`).join('')}</div>`).join('')}`,'旅伴','forge')
}

// 试算使用固定于角色成长进度的镜像靶，避免换装后靶值跟随波动。
function sampleFoe(j){
 const h=S.heroes[j],atk=Math.floor(heroBase(j)*4*(1+.035*(h.level-1)))
 return {atk,def:Math.round(atk*.65),guard:10,pierce:10,anti:8,dodge:6,hit:102,crit:18,critDmg:150}
}
function expectedHit(a,t,ratio=100,adv=false){
 let crit=restrictPct(a.crit-t.anti),hit=restrictPct(Math.max(5,a.hit-t.dodge)),follow=restrictPct(a.follow)
 const dmg=(k,c)=>directDamage(a,t,k,0,(adv?1.3:1)*(c?a.critDmg/100:1))
 const avg=k=>(1-crit)*dmg(k,false)+crit*dmg(k,true)
 return {normal:dmg(ratio,false),burst:dmg(ratio,true),mean:Math.round(hit*(avg(ratio)+follow*hit*avg(followRatio))),hit,crit}
}
function calculator(){
 const j=current,v=heroSheet(j),t=sampleFoe(j),out=expectedHit(v,t,trialRatio,bench&&quality[j]!=='SR'),inc=expectedHit(t,v)
 const pct=x=>(x*100).toFixed(1)+'%'
 render('伤害试算',`<div class=lineTitle>${names[j]} · 个人面板 ${back('研0','返回属性')}</div>
 <article><div class=row>训练靶　<small>攻 ${fmt(t.atk)}　防 ${fmt(t.def)}　减伤 10%</small></div>
 <p>靶标抗暴 8% · 闪避 6% · 穿透 10%<br>同星同级，换装备时靶标属性保持不变。</p>
 <div class=tabs>${[185,300,500,800].map(r=>`<button data-go=倍率${r} class="${r===trialRatio?'selected':''}">${r}%</button>`).join('')}</div>
 <div class=row>单段攻击　${back('切克',quality[j]==='SR'?'无属性':bench?'克制 ×1.3 ✓':'无克制 · 切换')}</div>
 <div class=diff>${['命中率','暴击率','靶防减免','自身减伤'].map((l,i)=>`<span>${l}<b>${[pct(out.hit),pct(out.crit),pct(1-armorFactor(v,t)),v.guard+'%'][i]}</b></span>`).join('')}</div>
 <div class=diff>${['非暴击','暴击','期望输出','预计承伤'].map((l,i)=>`<span>${l}<b>${fmt([out.normal,out.burst,out.mean,inc.mean][i])}</b></span>`).join('')}</div>
 <p>你的攻击 ${fmt(v.atk)}，穿透 ${v.pierce}%，靶标有效防御 ${(t.def*(1-restrictPct(v.pierce))).toFixed(1)}。本次非暴击伤害为</p>
 <div class=equation>${fmt(v.atk)} × ${trialRatio/100} × ${bench&&quality[j]!=='SR'?'1.3 × ':''}${armorFactor(v,t).toFixed(4)} × 0.9 ≈ ${fmt(out.normal)}</div>
 <p>期望输出计入命中、暴击和一次独立判定的 125% 追击。承伤按靶标普通攻击计算，命中 102%、暴击 18%、暴伤 150%。承伤次数为生命除以预计承伤后向上取整，含致命一击。不计阵型、全队加成、护盾与特殊被动。</p></article>
 <article><h3>队战结算顺序</h3><p>① 命中率 = 命中 − 闪避。暴击率 = 暴击 − 抗暴。控制率 = 基础概率 + 控制命中 − 控制抵抗。概率均限制在 0% 至 100%。</p>
 <p>② 有效防御 = 防御 × (1 − 穿透)。防御系数 = 攻击 ÷ (攻击 + 0.65 × 有效防御)。</p>
 <div class=equation>每段伤害 = (攻击 × 技能倍率 + 附加值) × 克制 × 暴击倍率 × 技能增伤 × 防御系数 × (1 − 减伤)</div>
 <p>③ 顺向 ×1.3，逆向 ×0.7，SR 输出中立，旅伴初始暴伤 185%。每段最后向下取整，命中至少 1 点。优先扣盾，穿盾仍受防御影响。吸血按实际扣血计算。</p>
 <p>④ 暴击、暴伤、追击和穿透不截断面板值。穿透最多抵消全部防御，单次判定概率不超过 100%。直接攻击最低命中率 5%，减伤上限 65%，吸血最多回复实际伤害的 80%。反击与灼烧计入克制，不暴击。星兽伤害不判克制。旅伴施加的灼烧取攻击的 95%，敌方为 28%，均 乘以属性系数后向上取整，忽略防御与减伤，仍可被护盾吸收。</p>
 <p>星镜试炼共用防御公式，镜核防御为 0，保留单人试炼的追击、回复及护盾规则，不判暴击、闪避或克制。</p></article>`,'研0','forge')
}
function forgeUI(n){
 if(n==='背包'){bagTab=0;return hold()}
 if(/^藏页[0-5]$/.test(n)){bagTab=+n[2];return hold()}
 if(n==='藏有'){bagOnly=!bagOnly;return hold(bagPick)}
 if(n==='藏序'){bagDesc=!bagDesc;hold(bagPick);document.querySelector('.packItem[aria-pressed=true]')?.scrollIntoView({block:'nearest'});return}
 if(/^货\d+$/.test(n))return hold(+n.slice(1))
 if(n==='星潮'||n.startsWith('来信')){if(n!=='星潮'&&canInvite(+n.slice(2)))joinFocus=+n.slice(2);return recruit()}
 if(n.startsWith('定邀')){
  let j=+n.slice(2)
  if(!invite(j))return msg('潮印不足，可领取巡游或远航首胜')
  draw();chime();recruit();return msg(names[j]+' 已加入旅伴名册')
 }
 if(/^访\d+$/.test(n))return detail(+n.slice(1),'星潮')
 if(n==='验算'||n==='切克'||n.startsWith('倍率')){
  if(n==='切克')bench=1-bench
  if(n.startsWith('倍率'))trialRatio=+n.slice(2)
  return calculator()
 }
 return false
}
