'use strict';
(()=>{
// Every panel is a separate production example. The queue plays back saved checkpoints only.
const cuts=[
 ['cast','多语种广告','两条参考片，各取哪一部分？','需求表里，一条视频给剧情，另一条给人物。我先确认目标语言、产品和必须保留的桥段。','把剧情拆成对白与动作，按角色配图。每条需求只输出目标语言的分镜，角色三视图单独交接。','我逐句核对说话人和产品出场顺序。三条需求共交付一份英文分镜、两份泰文分镜。改台词时能直接沿用角色图。',6],
 ['board','分镜与素材交接','把 242 个镜头拆成 14 段','三条参考片有横版也有竖版。接手生成的同事需要单独取用任意一段。','按时间码拆镜，对齐动作与对白，再按场景和生成时长分段，为首帧、补充图和提示词统一编号。','我复核相邻段落的人物、机位和动作能否接上。最终交付 77 张关键帧、14 段提示词，改一段就能按编号找到全部文件。',0],
 ['queue','批量生成与调度','把反复查进度的时间留给验片','一次批量制作中，11 次提交有 3 次因队列已满被退回。只看一个项目的空位，很容易漏掉同一账号里的其他任务。','先核价，价格不符就停。再查账号总占用，队列满了就等，腾出空位再补。提交后核对任务编号，定时检查出片状态。','我单独处理异常任务，出片后逐条验收。回放取自另一组记录，第 17 轮完成 4 项，第 29 轮 10 项全部出片。',10],
 ['compare','产品替换返修','手里换对了，台面还没换','片子到 2.1 秒转进浴室。演员手里的礼盒已经换了，镜子下方那排瓶子却还是旧包装。拖动分界线可以对照。','按时间码定位转场，列出手持、台面、背景中的产品。用补好的关键帧只重做浴室这一段。','我确认瓶身朝向和陈列位置，再看前后动作能否接上。返修范围缩到约 4 秒，其他镜头全部保留。',8],
 ['frames','固定机位口播','四张参考图，哪两张可以省？','一条没有转场的口播，开场、中段、片尾主要是表情和口型在变。我保留开场图与产品图。','将表情和动作写进提示词，再按定稿台词逐句整理核对清单。切换两种方案，可以直接比较删掉了哪些图。','我对照成片核对声音和产品。10.04 秒成片的 5 句口播全部对上，参考图从 4 张减到 2 张，数量减少 50%。',0],
 ['decision','复盘与带教','什么时候减图，什么时候补图？','把固定机位口播和浴室转场的画面并排复盘，先看机位变化，再找产品出现在画面的哪些地方。','把场景变化和产品露出点按时间码列出来。固定机位先试首帧加产品图，换场则标出需要单独核对的位置。','12 月 19 日，我把固定机位精简用图写进制作规则，两天后补上转场检查。新人交片时能直接指出需要复核的秒数。',7],
 ['pack','团队技能交接','把返修经验写进下一次制作','从一份已经验收的交付包倒推，哪些材料必须提供，遇到什么情况要暂停，成片和分镜分别怎样验收。','把重复动作、例外条件和输出格式写进 Skill。关键帧、多语言分镜、快剪节奏各有独立的说明和交付样例。','12 月 9 日，我把关键帧制作封装成 Skill，随即用在三条参考片上。现在接手的人按样例给素材，省去翻找聊天记录的时间。',5]
]
const tabs=$$('#tabs button'),panel=$('#stepPanel'),replay=$('#replay'),range=$('#iter')
let active=2,timer=0
function setRound(n){range.value=n;historyFrame()}
function stopReplay(){
 clearInterval(timer);timer=0
 replay.querySelector('span').textContent=range.value==29?'再看一遍':'回放 29 轮'
 replay.classList.remove('watching')
}
replay.onclick=()=>{
 if(timer){stopReplay();replay.querySelector('span').textContent='继续回放';return}
 if(replay.querySelector('span').textContent!=='继续回放')setRound(1)
 replay.querySelector('span').textContent='暂停回放';replay.classList.add('watching')
 timer=setInterval(()=>{setRound(+range.value+1);if(+range.value>=29)stopReplay()},315)
}
range.addEventListener('input',stopReplay)
$$('.qMarks button').forEach(b=>b.onclick=()=>{setRound(+b.dataset.round);stopReplay()})
new IntersectionObserver(([e])=>{if(!e.isIntersecting&&timer)stopReplay()}).observe($('#queue'))
function choose(i,move=false){
 if(i!==2)stopReplay()
 active=i
 const [id,theme,title,need,auto,decision,index]=cuts[i]
 const previous=$('#visual>div:not([hidden])')
 $$('#visual>div').forEach(el=>el.hidden=el.id!==id)
 tabs.forEach((el,k)=>{
  el.setAttribute('aria-selected',k===i);el.setAttribute('aria-pressed',k===i)
  el.tabIndex=k===i?0:-1
 })
 panel.setAttribute('aria-labelledby',tabs[i].id)
 $('#tabs').style.setProperty('--step',i)
 $('#story').innerHTML='<small>0'+(i+1)+'　 /　 '+theme+'</small><h3>'+title+'</h3><p>'+need+'</p><dl><dt>Agent 执行</dt><dd>'+auto+'</dd><dt>我的判断</dt><dd>'+decision+'</dd></dl><div class="caseLinks"><a href="#skillBody">查看「'+skills[index][0]+'」Skill <span>↘</span></a><button type="button">'+(i===6?'回到起点':'下一步')+'　→</button></div>'
 $('#story a').onclick=()=>{const btn=$$('#skillButtons button')[index];btn.click();btn.focus({preventScroll:true})}
 $('.caseLinks button').onclick=()=>choose((i+1)%tabs.length,true)
 if(move){tabs[i].focus({preventScroll:true});$('#tabs').scrollIntoView({block:'start'})}
 if(previous&&previous.id!==id&&!still)$('#story').animate([{opacity:.3,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:350,easing:'ease-out'})
}
tabs.forEach((b,i)=>{
 b.id='flow-step-'+i;b.setAttribute('role','tab');b.setAttribute('aria-controls','stepPanel')
 b.onclick=()=>choose(i)
 b.onkeydown=e=>{
  const next={ArrowRight:(i+1)%7,ArrowLeft:(i+6)%7,Home:0,End:6}[e.key]
  if(next===undefined)return
  e.preventDefault();tabs[next].focus();choose(next)
 }
})
choose(active)
const canvas=$('#sky'),sky=canvas.getContext('2d',{alpha:true}),cosmos=$('#cosmos'),spark=$('#sparks')
let W,H,pixel=1,stars=[],clock=0,last=0,raf=0,px=0,py=0,tx=0,ty=0,scroll=0
const tones=['#e6ecff','#ffcbac','#c7bbff','#ffe5da','#adcfff']
let seed=32
const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const halo=tones.map(t=>{
 const dot=document.createElement('canvas');dot.width=dot.height=80
 const c=dot.getContext('2d'),light=c.createRadialGradient(40,40,0,40,40,40)
 light.addColorStop(0,'#ffffff');light.addColorStop(.07,t+'ea');light.addColorStop(.19,t+'6c');light.addColorStop(.45,t+'1c');light.addColorStop(1,t+'00')
 c.fillStyle=light;c.fillRect(0,0,80,80)
 return dot
})
function layout(){
 const w=cosmos.clientWidth,h=cosmos.clientHeight
 if(w===W&&h===H)return
 W=w;H=h;seed=32
 pixel=Math.min(1.7,devicePixelRatio)
 canvas.width=Math.round(W*pixel);canvas.height=Math.round(H*pixel)
 sky.setTransform(pixel,0,0,pixel,0,0)
 stars=[]
 const amount=Math.min(2150,Math.max(435,W*H/865))
 for(let i=0;i<amount;i++){
  const z=rand()**2, tone=(rand()*tones.length)|0
  stars.push({x:rand()*(W+50),y:rand()*(H+50),z,r:(.38+.94*z)*(.7+rand()*.62),p:rand()*6.28,tone})
 }
 draw()
}
function draw(){
 sky.clearRect(0,0,W,H)
 for(const a of stars){
  const {z,r,p,tone}=a
  const x=((a.x+clock*(1.1+z*4.1)+px*z+50)%(W+50))-25
  const y=((a.y+H+50+(py-6)*z-clock*(.55+z*2.75)-scroll*(.012+z*.044))%(H+50)+H+50)%(H+50)-25
  const rim=Math.min(1,.35+Math.abs(x/W-.5)*1.3+Math.abs(y/H-.5)*.54)
  const twinkle=.68+.28*Math.cos(clock*(.44+.21*z)+p)
  sky.globalAlpha=Math.min(1,(.49+z*.58)*twinkle*rim)
  if(z>.87){
   const size=r*(z>.98?18:10)
   sky.drawImage(halo[tone],x-size/2,y-size/2,size,size)
   if(z>.977){
    sky.fillStyle=tones[tone];sky.fillRect(x-.35,y-4*r,.7,8*r);sky.fillRect(x-3*r,y-.35,6*r,.7)
   }
  }
  sky.fillStyle=tones[tone];sky.fillRect(x-r*.5,y-r*.5,r,r)
 }
 sky.globalAlpha=1
}
function skyFrame(now){
 raf=0
 if(still||document.hidden||dlg.open)return
 if(now-last>=32){
  const dt=Math.min(72,now-last)
  clock+=dt*.001;last=now
  px+=(tx-px)*.064;py+=(ty-py)*.064;scroll+=(scrollY-scroll)*.09;canvas.style.opacity=String(1-Math.min(.46,scroll/innerHeight*.46))
  draw()
 }
 raf=requestAnimationFrame(skyFrame)
}
function sync(){
 cancelAnimationFrame(raf)
 if(still||document.hidden||dlg.open){if(timer)stopReplay();spark.replaceChildren();draw();return}
 last=performance.now();raf=requestAnimationFrame(skyFrame)
}
new ResizeObserver(layout).observe(cosmos)
layout();sync()
window.addEventListener('studio-state',sync)
window.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||still)return
 tx=(e.clientX/W-.5)*-26;ty=(e.clientY/H-.5)*-20
},{passive:true})
// One bounded, non-interactive burst at the pointer, or the control centre for keyboard activation.
function burst(x,y,compact){
 if(spark.childElementCount>=5)spark.firstElementChild.remove()
 const e=document.createElement('span')
 e.className=compact?'spark small':'spark'
 e.style.left=x+'px';e.style.top=y+'px'
 const ring=document.createElement('b')
 e.append(ring)
 for(let j=0;j<(compact?7:14);j++){
  const n=document.createElement('i')
  const angle=j*2.4+Math.random()*.35
  const dist=(.43+Math.random()*.6)*(compact?38:90)
  n.style.cssText='--x:'+Math.cos(angle)*dist+'px;--y:'+Math.sin(angle)*dist+'px;--color:'+tones[j%5]+';--delay:'+((Math.random()*95)|0)+'ms'
  e.append(n)
 }
 spark.append(e)
 setTimeout(()=>e.remove(),1060)
}
document.addEventListener('click',e=>{
 if(still||document.hidden||dlg.open||e.target.closest('input,video,label,dialog,#motion,[data-film],#range'))return
 const btn=e.target.closest('button,a,summary')
 if(!btn&&getSelection()?.toString())return
 let x=e.clientX,y=e.clientY
 if(e.detail===0&&btn){const box=btn.getBoundingClientRect();x=box.x+box.width/2;y=box.y+box.height/2}
 burst(x,y,!!btn)
},true)
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',ev=>{if(ev.matches&&!still){still=true;renderState()}})
})()
