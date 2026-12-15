export const BASE_BOXES=300,MAX_UPLOADS=120,MAX_BOXES=BASE_BOXES+MAX_UPLOADS
export const STAR_COUNT=24000
export const CARD_SLOTS=[0,8,5,14,12,34]

// Never renumber a surviving present. A photo placed in a pre-existing empty
// box earns a replacement empty box, so the total still increases by one.
export function extraBoxes(uploads){
 const active=new Set(uploads.map(g=>g.slot).filter(n=>Number.isInteger(n)&&n>=BASE_BOXES&&n<MAX_BOXES))
 for(let i=BASE_BOXES;active.size<uploads.length&&i<MAX_BOXES;i++)active.add(i)
 return [...active].sort((a,b)=>a-b)
}
export function nextBox(uploads){
 const active=new Set(extraBoxes(uploads))
 for(let i=BASE_BOXES;i<MAX_BOXES;i++)if(!active.has(i))return i
}
