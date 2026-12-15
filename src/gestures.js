// Use camera pixels for distances so portrait video and rotated hands behave alike.
export function classify(hands,width,height){
 const features=hands.map(hand=>{
  const p=hand.map(({x,y,z=0})=>[x*width,y*height,z*width*.42])
  const d=(i,j,flat=false)=>Math.hypot(p[i][0]-p[j][0],p[i][1]-p[j][1],flat?0:p[i][2]-p[j][2])
  const size=Math.max(d(0,9),d(5,17)*.93)
  if(size<Math.min(width,height)*.045)return null
  const long=[8,12,16,20].map(i=>{
   const span=d(i-3,i)
   const arc=d(i-3,i-2)+d(i-2,i-1)+d(i-1,i)
   return span>.76*arc && d(i,0)>d(i-2,0)+.07*size && span>.34*size
  })
  const other=long.slice(1).filter(Boolean).length
  const gap=d(4,8,true)/size
  const raised=(d(8,0)+d(4,0))/2>1.08*size && d(8,5)>.24*size
  let pose=''
  if(gap<.49 && other===0 && raised)pose='比心'
  else if(gap<.41 && (other>=1||raised))pose='捏合'
  else if(other+Number(long[0])>=3 && gap>.44)pose='张开'
  else if(!other && !long[0] && [8,12,16,20].every(i=>d(i,0)<1.24*size))pose='握拳'
  return {pose,p,size}
 }).filter(Boolean).sort((a,b)=>b.size-a.size)
 if(!features.length)return '等待手掌'
 if(features.length>1){
  const [a,b]=features,s=(a.size+b.size)*.5
  const gap=(i,j=i)=>Math.hypot(a.p[i][0]-b.p[j][0],a.p[i][1]-b.p[j][1])/s
  // For a two-handed heart both sets of tips meet between widely spaced palms.
  if(gap(0)>1.25 && gap(9)>1 && gap(4)<.95 && Math.min(gap(8),gap(12))<.93 &&
   [a,b].every(h=>Math.hypot(h.p[8][0]-h.p[4][0],h.p[8][1]-h.p[4][1])>.47*s))
   return '比心'
  if(features.some(h=>h.pose==='比心'))return '比心'
  if(a.pose!==b.pose)return '双手靠近比心'
 }
 return features[0].pose||'请保持手势'
}

export function gestureLatch(){
 let recent=[],held='',last=-Infinity,blank=null
 return (pose,t)=>{
  if(!['张开','握拳','捏合','比心'].includes(pose)){
   blank??=t
   if(t-blank>300){held='';recent=[]}
   return false
  }
  blank=null
  recent=recent.filter(r=>t-r.t<650).slice(-3)
  recent.push({pose,t})
  const hits=recent.filter(r=>r.pose===pose)
  if(hits.length<3||t-hits[0].t<115||pose===held||t-last<440)return false
  held=pose;last=t;recent=[]
  return true
 }
}
