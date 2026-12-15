import {stage} from './scene.js'
import {classify,gestureLatch} from './gestures.js'
import {BASE_BOXES,MAX_UPLOADS,extraBoxes,nextBox,CARD_SLOTS} from './layout.js'
import {canvas} from './art.js'
import pictures from './cards.json'
import QR from 'qrcode'
const $=id=>document.getElementById(id)
const icons={
 music:'M9 18V5l11-2v13 M9 9l11-2 M9 18a3.5 2.5 0 1 1-7 0 3.5 2.5 0 1 1 7 0 M20 16a3.5 2.5 0 1 1-7 0 3.5 2.5 0 1 1 7 0',
 hand:'M7 13V5a1.6 1.6 0 0 1 3.2 0v6-8a1.6 1.6 0 0 1 3.2 0v8-6.6a1.6 1.6 0 0 1 3.2 0V12 7a1.6 1.6 0 0 1 3.2 0v8a7.2 7.2 0 0 1-7.2 7c-3.5 0-5-1.6-6.8-4l-3.5-5.3c-1-2 1.2-3.5 2.7-2Z',
 share:'M16 6.9 8.2 11M8.2 13l7.8 4.2M9 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 gift:'M3 8h18v4H3z M5 12v9h14v-9M12 8v13M12 8C2 8 4 1 8 3q3 1 4 5C22 8 20 1 16 3q-3 1-4 5',
 spark:'M10 4Q10 12 2 13q8 1 8 9 1-8 9-9-8-1-9-9ZM19 1v7m-3.5-3.5h7M3 3v4M1 5h4',
 album:'M6 3h15v15H6ZM3 6v15h15M6 16l6-6 4 4 2-2 3 3M18 7a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
 photo:'M3 4h13M3 4v16h18v-9M17 5h6m-3-3v6M3 17l6-7 6 6 3-3 3 3',
 close:'M5 5l14 14M5 19 19 5',prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7'
}
document.querySelectorAll('[data-i]').forEach(b=>b.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[b.dataset.i]+'"/></svg>'))
let toastTimer
function toast(t,delay=3000){clearTimeout(toastTimer);$('toast').textContent=t;$('toast').classList.add('show');toastTimer=setTimeout(()=>$('toast').classList.remove('show'),delay)}
const local=location.protocol==='file:'
const samples=[
 ['提灯的小狐狸','雪地里那串小脚印，是我来找你的路。愿你走夜路时有灯，想说话时有人听。'],
 ['雪夜小屋','给你留了靠窗的座位，汤还热着。愿你这一年赶过的路，最后都通向团圆。'],
 ['喵，圣诞快乐','圣诞老人问我想要什么。我说，给你多放两天假，再送一只肯陪你睡懒觉的猫。'],
 ['开往春天的列车','愿下一张车票，把你送到想念的人身边。下车时，刚好有人喊你的名字。'],
 ['热可可时间','今天先把烦心事搁在杯子旁边。愿你喝到最后一口，还有一颗没化完的棉花糖。'],
 ['极光下的约定','听说极光出现时可以许愿。我把这一次留给你，愿你心里那件小事，明年有个好消息。']
].map(([name,note],i)=>({id:'card'+i,name,note,thumb:pictures[i],sample:true}))
const wishes=[
 '今年最想感谢的，是那些你陪我聊到很晚的夜晚。圣诞快乐，老朋友！',
 '愿你明年有说走就走的旅行，也有心安理得赖床的周末。',
 '你在的城市下雪了吗？要是下了，替我接一片。下一场雪，我们一起看。',
 '愿你喜欢的人，也刚好在这棵树上给你留了一份礼物。',
 '隔着好几座城，先碰个杯。下次见面，欠你的那顿饭我请。',
 '这一年辛苦啦。今晚早点睡，把剩下的心事交给圣诞老人值班。',
 '愿你新的一年，胃口好、睡得香，手机相册里全是笑到模糊的照片。',
 '我把我们的合照挂在了树上。等明年圣诞节，再来拍一张同样姿势的吧。',
 '今年许个小小的愿望，和你多见几次面，少说几次“改天”。',
 '往后的每个冬天，都有人把剥好的橘子分你一半。',
 '愿你一直有从头再来的勇气，也有慢慢走的底气。圣诞快乐！',
 '愿我们七老八十的时候，还能围着同一棵树，笑今年拍的傻照片。'
]
let wishIndex=0,autoNote=''
function rotateWishes(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const hint=$('hint'),lines=[hint.textContent,'愿你走夜路时有灯，想说话时有人听。','愿明年的相册里，多几张我们的合照。','愿每一场初雪，都有人陪你看。','愿你惦记的人，刚好也在想你。']
 let i=0
 setInterval(()=>{
  if(document.hidden||!$('veil').hidden||scattered)return
  hint.style.opacity=0
  setTimeout(()=>{if(!scattered){i=(i+1)%lines.length;hint.textContent=lines[i];hint.classList.toggle('wish',i!==0)}hint.style.opacity=1},340)
 },6600)
}
let stage3,scattered=false,list=[],info={},key='',ready=false,current=null,timer,preview='',isSync=false,fullURL='',selection=0,chosen=null
samples.forEach((d,i)=>d.slot=CARD_SLOTS[i])
const shown=()=>[...list,...samples]
const order=[...new Set([21,17,38,7,4,33,18,3,28,11,...Array.from({length:BASE_BOXES},(_,i)=>i)])]
function freeSlots(){
 const used=new Set(shown().map(d=>d.slot))
 return order.concat(extraBoxes(list)).filter(n=>!used.has(n))
}
function emptyBox(slot){return {id:'empty-'+slot,empty:true,slot}}
function onTree(){
 const gifts=shown()
 const blanks=list.length>=MAX_UPLOADS?[]:freeSlots().slice(0,Math.max(1,8-gifts.length))
 return gifts.concat(blanks.map(emptyBox))
}
const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(18)),v=>v.toString(16).padStart(2,'0')).join('')
const get=k=>{try{return localStorage.getItem('noel:'+k)}catch{return null}}
function save(k,v){localStorage.setItem('noel:'+k,v)}
const management=location.hash.match(/^#manage=([\w-]{40,60})$/)?.[1]
const viewer=get('viewer')||token(), receipts=new Map()
try{save('viewer',viewer)}catch{}
const receipt=id=>receipts.get(id)||get('opened:'+id)
const privateAlbum=()=>info.moderated&&!info.owner&&!info.shared
function collection(){
 return privateAlbum()?shown().filter(d=>!d.locked&&receipt(d.id)):shown()
}
addEventListener('hashchange',()=>location.reload())
async function api(path,opts={},photo=false){
 const headers={...opts.headers,'X-Tree':'gift'}
 if(key)headers.Authorization='Bearer '+key
 if(info.moderated){
  headers['X-Viewer']=viewer
  const id=path.split('/')[1]
  const codes=path==='gifts'?list.map(d=>receipt(d.id)).filter(Boolean):[receipt(id)].filter(Boolean)
  if(codes.length&&!headers['X-Opened'])headers['X-Opened']=codes.join(',')
 }
 const r=await fetch('./api/'+path,{...opts,headers})
 if(!r.ok)throw Error((await r.json().catch(()=>({}))).error||(r.status===413?'照片过大，请换一张试试':'请求失败，请刷新后重试'))
 if(path==='gifts'&&info.moderated)info.shared=r.headers.get('X-Album')==='open'
 return photo?URL.createObjectURL(await r.blob()):r.json()
}
function updateScene(){
 stage3?.setPhotos(shown())
}
async function sync(force=false){
 if(!ready)return
 if(isSync){if(force){await isSync;return sync(true)}return}
 let release;isSync=new Promise(resolve=>{release=resolve})
 try{
  const wasShared=info.shared
  let next=local?JSON.parse(get('items')||'[]'):await api('gifts')
  if(info.moderated&&next.some(d=>d.locked&&receipt(d.id)&&!list.some(e=>e.id===d.id))){
   const codes=next.map(d=>receipt(d.id)).filter(Boolean)
   next=await api('gifts',{headers:{'X-Opened':codes.join(',')}})
  }
  const signature=items=>items.map(d=>d.id+(d.locked?'!':'')).join()
  let changed=signature(next)!==signature(list)||wasShared!==info.shared
  if(!force&&!changed)return
  if(!local){
   const old=new Map(list.map(i=>[i.id,i.thumb]))
   for(let i=0;i<next.length;i+=8)await Promise.all(next.slice(i,i+8).map(async d=>{if(!d.locked)d.thumb=old.get(d.id)||await api('photo/'+d.id+'/thumb',{},true)}))
   for(let d of list)if(d.thumb&&!next.some(g=>g.thumb===d.thumb))URL.revokeObjectURL(d.thumb)
  }
  if(!force&&$('veil').hidden&&next.length>list.length)toast(next[0].locked?'树上多了一份新礼物':('收到来自 '+next[0].name+' 的礼物'))
  list=next
  const free=freeSlots()
  for(const d of list.slice().reverse())if(!Number.isInteger(d.slot))d.slot=free.shift()
  updateScene()
  if(current&&!current.sample&&!current.empty){const d=list.find(x=>x.id===current.id);if(d&&!d.locked)current=d;else close()}
  if(!$('albumPage').hidden&&!$('veil').hidden)album()
 }finally{isSync=false;release()}
}
async function start(){
 try{stage3=stage((d,from)=>openPhoto(d,true,from),burst,samples);rotateWishes()}
 catch(e){console.error(e);$('hint').textContent='3D 场景需要开启浏览器硬件加速，仍可使用礼物相册'}
 updateScene()
 try{
  if(!local){
   key=management||''
   info=await api('info')
   if(info.moderated){
    if(!info.owner)key=''
    if(management&&!info.owner)toast('管理链接或当前公网 IP 不匹配，已进入访客模式',6500)
    if(info.owner)$('album').lastChild.textContent='相册管理'
   }else{
    key=info.key||(!management&&location.hash.slice(1))||sessionStorage.getItem('treeInvite')||''
    if(!key)throw Error('请使用包含邀请码的完整链接进入')
    sessionStorage.setItem('treeInvite',key)
   }
  }
  ready=true;await sync(true)
  if(!local)setInterval(()=>{if(!document.hidden)sync().catch(()=>{})},4500)
 }catch(e){ready=false;toast(e.message,7000)}
}
function burst(v){
 if(!v&&current)close()
 scattered=v;stage3?.scatter(v);$('burst').querySelector('span').textContent=v?'聚成树形':'散开星光'
 if(stage3){
  $('hint').classList.remove('wish')
  $('hint').textContent=v?'点闪光礼盒拆祝福　·　点空盒放照片':'拖动旋转圣诞树　·　轻点树身散开星光'
 }
}
$('burst').onclick=()=>burst(!scattered)
function modal(id,title){
 $('toast').classList.remove('show')
 if(id!=='view'){current=null;++selection;clearTimeout(timer);stage3?.focus(null)}
 document.querySelectorAll('article>section,article>form').forEach(v=>v.hidden=v.id!==id)
 $('heading').textContent=title;$('veil').hidden=false;document.querySelector('article').scrollTop=0
 $('close').focus({preventScroll:true})
}
function close(){
 ++selection;clearTimeout(timer);$('veil').hidden=true;stage3?.focus(null);current=null
 if(fullURL)URL.revokeObjectURL(fullURL);fullURL=''
}
$('close').onclick=close;$('veil').onclick=e=>{if(e.target===$('veil'))close()}
function album(){
 const manage=info.moderated&&info.owner
 const items=info.moderated?collection():onTree()
 modal('albumPage',manage?'相册管理':'礼物相册')
 $('summary').textContent=manage?'收到 '+list.length+' 份礼物 · '+(info.shared?'完整相册已开放':'访客只看自己拆过的礼物'):privateAlbum()?(items.length?'我拆到的礼物 · '+items.length:'还没拆到礼物，去找一只闪光的盒子吧。'):info.moderated?'完整相册已开放':list.length?'收到 '+list.length+' 份礼物，选一份拆开吧':'选一个礼盒，拆开一封圣诞祝福'
 $('release').hidden=!manage
 $('release').textContent=info.shared?'收回完整相册权限':'向所有人开放完整相册'
 $('albumNote').hidden=!manage&&!privateAlbum()
 $('albumNote').textContent=manage?'开放后，所有访客可浏览现有和新上传的照片。收回后，大家仍能拆礼盒，并保留各自拆到的照片。':'拆过的礼物会收在这里，记录仅保存在当前浏览器。'
 $('explore').hidden=items.length!==0
 $('gallery').replaceChildren()
 for(let d of items){
  if(list.length&&d===samples[0]){
   const title=document.createElement('div');title.id='cardLabel';title.textContent='圣诞明信片';$('gallery').append(title)
  }
  const b=document.createElement('button'),box=document.createElement('span')
  box.className='parcel'
  box.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons.gift+'"/></svg>'
  if(d.empty){b.className='emptyBox';box.textContent='＋'}
  if(info.moderated){
   const img=new Image();img.src=d.thumb;img.alt=''
   b.append(img,d.name)
  }else b.append(box,d.empty?'空礼盒':d.sample?'圣诞礼物 '+(samples.indexOf(d)+1):d.name)
  b.onclick=()=>{close();openPhoto(d,!info.moderated,null,true)};$('gallery').append(b)
 }
}
$('explore').onclick=()=>{close();burst(true)}
$('release').onclick=async()=>{
 const publish=!info.shared
 if(!info.owner||!confirm(publish?'向所有访客开放全部照片，包括之后的新照片？':'恢复为每个人只看自己拆到的照片？'))return
 $('release').disabled=true
 try{
  await api('release',{method:'POST',body:JSON.stringify({publish})})
  await sync(true);toast(publish?'已开放完整相册':'已恢复个人相册')
 }catch(e){toast(e.message)}finally{$('release').disabled=false}
}
$('album').onclick=$('back').onclick=album
async function openPhoto(d,fly=false,from=null,fromAlbum=false){
 if(fly&&stage3&&!scattered)burst(true)
 const serial=++selection
 if(info.moderated&&!d.empty&&!fromAlbum&&!info.owner&&!receipt(d.id)){
  try{
   const result=d.sample?{receipt:'card'}:await api('open/'+d.id,{method:'POST'})
   receipts.set(d.id,result.receipt)
   try{save('opened:'+d.id,result.receipt)}catch{}
   if(!d.sample){
    const thumb=d.thumb||await api('photo/'+d.id+'/thumb',{},true)
    const active=list.find(item=>item.id===d.id)
    if(!active){if(!d.thumb)URL.revokeObjectURL(thumb);return}
    d=Object.assign(active,result.item,{thumb,locked:false})
   }
   if(serial!==selection)return
  }catch(e){toast(e.message);return}
 }
 if(d.locked)return toast('请先在树上拆开这份礼物')
 current=d;clearTimeout(timer)
 const fill=async()=>{
  if(serial!==selection)return
  if(d.empty){
   const filled=shown().find(x=>x.slot===d.slot)
   if(filled){close();return openPhoto(filled,true)}
   chosen=d.slot
   modal('empty','这个礼盒还空着')
   $('fillBox').disabled=list.length>=MAX_UPLOADS
   $('emptyWords').textContent=list.length>=MAX_UPLOADS?'今天的礼物已经装满整棵树啦。':'放一张喜欢的照片，写一句祝福，给下一个拆开它的人一个惊喜。'
   return
  }
  modal('view',d.sample?'圣诞明信片':'圣诞礼物')
  $('prev').hidden=$('next').hidden=collection().length<2
  $('back').textContent=privateAlbum()?'我的相册':'全部礼物'
  $('view').classList.toggle('postcard',!!d.sample)
  $('by').textContent=d.sample?'✦  '+d.name+'  ✦':'来自 '+d.name;$('words').textContent=d.note||'圣诞快乐！'
  $('full').alt=d.sample?d.name:'来自 '+d.name+' 的照片'
  $('delete').hidden=!!d.sample||!(local||info.owner||get(d.id))
  $('full').src=d.thumb
  if(fullURL)URL.revokeObjectURL(fullURL);fullURL=''
  if(!local&&!d.sample)try{
   const url=await api('photo/'+d.id+'/jpg',{},true)
   if(serial===selection){fullURL=url;$('full').src=url}else URL.revokeObjectURL(url)
  }catch{toast('原图暂时无法打开')}
 }
 if(fly&&stage3){
  stage3.focus(d,fill,from)
 }else fill()
}
function step(n){
 let a=collection()
 if(a.length<2)return
 const next=a[(a.findIndex(d=>d.id===current?.id)+n+a.length)%a.length]
 close();openPhoto(next,!info.moderated,null,true)
}
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1)
document.onkeydown=e=>{
 if(e.key==='Escape')close()
 if(current&&!$('veil').hidden&&!$('view').hidden&&['ArrowLeft','ArrowRight'].includes(e.key))step(e.key==='ArrowLeft'?-1:1)
}
$('delete').onclick=async()=>{
 if(!current||!confirm('确定撤回这份礼物和照片吗？'))return
 try{
  if(local)save('items',JSON.stringify(list.filter(d=>d.id!==current.id)))
  else await api('photo/'+current.id+'/jpg',{method:'DELETE',headers:{'x-delete':get(current.id)||''}})
  close();await sync(true);toast('已撤回礼物')
 }catch(e){toast(e.message)}
}
function compose(slot=null){
 if(!ready)return toast('还没连上圣诞树，请稍后重试或刷新页面')
 chosen=slot
 modal('upload',slot===null?'送一份礼物':'装进这个礼盒')
 $('submit').lastChild.textContent=slot===null?'挂到圣诞树上':'放入礼盒'
 $('privacy').textContent=local?'单机预览 · 照片只保存在这个浏览器':info.moderated?'任何访客都能拆到你的照片，树主也可开放完整相册。请勿上传私密照片。':'持邀请链接的朋友都能查看照片和祝福'
 $('who').value=get('name')||$('who').value
}
$('give').onclick=()=>compose()
$('fillBox').onclick=()=>compose(chosen)
$('another').onclick=()=>{close();const gifts=shown();openPhoto(gifts[Math.floor(Math.random()*gifts.length)],true)}
const initial=$('pick').innerHTML
function selectedCard(id){
 for(const b of $('cards').children)b.setAttribute('aria-pressed',String(b.dataset.id===id))
}
function setPreview(src,alt){
 preview=src
 const pic=new Image();pic.src=src;pic.alt=alt;$('pick').replaceChildren(pic)
}
for(const card of samples){
 const b=document.createElement('button'),img=new Image()
 img.src=card.thumb;img.alt=card.name;b.type='button';b.dataset.id=card.id;b.title=card.name;b.append(img)
 b.setAttribute('aria-pressed','false')
 b.onclick=()=>{
  setPreview(card.thumb,card.name);selectedCard(card.id)
  if(!$('note').value.trim()||$('note').value===autoNote)$('note').value=autoNote=card.note
 }
 $('cards').append(b)
}
$('suggest').onclick=()=>{
 if($('note').value.trim()&&$('note').value!==autoNote&&!confirm('用新的祝福替换你写的内容吗？'))return
 $('note').value=autoNote=wishes[wishIndex++%wishes.length]
}
$('pick').onclick=()=>$('file').click()
$('file').onchange=async()=>{
 let f=$('file').files[0];if(!f)return
 $('submit').disabled=true
 try{
  if(f.size>30*1024*1024)throw Error()
  const url=URL.createObjectURL(f),img=new Image();img.src=url
  try{await img.decode()}finally{URL.revokeObjectURL(url)}
  const scale=Math.min(1,(local?980:1440)/Math.max(img.width,img.height)),p=canvas(Math.max(1,Math.round(img.width*scale)),Math.max(1,Math.round(img.height*scale)))
  p.fillStyle='#fff';p.fillRect(0,0,p.canvas.width,p.canvas.height)
  p.drawImage(img,0,0,p.canvas.width,p.canvas.height)
  setPreview(p.canvas.toDataURL('image/jpeg',.86),'点击更换照片');selectedCard(null)
 }catch{toast('请选择 30 MB 内、浏览器能打开的照片')}
 finally{$('file').value='';$('submit').disabled=false}
}
$('upload').onsubmit=async e=>{
 e.preventDefault()
 if(!preview)return toast('请先选择照片')
 const name=$('who').value.trim(),note=$('note').value.trim(),t=token()
 if(!name)return toast('请留下名字')
 $('submit').disabled=true
 try{
  const slot=chosen??(local?nextBox(list):undefined)
  if(list.length>=MAX_UPLOADS)return toast('礼物已满，请先撤回一份礼物')
  if(chosen!==null&&!freeSlots().includes(slot)){chosen=null;return toast('刚有朋友放入了礼物，再点一次可装入其他空盒。')}
  if(local)save('items',JSON.stringify([{id:t,name,note,slot,thumb:preview},...list]))
  else{
   let {id}=await api('gifts',{method:'POST',body:JSON.stringify({name,note,slot,photo:preview,token:t})})
   try{save(id,t)}catch{}
  }
  try{save('name',name)}catch{}
  const fromBox=chosen!==null
  chosen=null;preview='';autoNote='';selectedCard(null);$('pick').innerHTML=initial;$('note').value='';close()
  if(!fromBox)burst(false)
  await sync(true);toast(fromBox?'装好啦！这个礼盒现在会闪光了':'来自 '+name+' 的礼物已挂上圣诞树')
 }catch(e){toast(local?'浏览器空间不足，请先撤回部分照片或使用共享版':e.message)}
 finally{$('submit').disabled=false}
}
$('invite').onclick=()=>{
 modal('share','邀请朋友')
 const url=info.moderated?info.base+'/':local||!ready||!key||(!info.base&&info.owner)?'':(info.base||location.origin)+'/#'+key
 $('shareBox').hidden=!url
 $('instructions').textContent=url?(info.lan?'连上同一 Wi-Fi，扫码送一份礼物':'扫码给我们的圣诞树添一份礼物'):local?'这是单机预览。双击项目里的「启动共享版.cmd」，在共享版中打开邀请二维码。':info.owner?'请通过「启动共享版.cmd」启动共享服务。':'请使用朋友发来的完整邀请链接，或扫描邀请二维码。'
 $('shareNote').textContent=info.moderated?'朋友可以上传照片和拆礼盒。分享链接不包含管理权限。':url?'获得链接的人都能查看和上传照片，请只分享给信任的朋友。':local?'两种模式的相册独立保存。':''
 if(url){$('link').value=url;QR.toCanvas($('qr'),url,{width:320,margin:3,color:{dark:'#0A1B30'}})}
}
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('link').value);toast('已复制邀请链接')}
 catch{$('link').select();toast(document.execCommand('copy')?'已复制邀请链接':'请长按复制邀请链接')}
}
let ac,loop,beat=0
$('music').onclick=()=>{
 if(ac){ac.close();ac=null;clearInterval(loop);$('music').classList.remove('active');$('music').title='播放音乐';$('music').setAttribute('aria-label','播放音乐');return}
 ac=new AudioContext();$('music').classList.add('active');$('music').title='关闭音乐';$('music').setAttribute('aria-label','关闭音乐')
 const melody=[67,0,69,67,64,0,67,0,69,67,64,0,74,0,74,71,0,0,72,0,72,67,0,0,69,0,69,72,71,69,67,0,69,67,64,0,69,0,69,72,71,69,67,0,69,67,64,0,74,0,74,77,74,71,72,0,76,0,0,0,72,67,64,67,65,62,60,0,0,0,0,0]
 function bell(n,vol){const a=ac.currentTime;let o=ac.createOscillator(),g=ac.createGain();o.frequency.value=440*2**((n-69)/12);g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(vol,a+.025);g.gain.exponentialRampToValueAtTime(.0001,a+2.9);o.connect(g).connect(ac.destination);o.start();o.stop(a+3)}
 function tick(){let n=melody[beat];if(n){bell(n,.091);bell(n+12,.02)}if(beat%6===0)bell([48,48,43,48,41,48,41,48,43,48,43,48][beat/6],.085);beat=(beat+1)%melody.length}
 tick();loop=setInterval(tick,374)
}
let stream,tracker,raf,idx=0
function heart(){close();stage3?.heart()}
$('heart').onclick=heart
function stopHands(){
 cancelAnimationFrame(raf);stream?.getTracks().forEach(t=>t.stop());stream=null
 document.querySelector('video').srcObject=null
 $('camera').hidden=true;$('hand').classList.remove('active')
}
$('hand').onclick=()=>{
 if(stream)return stopHands()
 modal('hands','隔空操控')
 const can=!local&&navigator.mediaDevices?.getUserMedia&&isSecureContext
 $('explain').textContent=can?'完整露出手掌和手腕，保持约半秒。画面只在本机识别，再点手掌图标关闭摄像头。':'手势需要在 HTTPS 或 localhost 中打开。你也可以直接点亮爱心。'
 $('enable').hidden=!can
}
$('enable').onclick=async()=>{
 const v=document.querySelector('video');$('enable').disabled=true;$('enable').textContent='正在准备手势识别…'
 try{
  if(!tracker){
   const handPath=new URL('./hand',document.baseURI).href
   const {FilesetResolver,HandLandmarker}=await import(handPath+'/vision_bundle.mjs')
   tracker=await HandLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(handPath),{baseOptions:{modelAssetPath:handPath+'/hand.task'},runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:.42,minHandPresenceConfidence:.43,minTrackingConfidence:.42})
  }
  if($('veil').hidden||$('hands').hidden)return
  $('enable').textContent='请允许使用摄像头'
  stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'user'},width:{ideal:640},height:{ideal:480}},audio:false})
  if($('veil').hidden||$('hands').hidden)return stopHands()
  v.srcObject=stream;await v.play()
  if(!stream||$('veil').hidden||$('hands').hidden)return stopHands()
  close();$('camera').hidden=false;$('hand').classList.add('active')
  $('gesture').textContent='请露出手腕'
  let lastT=-Infinity,lastFrame=-1
  const accept=gestureLatch()
  const label={'张开':'张开 · 散开','握拳':'握拳 · 聚拢','比心':'比心 · 点亮','捏合':'捏合 · 拆礼物'}
  function detect(t){
   if(!stream)return
   raf=requestAnimationFrame(detect)
   if(document.hidden||t-lastT<68||v.readyState<2||lastFrame===v.currentTime)return
   lastT=t;lastFrame=v.currentTime
   let g
   try{g=classify(tracker.detectForVideo(v,t).landmarks,v.videoWidth,v.videoHeight)}
   catch{stopHands();toast('手势识别暂停，请重新开启');return}
   $('gesture').textContent=label[g]||g
   if(!$('veil').hidden&&$('view').hidden)return
   if(!accept(g,t))return
   if(g==='比心')heart()
   if(g==='张开'){close();burst(true)}
   if(g==='握拳'){close();burst(false)}
   if(g==='捏合'){close();const a=shown();openPhoto(a[idx++%a.length],true)}
  }
  raf=requestAnimationFrame(detect)
 }catch(e){stopHands();toast(!tracker?'手势模型加载失败，请检查网络并重试':e.name==='NotAllowedError'?'请在浏览器中允许本网站使用摄像头':'无法开启摄像头，请检查设备或使用触控',4800)}
 finally{$('enable').disabled=false;$('enable').textContent='开启手势'}
}
addEventListener('pagehide',stopHands)
start()
