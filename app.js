const $=s=>document.querySelector(s),id=s=>$('#'+s), stage=id('stage'),strip=id('strip'),viewer=id('viewer'),video=$('video'),panel=id('panel');
const models=[
['ChatGPT','OpenAI','ChatGPT-6.3 Astra',1,'82.77','EX'],
['Claude','Anthropic','Claude Fable 5.2',2,'82.50','SSS','橙色长发配上书本与羽饰，裙摆上的菱形纹样呼应封面。','A feather and a book complement her auburn hair. Diamonds on her skirt echo the cover.'],
['Gemini','Google','Gemini 4 Neon',3,'82.30','SSS','蓝紫双色的长发、猫耳与星芒，点出了 Neon 的霓虹主题。','Violet and blue hair, cat ears and starbursts carry the Neon theme.'],
['Muse','Meta','Muse Wonder Full',10,'71.29','S','暖白色针织衫与小提灯，搭配怀里的一摞书。','A warm white knit, a small lantern and an armful of books.'],
['DeepSeek','DeepSeek','DeepSeek V4.1 Flash 1214',13,'68.13','A+','鲸尾从深蓝长裙旁探出，围巾与裙边点缀着海浪。','A whale tail peeks out beside her navy skirt. Waves trace the hem and scarf.'],
['MiniMax','MiniMax','MiniMax M4',12,'68.13','A+','红色贝雷帽和格纹裙搭配水手领，帽顶藏着一只小章鱼。','A tiny octopus sits on a red beret above a sailor collar and plaid skirt.'],
['Qwen','Alibaba','Qwen4-Max',14,'66.99','A+','蓝白长裙配折扇，银色花纹从袖口延伸到裙摆。','A folding fan complements the silver motifs on her blue and white sleeves and skirt.'],
['Grok','xAI','Grok 4.7',21,'57.27','B','黑金战斧上的 X 与深色铠甲相衬，裙摆内侧藏着暗红色。','An X marks the black and gold axe. Crimson lining contrasts with dark armor.']
];
let en=localStorage.getItem('astra-lang')==='en',t=(a,b)=>en?b:a;
const icon=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+d+'</svg>';
const play=icon('<path fill="currentColor" d="M6 4 19 12 6 20Z"/>'),pause=icon('<path stroke-width="4" d="M8 5v14M16 5v14"/>');
id('prev').innerHTML=icon('<path d="M15 5 8 12l7 7"/>');id('next').innerHTML=icon('<path d="M9 5l7 7-7 7"/>');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,small=matchMedia('(max-width:900px)');
let current=0,target=0,selected=0,running=!reduced,clock,raf,drag,ranked=false,progress;
const mod=v=>(v%8+8)%8, delta=(i,j)=>mod(i-j+4)-4;
const actors=models.map((m,i)=>{
 const a=document.createElement('button'),s=document.createElement('button');
 a.className='actor';a.innerHTML='<img draggable="false" alt="" src="'+i+'.webp">';stage.append(a);strip.append(s);
 a.onclick=()=>i===selected?openViewer():jump(i);s.onclick=()=>jump(i);return a
});
function paint(){
 const mobile=innerWidth<=700,width=stage.clientWidth,ht=stage.clientHeight;
 actors.forEach((a,i)=>{
 let d=delta(i,current),k=Math.abs(d),angle=d*Math.PI/4,depth=1-Math.cos(angle),p=1/(1+.38*depth);
 let x=Math.sin(angle)*p*(mobile?.744:.628)*width;
 if(k<1)x*=.68+.32*k;
 if(!mobile)x-=Math.sign(d)*width*.109*Math.max(0,1-Math.abs(k-1));
 let scale=p*(1-(mobile?.23:.305)*Math.min(k,1)),fade=Math.max(0,1-Math.max(0,k-2)*1.5);
 a.style.transform='translate3d(calc(-50% + '+x+'px),'+(-ht*.31*(1-p))+'px,0) scale('+scale+')';
 a.style.zIndex=Math.round(40-9*k);a.style.opacity=fade*(1-.22*Math.min(3,k));
 a.style.filter='blur('+Math.max(0,1.48*k-.2)+'px)';
 a.inert=fade<.1;
 })
}
function move(to){
 cancelAnimationFrame(raf);target=to;selected=mod(to);window.dispatchEvent(new CustomEvent("modelshift",{detail:selected}));caption();schedule();
 let from=current,start=performance.now();
 function step(now){let u=reduced?1:Math.min(1,(now-start)/760);current=from+(to-from)*(1-(1-u)**4*(1+3*u));paint();if(u<1)raf=requestAnimationFrame(step)}
 raf=requestAnimationFrame(step)
}
function jump(i){move(target+delta(i,selected))}
function schedule(){
 clearTimeout(clock);progress?.cancel();
 let on=running&&!viewer.open&&!ranked&&!document.hidden;
 id('auto').innerHTML=running?pause:play;
 id('auto').ariaLabel=running?t('暂停轮播','Pause carousel'):t('自动轮播','Play carousel');
 if(on){clock=setTimeout(()=>move(target+1),5000);progress=$('#strip em').animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],5000)}
}
id('prev').onclick=()=>move(target-1);id('next').onclick=()=>move(target+1);
id('auto').onclick=()=>{running=!running;schedule()};
document.addEventListener('visibilitychange',schedule);
stage.onpointerdown=e=>{if(e.button!==0)return;drag={x:e.clientX,start:current};clearTimeout(clock)};
stage.onpointermove=e=>{if(!drag)return;let dx=drag.x-e.clientX;if(!drag.moved&&Math.abs(dx)<8)return;
 drag.moved=true;stage.setPointerCapture(e.pointerId);cancelAnimationFrame(raf);current=drag.start+dx/(innerWidth*.32);paint()};
