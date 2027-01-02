// Account-scoped local caches. Sessions live in the SDK, never in exported game data.
const cloud59=(()=>{
 const lab=false
 const base='starportHarbor21',story='starport.novel.1',activeKey=base+'.active59',tokenKey=base+'.auth59'
 const parse=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
 const validID=x=>typeof x==='string'&&/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(x)
 const active=lab?'':localStorage.getItem(activeKey)
 const owner=validID(active)?active:''
 const scoped=(prefix,id)=>id?prefix+'.u.'+id:prefix
 const gameKey=scoped(base,owner),storyKey=scoped(story,owner)
 const put=(k,v)=>localStorage.setItem(k,JSON.stringify(v))
 const metaKey=id=>scoped(base,id)+'.sync'
 let client,account=null,row=null,mode='login',busy=false,status='',alert=false,conflict=false,ready=false
 let memo=parse(metaKey(owner))||{},lastRev=memo.rev,changed=false,paused=false
 let reconcile=null,syncAt=0,lastBody='',lastStory='',screen=0,tabStale=false
 const loginName=u=>(u?.email||'').split('@')[0]
 const activeNow=()=>localStorage.getItem(activeKey)||''
 const validPage=()=>!tabStale&&activeNow()===owner
 const local=()=>archives.snapshot()
 const localOnly=id=>{
  const data=parse(scoped(base,id))
  if(!data)return null
  return {game:'starlamp',edition:'public',format:1,version:'0.6.0',data,story:parse(scoped(story,id)),saved:parse(metaKey(id))?.time||Date.now()}
 }
 function validate(a){
  if(!a||a.edition!=='public'||a.data?.trial53||a.data?.review49)throw Error('bad_save')
  try{archives.verify(a,account?.id||owner)}catch{throw Error('bad_save')}
  return a
 }
 function auth(){
  if(lab)throw Error('trial')
  if(!client){
   if(!window.supabase?.createClient)throw Error('sdk')
   const {url,publishable}=starlampCloudConfig
   client=window.supabase.createClient(url,publishable,{
    auth:{storageKey:tokenKey,autoRefreshToken:true,persistSession:true,detectSessionInUrl:false},
    global:{fetch:(input,init={})=>{
     const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000)
     const abort=()=>controller.abort()
     if(init.signal?.aborted)abort();else init.signal?.addEventListener('abort',abort,{once:true})
     return fetch(input,{...init,signal:controller.signal,referrerPolicy:'no-referrer'}).finally(()=>{clearTimeout(timer);init.signal?.removeEventListener('abort',abort)})
    }}
   })
  }
  return client
 }
 const message=e=>{
  const m=String(e?.code||'')+' '+String(e?.message||e)
  if(/bad_save|invalid_save/.test(m))return '存档格式不兼容。请先导出本地备份，满练档不能上传。'
  if(/save_conflict|PT409/.test(m))return '另一台设备已更新进度。已暂停上传，请刷新后选择要保留的存档。'
  if(/not_you|session|jwt|unauthorized|token|42501/i.test(m))return '登录状态已变化，请重新登录。本机进度保留。'
  if(/registered|already|user_exists/i.test(m))return '账号名已被使用，请换一个或直接登录。'
  if(/invalid_credentials|credentials|invalid_grant/i.test(m))return '账号名或密码错误，请重新输入。'
  if(/rate_limit|too many|429/i.test(m))return '请求过于频繁，请稍后再试。'
  if(/weak_password|Password should/i.test(m))return '请设置更长且包含字母和数字的密码。'
  if(/quota|storage/i.test(m))return '本机存储空间不足，请先导出进度并释放空间。'
  if(/same_name/.test(m))return '请登录当前账号。切换账号请先退出。'
  if(/invalid_name/.test(m))return '账号名须为 4～20 位英文字母、数字或下划线。'
  if(/password_length/.test(m))return '密码至少 8 位，最长 72 字节，请避免仅使用空格。'
  if(/password_mismatch/.test(m))return '两次输入的密码不一致。'
  if(/mail_confirm/.test(m))return '账号注册未完成，请联系管理员检查注册设置。'
  if(/stale_tab/.test(m))return '其他页面已切换账号。请刷新页面再继续。'
  if(/sdk/.test(m))return '登录组件未就绪，请重新打开游戏。'
  if(/fetch|network|abort|timeout|offline|连接/i.test(m))return '暂时无法连接云端。本机进度保留，请检查网络后重试。'
  return '同步未完成，本机进度保留。请刷新云端状态后重试。'
 }
 function mark(txt,err=false){status=txt;alert=err}
 function saveMeta(id,v){
  put(metaKey(id),v)
  if(id===owner){memo=v;lastRev=v.rev}
 }
 function suspend(){
  paused=true
  if(!lab&&owner)saveMeta(owner,{...memo,auto:false})
 }
 function guard(){
  if(!validPage())throw Error('stale_tab')
  if(!account||!validID(account.id)||owner&&account.id!==owner)throw Error('not_you')
 }
 async function rpc(rev=null,payload=null){
  guard()
  const id=account.id
  const {data,error}=await auth().rpc('starlamp_sync',{p_owner:id,p_rev:rev,p_save:payload})
  if(error)throw error
  guard()
  const rec=Array.isArray(data)?data[0]:data
  if(rec?.owner_id!==id||account.id!==id||!Number.isSafeInteger(rec.rev)||!Number.isSafeInteger(rec.uid))throw Error('not_you')
  return rec
 }
 function accountCache(){return owner?local():localOnly(account.id)}
 function localState(){
  return [localStorage.getItem(gameKey),localStorage.getItem(storyKey)]
 }
 function track(){
  if(!owner)return
  const [g,s]=localState()
  if(g===lastBody&&s===lastStory)return
  lastBody=g;lastStory=s;changed=true
  memo={...memo,dirty:true,time:Date.now()}
  if(validPage()&&parse(metaKey(owner))?.rev===lastRev)put(metaKey(owner),memo)
 }
 function activate(a,rec,{history=false,dirty=false,backup=true}={}){
  guard();validate(a)
  const id=account.id,g=scoped(base,id),h=scoped(story,id)
  const old=accountCache(),before=[g,h,metaKey(id),activeKey].map(k=>[k,localStorage.getItem(k)])
  if(backup&&old)put(g+'.archive.undo',old)
  try{
   put(g,a.data);put(h,a.story??null)
   saveMeta(id,{uid:rec.uid,name:loginName(account),rev:rec.rev,dirty,auto:!dirty&&!history,time:a.saved,updated:rec.updated_at})
   localStorage.setItem(activeKey,id)
  }catch(err){
   for(const [k,v] of before)if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)
   throw err
  }
  paused=true;location.reload()
 }
 function noteConflict(){
  conflict=true;paused=true
  // Pause future automatic writes only if this tab still owns the local revision.
  if(owner&&validPage()&&parse(metaKey(owner))?.rev===lastRev){
   try{saveMeta(owner,{...memo,auto:false,dirty:true})}catch{}
  }
  mark('云端已有其他设备的新进度，自动上传已暂停。请核对两份记录后选择。',true)
 }
 function checkRow(){
  const prev=owner?memo:parse(metaKey(account.id))
  if(row.rev>0&&((owner&&prev?.rev===undefined)||(prev?.rev!==undefined&&row.rev!==prev.rev)))noteConflict()
  else if(!owner)mark(row.payload?'已找到云端存档，请选择要使用的进度。':'首次连接，确认后将复制本机游客进度。')
  else if(row.rev===0)mark('尚未上传。可将本机进度保存至云端。')
  else if(!memo.auto)mark('手动模式，换设备前请先上传。')
  else mark(changed||memo.dirty?'本机有新进度，等待同步。':'本机与云端已同步。')
 }
 async function refresh(){
  if(!validPage())throw Error('stale_tab')
  if(!navigator.onLine)throw Error('offline')
  const {data,error}=await auth().auth.getSession()
  if(error)throw error
  const user=data?.session?.user
  if(!user||owner&&owner!==user.id){
   account=row=null
   if(owner)mark('当前为离线进度，请重新登录该账号。',true)
   return
  }
  account=user
  if(owner)track()
  row=await rpc()
  if(reconcile){reconcile(row);reconcile=null}
  ready=true;checkRow()
 }
 async function transfer(rev,a,manual){
  const id=account.id
  if(!navigator.onLine)throw Error('offline')
  if(owner&&(lastRev!==parse(metaKey(owner))?.rev))throw Error('stale_tab')
  const [body,plot]=localState()
  row=await rpc(rev,validate(a))
  if(!owner){activate(a,row,{backup:true});return}
  if(account.id!==id)throw Error('not_you')
  const [after,storyAfter]=localState()
  changed=body!==after||plot!==storyAfter
  lastBody=after;lastStory=storyAfter
  saveMeta(owner,{...memo,uid:row.uid,name:loginName(account),rev:row.rev,time:a.saved,updated:row.updated_at,dirty:changed})
  conflict=paused=false;syncAt=Date.now()
  mark(changed?'上传成功，后续进度等待同步。':'已同步至云端 · 第 '+row.rev+' 版')
  if(manual)harborSound.cue('collect')
 }
 function handle(e){
  if(/save_conflict|PT409/.test((e.code||'')+e.message)){noteConflict();row=null}
  else mark(message(e),true)
 }
 const visible=()=>game.querySelector('#cover:not([hidden]) .account59')
 function paintState(){
  const p=visible()
  if(!p)return
  const t=p.querySelector('.state59')
  if(t){t.textContent=busy?'正在连接云端…':status;t.classList.toggle('err59',alert&&!busy)}
  p.querySelectorAll('[data-cloud],form button').forEach(b=>b.disabled=busy)
 }
 async function task(fn,again=true){
  if(busy)return
  const id=screen;busy=true;paintState()
  let ok=false
  try{await fn();ok=true}catch(e){handle(e)}
  finally{
   busy=false
   if(visible()){
    if(id!==screen||again&&(ok||account||conflict))panel()
    else paintState()
   }
  }
 }
 function tick(){
  if(!owner||lab||paused||busy||!validPage()||!navigator.onLine||document.hidden||war||document.querySelector('dialog[open]'))return
  track()
  if(!memo.auto||visible())return
  if(!changed&&!memo.dirty||Date.now()-syncAt<30000||!ready||!row||!account)return
  syncAt=Date.now()
  task(()=>transfer(lastRev,local(),false),false)
 }
 async function enter(form,register){
  const id=form.elements.handle.value.trim().toLowerCase(),password=form.elements.pass.value
  if(!/^[a-z0-9_]{4,20}$/.test(id))throw Error('invalid_name')
  if(password.trim().length<8||new TextEncoder().encode(password).length>72)throw Error('password_length')
  if(register&&password!==form.elements.confirmation.value)throw Error('password_mismatch')
  if(owner&&memo.name&&id!==memo.name)throw Error('same_name')
  const creds={email:id+'@players.starlamp.invalid',password}
  const {data,error}=register?await auth().auth.signUp(creds):await auth().auth.signInWithPassword(creds)
  if(error)throw error
  if(!data.session)throw Error('mail_confirm')
  account=data.session.user
  if(owner&&account.id!==owner){account=null;await auth().auth.signOut({scope:'local'});throw Error('same_name')}
  put(base+'.recent',[id,...(parse(base+'.recent')||[]).filter(x=>x!==id)].slice(0,3))
  form.reset();row=await rpc();ready=true;checkRow()
 }
 async function logout(){
  paused=true
  try{await auth().auth.signOut({scope:'local'})}catch{}
  localStorage.removeItem(tokenKey)
  localStorage.removeItem(activeKey)
  sessionStorage.setItem(base+'.switch','yes')
  location.reload()
 }
 const button=(op,txt,css='')=>'<button type="button" data-cloud="'+op+'" class="'+css+'">'+txt+'</button>'
 const when=t=>t?new Date(t).toLocaleString('zh-CN',{hour12:false}):'尚未同步'
 function card(title,a,sub){
  if(!a)return '<article class="card59 empty59"><b>'+title+'</b><p>'+sub+'</p></article>'
  try{validate(a)}catch{return '<article class="card59 empty59"><b>'+title+'</b><p>暂时无法读取，请保留原始存档。</p></article>'}
  const s=a.data
  return '<article class=card59><header><b>'+title+'</b><small>'+sub+'</small></header><div class=crew59>'+s.team.map(j=>face(j)).join('')+'</div><strong>'+pEsc(s.profile?.name||'领航员')+'　·　Lv. '+(s.stage+12)+'</strong><p>主线 '+(s.stage>storyMax?'通关':sectorCode(s.stage))+'　星穹塔 '+s.port.floor+' 层　唤星 '+fmt(s.total)+' 次</p></article>'
 }
 const link=(short=false)=>'<button class="wallKey link59" data-go="账号与云存档">'+(short?'☁ 云存档':'☁　账号与云存档　›')+'</button>'
 function panel(){
  const logged=!!account,reg=mode==='register'&&!owner
  const recent=lab?[]:(parse(base+'.recent')||[]).filter(x=>typeof x==='string'&&/^[a-z0-9_]{4,20}$/.test(x)).slice(0,3)
  let html='',title=lab?'满练试玩':logged||owner?'UID '+(row?.uid||memo.uid||'—'):'游客模式'
  const head='<section class=sky59><small>暮星港　／　'+title+'</small><h2>'+pEsc(logged?loginName(account):owner?memo.name||'离线账号':'星海归档')+'</h2><p>'+(lab?'与正式账号隔离':logged&&owner?'领航员账号 · '+(memo.auto?'自动同步':'手动同步'):logged?'已登录 · 待选择存档':owner?'本机账号进度':'保留本机进度，随时连接云端')+'</p></section>'
  if(lab)html='<article class=card59>满练试玩版仅支持本机存档。请打开正常游玩版注册或登录。</article>'
  else if(!logged){
   html=(owner?'':'<div class=tabs59>'+button('login','登录',reg?'':'active59')+button('register','注册',reg?'active59':'')+'</div>')+
   (!owner&&!reg&&recent.length?'<div class=recent59>'+recent.map(x=>button('use_'+x,pEsc(x))).join('')+'</div>':'')+
   '<form class=auth59><label>账号名<input name=handle required maxlength=20 minlength=4 autocomplete=username autocapitalize=none spellcheck=false placeholder="4～20 位字母、数字或下划线" value="'+pEsc(owner?memo.name||'':'')+'"></label>'+
   '<label>密码<input required type=password name=pass minlength=8 maxlength=72 placeholder="至少 8 位，请勿复用其他平台密码" autocomplete="'+(reg?'new-password':'current-password')+'"></label>'+
   (reg?'<label>确认密码<input name=confirmation type=password required autocomplete=new-password placeholder="再输入一次密码"></label>':'')+
   '<button type=submit class=gold59>'+(reg?'注册并登录':owner?'重新登录':'登录账号')+'　›</button></form>'+
   '<p class=tip59>账号名不区分大小写。无需真实邮箱，暂不支持邮件找回密码，请妥善保存账号和密码。</p>'+
   (owner?button('out','退出并返回游客进度'):button('guest','继续以游客身份游玩'))
  }else{
   const cached=accountCache(),cloud=row?.payload
   if(row){
    html=card(owner?'当前设备':cached?'本机账号进度':'本机游客进度',cached||local(),cached?when((owner?memo:parse(metaKey(account.id)))?.time):'游客档会保留')+
     card('云端进度',cloud,cloud?'第 '+row.rev+' 版 · '+when(row.updated_at):'尚未建立云存档')+
     (cloud?button('pull','读取云端','gold59'):'')+
     (cached||!cloud?button('push',cloud?'立即上传本机账号进度':cached?'上传本机账号进度':'绑定并上传游客进度',cloud?'':'gold59'):'')+
     (!owner&&cached?button('resume','继续本机账号进度'):'')+
     (owner?button('auto','自动上传　'+(memo.auto?'已开启 ✓':'已关闭')):'')+
     (row.previous?'<details><summary>上一版云存档</summary>'+card('上一次上传',row.previous,when(row.previous.saved))+button('prev','恢复上一版至本机')+'</details>':'')
   }
   html+='<div class=pair59>'+button('refresh','刷新云端')+button('out','切换账号 / 退出')+'</div><p class=tip59>同步包含当前养成、任务、编队和剧情。手动槽位与声音设置只保存在本机。自动上传约每 30 秒检查一次进度变化，换设备前建议手动上传。</p>'
  }
  render('账号与云存档',head+'<div class=state59 role=status></div>'+html+'<button data-go="存档:导:current" class=local59>下载当前进度备份</button><button data-go="存档管理" class=local59>本机存档管理　›</button>','领航员档案','savePage account59')
  const root=visible(),form=root.querySelector('form')
  root.addEventListener('click',e=>{
   const b=e.target.closest('button')
   if(!b||b.dataset.go)return
   e.stopPropagation()
   if(b.dataset.cloud&&!busy)action(b.dataset.cloud)
  })
  if(form)form.onsubmit=e=>{e.preventDefault();task(()=>enter(form,reg))}
  paintState()
 }

 function action(op){
  if(op.startsWith('use_')){const f=visible().querySelector('form');f.elements.handle.value=op.slice(4);f.elements.pass.value='';f.elements.pass.focus();return}
  if(op==='login'||op==='register'){mode=op;mark('');panel();return}
  if(op==='guest'){go('主城');return}
  if(op==='out'){
   archives.ask('退出当前账号？','<p>将切回本机游客档。未上传的账号进度仅保留在本机，请先确认同步状态。</p>','退出登录',()=>task(logout))
   return
  }
  if(op==='refresh'){task(refresh);return}
  if(!row||!account)return
  const seen=row
  const confirm=(title,txt,yes,fn)=>archives.ask(title,'<p>'+txt+'</p>',yes,()=>task(async()=>{
   guard()
   if(seen!==row)throw Error('save_conflict')
   await fn()
  }))
  if(op==='push'){
   const a=accountCache()||local()
   const msg=seen.payload?'云端当前版本将保留为上一版。':'将复制此进度至账号，原游客进度保留在本机。'
   confirm('上传至 UID '+seen.uid+'？',msg+(!owner?'绑定后会自动上传，可随时关闭。':''),'确认上传',()=>transfer(seen.rev,a,true))
  }else if(op==='pull'||op==='prev'){
   const prev=op==='prev',a=prev?seen.previous:seen.payload
   if(!a)return
   confirm(prev?'恢复上一版到本机？':'读取云端进度？','本机已有的账号进度会存入「读取前备份」，游客档不受影响。'+(prev?'恢复后自动上传关闭。':'读取后启用自动上传。'),'确认读取',async()=>{
    const current=await rpc()
    if(current.rev!==seen.rev)throw Error('save_conflict')
    activate(a,current,{history:prev,dirty:prev})
   })
  }else if(op==='resume'){
   const saved=accountCache()
   if(saved)confirm('使用本机账号进度？','会暂停自动上传，不会覆盖云端。','继续',()=>activate(saved,seen,{backup:false,dirty:true}))
  }else if(op==='auto'&&owner){
   if(!memo.auto&&conflict){mark('两端版本不同，请先读取或上传进度。',true);paintState();return}
   saveMeta(owner,{...memo,auto:!memo.auto})
   paused=!memo.auto;mark(memo.auto?'已启用自动上传。':'已切换为手动上传。');panel()
  }
 }
 function route(n){
  if(n!=='账号与云存档')return false
  screen++;mode='login';panel()
  if(!lab&&!busy)task(refresh)
  return true
 }
 function boot(){
  if(lab)return
  window.addEventListener('storage',e=>{
   if(e.key===activeKey&&!validPage()||e.key===gameKey||e.key===storyKey){
    tabStale=paused=true
    if(!document.querySelector('.changed59')){
     const d=document.createElement('dialog')
     d.className='moneyDialog changed59'
     d.innerHTML='<h3>本机进度已经变化</h3><p>其他页面正在使用或切换存档。请刷新后继续，避免旧进度覆盖新进度。</p><button>重新载入</button>'
     d.oncancel=e=>e.preventDefault();d.querySelector('button').onclick=()=>location.reload()
     document.body.append(d);d.showModal()
    }
   }
  })
  if(!owner){
   if(sessionStorage.getItem(base+'.switch')){
    sessionStorage.removeItem(base+'.switch')
    route('账号与云存档')
   }
   return
  }
  ;[lastBody,lastStory]=localState()
  changed=!!memo.dirty
  if(memo.rev&&memo.auto&&!changed){
   // Recheck unsent progress after a browser crash or an offline session.
   const canonical=v=>JSON.stringify(v,(_k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x)
   reconcile=rec=>{
    if(!rec.payload||rec.rev!==memo.rev)return
    const a=local()
    if(canonical([a.data,a.story])!==canonical([rec.payload.data,rec.payload.story])){
     changed=true;memo={...memo,dirty:true,time:Date.now()};put(metaKey(owner),memo)
    }
   }
  }
  syncAt=Date.now()
  task(refresh)
  setInterval(tick,10000)
  window.addEventListener('offline',()=>{mark('网络已断开，本机进度保留；恢复网络后将重新核对云端。',true);paintState()})
  window.addEventListener('online',()=>{if(!busy&&validPage())task(refresh).then(()=>tick())})
  window.addEventListener('pagehide',()=>{if(validPage()&&!paused)track()})
  document.addEventListener('visibilitychange',()=>{
   if(document.hidden){if(!paused&&validPage())track()}
   else if(!busy&&validPage()&&!war)task(refresh)
  })
 }
 async function social(op,peer=0,words='',cursor_id=0){
  if(lab||!owner||!validPage())throw Error('no_session')
  const c=auth()
  const {data,error}=await c.rpc('starlamp_social',{p_owner:owner,op,peer,words,cursor_id})
  if(!validPage())throw Error('no_session')
  if(error)throw error
  return data
 }
 return {owner,lab,gameKey,storyKey,boot,link,route,suspend,social}
})()
