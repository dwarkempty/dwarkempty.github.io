const face=j=>newFace(j)
function art(k,n=0){
 if(k==='人')return face(n)
 return harborEmblem(k)||icon(k,n)
}
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
function atmosphere(){
 // The residents and the waterfalls are already painted into town.webp.
 return '<div class=air aria-hidden=true>'+repeat(phoneMode?6:18,j=>`<b class=glint style="left:${(j*37+4)%98}%;top:${6+(j*19)%21}%;animation-delay:-${j*.64}s"></b>`)+'</div>'
}
const tales=['灯塔的光照不到的地方，就由我来领航吧。','练剑的时候，她喜欢跟海浪比快。','把薄荷种在船舷上，连风都带着清香。','她能听出每座海岛独有的风声。','从不卸甲的守卫，最怕小猫挠他的靴子。','她说月光也有重量，只是没人借她秤。','每射出一支箭，就有一盏星灯亮起。','最后一个离开甲板的人，总是他。']
let category=0
const back=(n,label)=>'<button class=ghost data-go="'+n+'">'+label+'</button>'
function page(title,body,returnTo='关',type=''){
 let c=document.querySelector('#cover');c.hidden=false
 c.innerHTML=`<section class="page ${type}" role=dialog aria-label="${title}"><div class=top><button data-go="${returnTo}" aria-label=返回>‹</button><strong>${title}</strong><button data-go=主城 aria-label=回到主城>⌂</button></div><div class=wallet>${currency.bar()}</div>${body}</section>`;paint()
}
function lineup(){
 return '<div class=party>'+repeat(5,i=>S.team[i]==null?'<span class=empty>+</span>':'<button data-go="队'+S.team[i]+'" aria-label="撤下'+names[S.team[i]]+'">'+face(S.team[i])+'</button>')+'</div>'
}
function extra(n){
 if(n=='引路')return show('夏音璃——领航员','<div class=guide>' + face(0) + '</div><p>'+ (S.stage>storyMax?'灯塔又亮起来了！要看看我们走过的路吗？':S.team.length<5?'队伍还有空位，带上其他旅伴再出发吧！':'队伍集结完毕，下一站是'+sectorTitle(S.stage)+'。')+'</p>'+act(S.stage>storyMax?'查看航图':S.team.length<5?'去编队':'继续出征',S.stage>storyMax?'主线航图':S.team.length<5?'编队':'出征'))
 return false
}
