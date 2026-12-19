// Keep one transport alive through both views. Only the outgoing and incoming
// ends of the piano track play together, during the last six seconds.
(() => {
 const button=document.querySelector('#music'), modal=document.querySelector('#viewer'), video=modal.querySelector('video');
 const decks=[...document.querySelectorAll('audio[data-score]')];
 const level=.25,overlap=6;
 let preferred=localStorage.getItem('galaxy-music')!=='off', activated=false, active=false;
 let index=0,cross=false,volume=0,blend=0,seq=0,fadeTimer,loopTimer;
 let context,mix,analyser,bins,pulse=0;
 function display(){
  const english=document.documentElement.lang==='en';
  const label=active?(english?'Pause music':'暂停音乐'):(english?'Play music':'播放音乐');
  button.title=label+' · Dennis Kuo — Starry Winter';
  button.setAttribute('aria-label',button.title);
  button.setAttribute('aria-pressed',String(active))
 }
 function init(){
  if(activated)return;
  activated=true;
  decks.forEach(deck=>deck.volume=0);
  if(window.AudioContext && location.protocol!=='file:'){
   context=new AudioContext();
   mix=decks.map(deck=>{
    const gain=context.createGain();gain.gain.value=0;
    context.createMediaElementSource(deck).connect(gain);deck.volume=1;
    return gain
   });
   analyser=context.createAnalyser();analyser.fftSize=512;analyser.smoothingTimeConstant=.68;
   bins=new Float32Array(analyser.fftSize);
   mix.forEach(g=>g.connect(analyser));analyser.connect(context.destination)
  }
 }
 window.pianoLight=()=>{
  if(!analyser||!active)return 0;
  analyser.getFloatTimeDomainData(bins);
  let energy=0;for(let i=0;i<bins.length;i++)energy+=bins[i]*bins[i];
  pulse+=(Math.min(1,Math.sqrt(energy/bins.length)*19)-pulse)*.24;
  return pulse
 };
 function apply(){
  for(let j=0;j<2;j++){
   const gain=volume*(j===index?Math.cos(blend*Math.PI/2):Math.sin(blend*Math.PI/2));
   if(mix)mix[j].gain.setTargetAtTime(gain,context.currentTime,.009);
   else decks[j].volume=gain
  }
 }
 function fade(to,ms,done){
  clearInterval(fadeTimer);
  const start=performance.now(),from=volume;
  fadeTimer=setInterval(()=>{
   const u=Math.min(1,(performance.now()-start)/ms);
   volume=from+(to-from)*(.5-.5*Math.cos(Math.PI*u));apply();
   if(u===1){clearInterval(fadeTimer);done?.()}
  },22)
 }
 function failed(request){
  if(seq!==request)return;
  active=false;clearInterval(loopTimer);clearInterval(fadeTimer);
  decks.forEach(a=>a.pause());volume=0;apply();display()
 }
 function updateLoop(){
  if(!active)return;
  const a=decks[index],b=decks[1-index],left=a.duration-a.currentTime;
  if(!Number.isFinite(left))return;
  if(left<overlap+4&&b.preload!=='auto')b.preload='auto';
  if(!cross&&left<=overlap){
   const request=seq;cross=true;b.currentTime=0;
   b.play().catch(()=>{if(request===seq&&active){cross=false;blend=0;apply()}})
  }
  if(cross&&!b.paused&&b.readyState>=2){
   blend=Math.min(1,Math.max(0,1-left/overlap));apply()
  }
  if(a.ended||left<.025){
   a.pause();a.currentTime=0;index=1-index;cross=false;blend=0;apply();
   if(b.paused){const request=seq;b.play().catch(()=>failed(request))}
  }
 }
 function sync(){
  const should=activated&&preferred&&!(modal.open&&!video.hidden);
  if(active===should){display();return}
  active=should;display();const request=++seq;
  clearInterval(loopTimer);
  if(!active){
   fade(0,modal.open?230:360,()=>{if(seq===request)decks.forEach(a=>a.pause())});
   return
  }
  context?.resume().catch(()=>failed(request));
  const a=decks[index];
  if(cross)decks[1-index].play().catch(()=>{if(seq===request){cross=false;blend=0;apply()}});
  clearInterval(fadeTimer);
  a.play().then(()=>{
   if(request!==seq)return;
   fade(level,1200);loopTimer=setInterval(updateLoop,45)
  }).catch(()=>failed(request))
 }
 button.onclick=()=>{
  init();preferred=!active;localStorage.setItem('galaxy-music',preferred?'on':'off');sync()
 };
 function first(e){
  if(activated||!preferred||button.contains(e.target)||!e.isTrusted)return;
  init();context?.resume().catch(()=>{});sync()
 }
 window.addEventListener('click',first);
 window.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key))first(e)});
 new MutationObserver(sync).observe(modal,{attributes:true,attributeFilter:['open']});
 new MutationObserver(display).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 display()
})();

