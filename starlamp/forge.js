// 所有库存量为整数。配方先核对，再整体扣除。
const minerals=['星铁','锻星锤','辉露','潮印'],stockKeys=['ore','hammer','dew','seal']
const jewels=['绯玉','蓝晶','青翠','黄珀'],gemStats=['crit','guard','resist','pierce'],gemGain=[2,1,3,2]
const grades=['白铁','精钢','秘银','星金','虹曜']
const affixes=[['crit',2],['pierce',2],['critDmg',5],['hit',3],['guard',1],['anti',3],['resist',3],['control',2],['speed',4],['follow',2],['leech',2]]
const moldPools=[[0,1,2,3],[4,5,6,7],[4,5,6,10],[8,9,7,3]]
function initForge(s){
 stockKeys.forEach((k,i)=>{prizes[k]=['星',minerals[i]];s[k]??=[60,6,16,90][i]})
 s.jewels??=jewels.map(()=>[6,0,0,0,0])
}
const freight=m=>S.jewels?{ore:2*m,seal:m,dew:Math.floor(m/2)}:{}
const itemsPic=n=>tile(n,'cargo')
const skillTile=j=>j>=18?`<span class="tile cameo" style="${flashArt(j)}"></span>`:tile(heroIcon(j))
const invitePrice=j=>j>=33?30:j>=28?15:6
function invite(j){
 let h=S.heroes[j]
 if(!h||j<18||h.own||S.seal<invitePrice(j))return false
 S.seal-=invitePrice(j);h.own=true;return true
}
const gradeFee=g=>({hammer:[1,2,4,8][g.grade||0]})
const printed=(type,level)=>attrs[type]+' +'+level+(type==='speed'?'':'%')
const cutText=([id,lv])=>printed(affixes[id][0],affixes[id][1]*lv)
const gemText=([id,lv])=>jewels[id]+' '+lv+'级 · '+printed(gemStats[id],gemGain[id]*lv)
function forgeStats(gear){
 const mods={},primary=[0,0,0],add=(k,n)=>mods[k]=(mods[k]||0)+n
 gear.forEach((g,i)=>{
  if(!g)return
  primary[[0,1,2,0][i]]+=(g.grade||0)*[2,4,3,2][i]
  if(g.gem){let [k,l]=g.gem;add(gemStats[k],l*gemGain[k])}
  for(let [id,l] of g.mods||[]){let [key,n]=affixes[id];add(key,l*n)}
 })
 for(let i=3;i<=5;i++){
  let n=gear.filter(g=>g?.set===i).length
  if(n>=2)add(['crit','control','resist'][i-3],[10,14,18][i-3])
  if(n>=4)add(['critDmg','speed','guard'][i-3],[35,25,12][i-3])
 }
 if(typeof addArmStats==='function')addArmStats(gear,add)
 return {mods,primary}
}
function pay(cost){
 if(Object.entries(cost).some(([k,n])=>!(n>0&&S[k]>=n)))return false
 for(let k in cost)S[k]-=cost[k]
 return true
}
function craft(kind,i=0,l=1){
 if(kind==='锻锤'&&pay({ore:3})){S.hammer++;return true}
 if(kind==='调露'&&pay({ore:2})){S.dew++;return true}
 if(!S.jewels[i])return false
 let row=S.jewels[i]
 if(kind==='琢玉'&&pay({ore:3})){row[0]++;return true}
 if(kind==='合玉'&&l>=1&&l<5&&row[l-1]>=3){row[l-1]-=3;row[l]++;return true}
 return false
}
function workGear(j,part,op,i=0,l=1,random=Math.random){
 let g=pathOf(j).gear[part]
 if(!S.heroes[j].own||!g)return false
 if(op==='进品'&&(g.grade||0)<4&&pay(gradeFee(g))){g.grade=(g.grade||0)+1;return true}
 if(op==='镶玉'||op==='卸玉'){
  if(op==='镶玉'&&(!(S.jewels[i]?.[l-1]>0)||g.gem?.[0]===i&&g.gem[1]===l))return false
  if(op==='卸玉'&&!g.gem)return false
  if(g.gem){let [x,y]=g.gem;S.jewels[x][y-1]++;delete g.gem}
  if(op==='镶玉'){S.jewels[i][l-1]--;g.gem=[i,l]}
  return true
 }
 if(op==='锁词'&&!g.offer&&g.mods?.[i]){g.lock=g.lock===i?null:i;return true}
 if(op==='洗词'&&!g.offer&&pay({dew:g.lock!=null?3:1})){
  let pool=moldPools[part].filter(id=>g.lock==null||id!==g.mods[g.lock][0])
  g.offer=[0,1].map(k=>k===g.lock?g.mods[k]:[pool.splice(Math.floor(random()*pool.length),1)[0],1+Math.floor(random()*3)])
  return true
 }
 if((op==='留词'||op==='弃词')&&g.offer){if(op==='留词')g.mods=g.offer;delete g.offer;return true}
 return false
}
const setTwo=['攻击 +10%','防御 +16%','生命 +12%','暴击 +10%','控制命中 +14%','控制抵抗 +18%']
const setFour=['追击率 +25%','减伤 +15%','吸血 +18%','暴伤 +35%','速度 +25','减伤 +12%']
const setPic=(i,k)=>i>=6?armIcon(i-6,k):i<3?gearIcon(4*i+k):`<span class="tint${i}">${itemsPic([0,2,1,3][k])}</span>`
function cargoValue(id){return id==='choice'?S.port.choice:id.startsWith('sand')?S.sand[+id[4]]:S[id]}
const goodsList=[
 ['ore',4,'巡游每 5 分钟 2 块，远航首胜 2 块','炼锤、调露或打磨宝石','玉作'],
 ['hammer',5,'3 星铁锻造 1 把','装备升品，每件共需 15 把','星坊'],
 ['dew',6,'远航首胜、巡游或用 2 星铁调制','洗练两条属性，可锁定一条','星坊'],
 ['seal',14,'巡游每 5 分钟 1 枚，远航首胜 1 枚','定向邀请 18 位星潮旅伴','星潮'],
 ['gold',7,'巡游、冒险与试炼','强化、锻造与升级','旅伴装备'],
 ['gem',11,'初遇礼与云集市','兑换进阶石或唤星','唤星塔'],
 ['tickets',15,'巡游、星穹塔扫荡','唤星塔结识旅伴','唤星塔'],
 ['bells',12,'灯火初遇赠礼','仅供灯火限定使用','池2'],
 ['stone',9,'巡游每 10 分钟 1 颗、星镜与塔','在 10、30、60 级突破','旅伴'],
 ['shards',8,'素材转化、远航与试炼','兑换本体、星砂或镌刻符文','材料'],
 ['crystal',10,'星灯台补给、潮汐航路','专属星器与灯塔研修','星灯台'],
 ['pearl',14,'远航首胜、灯阵与异兽志','培养随队星兽','星兽'],
 ['choice',13,'星灯宝库的模拟奖励','自选已结识旅伴的本体和星砂','自选箱'],
 ...houses.map((h,i)=>['sand'+i,[11,8,10,9][i],'同系素材转化、星尘兑换','同系旅伴升星','材料'])
]
const itemName=k=>k==='bells'?'灯券':k.startsWith('sand')?houses[+k[4]]+'星砂':prizes[k][1]
let stoneColor=0,joinFocus=34,bench=0,trialRatio=100
let bagTab=0,bagDesc=true,bagOnly=false,bagPick=null
const cargoRanks=['普通','精良','稀有','史诗','传说']
const cargoStyle={gold:[0,1],gem:[3,1],tickets:[2,1],bells:[4,1],seal:[3,1],ore:[0,2],hammer:[2,2],dew:[1,2],stone:[1,2],shards:[1,2],crystal:[2,2],pearl:[3,2],choice:[4,4]}
function hold(pick){
 const goods=goodsList.map(([id,pic,src,use,dest],key)=>{
  const [rank,tab]=cargoStyle[id]||[2,2]
  return {key,pic,src,use,dest,rank,tab,name:itemName(id),count:cargoValue(id)}
 })
 jewels.forEach((name,i)=>S.jewels[i].forEach((count,rank)=>{
  if(!count&&rank>0)return
  goods.push({key:100+i*5+rank,rank,tab:3,pic:8+i,name:name+' · '+(rank+1)+'级',count,
   src:rank?'每 3 颗同色低一级宝石合成':'用星铁在宝石工房制作',use:'镶嵌获得'+gemText([i,rank+1]),dest:'玉色'+i})
 }))
 addGoods(goods)
 const list=goods.filter(g=>(!bagTab||g.tab===bagTab)&&(!bagOnly||g.count>0)).sort((a,b)=>(Number(!a.count)-Number(!b.count))||(bagDesc?b.rank-a.rank:a.rank-b.rank)||a.key-b.key)
 const chosen=list.find(g=>g.key===pick)||list[0]
 bagPick=chosen?.key
 const panel=document.querySelector('.inventoryPage .packGrid')
 const y=pick!=null&&panel?panel.scrollTop:0
 const title=g=>g.name+'，'+cargoRanks[g.rank]+'，持有 '+fmt(g.count)
 const tabs=['全部','货币','材料','宝石','礼盒','补给']
 render('旅行背包',`<div class=packTabs>${tabs.map((name,i)=>`<button data-go=藏页${i} aria-pressed="${bagTab===i}">${name}</button>`).join('')}</div>
 <div class=packTools><span>持有 ${list.filter(x=>x.count).length} 种</span><button data-go=藏有 aria-pressed="${bagOnly}">${bagOnly?'☑':'☐'} 仅持有</button><button data-go=藏序>品质 ${bagDesc?'↓ 高到低':'↑ 低到高'}</button></div>
 ${!chosen?`<div class="packGrid packEmpty"><p>暂时没有这类物品</p>${back('藏有','查看全部来源')}${back(bagTab===3?'玉作':bagTab===4?'委托':'夜航',bagTab===3?'宝石工房':bagTab===4?'港务委托':'夜巡群岛')}</div>`:`<div class=packGrid>${list.map(g=>`<button class="packItem rare${g.rank} ${g.count?'':'depleted'}" aria-label="${title(g)}" aria-pressed="${g===chosen}" data-go=货${g.key} style="--delay:-${g.key*.37}s">
 <span class=packIcon>${packArt(g.pic)}<b>${short(g.count)}</b></span><span>${g.name.replace(' · ','')}</span></button>`).join('')}</div>
 <div class="packInfo rare${chosen.rank}" aria-live=polite><div class=packTop>${packArt(chosen.pic)}<div><strong>${chosen.name}</strong><small>${cargoRanks[chosen.rank]}　× ${fmt(chosen.count)}</small></div>${back(chosen.dest,chosen.action||'前往 ›')}</div>
 <div><em>来源</em>${chosen.key>=200&&chosen.key<212?back('采集'+(chosen.key-200),'定向采集 › '):''}${chosen.src}</div><div><em>用途</em>${chosen.use}</div></div>`}
 <div class=packLinks>${back('星潮','星潮来信')}${back('玉作','材料合成')}${back('星坊','星铸工坊')}${back('材料','星砂工坊')}${back('巡游宝箱','巡游')}</div>`,'关','forge inventoryPage')
 document.querySelector('.packGrid').scrollTop=y
}

