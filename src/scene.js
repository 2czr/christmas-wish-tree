import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {canvas,sky,random} from './art.js'
import {BASE_BOXES,MAX_BOXES,STAR_COUNT,extraBoxes} from './layout.js'
export function stage(onPick,onBurst,illustrations=[]){
 const renderer=new T.WebGLRenderer({canvas:document.querySelector('#world'),alpha:true,antialias:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.1,100),root=new T.Group(),rng=random(2525),pi=Math.PI,tau=2*pi,V=T.Vector3,C=T.Color
 scene.add(root)
 const lean=matchMedia('(prefers-reduced-motion: reduce)').matches
 let height,width,aspect,unit,z,small,span,dpr,time=0,rot=0,drag=0,amt=0,burst=false,focus=null,zoom=0,items=[],mobile=false,paused=false
 const gold=0xffc467,red=0xb41429,green=0x03755a
 const basic=(color)=>new T.MeshBasicMaterial({color}),shine=(color,specular=0xffe7bb)=>new T.MeshPhongMaterial({color,specular,shininess:52})
 const mesh=(geo,mat,parent=root)=>{let o=new T.Mesh(geo,mat);parent.add(o);return o}
 scene.add(new T.HemisphereLight(0xfff5da,0x8794cc,1.42))
 function light(c,x,y,z,i){let l=new T.DirectionalLight(c,i);l.position.set(x,y,z);scene.add(l)}
 light(0xffecc1,5,9,6,2.15);light(0x95ddff,-4,4,-6,2.6)
 const fire=new T.PointLight(0xffac43,9,6);fire.position.set(0,1,2);scene.add(fire)
 const m=new T.Matrix4(),tmp=new T.Object3D(),white=new C(0xffffff)
 function combined(parts){
  return mergeGeometries(parts.map(([geo,x,y,z,color,rz=0])=>{
   geo=geo.index?geo.toNonIndexed():geo
   geo.rotateZ(rz);geo.translate(x,y,z)
   const a=new Float32Array(geo.attributes.position.count*3),c=new C(color)
   for(let j=0;j<a.length;j+=3)c.toArray(a,j)
   geo.setAttribute('color',new T.BufferAttribute(a,3));geo.deleteAttribute('uv')
   return geo
  }))
 }
 function drawer(geo,count,parent=root){
  const mat=new T.MeshPhongMaterial({vertexColors:!!geo.attributes.color,specular:0xffeaca,shininess:42})
  let inst=new T.InstancedMesh(geo,mat,count),data=[]
  inst.frustumCulled=false;parent.add(inst)
  return {inst,add(x,y,z,size,c=0xffffff,ry=0,low=false){
    let a=Math.atan2(x,z)+rng()*.95-.47,b=2.7+rng()*4.1
    inst.setColorAt(data.length,new C(c))
    data.push({x,y,z,size,ry,x2:b*Math.sin(a),y2:.08+rng()*6.42,z2:Math.cos(a)*b*.58,spin:(rng()-.5)*5,low})
   },draw(f){
    for(let i=0;i<data.length;i++){
     const d=data[i],s=origin?.object===inst&&origin.index===i ? .0001:d.size*(1-f*.32)
     tmp.position.set(d.x+(d.x2-d.x)*f,d.y+(d.y2-d.y)*f,d.z+(d.z2-d.z)*f)
     tmp.rotation.set(f*d.spin*.6,d.ry+f*(d.spin+time*.15),f*d.spin)
     tmp.scale.setScalar(s);tmp.updateMatrix();inst.setMatrixAt(i,tmp.matrix)
    }
    inst.count=data.length;inst.instanceMatrix.needsUpdate=true
   }}
 }
 const box=(x,y,z)=>new T.BoxGeometry(x,y,z)
 function gift(c,b){
  let parts=[[box(.96,.82,.96),0,0,0,c],[box(1.02,.18,1.02),0,.374,0,c],
  [box(.165,.93,1.035),0,.014,0,b],[box(1.035,.93,.165),0,.014,0,b]]
  for(let a of [-1,1]){
   const loop=new T.TorusGeometry(.166,.043,5,15).scale(1.12,.55,1.24)
   parts.push([loop,a*.178,.57,0,b,a*.43])
  }
  parts.push([new T.SphereGeometry(.083,8,6),0,.53,0,b])
  return combined(parts)
 }
 const boxes=[[red,gold],[0x006752,0xffdf97],[0xffe9ba,red],[0xcc2139,0xfff0ce],[0xe39a31,0xffedb2]].map(c=>drawer(gift(...c),90))
 for(let i=0;i<44;i++){
  const a=i*2.4,d=i<20?1.42:2.28,r=d+rng()*.32,s=i<20?.45+rng()*.43:.22+rng()*.39
  boxes[i%5].add(Math.sin(a)*r,s*.42-.02,Math.cos(a)*r,s,0xffffff,a+rng()*.65)
 }
 for(let i=0;i<94;i++){const a=i*2.4,h=.4+rng()*5.4,d=.28+(6-h)*.34;boxes[i%5].add(d*Math.sin(a),h,d*Math.cos(a),.065+rng()*.095,0xffffff,a)}
 const ball=drawer(combined([[new T.SphereGeometry(1,16,12),0,0,0,0xffffff],[new T.CylinderGeometry(.23,.3,.26,7),0,1,0,0xffe099]]),230)
 const starGeo=new T.BufferGeometry(),pts=[],cols=[]
 for(let i=0;i<10;i++){
  const edge=j=>{let a=j*pi/5,r=j%2?.20:.449;return [Math.sin(a)*r,Math.cos(a)*r,0]}
  for(let sign of [1,-1]){
   pts.push(0,0,.146*sign,...edge(i),...edge(i+1))
   for(let k=0;k<3;k++)cols.push(...new C(i%2?0xffb633:0xfff4af).toArray())
  }
 }
 starGeo.setAttribute('position',new T.Float32BufferAttribute(pts,3));starGeo.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 const star=mesh(starGeo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),scene)
 star.position.y=6.58
 const trunk=mesh(new T.CylinderGeometry(.044,.11,5.98,12),shine(0x613318));trunk.position.y=3.02
 const fade={value:0},clock={value:0},ratio={value:1}
 function flakes(data,kind){
  const geo=new T.BufferGeometry()
  for(let k of ['position','color','target','size']){
   geo.setAttribute(k,new T.Float32BufferAttribute(data[k],k==='size'?1:3))
  }
  const tree=kind==='tree',snow=kind==='snow'
  const mat=new T.ShaderMaterial({uniforms:{t:clock,f:fade,u:ratio},transparent:!tree,depthWrite:tree,side:T.DoubleSide,blending:tree||snow?T.NormalBlending:T.AdditiveBlending,
  vertexShader:'uniform float t,f,u;attribute vec3 target,color;attribute float size;varying vec3 v; varying float alpha;void main(){vec3 p=mix(position,target,f);v=color;alpha=1.;'+
   (tree?'v*=1.-f*.9;':snow?'p=position;p.y=mod(p.y-t*(.16+size*.035),13.)-3.;p.x+=.18*sin(p.y+t*.35+size);alpha=.64;':'alpha=.72+.26*sin(t*2.8+size*5.+position.y*9.);')+
   'vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(size*u/(-mv.z),1.,240.);}',
  fragmentShader:'varying vec3 v;varying float alpha;void main(){'+(tree?
   'gl_FragColor=vec4(v,1.);':
   'float r=length(gl_PointCoord-.5)*2.; if(r>1.)discard; float a='+(snow?'1.-smoothstep(.18,1.,r)':'pow(1.-r,3.)+.74*(1.-smoothstep(.025,.16,r))')+'; gl_FragColor=vec4(v,a*alpha);')+'}'})
  const obj=tree?new T.Mesh(geo,mat):new T.Points(geo,mat)
  obj.frustumCulled=false;(snow?scene:root).add(obj)
  return obj
 }
 function list(){return {position:[],target:[],size:[],color:[]}}
 function push(buf,x,y,z,dest,color,s){buf.position.push(x,y,z);buf.target.push(...dest);buf.size.push(s);buf.color.push(...color)}
 const fir=list(),sparks=list(),snow=list()
 const scatter=()=>{let a=tau*rng(),d=1.2+Math.sqrt(rng())*6;return [Math.cos(a)*d,rng()*7-.25,Math.sin(a)*d*.53]}
 for(let row=0;row<22;row++){
  let u=row/22,Y=.84+5.25*u,R=2.06*(1-u)**.81+.045,n=Math.round(6+R*10)
  for(let j=0;j<n;j++){
   let a=j*tau/n+row*2.4,dist=R*(.875+rng()*.194),base=Y+rng()*.16,up=.38+dist*.11
   for(let k=0;k<Math.round(33+dist*39);k++){
    let b=.18+.84*Math.sqrt(rng()),angle=a+(rng()-.5)*.47*(1.23-b*.4)
    let x=Math.cos(angle)*dist*b,y=base+up*(1-b)-.15*Math.sin(b*pi)+.24*rng(),z=Math.sin(angle)*dist*b
    const len=(.08+rng()*.17)*(.4+.6*(1-u)),dir=angle+(rng()-.5)*1.65
    const L=(.27+rng()*.79)*(.26+.74*b)*(.9+.18*Math.sin(j*2))
    let dest=scatter(),col=[.03*L,.38*L,.26*L],h=.032+rng()*.032
    push(fir,x,y,z,dest,col,1)
    push(fir,x-h*Math.sin(dir),y+h*.6,z+h*Math.cos(dir),dest,col,1)
    push(fir,x+len*Math.cos(dir),y+len*(rng()*.82-.29),z+len*Math.sin(dir),dest,[.14*L,.65*L,.39*L],1)
    if(rng()<.095)push(sparks,x,y+.045,z,scatter(),rng()<.18?[.66,1,.9]:[1,.77,.34],3+rng()*17)
   }
  }
 }
 const foliage=flakes(fir,'tree')
 for(let i=0;i<198;i++){
  const y=1+4.96*(i+.3)/198,a=i*2.39996,d=.095+2.11*Math.pow((6.1-y)/5.1,.81),s=(.063+rng()*.097)*(1.04-.041*y)
  ball.add(Math.sin(a)*d,y,Math.cos(a)*d,s,[0xc91026,gold,0xffefd7,0xee3441,0xffad26,0x37aaa0][i%6])
 }
 // The garland has its own timeline. Its lights travel along the same curve as
 // the wire, independently of the outward motion of the scene particles.
 const ribbon=[],bulbs=list()
 for(let i=0;i<=530;i++){
  const b=i/530,a=b*5.54*tau+.25,r=.11+2.22*(1-b)**.83,y=.91+b*5.22+.10*Math.sin(a*2.2)
  const x=r*Math.sin(a),z=r*Math.cos(a)
  ribbon.push(new V(x,y,z))
  push(bulbs,x,y,z,[x,y,z],[1,.66,.235],i%3?18:41)
 }
 const tip=ribbon.at(-1)
 for(let i=1;i<=32;i++){
  const b=i/32
  ribbon.push(new V(tip.x*(1-b),T.MathUtils.lerp(tip.y,star.position.y,b),tip.z*(1-b)))
 }
 const wirePath=new T.CatmullRomCurve3(ribbon),segments=1080
 wirePath.arcLengthDivisions=2200
 const distances=wirePath.getLengths(1124)
 const wire=mesh(new T.TubeGeometry(wirePath,segments,.012,5,false),basic(0xffe596))
 const garland=flakes(bulbs,'spark')
 const bulbPosition=garland.geometry.attributes.position.setUsage(T.DynamicDrawUsage)
 garland.geometry.setAttribute('target',bulbPosition)
 for(let i=0;i<3300;i++){
  const a=rng()*tau,y=rng()*6.06,r=(.26+(6.1-y)*.39)*(.77+rng()*.36)
  push(sparks,r*Math.cos(a),y,r*Math.sin(a),scatter(),rng()<.84?[1,.73,.32]:[.75,1,1],2+rng()**3*22)
 }
 for(let i=0;i<1650;i++)push(snow,rng()*29-14.5,rng()*13,rng()*12-7,[0,0,0],[.87,.96,1],1+rng()**4*5)
 flakes(snow,'snow');flakes(sparks,'spark')
 // A second layer of sparks spreads beyond the tree, with the visible camera
 // frustum as its reference so both wide screens and portrait phones fill up.
 const wideRandom=random(201225),fieldSize=STAR_COUNT-sparks.size.length
 const fieldGeo=new T.BufferGeometry(),seeds=new Float32Array(fieldSize*3)
 for(let i=0;i<seeds.length;i++)seeds[i]=wideRandom()
 fieldGeo.setAttribute('position',new T.BufferAttribute(seeds,3))
 const viewSize={value:new T.Vector4()},angle={value:0}
 const field=new T.Points(fieldGeo,new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{t:clock,f:fade,u:ratio,lens:viewSize,yaw:angle},
  vertexShader:`uniform float t,f,u,yaw;
   uniform vec4 lens;
   varying vec3 tint;varying float power,sharp;
   void main(){
    float id=float(gl_VertexID);
    float rand=fract(sin(id*37.34)*157.38);
    float a=6.283185*position.x+yaw*(.65+.48*rand);
    float d=.065+.526*sqrt(position.z);
    float depth=lens.z*.61*d*cos(a);
    float parallax=1.-depth/lens.z;
    vec2 dest=vec2(sin(a)*d,position.y*1.03-.487+.018*sin(a*3.+t*.29));
    vec3 end=vec3(dest*lens.xy*parallax,depth);
    float h=position.y*5.9;
    vec3 start=vec3(sin(a)*(6.-h)*.32,h-lens.w,cos(a)*(6.-h)*.32);
    vec3 p=mix(start,end,smoothstep(.04+.14*rand,1.,f));
    p.y+=lens.w;
    vec4 eye=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*eye;
    float flicker=.68+.32*sin(2.6*t+id*2.41);
    sharp=step(.948,rand);
    float size=3.4+8.*rand+sharp*17.;
    gl_PointSize=clamp(size*u*flicker/(-eye.z),1.,55.);
    float edge=1.-smoothstep(.37,.495,abs(dest.y));
    power=flicker*smoothstep(.13,.87,f)*min(1.,.38+.48*lens.x/lens.y)*(.46+.54*edge);
    tint=mod(id,7.)<1.?vec3(.56,.88,1.):mix(vec3(1.,.59,.20),vec3(1.,.95,.73),rand);
   }`,
  fragmentShader:`varying vec3 tint;varying float power,sharp;
   void main(){
    vec2 q=abs(gl_PointCoord*2.-1.);
    float r=length(q);
    if(r>1.)discard;
    float ray=exp(-min(q.x,q.y)*21.)*(1.-r);
    float a=pow(1.-r,3.)+.62*(1.-smoothstep(.01,.22,r))+sharp*ray*.84;
    gl_FragColor=vec4(tint,power*a);
   }`
 }))
 field.frustumCulled=false;field.visible=false;scene.add(field)
 function glow(s,col,x,y,z,parent=scene){
  const p=canvas(128),g=p.createRadialGradient(64,64,0,64,64,64)
  for(let [a,c] of [[0,'#fff'],[.13,'#ffffffa0'],[.36,'#ffffff46'],[.7,'#ffffff0f'],[1,'#ffffff00']])g.addColorStop(a,c)
  p.fillStyle=g;p.fillRect(0,0,128,128)
  let spr=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(p.canvas),color:col,blending:T.AdditiveBlending,depthWrite:false,opacity:.78}))
  spr.scale.setScalar(s);spr.position.set(x,y,z);parent.add(spr);return spr
 }
 const aura=glow(3.14,0xffae4a,0,6.58,.01)
 const starCore=glow(.82,0xfff3b9,0,6.58,.18)
 const stream=new T.Group();root.add(stream)
 const shineHead=glow(1.06,0xffbb45,0,0,0,stream)
 const whiteHead=glow(.39,0xfff7d0,0,0,0,stream)
 // Smaller streaks move along the lit section and follow the lead spark back down.
 const current=list()
 for(let i=0;i<168;i++)push(current,0,0,0,[0,0,0],[1,.84,.42],i%7?12:24)
 const streaks=flakes(current,'spark')
 const traveling=streaks.geometry.attributes.position.setUsage(T.DynamicDrawUsage)
 streaks.geometry.setAttribute('target',traveling)
 const rays=[glow(1,0xffe59b,0,6.58,.20),glow(1,0xffe59b,0,6.58,.20)]
 rays[0].scale.set(2.82,.094,1);rays[1].scale.set(.095,2.06,1)
 let lightPhase=0,previousPhase=-1
 function alongWire(b,point){
  const at=Math.min(1,b)*(ribbon.length-1),i=Math.min(ribbon.length-2,Math.floor(at))
  return point.lerpVectors(ribbon[i],ribbon[i+1],at-i)
 }
 const cursor=new V()
 function flowLight(dt){
  lightPhase=lean?+burst:clamp(lightPhase+(burst?dt/1.08:-dt/1.52),0,1)
  const p=lightPhase,edge=p*(.74+.26*p)
  const pulse=lean?0:Math.exp(-((p-.966)**2)/.0026)
  const charge=smooth(p,.05,1)
  aura.material.opacity=.65+.14*Math.sin(time*2)+charge*.21+pulse*.3
  aura.scale.setScalar(3.14+charge*1.13+pulse*.9)
  starCore.scale.setScalar(.82+.32*charge+.37*pulse)
  star.scale.setScalar(1+.116*charge+.068*pulse)
  for(const ray of rays)ray.material.opacity=.21*charge+.63*pulse
  if(p===previousPhase)return
  previousPhase=p
  wire.visible=garland.visible=p<1
  stream.visible=streaks.visible=p>0&&p<1
  if(p===1)return
  const offset=edge*(distances.length-1),i=Math.floor(offset)
  const length=mix(distances[i],distances[i+1],offset-i)
  const first=Math.floor(segments*length/distances.at(-1))
  wire.geometry.setDrawRange(first*30,(segments-first)*30)
  // Pull the original bulbs toward the star, then unspool them in reverse.
  const count=Math.ceil(bulbPosition.count*(1-edge))
  garland.geometry.setDrawRange(0,count)
  for(let k=0;k<count;k++){
   const b=edge+(1-edge)*k/count
   alongWire(b,cursor)
   bulbPosition.setXYZ(k,cursor.x,cursor.y,cursor.z)
  }
  bulbPosition.needsUpdate=true
  alongWire(edge,stream.position)
  const power=smooth(p,0,.065)*(1-smooth(p,.958,1))
  shineHead.material.opacity=power*1.12
  whiteHead.material.opacity=power*1.38
  for(let k=0;k<traveling.count;k++){
   const lane=k%3,u=k/traveling.count
   const b=edge+(1-edge)*(lane*.23+.085*u*u)
   alongWire(b,cursor)
   const angle=k*2.4+p*23,r=(.012+.095*u)*Math.sin(pi*b)
   traveling.setXYZ(k,cursor.x+r*Math.cos(angle),cursor.y+r*Math.sin(angle),cursor.z+r*Math.sin(angle*.71))
  }
  traveling.needsUpdate=true
  streaks.geometry.setDrawRange(0,Math.floor(power*traveling.count))
 }
 for(let i=0;i<28;i++){
  const a=i*tau/28;glow(1,0xff9726,Math.sin(a)*2.28,.25,Math.cos(a)*2.28,root)
 }
 for(let d of [2.92,2.98,3.13]){
  let rim=mesh(new T.TorusGeometry(d,d===2.98?.009:.003,6,150),basic(0xffcf84))
  rim.rotation.x=pi/2;rim.position.y=-.075
 }
 const disk=mesh(new T.CylinderGeometry(2.96,3.02,.08,110),new T.MeshPhongMaterial({color:0x101a2f,transparent:true,opacity:.67,specular:0x745337,shininess:13}))
 disk.position.y=-.122
 function resize(){
  width=innerWidth;height=innerHeight;aspect=width/height;mobile=aspect<.89
  dpr=Math.min(devicePixelRatio,mobile?1.8:1.5)
  renderer.setPixelRatio(dpr);renderer.setSize(width,height,false)
  span=mobile?Math.max(10.55,5.84/aspect):(height<690?10.85:10.36)
  z=span/2/Math.tan(19*pi/180);unit=height/span;ratio.value=dpr*height/77
  cam.aspect=aspect;cam.position.set(0,mobile?3.16:(height<690?2.34:2.50),z);cam.updateProjectionMatrix()
  viewSize.value.set(span*aspect,span,z,cam.position.y)
  const bg=document.getElementById('sky');bg.width=Math.floor(width*dpr);bg.height=Math.floor(height*dpr);sky(bg)
 }
 addEventListener('resize',resize);resize()
 const pickRay=new T.Raycaster(),loader=new T.TextureLoader()
 let origin=null,opened=null
 const smallPresents=boxes.map(group=>group.inst)
 const finishes=[[red,gold],[0x006752,0xffdf97],[0xffe9ba,red],[0xcc2139,0xfff0ce],[0xe39a31,0xffedb2]]
 const slots=Array.from({length:138},(_,slot)=>{
  const n=slot<44?slot:slot-44,color=n%5,index=Math.floor(n/5)+(slot<44?0:color===4?8:9)
  return {object:smallPresents[color],index,color,slot}
 })
 const originalCount=slots.length
 const originalSlots=slots.slice()
 const extraMeshes=boxes.map(group=>{
  const inst=new T.InstancedMesh(group.inst.geometry,group.inst.material,Math.ceil((MAX_BOXES-originalCount)/5))
  inst.count=0;inst.visible=false;inst.frustumCulled=false
  inst.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(inst);smallPresents.push(inst)
  return inst
 })
 const belt=random(25122026)
 const locations=Array.from({length:MAX_BOXES-originalCount},(_,i)=>{
  const user=i+originalCount>=BASE_BOXES
  const phase=2.399963*i+.53*belt(),radius=user ? .20+.21*belt() : .18+.316*Math.sqrt(belt())
  const height=(i*.754877666+.083*belt())%1
  return {phase,radius,level:user ? .25+.46*height : .043+.881*height,
    size:user ? .41+.13*belt() : .115+.301*belt()**2.3,spin:belt()*5.8-2.9,
    speed:.72+belt()*.52}
 })
 let activeSlots=originalSlots,outer=[],filled=new Set()
 function arrangeGifts(uploads){
  const ids=Array.from({length:BASE_BOXES-originalCount},(_,i)=>i+originalCount).concat(extraBoxes(uploads))
  slots.length=originalCount
  for(const obj of extraMeshes)obj.count=0
  outer=ids.map(slot=>{
   const color=slot%5,object=extraMeshes[color],index=object.count++
   return slots[slot]={slot,color,object,index,path:locations[slot-originalCount]}
  })
  activeSlots=originalSlots.concat(outer)
  filled=new Set(uploads.map(d=>d.slot))
 }
 function drawOuter(f){
  const active=f>.015
  field.visible=f>.13
  angle.value=root.rotation.y
  for(const obj of extraMeshes)obj.visible=active
  if(!active)return
  const w=span*aspect,cy=cam.position.y
  for(const d of outer){
   const {phase,radius,level,size,spin,speed}=d.path
   const a=phase+root.rotation.y*speed
   const depth=z*.607*radius*Math.cos(a),sv=1-depth/z
   const wave=Math.sin(2*a+time*.3)*.014
   const nx=radius*Math.sin(a),margin=mobile ? .14 : .116
   const atSide=smooth(Math.abs(nx),.19,.39)
   const top=mobile ? margin : .045+.105*atSide
   const bottom=mobile ? .826 : .824+.129*atSide
   let ny=mix(top,bottom,(level-.043)/.881)-wave
   const nearStar=1-smooth(Math.abs(nx)*w,.46,1.27)
   ny+=nearStar*Math.max(0,(.5-(star.position.y-cy)/span+.102)-ny)
   const x=nx*w*sv,y=cy+(.5-ny)*span*sv
   const startY=.6+5.37*level,base=(6-startY)*.29
   const p=smooth(f,.035+.024*(3+spin),1)
   tmp.position.set(mix(base*Math.sin(a),x,p),mix(startY,y,p),mix(base*Math.cos(a),depth,p))
   tmp.rotation.set(spin*.53+time*.12,phase+time*(.21+.08*speed),.51*spin+.18*Math.cos(a))
   const packed=filled.has(d.slot)
   const extent=packed?Math.max(.40,size):size
   const mobileScale=mobile ? (packed ? .86 : .56) : 1
   tmp.scale.setScalar(origin?.slot===d.slot ? .0001 : extent*mobileScale*p*Math.sqrt(sv))
   tmp.updateMatrix();d.object.setMatrixAt(d.index,tmp.matrix)
  }
  for(const obj of extraMeshes){obj.instanceMatrix.needsUpdate=true;obj.boundingSphere=null}
 }
 function locate(entry){
  entry.object.getMatrixAt(entry.index,m)
  m.premultiply(entry.object.matrixWorld)
  return {...entry,pos:new V().setFromMatrixPosition(m),rotation:new T.Quaternion().setFromRotationMatrix(new T.Matrix4().extractRotation(m)),size:new V().setFromMatrixScale(m).x}
 }
 function present(i,node){
  const [paper,ribbon]=finishes[i%finishes.length]
  const wrap=new T.Group(),lid=new T.Group()
  node.add(wrap);wrap.add(lid)
  const satin=shine(ribbon),paperMat=shine(paper,0x845839)
  const rounded=(w,h,d,mat,y,parent)=>{const o=mesh(new RoundedBoxGeometry(w,h,d,2,.032),mat,parent);o.position.y=y;return o}
  rounded(.94,.76,.94,paperMat,-.075,wrap)
  rounded(.169,.774,.954,satin,-.075,wrap)
  rounded(.954,.774,.169,satin,-.075,wrap)
  rounded(1.015,.204,1.015,paperMat,0,lid)
  rounded(.175,.217,1.028,satin,0,lid)
  rounded(1.028,.217,.175,satin,0,lid)
  for(let dir of [-1,1]){
   const loop=mesh(new T.TorusGeometry(.172,.041,8,20),satin,lid)
   loop.scale.set(1.15,.56,1.35);loop.rotation.z=dir*.44;loop.position.set(.18*dir,.218,0)
  }
  mesh(new T.SphereGeometry(.088,12,9),satin,lid).position.y=.174
  return {wrap,lid}
 }
 const clamp=T.MathUtils.clamp,mix=T.MathUtils.lerp,smooth=T.MathUtils.smoothstep
 // These four prints use only the bundled artwork. Uploaded gifts stay inside the boxes.
 const orbits=new T.Group();scene.add(orbits)
 const paths=[
  {art:0,start:-1.35,h:5.24,rx:3.09,rz:2.12,bank:.39,phase:.65,rate:2.30,scale:.93},
  {art:2,start:1.94,h:3.92,rx:3.88,rz:2.98,bank:-.51,phase:2.38,rate:2.17,scale:1.03},
  {art:3,start:-2.02,h:3.31,rx:4.71,rz:3.18,bank:-.38,phase:4.27,rate:2.41,scale:1.02},
  {art:5,start:.99,h:2.14,rx:4.07,rz:2.86,bank:.44,phase:5.79,rate:2.04,scale:.97}
 ].filter(p=>illustrations[p.art])
 const prints=paths.map(path=>{
  const node=new T.Group();orbits.add(node)
  const item=illustrations[path.art]
  const tex=loader.load(item.thumb);tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
  const rim=mesh(new RoundedBoxGeometry(1,1.104,.079,2,.035),shine(0xe8af57),node)
  mesh(box(.966,1.067,.012),basic(0xffefd2),node).position.z=.042
  mesh(new T.PlaneGeometry(.88,.88),new T.MeshBasicMaterial({map:tex}),node).position.set(0,.044,.05)
  const accent=mesh(starGeo,new T.MeshBasicMaterial({color:0xe9ac41,side:T.DoubleSide}),node)
  accent.scale.setScalar(.14);accent.position.set(0,-.463,.054)
  const backlight=glow(2.24,0xffc868,0,0,-.1,node);backlight.material.opacity=.42
  return {node,item,path,rim}
 })
 const dust=list(),perPrint=42
 for(let i=0;i<prints.length*perPrint;i++){
  const w=1-(i%perPrint)/perPrint
  push(dust,0,0,0,[0,0,0],[1,.78,.4],(i%6===0?17:7)*w+1)
 }
 const dustCloud=flakes(dust,'spark');orbits.add(dustCloud)
 const specks=dustCloud.geometry.attributes.position.setUsage(T.DynamicDrawUsage)
 dustCloud.geometry.setAttribute('target',specks)
 const trailPoint=new V()
 function track(path,a,out){
  const {h,rx,rz,bank,phase}=path
  const wave=1+.078*Math.sin(3*a+phase)+.045*Math.cos(2*a-phase)
  const xRadius=Math.min(rx,width/unit*(mobile ? .342 : .373))
  const y=h+bank*Math.sin(a+phase)+.14*Math.cos(3*a-phase)
  return out.set(xRadius*wave*Math.sin(a),y,rz*wave*Math.cos(a)+.17*Math.sin(2*a+phase))
 }
 function floatPrints(f){
  const open=1-smooth(f,.015,.67)
  orbits.visible=open>0
  if(!orbits.visible)return
  const size=Math.min(.987,width/unit*(mobile ? .144 : .097))
  prints.forEach(({node,path},i)=>{
   const {start,phase,rate,scale}=path
   const a=start+root.rotation.y+rot*(rate-1)+.085*Math.sin(rot*5+phase)
   track(path,a,node.position)
   node.position.x*=.3+.7*open;node.position.z*=open
   node.position.y=mix(3.32,node.position.y,open)
   node.rotation.set(.14*Math.sin(2*a+phase),-.56*Math.sin(a)+.18*Math.cos(2*a+phase)+(1-open)*pi,
    .18*Math.cos(a+phase)+.067*Math.sin(3*a-phase))
   node.scale.setScalar(size*scale*open)
   for(let j=0;j<perPrint;j++){
    const k=i*perPrint+j,u=(j+.5)/perPrint
    track(path,a-.115-u*(.48+.105*Math.cos(phase)),trailPoint)
    const offset=.075*Math.sin(j*8.137+phase+time*1.33)
    specks.setXYZ(k,trailPoint.x+offset,trailPoint.y+.076*Math.cos(3.2*j+phase+time),trailPoint.z+offset)
   }
  })
  dustCloud.visible=open>.94
  specks.needsUpdate=true
 }
 const trailCount=18,trailGeo=new T.BufferGeometry(),trailPositions=new Float32Array((MAX_BOXES*trailCount+176)*3)
 trailGeo.setAttribute('position',new T.BufferAttribute(trailPositions,3).setUsage(T.DynamicDrawUsage))
 const trails=new T.Points(trailGeo,new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{u:ratio,t:clock},
  vertexShader:`uniform float u,t; varying float a;
    void main(){
     float id=float(gl_VertexID);
     a=.6+.38*sin(t*3.7+id*13.73);
     vec4 mv=modelViewMatrix*vec4(position,1.);
     gl_Position=projectionMatrix*mv;
     gl_PointSize=clamp((6.+a*16.)*u/-mv.z,1.,55.);
    }`,
  fragmentShader:`varying float a;
    void main(){
     vec2 uv=abs(gl_PointCoord*2.-1.);
     float r=length(uv);
     float ray=exp(-min(uv.x,uv.y)*24.)*max(0.,1.-r);
     gl_FragColor=vec4(1.,.77,.34,a*(pow(max(0.,1.-r),4.)+ray*.7));
    }`
 }))
 trails.frustumCulled=false;trails.visible=false;scene.add(trails)
 let opening=null
 const markers=[]
 function setPhotos(all){
  items=all
  arrangeGifts(all.filter(d=>!d.sample))
  while(markers.length<items.length){
   const marker=glow(1,0xffbc45,0,0,0)
   marker.visible=false;markers.push(marker)
  }
 }
 function disposeOpening(){
  if(!opening)return
  scene.remove(opening.node)
  opening.node.traverse(o=>{if(!o.isSprite)o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})
  opening=null
 }
 function makeOpening(item,i){
   const node=new T.Group();scene.add(node)
   const {wrap,lid}=present(i,node)
   const frame=new T.Group();frame.visible=false;node.add(frame)
   if(!item.empty){
    mesh(new RoundedBoxGeometry(1,1.1,.085,2,.04),shine(0xd49a4b),frame)
    mesh(box(.957,1.06,.011),basic(0xfff4db),frame).position.z=.048
    const tex=loader.load(item.thumb,t=>{const aspect=t.image.width/t.image.height;t.repeat.set(Math.min(1,1/aspect),Math.min(1,aspect));t.offset.set((1-t.repeat.x)/2,(1-t.repeat.y)/2)});tex.colorSpace=T.SRGBColorSpace
    mesh(new T.PlaneGeometry(.865,.863),new T.MeshBasicMaterial({map:tex}),frame).position.set(0,.04,.056)
   }else{
    const cross=basic(0xffefae)
    mesh(box(.46,.069,.043),cross,frame)
    mesh(box(.069,.46,.043),cross,frame)
    glow(1.45,0xffb342,0,0,-.02,frame)
   }
   const halo=glow(3.25,0xffb441,0,0,-.34,node)
   const flash=glow(4.8,0xffdc84,0,.14,.66,node)
   flash.visible=false
   return {node,wrap,lid,frame,flash,item,halo}
 }
 function hit(e){
  if(focus||!items.length)return null
  pickRay.setFromCamera(new T.Vector2(e.clientX/width*2-1,1-e.clientY/height*2),cam)
  if(!burst){
   if(amt>.1||!orbits.visible)return null
   const hit=pickRay.intersectObjects(prints.map(card=>card.rim),false)[0]
   if(!hit)return null
   const {x,y,z:depth}=hit.point
   if(depth<0&&Math.abs(x)<.36*Math.max(0,6.1-y))return null
   return prints.find(card=>card.rim===hit.object)
  }
  if(amt<.72)return null
  const h=pickRay.intersectObjects(smallPresents.filter(o=>o.visible),false)[0]
  let entry=h&&activeSlots.find(s=>s.object===h.object&&s.index===h.instanceId)
  if(!entry){
   // Give small or distant presents a touch target without changing their spread.
   let limit=mobile?21:11
   for(const s of activeSlots){
    const v=locate(s).pos.project(cam)
    const dist=Math.hypot((1+v.x)*width/2-e.clientX,(1-v.y)*height/2-e.clientY)
    if(dist<limit){limit=dist;entry=s}
   }
  }
  if(!entry)return null
  const item=items.find(d=>d.slot===entry.slot)||{id:'empty-'+entry.slot,slot:entry.slot,empty:true}
  return {item,origin:locate(entry)}
 }
 let down=null
 const el=renderer.domElement
 el.onpointerdown=e=>{down={x:e.clientX,y:e.clientY,r:drag};el.setPointerCapture(e.pointerId)}
 el.onpointermove=e=>{
   if(down){drag=down.r+(e.clientX-down.x)*.009;return}
   el.style.cursor=hit(e)?'pointer':'grab'
 }
 el.onpointercancel=()=>down=null
 el.onpointerup=e=>{
  if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<9){
   let d=hit(e)
   if(focus)return
   if(d)onPick(d.item,d.origin)
   else if(Math.abs(e.clientX-width/2)<unit*2.8)onBurst(!burst)
  }
  down=null
 }
 // Independent foreground particles keep the gift trajectories and selection intact.
 const hearts=new T.BufferGeometry(),heartTime={value:10}
 const heartPoints=[],noise=random(1025)
 for(let i=0;i<2300;i++){
  const a=tau*noise(),r=i<1520?.985+.062*(noise()-.5):.73+.41*noise()
  const x=Math.sin(a)**3,y=(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)+2)/16
  heartPoints.push(r*x,r*y,(noise()-.5)*(.13+.42*(1-Math.abs(x))))
 }
 hearts.setAttribute('position',new T.Float32BufferAttribute(heartPoints,3))
 const love=new T.Points(hearts,new T.ShaderMaterial({
  transparent:true,depthWrite:false,depthTest:false,uniforms:{age:heartTime,pixels:{value:1}},
  vertexShader:`uniform float age,pixels;varying float alpha,gold;
   void main(){
    float id=float(gl_VertexID);
    float seed=fract(sin(id*3.837)*4321.08);
    float grow=smoothstep(0.,.85,age-seed*.31);
    float release=smoothstep(2.7,4.1,age-seed*.44);
    vec3 p=position;
    p.xy*=grow*(1.+release*(.6+seed));
    p.x+=sin(seed*51.+age*4.)*(1.-grow)*.38;
    p.y+=.86*(1.-grow)+release*seed*.72;
    p.z+=seed*release*.8;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    gl_PointSize=pixels*(3.+seed*9.+3.*sin(age*7.+id));
    alpha=(.68+.3*cos(age*5.+id))*grow*(1.-release);
    gold=step(.83,seed);
   }`,
  fragmentShader:`varying float alpha,gold;
   void main(){
    float r=length(gl_PointCoord-.5)*2.;
    vec3 tint=mix(vec3(1.,.12,.36),vec3(1.,.82,.41),gold);
    gl_FragColor=vec4(mix(tint,vec3(1.,.94,.85),1.-smoothstep(.04,.34,r)),alpha*(1.-smoothstep(.11,.94,r)));
   }`
 }))
 love.visible=false;love.frustumCulled=false;love.renderOrder=100;scene.add(love)
 function drawHeart(dt){
  if(!love.visible)return
  const t=heartTime.value+=dt
  if(t>4.6){love.visible=false;return}
  love.position.set(0,cam.position.y+.035*span,z*.48)
  love.material.uniforms.pixels.value=dpr*Math.min(1.28,width/530)
  const beat=lean?1:1+.055*Math.sin(6*t)+.018*Math.sin(12*t)
  love.scale.setScalar(Math.min(width/unit*.396,span*.32)*.52*beat)
  love.rotation.y=lean?0:.29*Math.sin(t*2.7)
 }
 let last=performance.now(),lastF=-1
 function draw(now){
  requestAnimationFrame(draw)
  if(document.hidden||paused)return
  if((lean||mobile)&&now-last<30)return
  const dt=Math.min(.09,(now-last)*.001);last=now
  if(!lean)time+=dt
  clock.value=time
  rot+=dt*(lean||down?0:.071)
  root.rotation.y=rot+drag
  star.rotation.y=.26*Math.sin(time)
  flowLight(dt)
  amt=T.MathUtils.damp(amt,+burst,lean?20:3.25,dt)
  let f=amt*amt*(3-2*amt)
  floatPrints(f)
  drawOuter(f)
  trunk.scale.x=trunk.scale.z=Math.max(.001,1-f);trunk.visible=f<.98;fade.value=f;foliage.visible=f<.96
  if(Math.abs(lastF-f)>.0001||f>.95){
   for(const group of [...boxes,ball])group.draw(f);lastF=f
  }
  root.updateMatrixWorld()
  if(focus&&amt>.89)zoom=lean?1:Math.min(1,zoom+dt/1.48)
  let count=0
  // Use the original animated instance matrices for both the pick target and its gold sparks.
  for(const halo of markers)halo.visible=false
  if(f>.55)for(const [index,item] of items.entries()){
   if(item.empty||item.id===focus)continue
   const {pos,size}=locate(slots[item.slot])
   const marker=markers[index]
   marker.position.copy(pos)
   marker.visible=true
   marker.scale.setScalar(size*3.8+.22)
   marker.material.opacity=smooth(f,.55,.91)*(.73+.23*Math.sin(time*3+item.slot))
   for(let j=0;j<trailCount;j++){
    const a=j*2.4+time*.75+item.slot,r=(size*.94+.075)*(.93+.12*Math.sin(j+time*2))
    trailPositions[count++]=pos.x+r*Math.cos(a)
    trailPositions[count++]=pos.y+r*Math.sin(a)
    trailPositions[count++]=pos.z+size*(.38+Math.sin(j*8.3)*.24)
   }
  }
  if(opening){
   const {node,item,halo,wrap,lid,frame,flash}=opening
   const q=zoom,phase=origin.slot
   const approach=smooth(q,0,.36),lift=smooth(q,.244,.59),emerge=smooth(q,.37,.87)
   const flare=Math.sin(pi*smooth(q,.24,.66))
   const hero=Math.min(span*.45,width*.71/unit)*.42,baseSize=hero*.43
   node.position.set(mix(origin.pos.x,0,approach),mix(origin.pos.y,cam.position.y-.13*hero,approach),mix(origin.pos.z,z*.58,approach))
   node.scale.setScalar(mix(origin.size,baseSize,approach))
   wrap.rotation.set(.23,.22,Math.sin(q*68)*flare*.053)
   wrap.quaternion.slerp(origin.rotation,1-approach)
   wrap.position.y=(item.empty?-.24:-1.35)*emerge
   wrap.scale.setScalar(item.empty?1:1-.999*smooth(q,.6,.89))
   wrap.visible=item.empty||q<.89
   lid.position.set(.86*lift,.36+1.64*lift,.2*lift)
   lid.rotation.set(-lift*.62,lift*.41,-lift*1.18)
   lid.scale.setScalar(1-.999*smooth(q,.43,.59))
   frame.visible=emerge>0
   frame.scale.setScalar((emerge+.075*Math.sin(pi*emerge))/.43)
   frame.rotation.set(-.25*(1-emerge),1.47*(1-emerge),-.14*(1-emerge))
   frame.position.set(0,.31*emerge+.48*Math.sin(pi*emerge),.04+.37*emerge)
   if(item.empty)frame.position.y=emerge*.93
   flash.visible=flare>.001
   flash.scale.setScalar(2.6+3.8*flare);flash.material.opacity=flare*1.5
   halo.material.opacity=(.68+.12*Math.sin(phase+time*2)+flare)*approach
   halo.scale.setScalar(3.1+3*emerge)
   if(q>.27){
    const spread=smooth(q,.27,.91)
    for(let j=0;j<176;j++){
     const angle=j*2.39996+spread*.24
     const r=hero*spread*(.78+.94*(j%31)/31)
     trailPositions[count++]=r*Math.cos(angle)
     trailPositions[count++]=cam.position.y+r*Math.sin(angle)-hero*.16*spread**3
     trailPositions[count++]=z*.58+Math.sin(j*11)*r*.39
    }
   }
  }
  trails.visible=count>0
  if(count){trailGeo.setDrawRange(0,count/3);trailGeo.attributes.position.needsUpdate=true}
  drawHeart(dt)
  renderer.render(scene,cam)
  if(zoom===1&&opened){const done=opened;opened=null;done()}
 }
 requestAnimationFrame(draw)
 function select(item,done=null,from=null){
  disposeOpening()
  focus=item?.id||null;zoom=0;opened=done;origin=null
  if(!item)return
  origin=from||locate(slots[item.slot])
  opening=makeOpening(item,origin.color)
 }
 return {setPhotos,heart:()=>{heartTime.value=lean?1.2:0;love.visible=true},scatter:b=>{burst=b;if(!b)select(null)},focus:select,turn:n=>drag+=n,pause:b=>paused=b}
}
