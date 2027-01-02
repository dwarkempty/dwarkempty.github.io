// 星海相逢。好友与消息存在服务端，不写进游客或账号的存档。
const social60=(()=>{
 const rpc=cloud59.social,esc=x=>pEsc(String(x??''))
 const validCrew=j=>Number.isInteger(j)&&crewIds.includes(j)
 const avatar=(j,skin)=>{j=validCrew(j)?j:0;const k=crewIds.indexOf(j),style=dresses[j]?.id===skin&&skin?dressFace(j):'--pic:url(avatars.webp);--fx:'+(k%5*25)+'%;--fy:'+(Math.floor(k/5)*25)+'%;--zoom:500%;background-position:var(--fx) var(--fy);background-size:500% 500%;background-repeat:no-repeat';return '<span aria-hidden="true" class="face newFace" style="'+style+'"></span>'}
 const titleBadge=id=>['sun','funeral'].includes(id)?honours.badge(id):''
 const titleInline=id=>['sun','funeral'].includes(id)?'<span class="chatTitle61 '+id+'">'+(id==='sun'?'✦ 晚安，太阳':'✧ 今日，死期未至')+'</span>':''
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
  paintHome()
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
   '<p class=privacy60>进入频道会展示云端昵称、头像、等级、UID 及游戏内领航员档案。世界消息保留 7 天，好友私聊保留 30 天。</p>')
 }
 async function open(initial='friends',peer=0){
  home.seq++;home.data=null;home.rows.clear()
  const turn=++epoch
  page='friends';channel=search=0;working=pending=false;list=[]
  if(cloud59.lab||!cloud59.owner){
   blank(cloud59.lab?'请用正常游玩版登录测试员账号。':'请先登录，上传本机进度或读取云端存档。游客进度会保留在本机。');return
  }
  blank('正在读取好友与申请…')
  try{
   const result=await rpc('join')
   if(!root()||turn!==epoch)return
   data=result;opened=true;rememberJoin();dot(badge())
   page=initial==='world'?'world':initial==='dm'&&find(peer)?.state==='friend'?'dm':count('in')&&!count('friend')?'requests':'friends'
   show(page,page==='dm'?peer:0)
  }catch(e){if(root()&&turn===epoch){blank(fail(e));const el=$('.empty60 strong');if(el)el.textContent='好友服务暂不可用'}}
 }
 function tabs(){
  const unread=data.people.reduce((a,p)=>a+(p.unread||0),0)
  const tab=(id,title,n=0)=>btn('tab:'+id,title+(n?'<i>'+Math.min(n,99)+'</i>':''),page===id||page==='dm'&&id==='friends'?'chosen60':'')
  return '<div class=tabs60>'+tab('world','世界')+tab('friends','好友',unread)+tab('requests','申请',count('in'))+tab('blocked','屏蔽')+'</div>'
 }
 const me=()=>'<div class=me60>'+avatar(data.portrait,data.skin)+'<div><b>'+esc(data.name)+'</b><small>UID '+data.me+'</small></div>'+btn('copy','复制 UID')+btn('refresh','刷新')+'</div>'
 const chat=()=>page==='world'||page==='dm'
 function show(next,id=0){
  if(working)return
  if($('.send60 input'))drafts.set(channel,$('.send60 input').value)
  page=next;channel=Number(id);search=0;list=[];latest=0;lastRead=0;pending=false;epoch++;clock=0
  const p=find(channel)
  const header=page==='dm'?'<div class=me60>'+btn('tab:friends','‹','back60')+avatar(p?.portrait,p?.skin)+'<div><b>'+esc(p?.nick)+'</b><small>私聊 · UID '+channel+'</small></div>'+btn('more:'+channel,'管理')+'</div>':me()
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
  return '<article class=person60>'+avatar(u.portrait,u.skin)+'<div><b>'+esc(u.nick)+'</b>'+titleInline(u.title)+'<small>UID '+n+'</small><small class="'+(u.online?'on60':'')+'">Lv. '+u.lvl+'　'+online+'</small></div>'+actions+'</article>'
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
  const blocked=new Set(data?.people.filter(p=>p.state==='blocked').map(p=>p.id)||[])
  const next=[...map.values()].filter(m=>Date.parse(m.sent)>keep&&!blocked.has(m.sender)).sort((a,b)=>a.id-b.id).slice(-60)
  if(el.dataset.ready&&next.length===list.length&&!result.messages.length)return
  list=next;el.dataset.ready='1'
  latest=list.at(-1)?.id||0
  const rows=list.map(m=>{
   const mine=m.sender===data.me,time=new Date(m.sent).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})
   const who=mine?avatar(m.portrait,m.skin):btn('profile:'+m.sender+':'+m.id,avatar(m.portrait,m.skin),'faceBtn60')
   return '<div class="line60 '+(mine?'mine60':'')+'">'+who+'<div><small>'+ (mine?esc(m.nick):btn('profile:'+m.sender+':'+m.id,esc(m.nick),'chatName61'))+titleInline(m.title)+' · '+esc(time)+'</small><p dir=auto>'+esc(m.body)+'</p></div></div>'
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
  if([...text].length>160){say('请输入 1～160 个字。',true);return}
  if(!navigator.onLine){say('当前离线，草稿已保留。',true);return}
  if(Date.now()-home.lastSend<(channel?1100:3100)){say('发送过快，请稍等片刻。',true);return}
  home.lastSend=Date.now()
  const turn=++epoch
  working=true;pending=false
  $('.send60 button').disabled=true
  say('发送中…')
  try{
   const result=await rpc('send',channel,text,latest)
   if(turn!==epoch||!root())return
   if(box.value.trim()===text){box.value='';drafts.delete(channel)}
   renderLog(result,true);say('')
  }catch(e){if(turn===epoch)say(fail(e)+' 草稿已保留，请核对后重试。',true)}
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
   else if(op==='block'||op==='remove'){drafts.delete(id);home.data=null;home.rows.clear();home.seq++;show('friends')}
   else if(op==='accept')show('friends')
   else people()
   const label={apply:'已发出好友申请',accept:'你们已成为好友',decline:'已拒绝申请',cancel:'已撤回申请',remove:'已解除好友关系',block:'已屏蔽',unblock:'已解除屏蔽',report:'已提交举报'}[op]
   if(label)emit(label)
  }catch(e){if(turn===epoch){search=0;people();say(fail(e),true)}}
  finally{if(turn===epoch)working=false}
 }

 function publicProfile(u,mid,action){
  if(!u||game.querySelector('.publicProfile61[open]'))return
  const x=u.profile&&typeof u.profile==='object'?u.profile:null,j=validCrew(x?.bg)?x.bg:validCrew(u.portrait)?u.portrait:0
  const safeNum=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max?v:null
  const progress=safeNum(x?.stage,999),owned=safeNum(x?.owned,crewIds.length),floor=safeNum(x?.floor,99999),vipLevel=safeNum(x?.vip,10)
  const display=Array.isArray(x?.display)?x.display.filter(k=>validCrew(k?.id)).slice(0,3):[]
  const box=document.createElement('dialog')
  box.className='publicProfile61';box.setAttribute('aria-label','领航员档案（只读）')
  const size=()=>{const r=game.getBoundingClientRect();box.style.width=r.width+'px';box.style.height=r.height+'px'}
  size()
  const buttons=u.state==='friend'?btn('dm:'+u.id,'私聊','gold60')+btn('remove:'+u.id,'解除好友','danger60'):u.state==='sent'?btn('cancel:'+u.id,'撤回申请'):u.state==='in'?btn('accept:'+u.id,'同意申请','gold60')+btn('decline:'+u.id,'拒绝'):u.state==='blocked'?btn('unblock:'+u.id,'解除屏蔽'):btn('apply:'+u.id,'加好友','gold60')
  box.innerHTML='<section class="profilePage remotePage61"><div class=profileArt style="'+crewArt(j)+'"></div><div class=profileTop>'+btn('close',uiIcon('back')+' 返回')+'<strong>领航员档案</strong><span>只读</span></div>'+
   '<div class=profileSpace></div><div class=profileBody><div class=identity><div class=playerIcon>'+avatar(u.portrait,u.skin)+'</div><div><div class=nickname>'+esc(u.nick)+'</div><div class=badges><b>Lv. '+esc(u.lvl)+'</b>'+(vipLevel===null?'':'<span>VIP '+vipLevel+'</span>')+'</div><small>UID '+Number(u.id)+' · '+(u.online?'在线':'离线')+'</small></div></div>'+
   '<div class=honourLink><span>称号</span>'+(titleBadge(u.title)||'未佩戴')+'</div><div class=bio>'+esc(x?x.bio||'还没有填写签名':'完整档案暂不可用，请稍后重试。')+'</div>'+
   '<div class=journey>'+[['主线航程',progress===null?'—':progress>storyMax?'通关':sectorCode(progress)],['结识旅伴',owned===null?'—':owned+' / '+crewIds.length],['星穹塔',floor===null?'—':floor+' 层']].map(([label,value])=>'<div><strong>'+esc(value)+'</strong><small>'+label+'</small></div>').join('')+'</div>'+
   '<div class=displayHead><b>✦　旅伴展示</b></div><div class=displayCards>'+[0,1,2].map(i=>{const a=display[i];return a?'<div class="shownCard '+band(a.id)+'">'+avatar(a.id,a.skin)+tagQ(a.id)+'<strong>'+esc(shortHero(a.id))+'</strong><small>'+(safeNum(a.level,999)===null?'':'Lv. '+a.level)+'</small></div>':'<div class=emptyShow aria-label="未展示">—</div>'}).join('')+'</div>'+
   '<div class=remoteActions61>'+buttons+(u.state==='blocked'?'':btn('block:'+u.id,'屏蔽'))+(mid?btn('report:0:'+mid,'举报消息'):'')+'</div></div></section>'
  const resize=()=>size();window.addEventListener('resize',resize)
  box.onkeydown=e=>e.stopPropagation()
  box.onclick=e=>{const b=e.target.closest('button[data-social]');if(!b)return;e.stopPropagation();const [op,arg,extra]=b.dataset.social.split(':');box.close();if(op!=='close')action(op,+arg,+extra||0)}
  box.onclose=()=>{window.removeEventListener('resize',resize);box.remove()}
  game.append(box);box.showModal()
 }
 function manage(id,mid=0){publicProfile(find(id),mid,(op,arg,extra)=>dispatch(op,arg,extra))}
 async function openRosterProfile(id){
  if(working)return
  const turn=++epoch;working=true;pending=false;say('正在读取领航员档案…')
  try{const r=await rpc('find',id);if(turn!==epoch||!root())return;data=r;say('');manage(id)}
  catch(e){if(turn===epoch)say(fail(e),true)}
  finally{if(turn===epoch)working=false}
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
  if(op==='more')return openRosterProfile(id)
  if(op==='profile')return mutate('find',id,mid)
  if(op==='block'||op==='remove'||op==='report'){
   const label={block:'屏蔽这位领航员',remove:'解除好友关系',report:'举报这条消息'}[op]
   const text=op==='block'?'双方将解除好友关系，无法继续私聊或看到对方的世界消息。':op==='report'?'管理员将能查看这条消息。':'双方将不能继续私聊。'
   return archives.ask(label+'？','<p>'+text+'</p>','确认',()=>mutate(op,id,mid))
  }
  return mutate(op,id)
 }
 // 主城通讯台：仅在主城可见时轮询。世界消息和私聊都继续使用原 RPC。
 // 私聊只有在玩家主动选择会话时才读取，收起后自动退回世界频道。
 const home={expanded:false,peer:0,mode:'world',data:null,rows:new Map(),drafts:new Map(),busy:false,sending:false,status:'',stamp:0,seq:0,lastSend:0}
 const joined=()=>{try{return localStorage.getItem(cloud59.gameKey+'.social')==='1'}catch{return false}}
 const rememberJoin=()=>{try{localStorage.setItem(cloud59.gameKey+'.social','1')}catch{}}
 const homeRoot=()=>game.querySelector('#townChat61')
 const homeVisible=()=>!!homeRoot()&&!war&&!document.hidden&&!game.inert&&game.querySelector('#cover')?.hidden&&!document.querySelector('dialog[open]')
 const homeRows=(id=home.peer)=>(home.rows.get(id)||[]).filter(m=>!homePeople().some(p=>p.state==='blocked'&&p.id===m.sender))
 const homePeople=()=>home.data?.people||[]
 const homeUnread=()=>homePeople().filter(p=>p.state==='friend').reduce((a,p)=>a+Math.max(0,Number(p.unread)||0),0)
 const homeCount=()=>homeUnread()+homePeople().filter(p=>p.state==='in').length
 const hBtn=(op,label,extra='')=>'<button type=button data-home-chat="'+op+'" '+extra+'>'+label+'</button>'
 function homeEntry(){
  return '<section id=townChat61 class="townChat61" aria-label="主城通讯台">'+
   '<div class=townChatHead61><span>✦ 港湾通讯</span><span class=townChatBadge61 hidden></span>'+
   hBtn('world','世界','aria-label="世界聊天"')+hBtn('friends','私聊','aria-label="好友私聊"')+hBtn('toggle','展开','aria-expanded="false"')+'</div>'+
   '<div class=townChatPreview61></div>'+
   '<div class=townChatPanel61 hidden><div class=townChatPeers61></div><div class=townChatLog61 role=log aria-live=polite aria-label="主城聊天记录"></div>'+
   '<div class=townChatStatus61 role=status></div><form class=townChatSend61><input aria-label="主城聊天内容" maxlength=160 autocomplete=off enterkeyhint=send placeholder="输入消息…"><button type=submit>发送</button></form>'+
   '<div class=townChatFoot61><small>世界 7 天 · 私聊 30 天</small>'+hBtn('manage','好友管理 / 举报')+'</div></div></section>'
 }
 function homeStatus(text=''){home.status=text;paintHome()}
 function homeAuthor(m,compact=false){
  const mine=m.sender===home.data?.me,attrs='data-home-chat="profile" data-peer="'+Number(m.sender)+'" data-mid="'+Number(m.id)+'"'
  const portrait=avatar(m.portrait,m.skin)
  return compact?'<button type=button class=townChatPreviewAuthor61 '+attrs+' '+(mine?'disabled':'')+'>'+portrait+'<b>'+esc(m.nick)+'</b>'+titleInline(m.title)+'</button>':
   '<button type=button class=townChatFace61 '+attrs+' '+(mine?'disabled':'')+' aria-label="查看 '+esc(m.nick)+' 的档案">'+portrait+'</button>'
 }
 function paintHome(){
  const el=homeRoot();if(!el)return
  const q=s=>el.querySelector(s),registered=!!cloud59.owner&&!cloud59.lab,ready=!!home.data
  const count=homeCount(),badge=q('.townChatBadge61')
  badge.hidden=!count&&!notice;badge.textContent=count?Math.min(count,99)+(count>99?'+':''):'新';badge.title=count?'好友未读与待处理申请':'有新消息或申请'
  el.classList.toggle('offline61',!navigator.onLine);el.title=!navigator.onLine?'网络已断开，消息可能未更新':home.status
  el.classList.toggle('expanded61',home.expanded)
  q('[data-home-chat=toggle]').textContent=home.expanded?'收起':'展开'
  q('[data-home-chat=toggle]').setAttribute('aria-expanded',String(home.expanded))
  for(const mode of ['world','friends'])q('[data-home-chat='+mode+']').setAttribute('aria-pressed',String(home.mode===mode))
  const world=homeRows(0).slice(-2),peers=homePeople().filter(p=>p.state==='friend'),active=peers.find(p=>p.id===home.peer)
  const preview=q('.townChatPreview61')
  const previewHTML=!registered?'登录并绑定存档后，可在这里直接聊天。':!ready?(home.status|| (joined()?'正在连接通讯台…':'展开并开启通讯台，查看世界消息。')):!world.length?'世界频道暂无消息 · 点击展开聊天':world.map(m=>'<div>'+homeAuthor(m, true)+'<span class=previewBody61>：'+esc(m.body)+'</span></div>').join('')
  const safePreview=(!registered||!ready||!world.length)?'<div>'+esc(previewHTML)+'</div>':previewHTML
  if(preview.innerHTML!==safePreview)preview.innerHTML=safePreview
  q('.townChatPanel61').hidden=!home.expanded
  if(!home.expanded)return
  const choices=q('.townChatPeers61'),feed=q('.townChatLog61'),form=q('.townChatSend61'),box=form.elements[0]
  const canChat=registered&&ready&&(home.mode==='world'||!!active)
  let options=''
  if(!registered)options='<p>'+esc(cloud59.lab?'满练试玩版仅支持单机。':'登录并绑定存档后才能聊天，游客进度不会丢失。')+'</p>'+(!cloud59.lab?hBtn('login','账号与云存档'):'')
  else if(!ready)options=joined()?hBtn('connect','重新连接'):'<p>开启后会展示你的云端昵称、头像、等级、UID 及游戏内领航员档案。</p>'+hBtn('connect','开启通讯台')
  else if(home.mode==='friends')options='<label>选择好友 <select aria-label="私聊好友"><option value="0">请选择会话</option>'+peers.map(p=>'<option value="'+Number(p.id)+'" '+(p.id===home.peer?'selected':'')+'>'+esc(p.nick)+(p.unread?' · '+Number(p.unread)+' 条未读':'')+'</option>').join('')+'</select></label>'+(peers.length?'':'<p>还没有好友，先去好友管理结识领航员。</p>')
  if(choices.dataset.content!==options){choices.dataset.content=options;choices.innerHTML=options}
  q('.townChatStatus61').textContent=home.status
  form.hidden=!canChat
  form.querySelector('button').disabled=home.sending||!canChat
  box.disabled=home.sending||!canChat
  const rows=homeRows().slice(-60)
  const html=canChat?rows.map(m=>{
   const mine=m.sender===home.data.me,time=new Date(m.sent).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false})
   return '<div class="townChatLine61 '+(mine?'mine61':'')+'">'+homeAuthor(m)+'<div class=townChatBubble61><div class=townChatMeta61><button type=button class=townChatAuthor61 data-home-chat="profile" data-peer="'+Number(m.sender)+'" data-mid="'+Number(m.id)+'" '+(mine?'disabled':'')+'>'+esc(m.nick)+'</button>'+titleInline(m.title)+'<small>'+esc(time)+'</small></div><p dir=auto>'+esc(m.body)+'</p></div></div>'
  }).join('')||'<p class=townChatHint61>还没有消息，打个招呼吧。</p>':'<p class=townChatHint61>'+esc(home.mode==='friends'&&ready?'选择一位好友，开始私聊。':'连接后即可查看消息。')+'</p>'
  if(feed.dataset.content!==html){const pinned=!feed.dataset.content||feed.scrollHeight-feed.scrollTop-feed.clientHeight<50;feed.dataset.content=html;feed.innerHTML=html;if(pinned||home.sending)feed.scrollTop=feed.scrollHeight}
  const channel=String(home.peer)
  if(box.dataset.peer!==channel){box.dataset.peer=channel;box.value=home.drafts.get(home.peer)||''}
 }
 function homeMerge(result,id){
  const before=homeRows(id),map=new Map(before.map(m=>[m.id,m])),server=Date.parse(result?.server),cutoff=(Number.isFinite(server)?server:Date.now())-(id?30:7)*86400000
  for(const m of result?.messages||[])if(Number.isSafeInteger(m.id)&&Number.isSafeInteger(m.sender)&&typeof m.body==='string')map.set(m.id,m)
  home.rows.set(id,[...map.values()].filter(m=>Date.parse(m.sent)>cutoff).sort((a,b)=>a.id-b.id).slice(-60))
 }
 async function homePoll(forceJoin=false){
  if(!homeVisible()||home.busy||home.sending||homeProfileBusy||!cloud59.owner||cloud59.lab||!forceJoin&&!joined())return
  if(!navigator.onLine){homeStatus('网络已断开，恢复后自动连接。');return}
  const turn=home.seq;home.busy=true
  try{
   if(!home.data||forceJoin||++home.stamp%4===0){
    const result=await rpc(!home.data||forceJoin?'join':'list')
    if(turn!==home.seq||!homeVisible())return
    if(!Array.isArray(result?.people))throw Error('unavailable')
    home.data=result;rememberJoin()
    if(home.peer&&!homePeople().some(p=>p.id===home.peer&&p.state==='friend')){home.peer=0;home.rows.clear()}
   }
   // Keep world preview fresh. Never read a private channel when it is not open.
   const id=home.expanded&&home.mode==='friends'?home.peer:0
   if(home.mode!=='friends'||!home.expanded||id){
    const cached=homeRows(id),r=await rpc('read',id,'',cached.at(-1)?.id||0)
    if(turn!==home.seq||!homeVisible())return
    homeMerge(r,id);paintHome()
    if(id){
     // The RPC marks only messages at or below the supplied cursor as read.
     const through=homeRows(id).at(-1)?.id||0
     if(through>(cached.at(-1)?.id||0)&&turn===home.seq&&homeVisible()){
      const ack=await rpc('read',id,'',through)
      if(turn!==home.seq||!homeVisible())return
      homeMerge(ack,id)
     }
     const friend=homePeople().find(p=>p.id===id);if(friend)friend.unread=0
    }
   }
   home.status='';dot(homeCount()>0);paintHome()
  }catch(e){
   if(turn!==home.seq)return
   home.status=fail(e)
   if(['no_session','need_save','not_joined'].includes(e?.message)){home.data=null;home.rows.clear()}
   if(e?.message==='not_friend'){home.peer=0;home.rows.clear();home.data=null}
   paintHome()
  }finally{home.busy=false;if(turn!==home.seq&&homeVisible())homePoll()}
 }
 function homeMode(mode,peer=0){
  home.seq++;home.mode=mode;home.peer=peer;home.expanded=true;home.status=''
  const feed=homeRoot()?.querySelector('.townChatLog61');if(feed)delete feed.dataset.content
  paintHome();homePoll()
 }
 function closeHome(){home.seq++;home.expanded=false;home.mode='world';home.peer=0;home.status='';paintHome();homePoll()}
 async function homeSend(){
  const el=homeRoot(),input=el?.querySelector('.townChatSend61 input'),text=input?.value.trim(),id=home.peer
  if(!text||home.sending||!home.data||!homeVisible()||!home.expanded||home.mode==='friends'&&!id)return
  if([...text].length>160){homeStatus('请输入 1～160 个字。');return}
  if(!navigator.onLine){homeStatus('当前离线，草稿已保留。');return}
  if(Date.now()-home.lastSend<(id?1100:3100)){homeStatus('发送过快，请稍等片刻。');return}
  const turn=++home.seq;home.sending=true;home.lastSend=Date.now();homeStatus('发送中…')
  try{
   const r=await rpc('send',id,text,homeRows(id).at(-1)?.id||0)
   if(turn!==home.seq)return
   homeMerge(r,id);home.drafts.delete(id)
   const box=homeRoot()?.querySelector('.townChatSend61 input')
   if(box?.dataset.peer===String(id))box.value=''
   home.status='';const feed=homeRoot()?.querySelector('.townChatLog61');if(feed)delete feed.dataset.content
  }catch(e){if(turn===home.seq)home.status=fail(e)+' 草稿已保留，请核对后重试。'}
  finally{home.sending=false;paintHome();homePoll()}
 }
 let homeProfileBusy=false
 async function homeProfile(id,mid){
  if(homeProfileBusy||!home.data||!homeVisible()||id===home.data.me)return
  homeProfileBusy=true;const turn=++home.seq;homeStatus('正在读取领航员档案…')
  try{
   const r=await rpc('find',id)
   if(turn!==home.seq||!homeVisible())return
   if(!r?.people?.some(p=>p.id===id))throw Error('unknown_user')
   home.data=r;homeStatus('')
   publicProfile(r.people.find(p=>p.id===id),mid,homeProfileAction)
  }catch(e){if(turn===home.seq){homeStatus(fail(e));if(!home.expanded)emit(fail(e))}}
  finally{homeProfileBusy=false}
 }
 async function homeProfileAction(op,id,mid){
  if(op==='dm'){homeMode('friends',id);return}
  const apply=async()=>{
   const turn=++home.seq;homeStatus('正在处理…')
   try{const r=await rpc(op,id,'',mid);if(turn!==home.seq)return;home.data=r
    if(op==='block'||op==='remove'){home.rows.clear();home.drafts.delete(id);if(home.peer===id)homeMode('world')}
    homeStatus('操作已完成。');dot(homeCount()>0)
   }catch(e){if(turn===home.seq){homeStatus(fail(e));if(!home.expanded)emit(fail(e))}}
   finally{homePoll()}
  }
  if(['block','remove','report'].includes(op)){
   const label={block:'屏蔽这位领航员',remove:'解除好友关系',report:'举报这条消息'}[op]
   const body=op==='block'?'双方将解除好友关系，无法继续私聊或看到对方的世界消息。':op==='report'?'管理员将能查看这条消息。':'双方将不能继续私聊。'
   archives.ask(label+'？','<p>'+body+'</p>','确认',apply)
  }else await apply()
 }
 function mountHome(){
  const el=homeRoot();if(!el)return
  el.addEventListener('click',e=>{
   const b=e.target.closest('button[data-home-chat]');if(!b)return
   e.stopPropagation();if(home.sending&&['toggle','world','friends','profile','manage'].includes(b.dataset.homeChat))return
   switch(b.dataset.homeChat){
    case 'toggle':home.expanded?closeHome():homeMode('world');break
    case 'world':homeMode('world');break
    case 'friends':homeMode('friends',home.mode==='friends'?home.peer:0);break
    case 'connect':homePoll(true);break
    case 'login':closeHome();go('账号与云存档');break
    case 'manage':closeHome();go('好友');break
    case 'profile':homeProfile(+b.dataset.peer,+b.dataset.mid);break
   }
  })
  el.addEventListener('submit',e=>{e.preventDefault();e.stopPropagation();homeSend()})
  el.addEventListener('input',e=>{if(e.target.matches('.townChatSend61 input'))home.drafts.set(home.peer,e.target.value)})
  el.addEventListener('change',e=>{if(e.target.matches('select'))homeMode('friends',Number(e.target.value))})
  el.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();if(!home.sending)closeHome()}})
  paintHome()
 }

 function route(n){
  if(homeVisible()&&n==='关'&&home.expanded){if(!home.sending)closeHome();return true}
  if(home.expanded&&n&&n!=='关'&&!root()){if(home.sending)return true;home.seq++;home.expanded=false;home.peer=0;home.mode='world';paintHome()}
  if(n==='好友'){open();return true}
  if(root()&&n==='关'&&page==='dm'&&!working){show('friends');return true}
  if(root()&&n){epoch++;list=[];drafts.clear();working=pending=false;home.data=null;home.rows.clear();home.seq++}
  return false
 }
 function boot(){
  if(!cloud59.owner||cloud59.lab)return
  const ping=async()=>{
   if(document.hidden||war||working||pending||!opened&&!joined())return
   if(root()){
    if(!data||!$('.tabs60')||game.querySelector('.menu60,.publicProfile61[open]'))return
    if(chat()){if(++clock%7===0){refresh(false)}else messages()}
    else if(++clock%3===0)refresh(false)
   }else if(homeVisible()){homePoll()}else if(++stage%8===1){
    try{const r=await rpc('ping');dot(r.new)}catch{}
   }
  }
  setInterval(ping,3000)
  window.addEventListener('offline',()=>{if(homeVisible())homeStatus('网络已断开，恢复后自动连接。')})
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)ping()})
  window.addEventListener('online',ping)
 }
 return {entry,route,boot,homeEntry,mountHome}
})()
