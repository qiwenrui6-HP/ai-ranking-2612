// Slow orbital motion and short-lived glints, all in CSS pixel coordinates.
(() => {
 const canvas=document.querySelector('#galaxy'),ctx=canvas.getContext('2d'),show=document.querySelector('#show'),rank=document.querySelector('#rank'),modal=document.querySelector('dialog');
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 const palette=['#e5c5ff','#ffb475','#c5aaff','#ffddb2','#93cfff','#ff9691','#aec4ff','#ffd384'];
 let width,height,stars=[],dust=[],meteors=[],time=0,last=0,pending,delay=1.1,phase=0,tint=0,seed=42;
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647),tau=Math.PI*2;
 function resize(){
  const d=Math.min(devicePixelRatio,1.65);width=canvas.clientWidth;height=canvas.clientHeight;
  canvas.width=width*d;canvas.height=height*d;ctx.setTransform(d,0,0,d,0,0);seed=813;
  stars=Array.from({length:Math.min(750,Math.max(140,width*height/2200))},(_,i)=>[rnd()*width,rnd()*height,.25+rnd()**3*1.1,rnd()*tau,.42+rnd()*.95,i%29===0]);
  render(0)
 }
 function light(x,y,r,o,color){
  ctx.globalAlpha=Math.max(0,Math.min(o,1));ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()
 }
 function beam(x,y,r,o,color){
  light(x,y,r*.17,o,'#fffbe8');
  ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x-r,y);ctx.quadraticCurveTo(x,y,x,y-r*1.25);ctx.quadraticCurveTo(x,y,x+r,y);ctx.quadraticCurveTo(x,y,x,y+r*1.25);ctx.quadraticCurveTo(x,y,x-r,y);ctx.fill();
  for(let j=1;j<=3;j++)light(x,y,r*j*.45,o*.065,color)
 }
 function glow(x,y,r,color,o){
  let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.globalAlpha=o;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 function burst(x,y,count,spread){
  if(reduce.matches)return;
  for(let i=0;i<count;i++){
   let theta=rnd()*tau,dist=spread*(.23+rnd()*.82);
   dust.push([x,y,Math.cos(theta)*dist,Math.sin(theta)*dist,time+rnd()*.12,.55+rnd()*.72,2+rnd()*5])
  }
  dust=dust.slice(-85)
 }
 show.addEventListener('click',e=>{if(!e.target.closest('button,a'))burst(e.clientX,e.clientY-canvas.getBoundingClientRect().top,19,85)});
 window.addEventListener('modelshift',e=>{
  tint=e.detail;const box=document.querySelector('.orbit').getBoundingClientRect(),cx=width/2,cy=box.top+box.height/2-canvas.getBoundingClientRect().top;
  for(let i=0;i<10;i++){const a=i*tau/10+time;burst(cx+Math.cos(a)*box.width*.51,cy+Math.sin(a)*box.width*.51,3,38)}
 });
 function render(dt){
  const board=!rank.hidden;time+=dt;phase+=dt*.065;ctx.clearRect(0,0,width,height);
  const cx=width*.5,cy=height*(board?.5:width<=700?.51:.44),R=Math.min(width*(width<=700?.41:.215),innerHeight*.335);
  ctx.globalCompositeOperation='lighter';
  glow(cx,cy,R*1.56,palette[tint],board?.05:.105+.032*Math.sin(time*1.14));
  const accent=window.pianoLight?.()||0;
  for(let [x,y,r,a,f,big] of stars){
   const v=.54+.43*Math.sin(a+time*f),xx=x+3*Math.sin(time*.11+a),yy=y+2*Math.cos(time*.13+a);
   if(big)beam(xx,yy,3+v*3+accent*2.5,v*.78+accent*.38,'#ffda88');else light(xx,yy,r,v*.79,a>4.6?'#ffe9bd':'#f0c578')
  }
  for(let j=0;j<5;j++){
   const rad=board?Math.max(width,height)*(.35+j*.068):R*[.985,1.055,1.18,1.73,2.22][j],theta=phase*(j%2?-1:1)*(1+j*.12)+j*2.43;
   ctx.save();ctx.translate(cx,cy);ctx.rotate(j>=3?-.28:0);ctx.scale(1,j>=3?.41:1);
   const grad=ctx.createLinearGradient(Math.cos(theta-.82)*rad,Math.sin(theta-.82)*rad,Math.cos(theta)*rad,Math.sin(theta)*rad);
   grad.addColorStop(0,'transparent');grad.addColorStop(1,'#ffdf92');ctx.strokeStyle=grad;
   ctx.globalAlpha=board?.35:.57;ctx.lineWidth=j>=3?1.6:.9;ctx.beginPath();ctx.arc(0,0,rad,theta-.82,theta);ctx.stroke();
   const x=rad*Math.cos(theta),y=rad*Math.sin(theta);if(j>=3)ctx.scale(1,1/.41);
   beam(x,y*(j>=3?.41:1),5+2*Math.cos(time*1.7+j),.85,'#ffe7a1');ctx.restore()
  }
  if((delay-=dt)<0){
   meteors.push([width*(.35+rnd()*.81),height*(.02+rnd()*.31),time,.98+rnd()*.6,.28+rnd()*.27]);delay=3.4+3*rnd()
  }
  meteors=meteors.filter(([x,y,t,d,s])=>{
   const u=(time-t)/d;if(u>=1)return false;
   const len=Math.min(178,width*.23),op=Math.sin(u*Math.PI)**1.7;
   x-=u*len*2.8;y+=u*len*2.8*s;
   const line=ctx.createLinearGradient(x,y,x+len,y-len*s);line.addColorStop(0,'#fff5cd');line.addColorStop(.22,'#ffdc8999');line.addColorStop(1,'transparent');
   ctx.globalAlpha=op;ctx.strokeStyle=line;ctx.lineWidth=1.25;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+len,y-len*s);ctx.stroke();beam(x,y,4,op,'#ffe3a1');return true
  });
  dust=dust.filter(([x,y,a,b,t,d,r])=>{
   const u=(time-t)/d;if(u>=1)return false;if(u<0)return true;
   const k=1-(1-u)**3;beam(x+k*a,y+k*b-u*11,r*(1-u*.6),Math.sin(Math.PI*u)**.7,'#ffe1a1');return true
  });ctx.globalAlpha=1
 }
 function loop(now){
  if(now-last>=1000/45){render(last?Math.min(.067,(now-last)/1000):0);last=now}
  pending=requestAnimationFrame(loop)
 }
 function resume(){
  cancelAnimationFrame(pending);last=0;if(document.hidden||modal.open)return;
  render(0);if(!reduce.matches)pending=requestAnimationFrame(loop)
 }
 new MutationObserver(resume).observe(modal,{attributes:true,attributeFilter:['open']});
 document.addEventListener('visibilitychange',resume);reduce.addEventListener('change',resume);
 window.addEventListener('hashchange',resize);window.addEventListener('resize',resize);resize();resume()
})();
