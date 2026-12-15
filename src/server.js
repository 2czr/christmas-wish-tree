const fs=require('node:fs'), path=require('node:path'), http=require('node:http'), crypto=require('node:crypto'), os=require('node:os'), jpeg=require('jpeg-js')
import {MAX_BOXES,CARD_SLOTS,nextBox,MAX_UPLOADS} from './layout.js'
const port=Number(process.env.PORT||1225), lan=process.argv.includes('--lan')
const dir=process.env.DATA_DIR||path.join(__dirname,'private')
fs.mkdirSync(dir,{recursive:true})
const secretFile=path.join(dir,'invite.txt')
if(!fs.existsSync(secretFile))fs.writeFileSync(secretFile,crypto.randomBytes(22).toString('base64url'),{mode:0o600})
const key=fs.readFileSync(secretFile,'utf8').trim()
const lanIP=Object.entries(os.networkInterfaces()).filter(([k])=>!(/virtual|vmware|vethernet|wsl|vpn/i.test(k))).flatMap(([,a])=>a).find(a=>!a.internal&&/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address))?.address
const base=process.env.BASE_URL?.replace(/\/$/,'')||(lan&&lanIP?'http://'+lanIP+':'+port:'')
const gifts=new Map()
for(let f of fs.readdirSync(dir).filter(f=>f.endsWith('.json'))){
 const g=JSON.parse(fs.readFileSync(path.join(dir,f)))
 gifts.set(g.id,g)
}
const hash=s=>crypto.createHash('sha256').update(s).digest('hex')
const moderated=process.env.MODERATED==='1'
const manager=moderated?fs.readFileSync(path.join(dir,'manager.sha256'),'utf8').trim():''
if(moderated&&(!process.env.BASE_URL||!/^[a-f0-9]{64}$/.test(manager)))throw Error('Missing moderation configuration')
const managerIP=moderated?fs.readFileSync(path.join(dir,'manager.ip'),'utf8').trim():''
if(moderated&&!require('node:net').isIP(managerIP))throw Error('Missing manager IP')
const releaseFile=path.join(dir,'album.open')
let shared=moderated&&fs.existsSync(releaseFile)
const proof=(id,viewer)=>crypto.createHmac('sha256',manager).update('opened:'+id+':'+viewer).digest('base64url')
async function read(req,max){
 const parts=[];let len=0
 for await(const chunk of req){len+=chunk.length;if(len>max)throw Error('limit');parts.push(chunk)}
 return JSON.parse(Buffer.concat(parts).toString('utf8'))
}
const mime={html:'text/html; charset=utf-8',mjs:'application/javascript',js:'application/javascript',wasm:'application/wasm',task:'application/octet-stream'}
const files=new Set(['index.html',...fs.readdirSync(path.join(__dirname,'public','hand')).map(v=>'hand/'+v)])
let recent=[]
const server=http.createServer(async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Referrer-Policy','no-referrer')
 res.setHeader('X-Frame-Options','DENY')
 res.setHeader('Cache-Control','no-store')
 function send(obj,status=200,type='application/json; charset=utf-8'){
  res.writeHead(status,{'Content-Type':type});res.end(Buffer.isBuffer(obj)?obj:JSON.stringify(obj))
 }
 try{
  const url=new URL(req.url,'http://localhost').pathname
  if(!url.startsWith('/api/')){
   const file=url==='/'?'index.html':url.slice(1)
   if(!files.has(file))return send({},404)
   res.setHeader('Content-Type',mime[file.split('.').pop()]||'application/octet-stream')
   if(file.startsWith('hand/'))res.setHeader('Cache-Control','public,max-age=86400')
   return fs.createReadStream(path.join(__dirname,'public',file)).pipe(res)
  }
  const auth=req.headers.authorization||''
  const owner=moderated?req.socket.remoteAddress==='127.0.0.1'&&req.headers['x-real-ip']===managerIP&&auth.startsWith('Bearer ')&&hash(auth.slice(7))===manager:
    /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host)&&['127.0.0.1','::ffff:127.0.0.1','::1'].includes(req.socket.remoteAddress)&&!process.env.BASE_URL
  if(req.headers['sec-fetch-site']==='cross-site')return send({},403)
  if(moderated)res.setHeader('X-Album',shared?'open':'earned')
  if(url==='/api/info')return send({key:owner&&!moderated?key:undefined,moderated,shared,base:owner||process.env.BASE_URL?base:'',owner,lan:lan&&!process.env.BASE_URL})
  if(!moderated&&auth!=='Bearer '+key)return send({error:'请通过完整邀请链接进入'},403)
  const viewer=req.headers['x-viewer']||''
  const validViewer=/^[a-f0-9]{36}$/.test(viewer)
  const earned=new Set((req.headers['x-opened']||'').split(','))
  const visible=id=>!moderated||owner||shared||(validViewer&&earned.has(proof(id,viewer)))
  const clean=({token,...item})=>item
  if(url==='/api/release'&&req.method==='POST'){
   if(!moderated||!owner)return send({},403)
   const {publish}=await read(req,256)
   if(typeof publish!=='boolean')return send({},400)
   if(publish)fs.writeFileSync(releaseFile,'open',{mode:0o600})
   else fs.rmSync(releaseFile,{force:true})
   shared=publish
   return send({shared})
  }
  const opened=url.match(/^\/api\/open\/([a-f0-9-]+)$/)?.[1]
  if(moderated&&opened&&req.method==='POST'&&validViewer){
   const item=gifts.get(opened)
   if(!item)return send({error:'这个礼物已被撤回'},404)
   return send({item:clean(item),receipt:proof(item.id,viewer)})
  }
  if(url==='/api/gifts'&&req.method==='GET')return send([...gifts.values()].sort((a,b)=>b.time-a.time).map(g=>visible(g.id)?clean(g):{id:g.id,slot:g.slot,locked:true}))
  if(url==='/api/gifts'&&req.method==='POST'){
   recent=recent.filter(t=>Date.now()-t<60000)
   if(recent.length>=35||gifts.size>=120)return send({error:gifts.size>=120?'树上已挂满 120 份礼物':'礼物太多啦，稍后再试'},429)
   recent.push(Date.now())
   if(moderated&&req.headers['x-tree']!=='gift')return send({error:'请刷新页面后重试'},403)
   const {name,note,photo,token,slot:requested}=await read(req,3900000)
   let slot=requested??nextBox([...gifts.values()])
   if(gifts.size>=MAX_UPLOADS)return send({error:'礼物已满'},429)
   if(slot!==undefined){
    if(!Number.isInteger(slot)||slot<0||slot>=MAX_BOXES||CARD_SLOTS.includes(slot))throw Error()
    if([...gifts.values()].some(g=>g.slot===slot))return send({error:'刚有朋友装满了这个盒子，请另选空盒。'},409)
   }
   if(typeof name!=='string'||typeof note!=='string'||typeof token!=='string'||token.length<20||token.length>80||name.length>24||note.length>160||!name.trim()||gifts.size>=120)throw Error()
   const raw=jpeg.decode(Buffer.from(photo.split(',')[1],'base64'),{maxResolutionInMP:2.6,maxMemoryUsageInMB:100})
   if(raw.width>1600||raw.height>1600)throw Error()
   const id=crypto.randomUUID(),g={id,name:name.trim(),note:note.trim(),slot,token:hash(token),time:Date.now()}
   const small={width:192,height:192,data:Buffer.alloc(192*192*4)}
   const s=Math.min(raw.width,raw.height)
   for(let y=0;y<192;y++)for(let x=0;x<192;x++){
    let i=4*(Math.floor((raw.height-s)/2+y*s/192)*raw.width+Math.floor((raw.width-s)/2+x*s/192))
    raw.data.copy(small.data,4*(y*192+x),i,i+4)
   }
   fs.writeFileSync(path.join(dir,id+'.jpg'),jpeg.encode(raw,89).data)
   fs.writeFileSync(path.join(dir,id+'.thumb'),jpeg.encode(small,84).data)
   fs.writeFileSync(path.join(dir,id+'.json'),JSON.stringify(g))
   gifts.set(id,g);return send({id},201)
  }
  const [,id,size]=url.match(/^\/api\/photo\/([a-f0-9-]+)\/(thumb|jpg)$/)||[]
  if(!gifts.has(id))return send({},404)
  if(req.method==='DELETE'){
   if(!owner&&gifts.get(id).token!==hash(req.headers['x-delete']||''))return send({},403)
   for(const ext of ['json','jpg','thumb'])fs.rmSync(path.join(dir,id+'.'+ext),{force:true})
   gifts.delete(id);return send({ok:true})
  }
  if(!visible(id))return send({},404)
  return send(fs.readFileSync(path.join(dir,id+'.'+size)),200,'image/jpeg')
 }catch(e){send({error:e.message==='limit'?'照片过大，请换一张小图':'操作未完成，请检查照片或重试'},400)}
})
server.listen(port,process.env.HOST||(lan?'0.0.0.0':'127.0.0.1'),()=>{
 if(lan){
  const flag=path.join(dir,'stop.request')
  fs.rmSync(flag,{force:true})
  setInterval(()=>{if(fs.existsSync(flag)){fs.rmSync(flag,{force:true});server.close(()=>process.exit(0));setTimeout(()=>process.exit(0),3000).unref()}},900).unref()
 }
 console.log('Christmas | http://localhost:'+port)
 if(lan&&base)console.log('Wi-Fi | '+base+'/#'+key)
 if(process.env.BASE_URL)console.log('Invite link stored in private/invite.txt (append after /#)')
})