function gemStock(){
 return `<div class="stock gems">${jewels.map((n,i)=>`<button class="${stoneColor===i?'marked':''}" data-go=玉色${i}>${itemsPic(8+i)}${n}<b>× ${S.jewels[i].reduce((a,b)=>a+b,0)}</b></button>`).join('')}</div>`
}
function recruit(){
 let j=joinFocus,h=S.heroes[j],k=kits[heroIcon(j)]
 render('星潮来信',`<div class=row>潮印 × ${S.seal}　<small>巡游、远航首胜获得</small>${back('远航','远航')}</div>
 <article class=invite>${poster(j)}<div>${tagQ(j)}　${houses[element[j]]}<h3>${names[j]}</h3><small>${jobs[j]} · ${k[1]}</small><p>${k[0]}　${k[2]}</p>${h.own?act('查看养成','访'+j):act('邀请 · '+invitePrice(j)+' 潮印','定邀'+j)}</div></article>
 <div class=forgeNav>${back('画卷'+heroIcon(j),'完整立绘')}${back('编队','前往编队')}${back('巡游宝箱','领取巡游')}</div>
 ${['UR+','UR','SSR'].map(q=>`<div class=lineTitle>${q}　<small>${showIds.filter(i=>i>=18&&quality[i]===q&&S.heroes[i].own).length} / ${q==='UR+'?3:q==='UR'?5:10} 已结识</small></div><div class=guests>${showIds.filter(i=>i>=18&&quality[i]===q).map(i=>`<button data-go=来信${i} class="${j===i?'marked':''}">${face(i)}<span>${names[i]}</span><small>${S.heroes[i].own?'已结识':invitePrice(i)+' 潮印'}</small></button>`).join('')}</div>`).join('')}`,'旅伴','forge')
}