stage.onpointerup=stage.onpointercancel=e=>{if(!drag)return;let d=drag;drag=null;if(d.moved)move(Math.round(current+Math.sign(d.x-e.clientX)*.29));else schedule()};
document.addEventListener('keydown',e=>{if(viewer.open||ranked)return;if(e.key==='ArrowRight')move(target+1);if(e.key==='ArrowLeft')move(target-1)});
function caption(){
 let m=models[selected];$('h1').textContent=m[0];$('#caption p').textContent=m[1]+'  ·  '+m[2];
 id('details').innerHTML=(profiles[m[0]]?play:'')+t('查看详情','View details');
 actors.forEach((a,i)=>{
 let s=strip.children[i],active=i===selected;
 a.ariaLabel=models[i][0]+(active?' '+id('details').textContent:'');
 s.classList.toggle('active',active);s.ariaLabel=models[i][0];s.setAttribute('aria-pressed',active);
 s.innerHTML='0'+(i+1)+(active?'<span>'+models[i][0]+'</span><em></em>':'')
 })
}
function translate(){
 document.documentElement.lang=t('zh-CN','en');document.title="Galaxy of Talent";
 id('showLink').textContent=t('秀场','Runway');id('rankLink').textContent=t('排行榜','Rankings');
 id('zh').classList.toggle('active',!en);id('en').classList.toggle('active',en);
 id('prev').ariaLabel=t('上一个','Previous');id('next').ariaLabel=t('下一个','Next');
 id('close').ariaLabel=t('关闭','Close');caption();ranking();schedule()
}
function language(flag){en=flag;localStorage.setItem('astra-lang',en?'en':'zh');translate()}
id('zh').onclick=()=>language(false);id('en').onclick=()=>language(true);
function route(){
 ranked=location.hash==='#rank';id('show').hidden=ranked;id('rank').hidden=!ranked;
 id('rankLink').classList.toggle('active',ranked);id('showLink').classList.toggle('active',!ranked);
 if(viewer.open)viewer.close();paint();schedule();window.scrollTo(0,0)
}
window.onhashchange=route;window.onresize=paint;small.onchange=ranking;
const ranks=[
 ['ChatGPT-6.3 Astra','82.77','EX'],['Claude Fable 5.2','82.50','SSS'],['Gemini 4 Neon','82.30','SSS'],['Gemini 4 Carbon','79.99','SSS'],['Claude Opus 5.5','79.65','SSS'],['GPT-6.2 Sol','76.60','SS'],['Claude Sonnet 5.5','76.37','SS'],['Gemini 4 Hydrogen','74.84','SS'],['GPT-6.1 Terra','72.65','S'],['Muse Wonder Full','71.29','S'],
 ['Kimi K3.1 Pro','68.77','A+'],['MiniMax M4','68.13','A+'],['DeepSeek V4.1 Flash 1214','68.13','A+'],['Qwen4-Max','66.99','A+'],['MAI Code 2.1','66.35','A+'],['Muse Ember 1.1','63.57','A'],['Step 5','63.45','A'],['GLM-5.4','62.79','A'],['Tencent Hy4','59.12','B+'],['Amazon Ergo','58.25','B+'],
 ['Grok 4.7','57.27','B'],['MiMo-V2.6-Pro','56.41','B'],['Ling-3.2-flash','55.60','B'],['ERNIE 5.5 Flash Preview','54.94','B'],['Doubao Seed-Evolving','54.10','B'],['LongCat 2.5','53.50','B'],['openPangu-2.1-Pro','53.34','B'],['Mistral Large 4 1029','50.88','B'],['Tencent Hy4 Flash','48.41','C+'],['NVIDIA Nemotron 3.5 Super VL','33.89','D']
];
function ranking(){
 const sheet=$('.sheet');
 sheet.innerHTML='<div class="kicker">FINAL RANKING · COMPOSITE SCORE · 2026.12</div><h1>'+t('最终排行','Final ranking')+'</h1><div class="rows"></div><p class="legend">'+t('金条长度表示综合分，实心部分表示跑分覆盖率，斜纹表示折算部分。右侧为相对榜首的评级。','Bar length shows the overall score. Solid gold indicates benchmark coverage and stripes show the adjusted portion. Grades are relative to the leader.')+'</p>';
 const rows=$('.rows');
 ranks.forEach((row,n)=>{
  const b=document.createElement('button'),col=Math.floor(n/10),x=67+417.5*col,y=141.93+53.76*(n%10);
  b.className='entry';b.setAttribute('aria-label','#'+(n+1)+' '+row.join(' '));
  b.setAttribute('aria-pressed',false);
  b.innerHTML='<span class="crop" style="background-position:'+x/(1400-409)*100+'% '+y/(1400*952/1693-51.5)*100+'%">'+(n===0?'<span class="firstName">'+row[0]+'</span>':'')+'</span>';
  b.onclick=()=>{const was=b.classList.contains('picked');clearPick();if(!was){b.classList.add('picked');b.setAttribute('aria-pressed',true)}};
  rows.append(b)
 })
}
function clearPick(){document.querySelectorAll('.picked').forEach(b=>{b.classList.remove('picked');b.setAttribute('aria-pressed',false)})}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.entry'))clearPick()});
document.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&ranked&&document.querySelector('.picked')&&!e.target.closest('.picked'))clearPick()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')clearPick()});
const dimensions=[
 ['推理与科学','Reasoning & science',35],['长上下文','Long context',5],
 ['编程开发','Coding',25],['智能体工具','Agent tools',20],
 ['专业工作','Professional work',5],['事实可靠性','Factual reliability',10]
];
const profiles={
 Muse:{file:'muse-pv.mp4',coverage:'65.1',estimated:[0,1,2,3,4],title:['T0.5 · 十强主力','T0.5 · Top ten'],
  line:['“究极跑分王”','“The ultimate benchmark champion.”'],
  scores:[[73.3,'A+',10],[72.6,'A+',12],[71.4,'S',12],[71.4,'A+',10],[64.6,'SS',5],[66.4,'A+',9]]},
 DeepSeek:{file:'deepseek-pv.mp4',coverage:'68.2',estimated:[0,1,2,3,4],title:['T1 · 进阶旗舰','T1 · Advanced flagship'],
  line:['“flash之名，pro之力！”','“Flash by name, Pro by power!”'],
  scores:[[68.2,'A',13],[73.7,'A+',10],[73.2,'S',8],[71.1,'A',11],[63.5,'S',7],[48.8,'C+',28]]},
 MiniMax:{file:'minimax-pv.mp4',coverage:'81.0',estimated:[0,1,2,4],title:['T1 · 进阶旗舰','T1 · Advanced flagship'],
  line:['“前端国模SOTA！”','“China’s front-end champion!”'],
  scores:[[69.3,'A',12],[73.8,'A+',9],[68.5,'A+',13],[70.8,'A',12],[61.8,'A+',10],[58.2,'B+',18]]},
 Qwen:{file:'qwen-pv.mp4',coverage:'85.8',estimated:[0,1,2],title:['T1 · 进阶旗舰','T1 · Advanced flagship'],
  line:['“明明家里有矿，怎么得本小姐亲自打工啊！”','“With all that family money, why do I have to work?”'],
  scores:[[67.3,'A',14],[67.9,'B+',19],[66.4,'A+',15],[69.3,'A',13],[63.1,'S',9],[64.4,'A',14]]},
 Grok:{file:'grok-pv.mp4',coverage:'100.0',title:['T2 · 主流阵营','T2 · Mainstream'],
  line:['“本小姐想去哪就去哪——顺便，你要的片已经帮你找到啦~”','“I go wherever I want. Oh, and I found your movie!”'],
  scores:[[48.6,'C',29],[65.2,'B+',23],[62.6,'A',21],[58.5,'B',20],[59.4,'A',13],[66.6,'A+',8]]},
 ChatGPT:{file:'galaxy-pv.mp4',coverage:'77.5',title:['殿堂超旗舰 · 综合榜首','Overall leader'],
  line:['“群星为阶，登顶加冕！”','“Climb the stars to claim the crown.”'],
  scores:[[87.3,'EX',1],[80.8,'SSS',2],[82.3,'EX',1],[87.4,'SSS',2],[63.6,'S',6],[69.2,'S',6]]},
 Claude:{file:'fable-pv.mp4',coverage:'100.0',title:['T0 · 殿堂超旗舰','T0 · Flagship'],
  line:['“万物皆可成诗，代码亦如寓言”','“Anything can be a poem, even code can tell a fable.”'],
  scores:[[86.3,'SSS',2],[84,'EX',1],[77.8,'SS',5],[87.3,'SSS',3],[63.1,'S',8],[80.5,'EX',1]]},
 Gemini:{file:'neon-clean-pv.mp4',coverage:'85.3',title:['T0 · 殿堂超旗舰','T0 · Flagship'],
  line:['“历经半载风霜，谷歌携 Neon 再登巅峰！”','“Six months on, Google returns to the summit with Neon.”'],
  scores:[[83.9,'SSS',3],[80.7,'SS',3],[79.4,'SSS',2],[89,'EX',1],[68.8,'EX',1],[77.9,'SSS',2]]}
};
function detailsFor(m,pv){
 const stats=dimensions.map(([cn,eng,weight],i)=>{
  const [score,grade,rank]=pv.scores[i];
  return [cn,eng,score.toFixed(1),grade,weight,rank,pv.estimated?.includes(i)]
 });
 return '<div class="score">'+m[4]+'</div>'+t('综合参考分','Reference score')+'<br><small>'+t(...pv.title)+'</small><p>'+t(...pv.line)+'</p>'+radar(stats)+breakdown(stats,pv.coverage)
}

