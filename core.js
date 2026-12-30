'use strict';
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s))
const root=document.documentElement, dlg=$('#player'),vid=$('#player video'), bar=$('#bar')
let still=matchMedia('(prefers-reduced-motion: reduce)').matches
try{still=JSON.parse(localStorage.getItem('cz-quiet'))??still}catch{}
const films=[
['beat','同一拍','品牌视觉','00:30','双人舞的旋转与表盘的转动，连接两种不同尺度的运动。品牌概念样片。'],
['7','雨中送达','团队短剧','00:33','用雨中的人物近景切入，跟着门外的动作进入室内。'],
['sixty','第六十格','品牌视觉','00:06','从胶囊的微距特写拉远到完整表盘，试验一个镜头里的尺度变化。无声运镜测试。'],
['1','来电','团队短剧','00:53','从一通电话开始，人物的反应和表情特写推动情节。'],
['3','宿舍里的秘密','团队短剧','02:23','从同学之间的对话，切到产品的来历。观察横屏多人场景的视线衔接。'],
['2','办公室风波','团队短剧','01:56','家庭和办公室两条线索交替，用景别变化处理人物之间的距离。'],
['4','一趟旅程','团队短剧','01:58','从机舱到酒店，把同一组人物放在不同空间中。'],
['0','重逢','团队短剧','01:52','用一组家庭人物的反应镜头，串起重逢的场景。'],
['6','镜子两边','团队短剧','01:01','在镜前和生活场景之间切换，重复同一个动作。'],
['8','家里的争论','团队短剧','01:02','家庭对话与产品特写交替。留意竖屏里的表情和字幕位置。']]
const reel=['reel','迟致远 · 导演混剪','无声混剪','00:30','品牌视觉与团队短剧选段。选择下方章节可以直接跳转。']
const profile=['profile','迟致远 · AI 视频自动化与团队带教','个人介绍片 · 480P','01:00','5 个复刻 Skill 如何配合，10 人团队如何交付。选择章节直接观看。']
const wide=['profile','beat','reel','7','2','3']
const find=id=>id==='profile'?profile:films.find(f=>f[0]===id)||reel
let reelBuffer,reelPosition=0,chapterRequest=0
let active=films,expanded=false,playing,playlist=films,delay,pv,sourceButton
function stopPreview(){
 clearTimeout(delay)
 if(pv){pv.pause();pv.removeAttribute('src');pv.load();pv.remove();pv=null}
}
function preview(card,id){
 stopPreview()
 if(still||dlg.open||!matchMedia('(hover:hover) and (pointer:fine)').matches||navigator.connection?.saveData)return
 delay=setTimeout(()=>{
 const v=document.createElement('video')
 pv=v;v.playsInline=true;v.muted=true;v.preload='none'
 v.onplaying=()=>v.classList.add('ready')
 v.ontimeupdate=()=>{if(v===pv&&v.currentTime>=4)v.currentTime=0}
 card.querySelector('.frame').append(v)
 v.src='clip-'+id+'.mp4';v.play().catch(()=>{if(pv===v)stopPreview()})
 },360)
}
function gallery(){
 stopPreview()
 const g=$('#gallery');g.replaceChildren()
 active.slice(0,expanded?active.length:6).forEach(([id,title,type,duration])=>{
 const b=document.createElement('button');b.className='poster';b.dataset.film=id
 b.setAttribute('aria-label','播放'+title+'，'+type+'，'+duration)
 b.innerHTML='<span class="frame"><img loading="lazy" src="'+id+'.jpg" alt=""><i><svg><use href="#play"/></svg></i><small>'+duration+'</small></span><span class="caption">'+title+'<small>'+type+' · '+(wide.includes(id)?'横屏':'竖屏')+'</small></span>'
 b.onpointerenter=()=>preview(b,id);b.onpointerleave=stopPreview
 g.append(b);if(document.body.classList.contains('tide'))monitorButton(b,id)
 })
 if($('#monitor'))monitor(active[0][0]);const more=$('#expand')
 more.parentElement.hidden=active.length<=6
 more.textContent=expanded?'收起作品':'查看全部 '+active.length+' 支作品'
 more.setAttribute('aria-expanded',String(expanded))
}
function select(elements,current){elements.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===current)))}
function group(selector,cb){const all=$$(selector+' button');all.forEach((btn,i)=>btn.onclick=()=>{select(all,i);cb(i,btn)})}
group('#filters',(i,b)=>{active=films.filter(f=>!i||f[2]===b.textContent);expanded=false;gallery()})
$('#expand').onclick=()=>{expanded=!expanded;gallery();if(!expanded)$('#works').scrollIntoView();else $$('.poster')[6]?.focus({preventScroll:true})}
gallery()
function show(id,at=0){
 stopPreview()
 playing=id;chapterRequest++;reelPosition=0
 const [,title,type,duration,desc]=find(id)
 $('#type').textContent=type+'　/　'+duration
 $('#title').textContent=title
 $('#context').textContent=desc
 $('#problem').hidden=true
 $('.viewer').className='viewer '+(!wide.includes(id)?'portrait':['reel','profile'].includes(id)?'reel':'')
 $('#chapters').hidden=!['reel','profile'].includes(id)
 setParts(id)
 $('#next').textContent=id==='profile'?'看作品集':id==='reel'?'看正片':'下一部'
 vid.poster=id==='profile'?'profile.jpg?v=7':(id==='reel'?'beat':id)+'.jpg'
 vid.src=id==='profile'?'profile.mp4?v=7-480p':(id==='reel'&&reelBuffer)||id+'.mp4'
 vid.setAttribute('aria-label',title);if(at>0)vid.currentTime=at
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
 vid.play().catch(()=>{})
 renderState()
}
document.addEventListener('click',e=>{
 const hit=e.target.closest('[data-film]')
 if(!hit)return
 sourceButton=hit;playlist=hit.classList.contains('poster')?active:films;show(hit.dataset.film,Number(hit.dataset.at||0))
})
$('#next').onclick=()=>show(playing==='profile'?'reel':playing==='reel'?['beat','7','3','1','sixty'][currentPart()]:playlist[(playlist.findIndex(f=>f[0]===playing)+1)%playlist.length][0])
$('#close').onclick=()=>dlg.close()
dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
dlg.onclose=()=>{vid.pause();vid.removeAttribute('src');vid.load();if(document.activeElement===document.body)sourceButton?.focus({preventScroll:true});renderState()}
vid.onerror=()=>{if(dlg.open&&vid.hasAttribute('src'))$('#problem').hidden=false}
$('#retry').onclick=()=>show(playing)
let parts=[];function setParts(id){$('#chapters').replaceChildren(); parts=id==='profile'?[[0,'开场'],[4,'职业经历'],[12,'复刻 Skill'],[24,'批量生成'],[32,'团队带教'],[48,'交付数据']]:[[0,'同一拍'],[7,'雨中送达'],[13,'横屏叙事'],[17,'竖屏群像'],[23,'表盘运镜']]
parts.forEach(([sec,name])=>{
 const el=document.createElement('button')
 el.textContent='00:'+String(sec).padStart(2,'0')+' '+name
 el.onclick=async()=>{
 const request=++chapterRequest
 if(!vid.readyState)await new Promise(resolve=>vid.addEventListener('loadedmetadata',resolve,{once:true}))
 if(request!==chapterRequest||!dlg.open)return
 if(id==='reel'&&location.protocol.startsWith('http')&&(!vid.seekable.length||vid.seekable.end(0)<sec)&&!reelBuffer){
  try{
   const response=await fetch('reel.mp4')
   if(!response.ok)throw Error()
   const data=await response.blob()
   if(request!==chapterRequest||!dlg.open)return
   reelBuffer=URL.createObjectURL(data)
   vid.src=reelBuffer
   await new Promise(resolve=>vid.addEventListener('loadedmetadata',resolve,{once:true}))
  }catch{if(request===chapterRequest)$('#problem').hidden=false;return}
 }
 if(request!==chapterRequest||!dlg.open)return
 vid.currentTime=sec;markPart();vid.play().catch(()=>{})
}
 $('#chapters').append(el)
})
}
function currentPart(){return Math.max(0,parts.filter(p=>p[0]<=vid.currentTime+.01).length-1)}
function markPart(){
 if(!['profile','reel'].includes(playing)||!dlg.open)return
 reelPosition=currentPart()
 select($$('#chapters button'),reelPosition)
}
vid.ontimeupdate=markPart
vid.onseeked=markPart
function historyFrame(){
 const end=[12,29,22,16,17,27,25,17,28,27],n=+$('#iter').value
 if($('#replay')){
  const status=end.map(v=>v<=n);const count=status.filter(Boolean).length
  if(!$('#jobs').children.length)$('#jobs').innerHTML=end.map((_,i)=>'<i><span>'+String(i+1).padStart(2,'0')+'</span><small></small></i>').join('')
  Array.from($('#jobs').children).forEach((el,i)=>{el.classList.toggle('done',status[i]);el.lastElementChild.textContent=status[i]?'已完成':'生成中'})
  $('#tick').value='第 '+n+' / 29 轮'
  $('#notice').innerHTML='已完成 <strong>'+count+'</strong> / 10 项'
  $('#iter').style.setProperty('--filled',(n-1)/28*100+'%')
  $('#iter').setAttribute('aria-valuetext','第'+n+'轮，共完成'+count+'项')
  return
 }
 $('#jobs').innerHTML=end.map(v=>v<=n?'<i class="done">完成</i>':'<i>生成中</i>').join('')
 $('#tick').value=n+' / 29'
 $('#notice').textContent='已完成 '+end.filter(v=>v<=n).length+' 项，共 10 项'
}
historyFrame();$('#iter').oninput=historyFrame
const skills=[
 ["关键帧","keyframe-shoot","把镜头拆成可交接的素材包","给参考片、定稿口播和画幅，按场景变化分段。","每段一份首帧、补充参考图和提示词，按镜头编号放好。","策划和生成可以分工。改一镜时，按编号替换那一组文件即可。"],
 ["视频理解","video-understanding","给原片做时间索引","给原片，指定要核对的对白、动作和产品露出。","一份带时间码的清单，标出谁在说话、画面里有什么。","核对包装或台词时，按秒数跳到原片，不用来回拖进度条。"],
 ["口播文案","short-video-copy","先把台词念顺","给目标受众、发布平台和时长，讲清产品卖点。","可试读的口播稿和发布文案，再按实际语速删减。","先听出哪里拗口、哪里超时，再拆镜，少改一轮分镜。"],
 ["动画风格","code-animation-styles","用样稿确认视觉方向","给主题和画幅，从风格库中选三种方向。","先做静帧样稿，比较材质、色彩和版式。","团队看过样稿再定动效，方向有偏差时只需调静帧。"],
 ["特效分镜","benchmark-split-fx","让每句话都有画面","给对标片、人物图和产品图，逐句拆台词。","一份文字分镜，写清人物动作、道具变化和特效位置。","在生成前就能查出哪句台词还没有对应画面。"],
 ["快剪节奏","viral-fastcut","先看说话人，再排镜头","给双人脚本，按约 45 秒一段划分节奏。","逐镜标注说话人、动作、景别和声音要求。","立冬稿分成 18 镜和 27 镜两段，改后半段的节奏就不用重排前半段。"],
 ["多语言改编","haiwai-chaifenjing","把角色和语言分开处理","给剧情片、角色片、产品资料和目标语言。","沿用第一条片的剧情，换用第二条片的角色，交付单语分镜和角色三视图。","各语言分开交稿，减少译文清理。角色造型也能沿用。"],
 ["需求表制作","dingtalk-req-libtv","把一行需求变成镜头清单","指定需求表的一行，标清要换的产品和要保留的细节。","先列场景与产品露出点，再定参考图，交付视频和质检单。","需求、分镜和交付文件使用同一编号，减少手工查找。"],
 ["制作与验片","libtv-video-studio","为不同改动选择起点","给已有脚本、分镜或成片，说明是补镜、改编还是只验片。","从指定步骤开始，逐项记录声音、台词、产品和镜头衔接的问题。","保留已通过的段落，出错的镜头单独补做。"],
 ["提交核价","libtv-zero-credit","确认价格和入队状态","限定使用平台标注的零积分选项，价格不符就暂停。","先核价，提交后再回读任务编号和入队状态。","将提交和入队分开确认，发现被退回的任务，避免重复发起。"],
 ["队列调度","libtv-queue-autoresume","把盯进度交给工具","给任务清单和检查间隔，先查看整个账号的队列。","满队暂停，有空位再提交，逐轮记录进度和异常。","不用在多个画布间反复切换，制作人只需处理异常和验片。"]]
