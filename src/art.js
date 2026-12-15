export function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
export function canvas(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
export function sky(c){
 const r=random(1234),W=c.width,H=c.height,p=c.getContext('2d'),tau=Math.PI*2
 const grad=(y,h,...colors)=>{let g=p.createLinearGradient(0,y,0,h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 const poly=(color,...pts)=>{p.fillStyle=color;p.beginPath();for(let i=0;i<pts.length;i+=2)p.lineTo(pts[i],pts[i+1]);p.closePath();p.fill()}
 const dot=(x,y,s,color)=>{p.fillStyle=color;p.beginPath();p.arc(x,y,s,0,tau);p.fill()}
 const glow=(x,y,s,color)=>{let g=p.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,color);g.addColorStop(1,'transparent');dot(x,y,s,g)}
 p.fillStyle=grad(0,H*.73,'#030920','#0a2445','#11466a','#5498ac');p.fillRect(0,0,W,H)
 const scale=H/1000
 p.globalCompositeOperation='lighter'
 for(let j=0;j<3;j++){
  for(let x=0;x<W;x++){
   const a=(x-W*.5)/H, u=a*6+j*1.84,fade=Math.pow(.5+.5*Math.cos(a*5+j*4),.6)
   const y=H*(.23+j*.042+.107*Math.sin(u)+.025*Math.cos(u*2.6)+.018*Math.sin(u*4.7))
   const h=H*(.18+.065*Math.sin(u*1.7)+.03*r())
   let g=p.createLinearGradient(0,y-h,0,y+h*.33)
   g.addColorStop(0,'#00276100');g.addColorStop(.4,'#00789a36');g.addColorStop(.72,'#33ffd79a');g.addColorStop(.76,'#2ee2bc90');g.addColorStop(1,'#17abcf00')
   p.fillStyle=g;p.globalAlpha=(.14+fade*.73)*(.71+.21*r()+.08*Math.cos(x*.32));p.fillRect(x,y-h,1,1.34*h)
  }
 }
 p.globalAlpha=1
 for(let i=0;i<W*1.18;i++){
   const x=r()*W,y=r()*H*.68,a=r()**5
   dot(x,y,(.32+a*1.18)*scale,'rgba(225,246,255,'+(.25+r()*.65)+')')
   if(a>.94){glow(x,y,8*scale,'#b9e8ff7a');if(i%3===0){poly('#e4faffc4',x-3*scale,y,x-.4,y-.6,x,y-6*scale,x+.4,y-.5,x+3*scale,y,x+.5,y+.6,x,y+6*scale,x-.4,y+.6)}}
 }
 p.globalCompositeOperation='source-over'
 for(let j=0;j<2;j++){
  const y0=H*(.69+.05*j)
  for(let x=-.18*H;x<W+.2*H;x+=H*(.05+r()*.115)){
   const y=y0-H*(.07+r()*.145),w=(y0-y)*1.42
   poly(j?'#143356':'#31577b',x-w,y0,x,y,x+w,y0)
   poly(j?'#0b223f':'#1b4368',x-w*.3,y0,x,y,x+w,y0)
   poly(j?'#467394':'#7faac1',x-w*.64,y+(y0-y)*.64,x,y,x+w*.32,y+(y0-y)*.32,x+w*.08,y+(y0-y)*.18,x+w*.14,y+(y0-y)*.34,x,y+(y0-y)*.17,x-w*.29,y+(y0-y)*.55,x-w*.21,y+(y0-y)*.3)
  }
 }
 p.fillStyle=grad(H*.57,H*.77,'#7dbcd900','#37739488','#122d47');p.fillRect(0,H*.57,W,H*.22)
 for(let j=0;j<3;j++)for(let i=0;i<W/2;i++){
  let x=r()*W,y=H*(.701+.026*j+.01*Math.cos(9*x/H)),h=H*(.012+r()**3*(.04+j*.038))*(.5+Math.abs(x/W-.5))
  for(let a=1;a<=5;a++){
   const b=y-h+h*a*.2,w=h*a*.036
   poly(['#163953','#0d2843','#091d36'][j],x-w,b,x,b-h*.45,x+w,b)
  }
 }
 p.fillStyle=grad(H*.742,H,'#254361','#142742','#050c20','#03091a');p.fillRect(0,.742*H,W,.27*H)
 p.globalCompositeOperation='lighter'
 p.save();p.translate(W/2,.79*H);p.scale(1,.18);glow(0,0,H*.48,'#efa64682');glow(0,0,H*.32,'#ffbb6044');p.restore()
 for(let i=0;i<W*2;i++){
  let a=r(),x=(r()-.5)*W,y=H*(.746+.25*a)
  p.globalAlpha=(1-a)*r()*.35;p.fillStyle=Math.abs(x)<H*.16*r()?'#ffeab7':'#80bdff'
  p.fillRect(x+W/2,y,r()*15*scale,.7*scale)
 }
 p.globalAlpha=1;p.globalCompositeOperation='source-over'
 let v=p.createRadialGradient(W/2,H*.45,H*.19,W/2,H*.45,Math.max(W*.64,H*.6));v.addColorStop(0,'transparent');v.addColorStop(1,'#010718a3');p.fillStyle=v;p.fillRect(0,0,W,H)
}
export function postcard(i){
 const p=canvas(512),r=random(290+i),g=p.createLinearGradient(0,0,0,490)
 g.addColorStop(0,['#102647','#6e1f31','#005062'][i]);g.addColorStop(1,['#90c2e7','#fc9271','#4fbab1'][i])
 p.fillStyle=g;p.fillRect(0,0,512,512)
 function dot(x,y,s,c){p.fillStyle=c;p.beginPath();p.arc(x,y,s,0,Math.PI*2);p.fill()}
 function poly(c,...a){p.beginPath();p.fillStyle=c;for(let k=0;k<a.length;k+=2)p.lineTo(a[k],a[k+1]);p.closePath();p.fill()}
 dot(365,104,52,'#fff1bc')
 for(let a=0;a<25;a++){
  const x=r()*512,h=130+r()*170
  poly('#0c3046',x-55,411,x,410-h,x+55,411)
 }
 dot(160,1320,966,'#e3f4ff');dot(480,1278,910,'#fff')
 if(i===0){
  p.fillStyle='#883325';p.fillRect(132,238,236,144)
  poly('#ae5034',95,260,250,140,405,260)
  poly('white',82,266,250,122,420,266,386,266,250,161,114,266)
  p.fillStyle='#472f34';p.fillRect(226,285,52,97);p.fillStyle='#ffdc76';for(let x of [153,302])p.fillRect(x,285,43,49)
 }else if(i===1){
  dot(255,325,109,'white');dot(255,177,81,'#fffefa')
  p.fillStyle='#222840';p.fillRect(153,98,202,24);p.fillRect(195,23,120,87)
  p.fillStyle='#da3131';p.fillRect(180,235,155,31);p.fillRect(270,255,38,90)
  for(let x of [226,286])dot(x,163,9,'#212339')
  poly('#ea731d',247,180,247,205,183,207)
 }else{
  for(let a=0;a<4;a++)poly('#074536',105+a*20,395-66*a,256,132-21*a,407-a*20,395-66*a)
  for(let a=0;a<45;a++){let h=r()*252;dot(256+(r()-.5)*h*.93,135+h,7,r()>.5?'#ffdb7c':'#f45147')}
  dot(256,78,24,'#ffe37e')
 }
 for(let a=0;a<210;a++)dot(r()*512,r()*512,r()*4,'#ffffffc7')
 return p.canvas.toDataURL('image/jpeg',.94)
}