function badge(g){return '<b class="grade grade'+g+'">'+g+'</b>'}
function radar(stats){
 const point=(i,r)=>[200+r*Math.sin(i*Math.PI/3),143-r*Math.cos(i*Math.PI/3)];
 const poly=r=>stats.map((s,i)=>point(i,r??s[2]*1.13)).join(' ');
 let graph='<svg viewBox="0 0 400 286" aria-hidden="true" fill="none" stroke="#ebc58147"><circle cx="200" cy="143" r="117" stroke-dasharray="1 4" stroke-width="4"/>'+[22.6,45.2,67.8,90.4,113].map(r=>'<polygon points="'+poly(r)+'"/>').join('')+stats.map((s,i)=>'<path d="M200 143L'+point(i,113).join(' ')+'"/>').join('')+'<polygon class="poly" stroke="#fe728d" stroke-width="2" fill="#eb334a36" points="'+poly()+'"/></svg>';
 const labels=[[200,12],[348,82],[348,203],[200,273],[52,203],[52,82]];
 graph+=stats.map((s,i)=>{
  const [x,y]=point(i,s[2]*1.13),[a,b]=labels[i],tip=s[en?1:0]+' · '+s[2];
  return '<div class="readout" style="left:'+a/4+'%;top:'+b/2.86+'%">'+s[2]+badge(s[3])+'</div><button class="vertex v'+i+'" aria-label="'+tip+' '+s[3]+'" style="left:'+x/4+'%;top:'+y/2.86+'%"><span role="tooltip">'+tip+'</span></button>'
 }).join('');
 return '<div class="radar" role="group" aria-label="'+t('六维能力','Six capabilities')+'">'+graph+'</div>'
}
function breakdown(stats,coverage){
 const heads=en?['Weight','Capability','Score & grade','Rank']:['权重','能力','得分与评级','单项名次'];
 const note=stats.some(s=>s[6])?'<small class="estimate-note">'+t('斜纹项含回归推算','Striped bars include regression estimates.')+'</small>':'';
 return '<h3>'+t('六维加权细分','Weighted breakdown')+'</h3><table><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+stats.map(s=>'<tr><td>'+s[4]+'%</td><td>'+s[en?1:0]+'</td><td>'+s[2]+badge(s[3])+'</td><td>#'+s[5]+'</td></tr><tr aria-hidden="true"><td colspan="4"><div class="meter"><i class="'+(s[6]?'estimate':'')+'" style="width:'+s[2]+'%"></i></div></td></tr>').join('')+'</tbody></table><div class="coverage">'+t('跑分覆盖率','Benchmark coverage')+' <strong>'+coverage+'%</strong></div>'+note
}
panel.addEventListener('click',e=>{
 let v=e.target.closest('.vertex');panel.querySelectorAll('.tapped').forEach(el=>{if(el!==v)el.classList.remove('tapped')});if(v&&matchMedia('(hover:none)').matches)v.classList.toggle('tapped')
});
function expand(open){
 viewer.classList.toggle('expanded',open);panel.inert=!open;id('info').setAttribute('aria-expanded',open);
 id('info').innerHTML=icon('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M15 4v16"/>')+(open?t('收起详情','Hide details'):t('展开详情','Show details'))
}
function openViewer(){
 let m=models[selected],pv=profiles[m[0]];
 $('.toolbar b').textContent=m[0]+(pv?' · PV':'');
 video.pause();
 if(pv){
  if(video.getAttribute('src')!==pv.file){video.src=pv.file;video.load()}
  video.setAttribute('aria-label',m[2]+' PV')
 }
 video.hidden=!pv;id('portrait').hidden=pv;
 if(!pv)id('portrait').src=selected+'.webp';
 $('article').innerHTML='<small>'+m[1].toUpperCase()+' · 2026.12 · #'+m[3]+'</small><h2>'+m[2]+'</h2>'+(pv?
 detailsFor(m,pv):
 '<p>'+m[en?7:6]+'</p><h3>'+t('榜单成绩','Ranking score')+'</h3>'+m[4]+' · '+m[5]);
 panel.scrollTop=0;expand(!pv);viewer.showModal();schedule();if(pv){video.currentTime=0;video.play().catch(()=>{})}
}
id('details').onclick=openViewer;id('info').onclick=()=>expand(!viewer.classList.contains('expanded'));id('close').onclick=()=>viewer.close();
viewer.onclose=()=>{if(!viewer.open){video.pause();schedule()}};
translate();route();