$('#skillButtons').innerHTML=skills.map(([label],i)=>'<button aria-pressed="'+(i===0)+'">'+label+'</button>').join('')
function skill(i){
 const [,tag,title,input,delivery,impact]=skills[i]
 $('#skillNote').innerHTML='<small>'+tag+'</small><h4>'+title+'</h4><dl>'+[input,delivery,impact].map((detail,k)=>'<dt>'+['用法','交付','提效'][k]+'</dt><dd>'+detail+'</dd>').join('')+'</dl>'
}
group('#skillButtons',skill);skill(0)
const menu=$('#menu')
function toggle(open){bar.classList.toggle('open',open);menu.setAttribute('aria-expanded',open);menu.setAttribute('aria-label',open?'收起导航':'打开导航')}
menu.onclick=()=>toggle(!bar.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&bar.classList.contains('open')){toggle(false);menu.focus()}})
$('#copyButton').onclick=async()=>{
 const el=$('#address span'),msg=$('#copyButton span')
 let ok=false
 try{await navigator.clipboard.writeText(el.textContent.trim());ok=true}catch{
 const r=document.createRange();r.selectNodeContents(el);const s=getSelection();s.removeAllRanges();s.addRange(r)
 try{ok=document.execCommand('copy');if(ok)s.removeAllRanges()}catch{}
 }
 msg.textContent=ok?'邮箱已复制':'请手动复制'
 setTimeout(()=>msg.textContent='复制邮箱',2500)
}