// 试算使用固定于角色成长进度的镜像靶，避免换装后靶值跟随波动。
function sampleFoe(j){
 const h=S.heroes[j],atk=Math.floor(heroBase(j)*.36*growthScale(j,h.stars,h.level))
 return {atk,def:Math.round(atk*.65),guard:10,pierce:10,anti:8,dodge:6,hit:102,crit:18,critDmg:150}
}
function expectedHit(a,t,ratio=100,adv=false){
 let crit=restrictPct(a.crit-t.anti),hit=restrictPct(a.hit-t.dodge),follow=restrictPct(a.follow,80)
 const dmg=(k,c)=>directDamage(a,t,k,0,(adv?1.2:1)*(c?a.critDmg/100:1))
 const avg=k=>(1-crit)*dmg(k,false)+crit*dmg(k,true)
 return {normal:dmg(ratio,false),burst:dmg(ratio,true),mean:Math.round(hit*(avg(ratio)+follow*hit*avg(60))),hit,crit}
}
function projections(j,gear=pathOf(j).gear){
 const p=pathOf(j),original=p.gear
 try{
  p.gear=gear
  const v=heroSheet(j),target=sampleFoe(j),out=expectedHit(v,target),taken=expectedHit(target,v)
  return [stats(j).power,out.mean,taken.mean,Math.ceil(v.hp/Math.max(1,taken.mean))]
 }finally{p.gear=original}
}
function contrast(j,patch){
 let before=projections(j),after=projections(j,pathOf(j).gear.map((g,i)=>i===slot?{...g,...patch}:g))
 return `<div class=diff>${['战力','期望输出','预计承伤','承伤次数'].map((t,i)=>{
 let d=after[i]-before[i];return `<span>${t}<b>${short(before[i])}</b><small class="${d?(i===2?-d:d)>0?'up':'down':''}">${d?signed(d):'不变'}</small></span>`}).join('')}</div>`
}
function gearSummary(j){
 let g=pathOf(j).gear[slot],lev=g.grade||0
 return `<div class=gearNote>${grades[lev]} · ${g.gem?gemText(g.gem):'空镶孔'}　${g.mods?.map(cutText).join(' / ')||'可洗练'}<br><small>点击套装行可立即换装，星铸工坊内可先试算。</small></div>`
}
function calculator(){
 const j=current,v=heroSheet(j),t=sampleFoe(j),out=expectedHit(v,t,trialRatio,bench),inc=expectedHit(t,v)
 const pct=x=>(x*100).toFixed(1)+'%'
 render('伤害试算',`<div class=lineTitle>${names[j]} · 个人面板 ${back('精锻','换装预览')}</div>
 <article><div class=row>训练靶　<small>攻 ${fmt(t.atk)}　防 ${fmt(t.def)}　减伤 10%</small></div>
 <p>靶标抗暴 8% · 闪避 6% · 穿透 10%<br>同星同级，换装备时靶标属性保持不变。</p>
 <div class=tabs>${[100,150,200,300].map(r=>`<button data-go=倍率${r} class="${r===trialRatio?'selected':''}">${r}%</button>`).join('')}</div>
 <div class=row>单段攻击　${back('切克',bench?'克制 ×1.2 ✓':'无克制 · 切换')}</div>
 <div class=diff>${['命中率','暴击率','靶防减免','自身减伤'].map((l,i)=>`<span>${l}<b>${[pct(out.hit),pct(out.crit),pct(1-armorFactor(v,t)),v.guard+'%'][i]}</b></span>`).join('')}</div>
 <div class=diff>${['非暴击','暴击','期望输出','预计承伤'].map((l,i)=>`<span>${l}<b>${fmt([out.normal,out.burst,out.mean,inc.mean][i])}</b></span>`).join('')}</div>
 <p>你的攻击 ${fmt(v.atk)}，穿透 ${v.pierce}%，靶标有效防御 ${(t.def*(1-v.pierce/100)).toFixed(1)}。本次非暴击伤害为</p>
 <div class=equation>${fmt(v.atk)} × ${trialRatio/100} × ${bench?'1.2 × ':''}${armorFactor(v,t).toFixed(4)} × 0.9 ≈ ${fmt(out.normal)}</div>
 <p>期望输出计入命中、暴击和一次独立判定的 60% 追击。承伤按靶标普通攻击计算，命中 102%、暴击 18%、暴伤 150%。承伤次数为生命除以预计承伤后向上取整，含致命一击。不计阵型、全队加成、护盾与特殊被动。</p></article>
 <article><h3>队战结算顺序</h3><p>① 命中率 = 命中 − 闪避。暴击率 = 暴击 − 抗暴。控制率 = 基础概率 + 控制命中 − 控制抵抗。概率均限制在 0% 至 100%。</p>
 <p>② 有效防御 = 防御 × (1 − 穿透)。防御系数 = 攻击 ÷ (攻击 + 0.65 × 有效防御)。</p>
 <div class=equation>每段伤害 = (攻击 × 技能倍率 + 附加值) × 克制 × 暴击倍率 × 技能增伤 × 防御系数 × (1 − 减伤)</div>
 <p>③ 克制 ×1.2，普通暴伤基础 150%。每段最后向下取整，命中至少 1 点。优先扣盾，穿盾仍受防御影响。吸血按实际扣血计算。</p>
 <p>④ 穿透、追击和吸血上限各 80%，减伤 65%，暴伤 300%。反击、星兽伤害同样经过防御和减伤，不判暴击或克制。灼烧每次取来源攻击的 28% 向上取整，忽略防御与减伤，仍可被护盾吸收。</p>
 <p>星镜试炼共用防御公式，镜核防御为 0，保留单人试炼的追击、回复及护盾规则，不判暴击、闪避或克制。</p></article>`,'研2','forge')
}
let previewSet=-1
function forgePanel(){
 let j=current,p=pathOf(j),g=p.gear[slot],grade=g?.grade||0
 let sel=previewSet>=0?previewSet:g?.set??growthType[j]
 const fee=gradeFee(g||{}).hammer
 const header=`<div class=row>✧ ${names[j]}　<small>星铁 ${S.ore} · 锤 ${S.hammer} · 露 ${S.dew}</small></div>
 <div class=slots>${p.gear.map((v,i)=>`<button class="piece ${i===slot?'chosen':''}" data-go=铸位${i}>${setPic(v?.set??growthType[j],i)}<b>${v?'+'+v.lv:'待铸'}</b>${armSlots[i]}</button>`).join('')}</div>
 <div class=forgeNav>${back('研2','基础强化')}${back('玉作','宝石工房')}${back('验算','伤害试算')}</div>`
 const setBlock=`<article><div class=row><strong>套装试穿</strong><small>点选查看变化</small></div>
 ${back('铸图','星海武库 · 12 套新图纸')}<div class=setPick>${themes.slice(0,6).map((t,k)=>`<button data-go=试套${k} class="${sel===k?'marked':''}">${t}${g?.set===k?' ✓':''}</button>`).join('')}</div>
 <p>${themes[sel]}　2 件 · ${setTwo[sel]}　4 件 · ${setFour[sel]}</p>
 ${contrast(j,{set:sel,lv:g?.lv||1})}<small>同级靶标 · 100% 攻击 · 绿色代表改善</small>
 ${sel===g?.set?'':act(g?'穿戴试选套装':'铸造并装备 · 1,000 金币','装套'+sel)}</article>`
 let body=''
 if(g){
 const gain=[2,4,3,2][slot],role=roles[[0,1,2,0][slot]]
 body=`<article class=qualityCard><div class=row><strong>${grades[grade]} · ${armName(g.set,slot)}</strong><small>${role} +${(g.lv+2)*(slot===1?2:1)+gain*grade}%</small></div>
 <p>${grades.map((n,k)=>k<=grade?'<b class=up>'+n+'</b>':n).join('　›　')}</p>
 ${grade===4?'已达最高品质':`<small>下一级　${role}再加 ${gain} 个百分点</small>${contrast(j,{grade:grade+1})}${act('升为'+grades[grade+1]+' · '+fee+' 锻星锤','进品')}`}</article>
 <article><div class=row><strong>双词条洗练</strong><small>辉露 × ${S.dew}</small></div>
 ${[0,1].map(k=>`<div class=row>${g.mods?cutText(g.mods[k]):'未洗练'}${g.mods&&!g.offer?back('锁词'+k,g.lock===k?'已锁定':'锁定'):''}${g.offer?'<b> → '+cutText(g.offer[k])+'</b>':''}</div>`).join('')}
 ${g.offer?contrast(j,{mods:g.offer})+flex(back('弃词','保持原状')+back('留词','采用新属性')):`<p>可出现 ${moldPools[slot].map(i=>attrs[affixes[i][0]]).join('、')}，每条分三档。最多锁定一条，候选可留待下次确认。</p>${act('生成候选 · '+(g.lock!=null?3:1)+' 辉露','洗词')}`}
 </article><article><div class=row>${g.gem?gemText(g.gem):'未镶嵌宝石'}${back('玉作','前往镶嵌')}</div></article>`
 }
 render('星铸工坊',header+(g?body+setBlock:setBlock+'<p>先铸造这一部位，即可升品、洗练和镶嵌。更换套装时保留该部位的所有养成。</p>')+flex(back('背包','材料来源')+back('巡游宝箱','领取巡游')),'研2','forge')
}
function lapidary(){
 let i=stoneColor,g=pathOf(current).gear[slot]
 render('宝石工房',`<div class=row>星铁 × ${S.ore} ${back('巡游宝箱','前往巡游')}</div>
 <div class=forgeNav>${back('锻锤','锻锤 · 3 铁')}${back('调露','调露 · 2 铁')}${back('琢玉','制'+jewels[i]+' · 3 铁')}</div>
 <article><div class=row>${names[current]} · ${parts[slot]} ${back('精锻','切换部位')}</div><p>${g?.gem?gemText(g.gem):g?'空镶孔 · 更换会返还旧宝石':'请先前往星铸工坊铸造此部位'}</p>${g?.gem?back('卸玉','免费卸下'):''}</article>
 ${gemStock()}<p>选择颜色。3 颗同色同级宝石可合成 1 颗上级宝石，最高 5 级。库存不包含已镶嵌的宝石。</p>
 ${S.jewels[i].map((v,k)=>`<div class=gemRail><div>${gemText([i,k+1])}<small>库存 × ${v}</small></div>${k<4&&v>=3?back('合玉'+k,'合成') :''}${g&&v?back('镶玉'+k,'镶嵌'):''}</div>`).join('')}
 ${flex(back('精锻','返回星铸')+back('背包','旅行背包'))}`,'精锻','forge')
}
function forgeUI(n){
 if(n==='背包'){bagTab=0;return hold()}
 if(/^藏页[0-5]$/.test(n)){bagTab=+n[2];return hold()}
 if(n==='藏有'){bagOnly=!bagOnly;return hold(bagPick)}
 if(n==='藏序'){bagDesc=!bagDesc;hold(bagPick);document.querySelector('.packItem[aria-pressed=true]')?.scrollIntoView({block:'nearest'});return}
 if(/^货\d+$/.test(n))return hold(+n.slice(1))
 if(n==='星潮'||n.startsWith('来信')){if(n!=='星潮')joinFocus=+n.slice(2);return recruit()}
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
 if(n==='星坊'||n==='精锻'||n==='玉作'||n.startsWith('玉色')){
  if(n==='星坊'||!S.heroes[current]?.own||document.querySelector('.inventoryPage')){
   current=S.team[0];slot=0;sourceView='旅伴'
  }
  if(n.startsWith('玉色'))stoneColor=+n[2]
  previewSet=-1
  return n==='玉作'||n.startsWith('玉色')?lapidary():forgePanel()
 }
 const op=n.slice(0,2),id=+n.slice(2)
 if(op==='铸位'){slot=id;previewSet=-1;return forgePanel()}
 if(op==='试套'){previewSet=id;return repaintForge(false,false)}
 if(op==='装套'){
  if(!themes[id]||id>=6&&!armOpen(id-6))return msg('请先解锁图纸')
  let g=pathOf(current).gear[slot]
  if(g)g.set=id
  else if(!smith(current,slot,id))return msg('金币不足')
  previewSet=-1;draw();return forgePanel()
 }
 if(['调露','锻锤','琢玉','合玉'].includes(op)){
  if(!craft(op,stoneColor,id+1))return msg('材料不足')
  repaintForge(true);return msg('合成成功')
 }
 if(!['进品','洗词','锁词','留词','弃词','镶玉','卸玉'].includes(op))return false
 const before=stats(current).power
 if(!workGear(current,slot,op,op==='锁词'?id:stoneColor,id+1))return msg('请核对材料数量或当前装备')
 repaintForge(op.endsWith('玉'))
 const d=stats(current).power-before
 if(d)return msg('战力 '+signed(d))
}
function repaintForge(gems,save=true){
 const y=document.querySelector('.forge')?.scrollTop||0
 if(save)draw()
 gems?lapidary():forgePanel()
 document.querySelector('.forge').scrollTop=y
}
