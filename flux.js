(()=>{
const c=$('#nebula'),sculpt=$('#sculpture'),rate=$('#rate')
const V=`
precision highp float;
attribute vec4 a;
uniform vec2 view,mouse,shapes,hit;
uniform float tm,scale,pulse,pixel;
varying vec4 ink;
const float PI=3.14159265;
mat2 turn(float u){return mat2(cos(u),sin(u),-sin(u),cos(u));}
void main(){
 float t=tm*.31; float q=a.x*6.2831853;
 float u=q+t*.63;
 float v=(floor(a.y*64.)/64.+a.w*.0013)*6.2831853;
 float salt=a.z-.5;float dust=step(.885,a.w);
 float noisy=salt*(.01+dust*.38);
 float wind=sin(3.*u+t*2.1)+.47*sin(u*7.-t*1.2);
 float r=1.+.135*wind+.06*sin(u*5.+v*2.+t*.8);
 float b=v+u*2.+.83*sin(4.*u+t*.9)+t*.75;
 float band=.29+.085*cos(u*5.+t);
 r+=band*cos(b)+noisy;
 vec3 ring=vec3(r*cos(u),r*sin(u),band*sin(b)+wind*.26);
 ring.x*=1.13;
 ring.yz*=turn(.37+.16*sin(t*.76));
 ring.xy*=turn(.38*sin(t*.58));
 float m=q+t*.58;
 float knotR=.78+.32*cos(m*3.+t*.65);
 float tube=v+3.*m+t;
 vec3 knot=vec3((knotR+.189*cos(tube)+noisy)*cos(2.*m),(knotR+.189*cos(tube)+noisy)*sin(2.*m),.49*sin(m*3.+t*.65)+.21*sin(tube));
 knot.xz*=turn(.37*sin(.7*t));knot.xy*=turn(-t*.45+.52);
 knot.x*=1.42;knot.y*=1.09;
 float z=a.x*5.4-2.7;
 float y=sin(z*1.8-1.4*t+sin(z*1.5+t*.45)*.7);
 float w=v+2.7*z+t*.8;
 vec3 wave=vec3(z+.045*sin(3.*w),y*.46+sin(w)*(.32+.15*sin(z*4.+t))+.125*sin(3.*z+v+1.2*t)+noisy,.64*cos(w));
 wave.xy*=turn(-.24);
 vec3 p=mix(mix(ring,knot,shapes.x),wave,shapes.y);
 p.xy*=1.85/(1.9-p.z*.39);
 p.xz*=turn(-mouse.x*.15);p.yz*=turn(mouse.y*.19);
 p.xy+=mouse*vec2(.07,.055)*p.z;
 vec2 dif=p.xy-mouse;float d=length(dif);
 p.xy+=.22*exp(-d*d*7.)*normalize(dif+.0001);
 p.xy+=normalize(p.xy-hit+.0001)*sin(length(p.xy-hit)*17.-pulse*21.)*.17*exp(-pulse*1.4)*exp(-pow(length(p.xy-hit)-pulse*1.24,2.)*10.);
 vec2 pos=vec2(p.x*view.y/view.x,p.y)*scale;
 gl_Position=vec4(pos,0.,1.);
 float hue=.5+.5*sin(u+1.7*sin(t*.63)+sin(b)*.35+p.z+.55);
 vec3 color=mix(vec3(.21,.41,1.),vec3(.93,.086,.66),smoothstep(.0,.52,hue));
 color=mix(color,vec3(1.,.29,.055),smoothstep(.43,.84,hue));
 color=mix(color,vec3(1.,.68,.24),smoothstep(.76,1.,hue));
 color+=vec3(.03,.20,.28)*(1.-smoothstep(.0,.16,hue));
 float lit=.65+.35*cos(v*4.+.7*sin(5.*u)+t*1.4);
 float front=.55+.45*smoothstep(-.54,.49,p.z);
 float shine=pow(abs(sin(7.*v+t*.28)),18.);
 float flare=pow(a.w,80.);
 float alpha=(.24+.37*lit+.24*shine)*front;
 gl_PointSize=clamp((2.9+1.05*shine+2.6*flare+.4*salt+p.z*.68)*pixel,1.,6.);
 ink=vec4(color,alpha*(1.-dust*.4)+flare*.43);
}`
const F=`precision mediump float;varying vec4 ink;
void main(){float alpha=1.-smoothstep(.02,.5,distance(gl_PointCoord,vec2(.5)));gl_FragColor=vec4(ink.rgb,ink.a*alpha);}`
let gl,draw,clock=0,speed=1,shape=0,f1=0,f2=0,mx=0,my=0,hx=0,hy=0,clicked=-40,W,H,factor,dpr
function gpu(){
 gl=c.getContext('webgl',{alpha:true,antialias:false,depth:false,premultipliedAlpha:true})
 if(!gl)return
 let program=gl.createProgram()
 for(const [type,s] of [[gl.VERTEX_SHADER,V],[gl.FRAGMENT_SHADER,F]]){
  let sh=gl.createShader(type);gl.shaderSource(sh,s);gl.compileShader(sh)
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
  gl.attachShader(program,sh)
 }
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('link')
 gl.useProgram(program)
 const loc={},n=innerWidth<750?97000:159000,points=new Float32Array(n*4)
 for(let i=0;i<points.length;i++)points[i]=Math.random()
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW)
 let at=gl.getAttribLocation(program,'a')
 gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,4,gl.FLOAT,false,0,0)
 for(const name of ['tm','mouse','shapes','view','scale','pixel','hit','pulse'])loc[name]=gl.getUniformLocation(program,name)
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.clearColor(0,0,0,1)
 draw=()=>{
 gl.viewport(0,0,c.width,c.height);gl.clear(gl.COLOR_BUFFER_BIT)
 gl.uniform1f(loc.tm,clock);gl.uniform1f(loc.scale,factor)
 gl.uniform1f(loc.pixel,dpr*Math.max(.75,Math.min(1.55,H/790))*(W<750?.87:1))
 gl.uniform2f(loc.view,W,H);gl.uniform2f(loc.shapes,f1,f2)
 gl.uniform2f(loc.mouse,mx,my);gl.uniform2f(loc.hit,hx,hy);gl.uniform1f(loc.pulse,Math.min(8,scene.time-clicked))
 gl.drawArrays(gl.POINTS,0,n)
 }
}
try{gpu()}catch(e){console.warn('切换粒子渲染',e)}
if(!draw){
 const aux=document.createElement('canvas');sculpt.append(aux)
 const g=aux.getContext('2d'),tau=2*Math.PI
 const noise=Array.from({length:23000},()=>Math.random()-.5)
 draw=()=>{
 if(aux.width!==c.width||aux.height!==c.height){aux.width=c.width;aux.height=c.height}
 g.setTransform(dpr,0,0,dpr,c.width/2,c.height/2);g.clearRect(-W/2,-H/2,W,H)
 g.globalCompositeOperation='lighter';let time=clock*.23,k=H*factor*.5
 for(let i=0;i<92;i++){
 let v=tau*i/92
 g.fillStyle='hsla('+((285+98*Math.cos(v+time))%360)+',96%,63%,.64)'
 for(let j=0;j<250;j++){
 let u=tau*(j+noise[i*250+j])/250+tweak(v),b=v+u*2+.84*Math.sin(4*u+time),r=1+.14*Math.sin(u*3+time)+.27*Math.cos(b)+.058*Math.sin(7*u-time),q=.81+.31*Math.cos(3*u+time)+.17*Math.sin(v+u*3)
 let a=1.18*Math.cos(u)*r*(1-f1)+1.34*q*Math.cos(2*u)*f1,d=Math.sin(u)*r*(1-f1)+q*Math.sin(2*u)*f1,z=(j-125)/50
 a=a*(1-f2)+z*f2;d=d*(1-f2)+(.47*Math.sin(z*2.1+time*2)+.36*Math.cos(v+2*z)+z*.24)*f2
 let l=Math.hypot(a-mx,d-my),force=.22*Math.exp(-7*l*l)/(l+.01)
 let sz=(1.15+noise[i*250+j])*(W<700?.93:1.43)
 g.fillRect(k*(a+(a-mx)*force),-k*(d+(d-my)*force),sz,sz)
 }
 }
 function tweak(v){return time+.12*Math.cos(v*2+time)}
 }
}
group('#shapes',i=>{shape=i;if(!scene.run)scene.paint()})
rate.oninput=()=>{speed=Number(rate.value)*.01;$('.speed output').textContent=speed.toFixed(1)+'×';if(still&&speed>0)$('#motion').click()}
scene.size=()=>{W=scene.w;H=scene.h;dpr=Math.min(1.6,devicePixelRatio);c.width=W*dpr;c.height=H*dpr}
scene.paint=()=>{
 if(!W)return
 let smoothing=scene.run?1-Math.exp(-scene.dt*4.15):1
 if(scene.run)clock+=scene.dt*speed
 f2+=((shape===2?1:0)-f2)*smoothing;f1+=((shape===1?1:0)-f1)*smoothing
 factor=Math.min(.745,W/H*.9)*(still?1:1+.45*scene.progress)
 mx+=(scene.mx*2*W/H/factor-mx)*smoothing;my+=(-scene.my*2/factor-my)*smoothing
 draw()
}
hero.addEventListener('pointerdown',e=>{
 if(e.target.closest('button,input,label,a'))return
 hx=(e.clientX-W/2)*2/H/factor
 hy=(.5*H-e.clientY-scrollY)*2/H/factor;clicked=scene.time
})
scene.scroll=()=>{$('.fluxTitle').style.opacity=Math.max(0,1-scene.progress*2.4)}
boot()
})()


