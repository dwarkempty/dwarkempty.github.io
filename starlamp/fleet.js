let fleetDraft
function openFleet(){
 fleetDraft={team:[...S.team],form:S.form,slot:-1,house:-1,edits:{},book:S.fleetBook||{},active:S.fleetSlot||0}
 fleetView()
}
function fleetView(){
 const d=fleetDraft,{team,form,slot,house,active}=d,f=forms[form]
 const at=team[slot],score=power(team),diff=score-power(),echo=echoBonus({team,heroes:S.heroes})
 const delta=n=>n>0?'+'+n.toLocaleString():n.toLocaleString()
 const btn=(key,label,sel=false)=>`<button data-go="列${key}" class="${sel?'chosen':''}" aria-pressed="${sel}">${label}</button>`
 const line=(start,end,title)=>`<div class=fline><span>${title}</span>${Array.from({length:end-start},(_,k)=>{
  let i=start+k,j=team[i]
  return btn('位'+i,j==null?'<em>＋</em>空位':face(j)+'<b>'+shortHero(j)+'</b><i>'+(i+1)+'</i>',i===slot)
 }).join('')}</div>`
 const list=sorted(true).filter(j=>house<0||element[j]===house)
 const order=crew(0,team,form).sort((a,b)=>b.speed-a.speed)
 const c=document.querySelector('#cover'),scroll=c.querySelector('.fpool')?.scrollTop||0
 c.hidden=false
 c.innerHTML=`<section class=fleet role=dialog aria-label=队伍编成>
 <div class=fhead>${btn('退','‹ 放弃返回')}<strong>星海列阵</strong>${btn('明','战力明细')}</div>
 <div class=fbooks>${['一','二','三'].map((x,i)=>btn('案'+i,'方案'+x+(!d.book[i]&&i!==S.fleetSlot&&i!==0?' ＋':''),active===i)).join('')}</div>
 <div class=fscore>✦ ${score.toLocaleString()} <small class="${diff<0?'loss':''}">${diff?delta(diff):'战力'}</small><span>晚钟 +${echo}% ${echo!==echoBonus(S)?'('+delta(echo-echoBonus(S))+'%)':''}</span></div>
 <div class=fsea>
 <div class=fforms>${forms.map((x,i)=>btn('阵'+i,'<span>'+x.name+'</span><small>'+'◆'.repeat(x.front)+' · '+'◇'.repeat(5-x.front)+'</small>',i===form)).join('')}</div>
 <div class=fnote>${f.note}</div>
 ${line(0,f.front,'前排')}${line(f.front,5,'后排')}
 </div>
 <div class=ford>首轮速度 <span>${order.map(u=>shortHero(u.j)).join(' › ')}</span></div>
 <div class=fhint>${at!=null?names[at]+' · 点头像互换或替补':team.length<5?'点下方旅伴上阵 · 点阵中头像调位':'点阵中头像，再选站位或替补'}${at!=null?btn('撤','撤下'):team.length<5?btn('补','补齐队伍'):btn('复','还原')}</div>
 <div class=ffilter>${['全部',...houses].map((x,i)=>btn('系'+i,x,i-1===house)).join('')}</div>
 <div class=fpool>${list.map(j=>btn('选'+j,face(j)+'<i class="'+(team.includes(j)?'deployed':'reserve')+'">'+ (team.includes(j)?'✓ 上阵':'Lv.'+S.heroes[j].level)+'</i><b>'+shortHero(j)+'</b>',j===at)).join('')||'<span>暂无该系旅伴</span>'}</div>
 <div class=fend>${btn('存','保存方案' + ['一','二','三'][active])}${btn('行','保存并前往'+formationTo+' ›')}</div>
 </section>`
 c.querySelector('.fpool').scrollTop=scroll
}
function fleetAction(n){
 if(!fleetDraft)return false
 const d=fleetDraft,t=d.team,i=+n.slice(2),a=d.slot
 if(n==='关'&&document.querySelector('.box [data-go=列回]'))n='列回'
 if(!n.startsWith('列')){fleetDraft=null;return false}
 switch(n[1]){
 case '退':fleetDraft=null;go(formationTo==='出征'?'关':formationTo);return true
 case '明':
  show('试排 · 战力明细',`<p>个人战力 + 淬炼，再计晚钟共鸣和灯塔。阵型加成只影响实战。</p>
  ${crew(0,t,d.form).map(u=>`<p>${u.front?'前':'后'} · ${u.name}　✦ ${stats(u.j).power}<br>攻击 ${u.atk}　防御 ${u.def}　生命 ${u.hp}　速度 ${u.speed}</p>`).join('')}
  <p>淬炼 +${S.atk}　灯塔 +${lightPower(S.beacon.lights,t)}<br>守钟人上阵触发晚钟，与领航员同行额外 +3%。以上属性未计远航环境。</p>${act('返回试排','列回')}`)
  document.querySelector('.box button').dataset.go='列回';return true
 case '案':{
  if(i===d.active)return true
  d.edits[d.active]={team:[...t],form:d.form}
  const p=d.edits[i]||d.book[i]||{team:S.team,form:S.form}
  if(!Array.isArray(p.team)||!p.team.length||p.team.length>5||new Set(p.team).size!==p.team.length||!p.team.every(j=>Number.isInteger(j)&&S.heroes[j]?.own)||!forms[p.form]){msg('方案不可用');return true}
  d.team=[...p.team];d.form=p.form;d.active=i;d.slot=-1;break
 }
 case '阵':d.form=i;break
 case '系':d.house=i-1;document.querySelector('.fpool').scrollTop=0;break
 case '复':{const saved=d.book[d.active];d.team=[...(saved?.team||S.team)];d.form=saved?.form??S.form;d.slot=-1;break}
 case '补':{
  const extra=sorted(true).filter(j=>!t.includes(j)).sort((a,b)=>stats(b).power-stats(a).power).slice(0,5-t.length)
  t.push(...extra);d.slot=-1;break
 }
 case '撤':
  if(t.length===1){msg('至少保留一位旅伴');return true}
  if(a>=0)t.splice(a,1)
  d.slot=-1;break
 case '位':case '选':{
  let pos=n[1]==='位'?i:t.indexOf(i)
  if(pos>=t.length){d.slot=-1;msg('点下方旅伴填入首个空位');break}
  if(pos>=0){
   if(a<0)d.slot=pos
   else{[t[a],t[pos]]=[t[pos],t[a]];d.slot=-1}
  }else if(S.heroes[i]?.own){
   if(a>=0)t[a]=i
   else if(t.length<5)t.push(i)
   else{msg('请先点选要替换的上阵旅伴');return true}
   d.slot=-1
  }
  break
 }
 case '存':case '行':
  S.fleetBook={...d.book,[S.fleetSlot||0]:{team:[...S.team],form:S.form},[d.active]:{team:[...t],form:d.form}}
  S.team=[...t];S.form=d.form;S.fleetSlot=d.active;fleetDraft=null;draw()
  if(n==='列行')go(formationTo)
  else{openFleet();msg('已保存方案'+['一','二','三'][d.active])}
  return true
 }
 fleetView()
 return true
}
