// 套装 0–5 沿用旧装备。6–17 通过全港图纸解锁，部位保留强化、洗练与镶嵌。
const blueprints=[
 ['巡帆','破风弯刀','船长帽','领港大衣','定浪靴','speed',12,'hit',14,'follow',14,'高速先手'],
 ['贝歌','潮音竖琴','贝珠冠','星贝衣','珍珠靴','resist',12,'anti',12,'guard',9,'抗控护航'],
 ['黑炉','裂火双刃斧','熔岩盔','炽铁甲','赤铜胫','pierce',9,'crit',8,'critDmg',27,'破甲强攻'],
 ['朝日','日冕长弓','曙光冠','鎏金甲','翼行靴','crit',7,'hit',14,'critDmg',32,'暴击狙击'],
 ['弦月','新月法杖','月相帽','银绣袍','暮紫靴','control',10,'speed',12,'resist',17,'冰封控场'],
 ['青林','嫩枝枪','林羽兜帽','森叶衣','巡林履','dodge',4,'resist',12,'speed',18,'闪避辅助'],
 ['机巧','擒星机弩','齿轮镜','巧匠夹克','铜轮靴','follow',7,'hit',12,'pierce',18,'连击穿透'],
 ['冬湾','凝霜三叉戟','冰晶冠','雪绒袍','霜绒靴','anti',7,'guard',6,'resist',22,'坚守前排'],
 ['绯棘','玫瑰细剑','蔷薇帽','红缎衣','剑士靴','leech',6,'crit',7,'follow',17,'追击吸血'],
 ['夜痕','双影短匕','暮影面具','潜行甲','无声履','speed',13,'dodge',4,'crit',14,'后排突袭'],
 ['龙鳞','海蛟重剑','碧鳞盔','深海甲','鳍骨靴','guard',4,'anti',10,'leech',14,'减伤回复'],
 ['白昼','逐光祷书','白羽冠','晴昼袍','圣光履','resist',10,'speed',14,'dodge',7,'辅助自保']
].map(([name,...xs],id)=>({id,name,items:xs.slice(0,4),bonus:[[xs[4],xs[5]],[xs[6],xs[7]],[xs[8],xs[9]]],tip:xs[10]}))
const bonusText=([k,v])=>attrs[k]+' +'+v+(k==='speed'?'':'%')
for(const p of blueprints){themes.push(p.name);setTwo.push(bonusText(p.bonus[1]));setFour.push(bonusText(p.bonus[2]))}
const armIcon=(i,s)=>`<span class="tile atlasArm arm${Math.floor(i/6)}" style="background-position:${s*100/3}% ${(i%6)*20}%"></span>`
const armName=(id,s)=>id>=6?blueprints[id-6].items[s]:themes[id]+parts[s]
const armSlots=['武器','头饰','衣甲','鞋履']
const armCost=i=>({['nx'+i]:3,['nx'+((i+5)%12)]:2})
const armOpen=i=>S.night.plans.includes(i)
function addArmStats(gear,add){
 const counts=Array(blueprints.length).fill(0)
 for(const g of gear)if(g&&g.set>=6)counts[g.set-6]++
 for(const [i,count] of counts.entries()){
  if(!count)continue
  const p=blueprints[i]
  if(gear[0]?.set===i+6)add(...p.bonus[0])
  if(count>=2)add(...p.bonus[1])
  if(count===4)add(...p.bonus[2])
 }
}
function unlockArm(i){
 if(!blueprints[i]||armOpen(i)||!pay(armCost(i)))return false
 S.night.plans.push(i);return true
}
function fitting(j,id,s){
 const old=pathOf(j).gear
 return old.map((g,k)=>s===4||s===k?{...(g||{lv:1}),set:id}:g)
}
function fittingBill(j,s){
 return pathOf(j).gear.reduce((a,g,k)=>a+(!g&&(k===s||s===4)?1000:0),0)
}
function armEquip(j,i,s){
 if(!S.heroes[j]?.own||!blueprints[i]||!armOpen(i)||![0,1,2,3,4].includes(s))return false
 const fee=fittingBill(j,s)
 if(S.gold<fee)return false
 const gear=fitting(j,i+6,s)
 S.gold-=fee;pathOf(j).gear=gear
 return true
}
let armPick=0,armBack='夜航',armSlot=0
function armory(){
 const p=blueprints[armPick],j=current,gs=pathOf(j).gear,wear=gs.filter(g=>g?.set===armPick+6).length
 const before=projections(j),after=projections(j,fitting(j,p.id+6,armSlot))
 const locked=!armOpen(p.id),bill=fittingBill(j,armSlot),reach=armSlot===4?wear===4:gs[armSlot]?.set===p.id+6
 const coat=armSlot===4?'整套':p.items[armSlot]
 render('星海武库',`<div class=armTarget><button aria-label=切换旅伴 data-go=铸员左>‹</button>${face(j)}<div><b>${names[j]}</b><small>战力 ${fmt(stats(j).power)}　·　金币 ${short(S.gold)}</small></div><button aria-label=下一位旅伴 data-go=铸员右>›</button></div>
 <div class=lineTitle>图纸 ${S.night.plans.length} / 12　<small>解锁后全港共享</small></div>
 <div class=blueGrid>${blueprints.map((t,i)=>`<button data-go=铸选${i} aria-pressed="${armPick===i}" class="${armOpen(i)?'made':''}">${armIcon(i,0)}<small>${t.name}</small></button>`).join('')}</div>
 <article class=armDetails><div class=row><b>${p.name}　·　${p.tip}</b><small>已穿 ${wear}/4</small></div>
 <div class=armSlots>${p.items.map((t,i)=>`<button data-go=铸槽${i} aria-pressed="${armSlot===i}">${armIcon(p.id,i)}${armSlots[i]}${gs[i]?.set===armPick+6?'✓':''}</button>`).join('')}<button data-go=铸槽4 aria-pressed="${armSlot===4}">✦<br>整套</button></div>
 <div class=armBenefits><b>${coat}</b>　武器 · ${bonusText(p.bonus[0])}<br>2 件 · ${bonusText(p.bonus[1])}　4 件 · ${bonusText(p.bonus[2])}</div>
 <div class=diff>${['战力','期望输出','预计承伤','承伤次数'].map((title,i)=>{
  const gain=after[i]-before[i]
  return `<span>${title}<b>${short(after[i])}</b><small class="${gain?(i===2?-gain:gain)>0?'up':'down':''}">${gain?signed(gain):'不变'}</small></span>`
 }).join('')}</div>
 ${locked?'<small>点击下方材料可定向采集</small>'+stockBoard(armCost(p.id))+act('用上方材料解锁图纸','开铸'+p.id):reach?'<center>当前已穿戴</center>':act('装备'+coat+'　·　'+(bill?fmt(bill)+' 金币':'免费换装'),'佩铸'+p.id)}
 </article>
 <p>空部位首次打造每件 1,000 金币。已有装备免费切换，保留强化、品质、宝石和词条。试穿数值按同级靶标计算。</p>
 ${flex(back('精锻','升品洗练')+back('玉作','宝石镶嵌')+back('夜航','夜巡采集'))}`,armBack,'waterway nightPage armory')
}
function armoryUI(n){
 const k=+n.slice(2)
 if(n==='铸图'){
  armBack=document.querySelector('.academy')?'研2':document.querySelector('.forge')?'精锻':document.querySelector('.nightPage')?'夜航':'锻火坊'
  if(!['研2','精锻'].includes(armBack)||!S.heroes[current]?.own){current=S.team[0];slot=0}
  armSlot=slot;armPick=Math.max(0,(pathOf(current).gear[slot]?.set||0)-6)
 }else if(n.startsWith('铸槽')){armSlot=k;if(k<4)slot=k}
 else if(n.startsWith('铸选'))armPick=k
 else if(n.startsWith('铸员')){
  const list=S.heroes.flatMap((h,i)=>h?.own?[i]:[])
  current=list[(list.indexOf(current)+(n==='铸员左'?-1:1)+list.length)%list.length]
 }else if(n.startsWith('开铸')){
  if(!unlockArm(k)){msg('材料不足，可在外海和夜巡获得');return true}
  draw();harborSound.cue('metal');msg('全港图纸已解锁')
 }else if(n.startsWith('佩铸')){
  if(!armEquip(current,k,armSlot)){msg('金币不足或图纸未解锁');return true}
  draw();msg('已装备'+blueprints[k].name)
 }else return false
 armory()
 return true
}
