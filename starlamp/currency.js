// Premium crystals, earnable starlight and summon tickets are separate balances.
const currency=(()=>{
 const ids=['gold','gem','glow','tickets','shards','stone']
 const labels=['金币','星晶','星芒','唤星券','星尘','进阶石']
 function icon(k){
  const i=ids.indexOf(k)
  return i<0?'':'<i class="moneyIcon" style="--ix:'+i%3*50+'%;--iy:'+Math.floor(i/3)*100+'%" role="img" aria-label="'+labels[i]+'"></i>'
 }
 const count=k=>short(S[k])
 const chip=k=>'<button class="chip moneyChip" data-go="星芒兑换" aria-label="'+prizes[k][1]+' · 点击兑换">'+icon(k)+count(k)+'</button>'
 const bar=()=>'<button class=moneyBar data-go="星芒兑换">'+['gold','gem','glow','tickets'].map(k=>'<span>'+icon(k)+count(k)+'</span>').join('')+'<b>＋</b></button>'
 function init(){
  S.glow??=0
  prizes.glow=['星','星芒']
 }
 function quote(n){
  const bells=S.glowOnly?0:bellSpend(n)
  const tickets=S.glowOnly?0:Math.min(S.tickets,n-bells)
  return {bells,tickets,amount:(n-bells-tickets)*160}
 }
 function exchange(n){
  if(!Number.isSafeInteger(n)||n<=0||S.gem<n||!Number.isSafeInteger(S.glow+n))return false
  S.gem-=n;S.glow+=n
  return true
 }
 function open(need=0){
  if(document.querySelector('.moneyDialog'))return
  const dlg=document.createElement('dialog')
  dlg.className='moneyDialog';dlg.setAttribute('aria-label','星晶兑换星芒')
  document.body.append(dlg)
  function paintWallet(){
   dlg.innerHTML=`<div class=mTitle><strong>星晶兑换</strong><button data-close aria-label="关闭">×</button></div>
    <div class=mRate><div>${icon('gem')}<b>星晶　${count('gem')}</b><small>星灯宝库 · 模拟内购</small></div><strong>1 ∶ 1<br>➜</strong><div>${icon('glow')}<b>星芒　${count('glow')}</b><small>活动奖励 · 唤星</small></div></div>
    <p>${need?'本次唤星还差 '+fmt(need)+' 星芒。兑换后请重新唤星。':'每次唤星消耗 160 星芒，十连消耗 1,600 星芒。'}</p>
    <label>兑换数量<input type=number min=1 max="${S.gem}" step=1 inputmode=numeric value="${need||160}"></label>
    <div class=mOptions>${[160,800,1600].map(v=>'<button data-value="'+v+'">'+v+'</button>').join('')}</div>
    <button class=mConfirm>确认兑换</button><p class=mNote aria-live="polite"></p>
    `
   const input=dlg.querySelector('input'),ok=dlg.querySelector('.mConfirm'),note=dlg.querySelector('.mNote')
   const preview=()=>{
    const n=input.valueAsNumber
    ok.disabled=!Number.isSafeInteger(n)||n<=0||n>S.gem
    ok.textContent=ok.disabled?(n>S.gem?'星晶不足':'请输入正整数'):'兑换 '+fmt(n)+' 星芒'
    note.textContent='仅支持星晶换星芒。确认后无法反向兑换。'
   }
   input.oninput=preview
   dlg.querySelectorAll('[data-value]').forEach(b=>b.onclick=()=>{input.value=b.dataset.value;preview()})
   ok.onclick=()=>{
    const n=input.valueAsNumber
    if(!exchange(n))return
    saveTown();refresh();harborSound.cue('collect');paintWallet()
    dlg.querySelector('.mNote').textContent='已兑换 '+fmt(n)+' 星芒'
   }
   dlg.querySelector('[data-close]').onclick=()=>dlg.close()
   preview()
  }
  dlg.onclose=()=>dlg.remove()
  dlg.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation()})
  paintWallet();dlg.showModal()
 }
 function refresh(){
  game.querySelectorAll('header .moneyChip').forEach((el,i)=>el.outerHTML=chip(['gold','gem','glow'][i]))
  game.querySelectorAll('.moneyBar').forEach(el=>el.outerHTML=bar())
  if(game.querySelector('.pool21'))summon()
  else if(game.querySelector('.instantLoot,.pool.result')&&lastLoot.length)results(true)
  else if(game.querySelector('.inventoryPage'))hold(bagPick)
 }
 return {icon,bar,chip,init,quote,exchange,open,count}
})()

