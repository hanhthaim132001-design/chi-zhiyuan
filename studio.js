'use strict';
(() => {
const stories = [
 ['cast','多语种广告改编','两条参考片，各取哪一部分？',
  '一份广告需求里有两条参考片，剧情和角色来自不同视频。我先根据人物参考做三视图，再按剧情给每句台词配上说话人和动作。',
  '三条需求合计交付一份英文分镜、两份泰文分镜。译文和角色图分开交接，改台词时不用重做人物设定。',6],
 ['board','横竖屏参考片拆解','把 242 个镜头拆成 14 段',
  '三条参考片有横版也有竖版。我按时间码拆开镜头，再按场景变化和生成时长分段。每段都配好首帧、补充参考图和提示词。',
  '交付 77 张关键帧和 14 段提示词。改动一个场景时，制作同事按编号就能取出对应文件，单独生成这一段。',0],
 ['queue','批量生成记录','把反复刷新的时间还给剪辑',
  '一次批量制作里，11 次提交有 3 次因队列已满被退回。我让 Agent 先查整个账号的占用，有空位再提交，并核对任务编号，省去逐个打开项目确认的时间。',
  '这里回放的是另两批任务的监控记录。拖动滑块，第 17 轮完成 4 项，第 29 轮时 10 项全部完成。',10],
 ['compare','产品替换返修','手里换对了，台面还没换',
  '成片到 2.1 秒切进浴室，台面上仍是原来的产品。我补了一张转场关键帧，标清瓶身朝向和摆放位置，再生成这一段。',
  '拖动分界线，检查台面上的瓶子。返修范围缩到约 4 秒，已经通过的镜头可以保留。',8],
 ['frames','固定机位口播','同一机位，需要几张参考图？',
  '这条口播没有转场，中段和片尾只是表情与口型在变。我保留开场图和产品图，把动作变化写进提示词，再逐句核对声音。',
  '参考图从 4 张减到 2 张，数量减少 50%。10.04 秒成片的 5 句口播全部对上。',0],
 ['decision','团队带教与复盘','把补图判断写成验片清单',
  '复盘时我让新人先看机位有没有变，再沿时间线标记手持、台面和背景里的每一次产品露出。每个判断都能回到具体画面。',
  '12 月 19 日，我把固定机位精简用图写进制作规则。两天后，又加上了转场补图。新人按镜头类型自查，交接时能直接指出需要复核的秒数。',7],
 ['pack','工作流交接','把复盘结论写进 Skill',
  '12 月 9 日，我把关键帧制作写成 Skill，随即用在三条参考片上。后来，我把它和多语言分镜、快剪节奏一起打包，分别列出输入要求、执行步骤和验收条件。',
  '下一个项目可以按任务选用其中一项。接手的人先看交付样例，再按清单给素材，省去从聊天记录里翻找做法的时间。',5]
]
function step(i){
 const [id,label,title,body,impact,skillId]=stories[i]
 $$('#visual>div').forEach(el=>el.hidden=el.id!==id)
 $('#story').innerHTML='<small>0'+(i+1)+'　/　'+label+'</small><h3>'+title+'</h3><p>'+body+'</p><p>'+impact+'</p><a href="#skillBody">查看「'+skills[skillId][0]+'」Skill <span>↘</span></a>'
 $('#story a').onclick=()=>{const btn=$$('#skillButtons button')[skillId];btn.click();btn.focus({preventScroll:true})}
}
if(!document.body.classList.contains('flux')){group('#tabs',step);step(0)}
group('#characters',(_,btn)=>{
 const img=$('.castPic img')
 img.alt=btn.textContent+' 角色三视图'
 img.src='cast-'+btn.textContent.toLowerCase()+'.webp'
})
function pair(i){
 $('#frames').classList.toggle('lean',!!i)
 $('#frames p').textContent=(i?'1 张场景图':'3 张场景图')+' + 1 张产品图　·　最右为成片'
}
group('#pair',pair)
pair(1)
function rule(i){
 $$('.decisionImg img').forEach((el,k)=>el.hidden=k!==i)
 $('#ruletext').textContent=['首帧定构图，产品图定外观。','每次换场，核对桌面与背景里的产品。'][i]
}
group('#rule',rule)
rule(0)
function file(i){
 $('#packText').textContent=['给参考片和定稿口播，交付分段关键帧、补图和生成提示词。','给剧情片、角色片和目标语言，交付单语分镜和角色三视图。','给双人脚本，按说话人、镜头景别和声音拆出快剪分镜。'][i]
}
group('#files',file)
file(0)
for(const el of $$('.statement,.voice,.careerHead')){el.classList.add('rise');observer.observe(el)}
const results=$('#results'),canvas=$('#ribbon'),ctx=canvas.getContext('2d')
const nums=$$('.num strong'), values=nums.map(el=>Number(el.dataset.target))
const quiet=()=>root.classList.contains('still')
let W=0,H=0,d=1,start=0,complete=false,visible=false,inFrame=false,raf=0,last=0,clock=0
let mx=-500,my=-500,x=-500,y=-500,scrollAmount=0
const palette=['#ff966d','#ffa6b0','#df87ff','#a597ff','#7cc5ff']
const clamp=v=>Math.min(1,Math.max(0,v))
let dust=[],points=[]
function measure(){
 const rect=canvas.getBoundingClientRect()
 W=Math.round(rect.width);H=Math.round(rect.height)
 if(!W||!H)return
 d=Math.min(2,window.devicePixelRatio)
 canvas.width=W*d;canvas.height=H*d;ctx.setTransform(d,0,0,d,0,0)
 dust=Array.from({length:Math.min(11500,Math.round(W*6))},()=>{
  let u=Math.random(),v=Math.random()
  return [u,v,(Math.random()-.5)*(Math.random()>.87?1.9:.16),Math.random()*1.4+.4,Math.random()*6.28,palette[Math.min(4,Math.floor(u*4+Math.random()))]]
 })
 // Sample the final numerals once. Particles approach the printed strokes as the counter eases to a stop.
 points=[]
 if(!complete)nums.forEach((el,i)=>{
  const bb=el.getBoundingClientRect(),f=getComputedStyle(el)
  const mask=document.createElement('canvas')
  mask.width=Math.ceil(bb.width);mask.height=Math.ceil(bb.height)
  const c=mask.getContext('2d')
  c.font=f.fontStyle+' '+f.fontWeight+' '+f.fontSize+' '+f.fontFamily
  c.textAlign='center';c.textBaseline='middle';c.letterSpacing=f.letterSpacing
  c.fillText(el.dataset.target,mask.width/2,mask.height/2)
  const img=c.getImageData(0,0,mask.width,mask.height).data
  for(let j=0;j<mask.height;j+=3)for(let k=0;k<mask.width;k+=3)if(img[(j*mask.width+k)*4+3]>90)
   points.push([bb.left-rect.left+k,bb.top-rect.top+j,Math.random()*6.28,50+Math.random()*240,i])
 })
 paint(complete?1:0)
}
function count(t){
 nums.forEach((el,i)=>{
  const q=clamp((t-i*.08)/.84)
  const num=(values[i]*(1-Math.pow(1-q,3))).toFixed(i===2?2:0)
  if(el.textContent!==num)el.textContent=num
 })
 if(t===1){complete=true;points=[];results.classList.add('counted')}
}
function paint(t){
 if(!W||!H)return
 ctx.clearRect(0,0,W,H)
 const phase=clock*.64+scrollAmount*1.9
 const focusX=x<0?W*(.48+.23*Math.sin(phase*.62)):x
 const focusY=y<0?H*.68:y
 const glow=ctx.createRadialGradient(focusX,focusY,0,focusX,focusY,W*.23+90)
 glow.addColorStop(0,x<0?'#885aff23':'#ff937342');glow.addColorStop(1,'#ac50ef00')
 ctx.fillStyle=glow;ctx.fillRect(0,0,W,H)
 for(const [u,v,z,r,a,color] of dust){
  const px=u*W,ax=px/W*7
  const band=H*(.709+.105*Math.sin(ax+phase+v*2.2)+.08*Math.cos(ax*1.54+v*1.9-phase*.46))
  let py=band+z*H*.51+6*Math.cos(phase+a)
  const proximity=Math.max(0,1-Math.hypot(px-x,py-y)/210)
  py+=(y-py)*proximity*.38
  ctx.fillStyle=color
  ctx.globalAlpha=clamp((.32+Math.sin(a+clock)*.19)*(1-Math.abs(z))+.52*proximity)
  ctx.fillRect(px,py,r,r)
 }
 if(t>0&&t<1)for(const [px,py,a,r,i] of points){
  const q=clamp((t-i*.07)/.86),radius=r*Math.pow(1-q,2)
  ctx.globalAlpha=.85*Math.sin(Math.PI*q)
  ctx.fillStyle=palette[i*2]
  ctx.fillRect(px+Math.cos(a+q)*radius,py+Math.sin(a+q)*radius,1.6,1.6)
 }
 ctx.globalAlpha=1
}
function loop(now){
 raf=0
 if(!inFrame||document.hidden||dlg.open||quiet())return
 if(now-last>24){
  clock+=Math.min(now-last,70)*.001;last=now
  if(mx<0||x<0){x=mx;y=my}else{x+=(mx-x)*.13;y+=(my-y)*.13}
  if(visible&&!start)start=now
  const t=complete?1:start?clamp((now-start)/1680):0
  if(start&&!complete)count(t)
  paint(t)
 }
 raf=requestAnimationFrame(loop)
}
function state(){
 if(quiet()){count(1);paint(1)}
 if(!raf&&inFrame&&!quiet()&&!document.hidden&&!dlg.open)raf=requestAnimationFrame(loop)
}
const onView=new IntersectionObserver(([e])=>{inFrame=e.isIntersecting;state()})
onView.observe(canvas)
const entrance=new IntersectionObserver(([e])=>{
 if(e.isIntersecting){visible=true;state();entrance.disconnect()}
},{threshold:.12})
entrance.observe($('.figures'))
window.addEventListener('studio-state',state)
window.addEventListener('scroll',()=>{
 if(inFrame&&!quiet())scrollAmount=1-results.getBoundingClientRect().top/innerHeight
},{passive:true})
results.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'||quiet())return
 const r=canvas.getBoundingClientRect()
 mx=e.clientX-r.left;my=e.clientY-r.top
})
results.onpointerleave=()=>{mx=my=-500}
if(!quiet())count(0)
new ResizeObserver(measure).observe(canvas)
document.fonts.ready.then(measure)
state()
})()