function monitor(id){
 const m=$('#monitor');m.dataset.film=id;m.setAttribute('aria-label','播放'+find(id)[1])
 if(!m.querySelector('img').src.endsWith('/'+id+'.jpg')){const im=new Image();im.src=''+id+'.jpg';im.alt=find(id)[1];m.querySelector('img').replaceWith(im)}
 $$('.poster').forEach(b=>b.classList.toggle('chosen',b.dataset.film===id))
}
function monitorButton(b,id){
 b.onpointerenter=()=>monitor(id);b.onfocus=()=>monitor(id)
}
const nav=$$('nav a'),targets=nav.map(a=>$(a.hash)),hero=$('#home'),version=document.body.className
const scene={time:0,dt:0,run:false,progress:0,mx:0,my:0}
let raf=0,prevTime=0,scrolling=0
function frame(t){
 if(!scene.run)return
 let dt=Math.min(48,t-prevTime)
 if(dt>=15){
  prevTime=t;scene.time+=dt*.001;scene.dt=dt*.001
  scene.paint?.()
 }
 raf=requestAnimationFrame(frame)
}
function renderState(){
 const run=!still&&scrollY<hero.offsetHeight-60&&!document.hidden&&!dlg.open
 root.classList.toggle('still',still);hero.classList.toggle('hold',!run)
 if(run!==scene.run){scene.run=run
 if(run){prevTime=performance.now();raf=requestAnimationFrame(frame)}
 else {cancelAnimationFrame(raf);stopPreview()}
 scene.onRun?.(run)}
 const m=$('#motion')
 m.title=still?'开启动效':'暂停动效'
 m.setAttribute('aria-label',m.title)
 m.innerHTML=still?'<svg><use href="#play"/></svg>':'<span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>'
 if(!run&&still){scene.paint?.();if($('.fluxTitle'))$('.fluxTitle').style.opacity=1};window.dispatchEvent(new Event('studio-state'))
}
$('#motion').onclick=()=>{still=!still;if(!still)scene.scroll?.();try{localStorage.setItem('cz-quiet',JSON.stringify(still))}catch{}renderState()}
document.addEventListener('visibilitychange',renderState)
function updateScroll(){
 scrolling=0;const progress=scrollY/hero.offsetHeight
 scene.progress=Math.min(1,Math.max(0,progress));bar.classList.toggle('solidbar',scrollY>48)
 $('#progress').style.transform='scaleX('+scrollY/Math.max(1,root.scrollHeight-innerHeight)+')'
 const pos=targets.filter(t=>t.getBoundingClientRect().top<innerHeight*.35).length-1
 nav.forEach((a,i)=>{a.classList.toggle('current',i===pos);if(i===pos)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
 if(scene.run!==(scrollY<hero.offsetHeight-60&&!still&&!document.hidden&&!dlg.open))renderState()
 if(!still)scene.scroll?.();else if($('.fluxTitle'))$('.fluxTitle').style.opacity=1
}
function relayout(){scene.w=hero.clientWidth;scene.h=hero.clientHeight;scene.size?.();updateScroll();scene.paint?.()}
window.addEventListener('resize',relayout)
window.addEventListener('scroll',()=>{if(!scrolling)scrolling=requestAnimationFrame(updateScroll)},{passive:true})
hero.addEventListener('pointermove',e=>{scene.mx=e.clientX/scene.w-.5;scene.my=(e.clientY+scrollY)/scene.h-.5})
hero.onpointerleave=()=>{scene.mx=scene.my=0}
function boot(){relayout();renderState();root.classList.add('loaded')}
const observer=new IntersectionObserver(list=>list.forEach(e=>{if(e.isIntersecting){e.target.classList.add('revealed');observer.unobserve(e.target)}}),{threshold:.035})
$$('.row,.study,.skillhead,.bio,.chapter>.kicker,.chapter>.wrap>.kicker,#contact .wrap').forEach(el=>{el.classList.add('rise');observer.observe(el)})
document.addEventListener('pointermove',e=>{if(still||e.pointerType!=='mouse')return
 const link=e.target.closest('.solid,.ghost,.contact,.tideactions button,.fluxTitle button')
 if(link){let r=link.getBoundingClientRect();link.style.translate=((e.clientX-r.left)/r.width-.5)*11+'px '+((e.clientY-r.top)/r.height-.5)*9+'px';link.onpointerleave=()=>link.style.translate=''}
})


;(()=>{const control=$('.tune')
document.addEventListener('click',e=>{if(!control.contains(e.target))control.open=false})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&control.open){control.open=false;control.querySelector('summary').focus()}})
$$('[data-step]').forEach(a=>a.onclick=()=>{$$('#tabs button')[Number(a.dataset.step)].click()})
let id
$('#copyPhone').onclick=async()=>{
 const msg=$('#copyPhone span'),phone=$('#phone').getAttribute('href').slice(4)
 let ok=false
 try{await navigator.clipboard.writeText(phone);ok=true}catch{
 const tmp=document.createElement('textarea');tmp.value=phone;tmp.style.cssText='position:fixed;opacity:0;left:0;top:0';document.body.append(tmp);tmp.select()
 try{ok=document.execCommand('copy')}catch{}tmp.remove();$('#copyPhone').focus({preventScroll:true})}
 msg.textContent=ok?'已复制':'请手动复制';clearTimeout(id);id=setTimeout(()=>msg.textContent='复制号码',2200)
}
})()