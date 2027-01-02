// 主城像素图集从左到右，两行各四格，最后一格保留。
const harborEmblem=k=>{
 const cell='礼箱信城盾包卷'.indexOf(k)
 if(cell<0)return ''
 return '<span aria-hidden="true" class="glyph portArt54" style="--portX:'+cell%4*100/3+'%;--portY:'+(cell>=4?100:0)+'%"></span>'
}
function shadeArt(i){
 const cell=[0,1,2,4,5,6,3,7][i]
 return '<span class="actor shade53" style="--px53:'+(cell%4*100/3)+'%;--py53:'+(cell>=4?100:0)+'%" aria-hidden="true"></span>'
}
