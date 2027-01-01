// party21 atlas order follows the source sheets in pack-battle-21.cjs.
// The final tile is the navigator's town greeting, separate from her battle pose.
const party21Order=[0,1,2,5,6,7,18,21,22,23,24,25,26,27,29,32,8,17,33,34,35,'port']
function pixelUnit(imageId,town=false){
 // Enemy IDs 10–37 and 64+ must stay in their own atlases.
 if(imageId>=10&&imageId<38||imageId>=64)return ''
 const j=imageId===9?17:imageId>=38?imageId-20:imageId
 if(inDress(j))return dressUnit(j)
 const index=party21Order.indexOf(town&&j===0?'port':j)
 if(index<0)return ''
 return `<span class="actor harborUnit" data-crew="${j}" data-tile="${index}" aria-hidden="true" style="--px:${index%6*20}%;--py:${Math.floor(index/6)*100/3}%"></span>`
}
