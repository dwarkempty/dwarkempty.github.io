// 星海相逢。好友与消息存在服务端，不写进游客或账号的存档。
const social60=(()=>{
 const rpc=cloud59.social,esc=x=>pEsc(String(x??''))
 const avatar=j=>face(crewIds.includes(j)?j:0)
 const icon='<svg viewBox="0 0 32 32" width="22" height="22" fill="none" aria-hidden="true"><path d="M4 6h24v16H15l-7 6v-6H4Z" stroke="#ffe6a1" stroke-width="2" stroke-linejoin="round" fill="#275b91"/><path d="m15 7 2.1 5.1L23 14l-5.9 1.9L15 21l-2-5.1L7 14l6-1.9Z" fill="#fff4b8"/><path d="M25 1v8m-4-4h8" stroke="#bdfcff" stroke-width="2"/></svg>'
 let data=null,channel=0,page='friends',list=[],search=0,epoch=0,notice=false,working=false,opened=false
 let lastRead=0,pending=false,latest=0,clock=0,stage=0
 const drafts=new Map()
 const root=()=>game.querySelector('#cover:not([hidden]) .social60')
 const $=selector=>root()?.querySelector(selector)
 const find=id=>data?.people.find(p=>p.id===id)
 const count=state=>data?.people.filter(p=>p.state===state).length||0
 const badge=()=>data?.people.some(p=>p.unread||p.state==='in')
 const entry=()=>'<button class="gate60 '+(notice?'dot':'')+'" data-go="好友">'+icon+'好友</button>'
 function dot(on){
  notice=!!on
  game.querySelector('.gate60')?.classList.toggle('dot',notice)
 }
 const btn=(op,t,cls='')=>'<button type=button class="'+cls+'" data-social="'+op+'">'+t+'</button>'
 const hint=txt=>'<div class=empty60>'+icon+'<p>'+txt+'</p></div>'
 const lookup={no_session:'登录状态已失效，请重新登录。',need_save:'请先在云存档中上传或读取进度。',not_joined:'请重新进入好友页面。',bad_peer:'不能添加自己，请输入对方的 UID。',unknown_user:'没有找到这位领航员，请确认 UID，或请对方先打开好友。',unavailable:'此操作暂不可用。',not_friend:'双方还不是好友，无法私聊。',already:'好友或申请已存在，请刷新列表。',cooldown:'发言或申请太频繁，稍等再试。',bad_length:'请输入 1～160 个字。',full:'一方的好友数量已达 50 人。',many_requests:'待回应的申请已满，请先撤回部分申请。',request_missing:'申请已处理，请刷新。'}
 function fail(e){
  const txt=lookup[e?.message]||(/jwt|token|auth|session/i.test(e?.message||'')?'请重新登录后再试。':'暂时无法连接，请稍后重试。')
  return txt
 }
 function say(s,bad=false){
  const el=$('.info60')
  if(el){el.textContent=s;el.classList.toggle('bad60',bad)}
 }
 function emit(text){msg(text);harborSound.cue('select')}
 function cover(body){
  render('星海相逢',body,'关','social60')
  const el=root()
  el.addEventListener('click',event=>{
   const b=event.target.closest('button')
   if(!b||b.dataset.go)return
   event.stopPropagation()
   if(b.dataset.social)dispatch(...b.dataset.social.split(':'))
  })
  el.addEventListener('submit',e=>{
   e.preventDefault();e.stopPropagation()
   if(e.target.classList.contains('send60'))send()
   if(e.target.classList.contains('search60'))searchUID()
  })
 }
 function blank(why){
  const guest=cloud59.lab||!cloud59.owner
  cover('<div class=sky60><small>暮星港　／　通讯台</small><h2>星海相逢</h2><span>从这里，遇见另一盏星灯。</span></div>'+
   '<div class=empty60>'+icon+'<strong>'+(guest?cloud59.lab?'满练试玩版仅支持单机':'登录后开启好友与聊天':'正在连接暮星港')+'</strong><p>'+(why||'')+'</p></div>'+
   (cloud59.lab?'':'<button class="join60 gold60" data-go="账号与云存档">账号与云存档　›</button>')+
   (!guest?btn('reload','重新连接','join60'):'')+
   '<p class=privacy60>进入频道会展示云端昵称、头像、等级和 UID。世界消息保留 7 天，好友私聊保留 30 天。</p>')
 }
 async function open(){
  const turn=++epoch
  page='friends';channel=search=0;working=pending=false;list=[]
  if(cloud59.lab||!cloud59.owner){
   blank(cloud59.lab?'请用正常游玩版登录测试员账号。':'请先登录，上传本机进度或读取云端存档。游客进度会保留在本机。');return
  }
  blank('正在读取好友与申请…')
  try{
   const result=await rpc('join')
   if(!root()||turn!==epoch)return
   data=result;opened=true;localStorage.setItem(cloud59.gameKey+'.social','1');dot(badge())
   page=count('in')&&!count('friend')?'requests':'friends'
   show(page)
  }catch(e){if(root()&&turn===epoch){blank(fail(e));const el=$('.empty60 strong');if(el)el.textContent='好友服务暂不可用'}}
 }
 function tabs(){
  const unread=data.people.reduce((a,p)=>a+(p.unread||0),0)
  const tab=(id,title,n=0)=>btn('tab:'+id,title+(n?'<i>'+Math.min(n,99)+'</i>':''),page===id||page==='dm'&&id==='friends'?'chosen60':'')
  return '<div class=tabs60>'+tab('world','世界')+tab('friends','好友',unread)+tab('requests','申请',count('in'))+tab('blocked','屏蔽')+'</div>'
 }
 const me=()=>'<div class=me60>'+avatar(data.portrait)+'<div><b>'+esc(data.name)+'</b><small>UID '+data.me+'</small></div>'+btn('copy','复制 UID')+btn('refresh','刷新')+'</div>'
 const chat=()=>page==='world'||page==='dm'
 function show(next,id=0){
  if(working)return
  if($('.send60 input'))drafts.set(channel,$('.send60 input').value)
  page=next;channel=Number(id);search=0;list=[];latest=0;lastRead=0;pending=false;epoch++;clock=0
  const p=find(channel)
  const header=page==='dm'?'<div class=me60>'+btn('tab:friends','‹','back60')+avatar(p?.portrait)+'<div><b>'+esc(p?.nick)+'</b><small>私聊 · UID '+channel+'</small></div>'+btn('more:'+channel,'管理')+'</div>':me()
  const searchBar='<form class=search60><input aria-label="好友 UID" inputmode=numeric maxlength=12 autocomplete=off placeholder="输入领航员 UID"><button class=gold60>查找好友</button></form>'
  const talk='<div class=room60><span>'+(channel?'好友私聊　·　保留 30 天':'世界频道　·　保留 7 天')+'</span><small>最近 60 条</small></div>'+
   '<div class=feed60 role=log aria-label="聊天记录">'+hint('正在接收消息…')+'</div>'+
   '<form class=send60><input maxlength=160 autocomplete=off enterkeyhint=send aria-label="聊天内容" placeholder="'+(channel?'发送私信…':'和大家打个招呼…')+'"><button class=gold60>发送</button></form>'
  cover(header+tabs()+'<div class=info60 role=status></div>'+(chat()?talk:(page==='friends'?searchBar:'')+'<div class=roster60></div>'))
  if(chat()){
   $('.send60 input').value=drafts.get(channel)||''
   messages()
  }else{people();refresh(false)}
 }
 function updateTabs(){
  const el=$('.tabs60')
  if(el)el.outerHTML=tabs()
  dot(badge())
 }
 function userCard(u,compact=false){
  const n=u.id,online=u.online?'在线':'离线'
  let actions=''
  if(u.state==='new')actions=btn('apply:'+n,'加好友','gold60')
  if(u.state==='in')actions=btn('decline:'+n,'拒绝')+btn('accept:'+n,'同意','gold60')
  if(u.state==='sent')actions=btn('cancel:'+n,'撤回申请')
  if(u.state==='blocked')actions=btn('unblock:'+n,'解除屏蔽')
  if(u.state==='friend')actions=btn('dm:'+n,'私聊'+(u.unread?' · '+u.unread:''),'gold60')
  if(!compact&&u.state!=='blocked')actions+=btn('more:'+n,'⋯','more60')
  return '<article class=person60>'+avatar(u.portrait)+'<div><b>'+esc(u.nick)+'</b><small>UID '+n+'</small><small class="'+(u.online?'on60':'')+'">Lv. '+u.lvl+'　'+online+'</small></div>'+actions+'</article>'
 }
 function people(){
  const el=$('.roster60')
  if(!el||!data)return
  const section=(title,state)=>'<h3>'+title+'</h3>'+data.people.filter(p=>p.state===state).map(p=>userCard(p)).join('')
  let html=''
  if(page==='friends'){
   if(search&&find(search)&&find(search).state!=='friend')html='<h3>查找结果</h3>'+userCard(find(search))
   html+=section('我的好友　'+count('friend')+' / 50','friend')
   if(!count('friend')&&!search)html+=hint('还没结识好友。分享上方 UID，或在世界频道点头像发送申请。')+btn('tab:world','去世界频道　›','join60')
  }else if(page==='requests'){
   if(count('in'))html+=section('收到的申请　'+count('in'),'in')
   if(count('sent'))html+=section('已发出的申请　'+count('sent'),'sent')
   if(!html)html=hint('暂无待处理的申请。')
  }else html=count('blocked')?section('屏蔽名单','blocked'):hint('暂无屏蔽的领航员。')
  if(el.innerHTML!==html)el.innerHTML=html
 }
 async function refresh(manual){
  if(working||pending)return
  const turn=epoch
  pending=true
  try{
   const result=await rpc(manual?'join':search?'find':'list',manual?0:search)
   if(!root()||epoch!==turn||working)return
   data=result
   if(page==='dm'&&find(channel)?.state!=='friend'){show('friends');return}
   if(manual){search=0;const head=$('.me60');if(head&&page!=='dm')head.outerHTML=me()}
   updateTabs();people()
   if(manual){if(chat()){list=[];latest=0;$('.feed60').removeAttribute('data-ready')}say('已更新好友与云端名片。')}
  }catch(e){if(turn===epoch)say(fail(e),true)}
  finally{if(turn===epoch){pending=false;if(manual&&chat())messages()}}
 }
 function renderLog(result,force){
  const el=$('.feed60')
  if(!el)return
  const pinned=force||!list.length||el.scrollHeight-el.scrollTop-el.clientHeight<66
  const keep=Date.parse(result.server)-(channel?30:7)*86400000
  const map=new Map(list.map(m=>[m.id,m]))
  for(const m of result.messages)map.set(m.id,m)
  const next=[...map.values()].filter(m=>Date.parse(m.sent)>keep).sort((a,b)=>a.id-b.id).slice(-60)
  if(el.dataset.ready&&next.length===list.length&&!result.messages.length)return
  list=next;el.dataset.ready='1'
  latest=list.at(-1)?.id||0
  const rows=list.map(m=>{
   const mine=m.sender===data.me,time=new Date(m.sent).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})
   const who=mine?avatar(m.portrait):btn('profile:'+m.sender+':'+m.id,avatar(m.portrait),'faceBtn60')
   return '<div class="line60 '+(mine?'mine60':'')+'">'+who+'<div><small>'+esc(m.nick)+' · '+esc(time)+'</small><p dir=auto>'+esc(m.body)+'</p></div></div>'
  }).join('')
  el.innerHTML=rows||hint(channel?'还没有私信，给好友写句话吧。':'还没有消息，来聊聊今天的航程吧。')
  if(pinned)el.scrollTop=el.scrollHeight
 }
 async function messages(){
  if(pending||working||!chat()||!root()||document.hidden)return
  pending=true;const turn=epoch,cursor=latest
  try{
   const result=await rpc('read',channel,'',cursor)
   if(turn!==epoch||!root()||working)return
   renderLog(result,false)
   if(channel&&cursor&&find(channel)){find(channel).unread=0;updateTabs()}
   if(lastRead===-1)say('')
   lastRead=Date.now()
  }catch(e){
   if(epoch!==turn)return
   lastRead=-1
   if(['unavailable','not_friend','no_session'].includes(e.message)){
    list=[];show('friends')
   }
   say(fail(e),true)
  }finally{if(turn===epoch)pending=false}
 }
 async function send(){
  const box=$('.send60 input'),text=box?.value.trim()
  if(!text||working)return
  const turn=++epoch
  working=true;pending=false
  $('.send60 button').disabled=true
  say('发送中…')
  try{
   const result=await rpc('send',channel,text,latest)
   if(turn!==epoch||!root())return
   if(box.value.trim()===text){box.value='';drafts.delete(channel)}
   renderLog(result,true);say('')
  }catch(e){if(turn===epoch)say(fail(e),true)}
  finally{if(turn===epoch){working=false;if($('.send60 button'))$('.send60 button').disabled=false}}
 }
 function searchUID(){
  const id=$('.search60 input')?.value.trim()
  if(!/^[1-9]\d{0,11}$/.test(id)||Number(id)===data.me){say('请输入其他领航员的数字 UID。',true);return}
  mutate('find',Number(id))
 }
 async function mutate(op,id,mid=0){
  if(working)return
  const turn=++epoch
  working=true;pending=false;say('正在处理…')
  try{
   const result=await rpc(op,id,'',mid)
   if(epoch!==turn||!root())return
   data=result;search=op==='find'?id:0
   updateTabs();say('');working=false
   if(op==='find'&&chat()){
    search=0;manage(id,mid)
   }else if(op==='find'&&find(id)?.state==='friend')manage(id,mid)
   else if(op==='block'||op==='remove'){drafts.delete(id);show('friends')}
   else if(op==='accept')show('friends')
   else people()
   const label={apply:'已发出好友申请',accept:'你们已成为好友',decline:'已拒绝申请',cancel:'已撤回申请',remove:'已解除好友关系',block:'已屏蔽',unblock:'已解除屏蔽',report:'已提交举报'}[op]
   if(label)emit(label)
  }catch(e){if(turn===epoch){search=0;people();say(fail(e),true)}}
  finally{if(turn===epoch)working=false}
 }

 function manage(id,mid=0){
  const u=find(id)
  if(!u)return
  const modal=document.createElement('dialog')
  modal.className='menu60 moneyDialog'
  modal.innerHTML='<h3>领航员名片</h3>'+userCard(u,true)+'<section>'+(
   u.state==='friend'?btn('remove:'+id,'解除好友','danger60'):'')+btn('block:'+id,'屏蔽')+
   (mid?btn('report:0:'+mid,'举报消息'):'')+'</section>'+btn('close','返回','join60')
  modal.onkeydown=e=>e.stopPropagation()
  modal.onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   e.stopPropagation();modal.close()
   dispatch(...b.dataset.social.split(':'))
  }
  modal.onclose=()=>modal.remove()
  game.append(modal);modal.showModal()
 }
 async function dispatch(op,arg,extra){
  if(working)return
  const id=+arg,mid=+extra||0
  if(op==='close')return
  if(op==='copy'){
   try{await navigator.clipboard.writeText(String(data.me));emit('UID 已复制')}
   catch{say('我的 UID　'+data.me+'　可长按复制')}
   return
  }
  if(op==='tab')return show(arg)
  if(op==='dm')return show('dm',id)
  if(op==='refresh')return refresh(true)
  if(op==='reload')return open()
  if(op==='more')return manage(id)
  if(op==='profile')return mutate('find',id,mid)
  if(op==='block'||op==='remove'||op==='report'){
   const label={block:'屏蔽这位领航员',remove:'解除好友关系',report:'举报这条消息'}[op]
   const text=op==='block'?'双方将解除好友关系，无法继续私聊或看到对方的世界消息。':op==='report'?'管理员将能查看这条消息。':'双方将不能继续私聊。'
   return archives.ask(label+'？','<p>'+text+'</p>','确认',()=>mutate(op,id,mid))
  }
  return mutate(op,id)
 }
 function route(n){
  if(n==='好友'){open();return true}
  if(root()&&n==='关'&&page==='dm'&&!working){show('friends');return true}
  if(root()&&n){epoch++;list=[];drafts.clear();working=pending=false}
  return false
 }
 function boot(){
  if(!cloud59.owner||cloud59.lab)return
  const ping=async()=>{
   if(document.hidden||war||working||pending||!opened&&localStorage.getItem(cloud59.gameKey+'.social')!=='1')return
   if(root()){
    if(!data||!$('.tabs60')||game.querySelector('.menu60'))return
    if(chat()){if(++clock%7===0){refresh(false)}else messages()}
    else if(++clock%3===0)refresh(false)
   }else if(++stage%8===1){
    try{const r=await rpc('ping');dot(r.new)}catch{}
   }
  }
  setInterval(ping,3000)
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)ping()})
  window.addEventListener('online',ping)
 }
 return {entry,route,boot}
})()
