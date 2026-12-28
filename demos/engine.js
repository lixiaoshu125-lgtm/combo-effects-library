// 组合效果库 · 示意动画小引擎
// 每个示意片是一个 html：引入本文件，定义 DEMO = {title, dur, segs, beats, draw(t)}，然后调用 E.start(DEMO)。
// 画布 720×1280 竖屏。render.py 用 ?capture 打开，逐帧调用 window.render(t)。
(function(){
const W=720, H=1280;
const cv=document.createElement('canvas'); cv.width=W; cv.height=H; cv.id='c';
document.body.style.margin='0'; document.body.style.background='#000'; document.body.appendChild(cv);
const ctx=cv.getContext('2d');
// 离屏画布：做方向模糊、画面整体变换时用
const off=document.createElement('canvas'); off.width=W; off.height=H; const octx=off.getContext('2d');

const E={W,H,ctx,cv};
E.clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
E.lerp=(a,b,t)=>a+(b-a)*t;
E.smooth=(a,b,t)=>{const x=E.clamp((t-a)/(b-a),0,1);return x*x*(3-2*x);};
E.ease=(x)=>{x=E.clamp(x,0,1);return x<0.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};   // 三次缓入缓出
E.easeOut=(x)=>{x=E.clamp(x,0,1);return 1-Math.pow(1-x,3);};
E.easeIn=(x)=>{x=E.clamp(x,0,1);return x*x*x;};
E.rng=function(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}};
// 单调三次插值：给关键帧 (xs, ys)，返回速度连续、不冲过头的函数。镜头参数都用它，动作才顺。
E.monotone=function(xs,ys){
  const n=xs.length,d=[],m=new Array(n);
  for(let i=0;i<n-1;i++)d.push((ys[i+1]-ys[i])/(xs[i+1]-xs[i]));
  m[0]=d[0];m[n-1]=d[n-2];
  for(let i=1;i<n-1;i++)m[i]=(d[i-1]*d[i]<=0)?0:(d[i-1]+d[i])/2;
  for(let i=0;i<n-1;i++){if(d[i]===0){m[i]=m[i+1]=0;continue;}const a=m[i]/d[i],b=m[i+1]/d[i],h=a*a+b*b;if(h>9){const k=3/Math.sqrt(h);m[i]=k*a*d[i];m[i+1]=k*b*d[i];}}
  return function(x){if(x<=xs[0])return ys[0];if(x>=xs[n-1])return ys[n-1];let i=0;while(x>xs[i+1])i++;
    const h=xs[i+1]-xs[i],t=(x-xs[i])/h,t2=t*t,t3=t2*t;
    return(2*t3-3*t2+1)*ys[i]+(t3-2*t2+t)*h*m[i]+(-2*t3+3*t2)*ys[i+1]+(t3-t2)*h*m[i+1];};
};
E.track=function(keys){ // keys: [[t, v], ...]；v 可以是数字或数组
  const xs=keys.map(k=>k[0]);
  if(Array.isArray(keys[0][1])){const fs=keys[0][1].map((_,j)=>E.monotone(xs,keys.map(k=>k[1][j])));return t=>fs.map(f=>f(t));}
  const f=E.monotone(xs,keys.map(k=>k[1]));return f;
};

// ---------- 背景 ----------
E.bg=function(top,bottom){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,top);g.addColorStop(1,bottom||top);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);};
E.vignette=function(a){const g=ctx.createRadialGradient(W/2,H/2,H*0.25,W/2,H/2,H*0.75);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${a==null?0.55:a})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);};

// ---------- 简单 3D（透视投影 + 画家算法）----------
// 坐标：y 向上。E.camera(eye, target, fov) 设镜头；E.P(p) 把 3D 点投到屏幕 {x,y,z,k}，z<=0 表示在镜头后面。
let CAM=null;
E.camera=function(eye,target,fov,roll){
  const f=[target[0]-eye[0],target[1]-eye[1],target[2]-eye[2]];const fl=Math.hypot(...f);f[0]/=fl;f[1]/=fl;f[2]/=fl;
  let r=[-f[2],0,f[0]];const rl=Math.hypot(...r)||1;r=[r[0]/rl,r[1]/rl,r[2]/rl];          // right
  let u=[r[1]*f[2]-r[2]*f[1], r[2]*f[0]-r[0]*f[2], r[0]*f[1]-r[1]*f[0]];                 // up
  if(roll){const c=Math.cos(roll),s=Math.sin(roll);const r2=r.map((v,i)=>v*c+u[i]*s),u2=u.map((v,i)=>u[i]*c-r[i]*s);r=r2;u=u2;}
  CAM={eye,f,r,u,foc:(H/2)/Math.tan((fov||50)*Math.PI/360)};
  return CAM;
};
E.P=function(p){const d=[p[0]-CAM.eye[0],p[1]-CAM.eye[1],p[2]-CAM.eye[2]];
  const z=d[0]*CAM.f[0]+d[1]*CAM.f[1]+d[2]*CAM.f[2];const x=d[0]*CAM.r[0]+d[1]*CAM.r[1]+d[2]*CAM.r[2];const y=d[0]*CAM.u[0]+d[1]*CAM.u[1]+d[2]*CAM.u[2];
  const k=CAM.foc/Math.max(z,0.01);return {x:W/2+x*k,y:H/2-y*k,z,k};};
const LIGHT=(()=>{const l=[-0.4,0.8,0.45];const n=Math.hypot(...l);return l.map(v=>v/n);})();
function shade(hex,amt){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const k=0.35+0.65*amt;return `rgb(${Math.round(r*k)},${Math.round(g*k)},${Math.round(b*k)})`;}
E.shade=shade;
// 面：{pts:[[x,y,z]...], color:'#rrggbb', alpha?, stroke?, glow?}
E.faces=[];
E.addFace=function(pts,color,o){E.faces.push(Object.assign({pts,color},o||{}));};
function rotY(p,a,c){const s=Math.sin(a),co=Math.cos(a);const x=p[0]-c[0],z=p[2]-c[2];return [c[0]+x*co+z*s,p[1],c[2]-x*s+z*co];}
function rotX(p,a,c){const s=Math.sin(a),co=Math.cos(a);const y=p[1]-c[1],z=p[2]-c[2];return [p[0],c[1]+y*co-z*s,c[2]+y*s+z*co];}
E.rotY=rotY; E.rotX=rotX;
// 长方体：中心 c，尺寸 [w,h,d]，绕 y 转 ry，绕 x 转 rx
E.box=function(c,s,color,o){o=o||{};const [w,h,d]=[s[0]/2,s[1]/2,s[2]/2];
  let v=[[-w,-h,-d],[w,-h,-d],[w,h,-d],[-w,h,-d],[-w,-h,d],[w,-h,d],[w,h,d],[-w,h,d]].map(p=>[p[0]+c[0],p[1]+c[1],p[2]+c[2]]);
  if(o.rx)v=v.map(p=>rotX(p,o.rx,c)); if(o.ry)v=v.map(p=>rotY(p,o.ry,c));
  const F=[[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[3,2,6,7],[4,5,1,0]];
  for(const f of F)E.addFace(f.map(i=>v[i]),color,o);};
// 圆柱（竖直）：底面中心 c，半径 r，高 h
E.cylinder=function(c,r,h,color,o){o=o||{};const n=o.seg||18;const top=[],bot=[];
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2;bot.push([c[0]+Math.cos(a)*r,c[1],c[2]+Math.sin(a)*r]);top.push([c[0]+Math.cos(a)*r,c[1]+h,c[2]+Math.sin(a)*r]);}
  for(let i=0;i<n;i++){const j=(i+1)%n;E.addFace([bot[i],bot[j],top[j],top[i]],color,o);}
  E.addFace(top.slice().reverse(),color,o); E.addFace(bot,color,o);};
// 球：直接画成带高光的圆（不参与面排序时用 E.sphereNow），参与排序时用 E.sphere
E.sphere=function(c,r,color,o){E.faces.push(Object.assign({sphere:true,c,r,color},o||{}));};
// 简化小人：站立的人形（头、躯干、四肢），pose: {walk:0..1 相位, arm:抬手}，facing 朝向角
E.person=function(c,facing,color,o){o=o||{};const ph=o.walk||0, sw=Math.sin(ph*Math.PI*2)*(o.stride==null?0.35:o.stride);
  const R=p=>rotY([c[0]+p[0],c[1]+p[1],c[2]+p[2]],facing||0,c);
  const col=color||'#d9dde6', dark=o.legColor||'#2a2f3c';
  // 腿
  E.box(R([-0.12,0.45,sw*0.25]),[0.16,0.9,0.18],dark,{ry:facing,rx:sw*0.6});
  E.box(R([0.12,0.45,-sw*0.25]),[0.16,0.9,0.18],dark,{ry:facing,rx:-sw*0.6});
  // 躯干（可带披风/外套颜色）
  E.box(R([0,1.25,0]),[0.48,0.72,0.26],col,{ry:facing});
  // 手臂
  E.box(R([-0.32,1.2,-sw*0.2]),[0.13,0.66,0.15],col,{ry:facing,rx:-sw*0.5+(o.armL||0)});
  E.box(R([0.32,1.2,sw*0.2]),[0.13,0.66,0.15],col,{ry:facing,rx:sw*0.5+(o.armR||0)});
  // 头
  E.sphere(R([0,1.82,0]),0.17,o.skin||'#e8c4a0');
};
E.ground=function(y,size,step,color,alpha){ // 地面网格线（直接画，不排序）
  ctx.save();ctx.strokeStyle=color||'#3a4560';ctx.globalAlpha=alpha==null?0.6:alpha;ctx.lineWidth=1;
  for(let v=-size;v<=size;v+=step){E.line3([v,y,-size],[v,y,size]);E.line3([-size,y,v],[size,y,v]);}ctx.restore();};
E.line3=function(a,b){let pa=E.P(a),pb=E.P(b);if(pa.z<0.05&&pb.z<0.05)return;
  if(pa.z<0.05||pb.z<0.05){const t=(0.05-pa.z)/(pb.z-pa.z);const m=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];if(pa.z<0.05)pa=E.P(m);else pb=E.P(m);}
  ctx.beginPath();ctx.moveTo(pa.x,pa.y);ctx.lineTo(pb.x,pb.y);ctx.stroke();};
// 把收集到的面按深度从远到近画出来
E.flush=function(){
  const items=[];
  for(const f of E.faces){
    if(f.sphere){const p=E.P(f.c);if(p.z<0.05)continue;items.push({f,z:p.z,p});continue;}
    const ps=f.pts.map(E.P);if(ps.some(p=>p.z<0.05))continue;
    // 背面剔除 + 法线算亮度
    const a=f.pts[0],b=f.pts[1],c=f.pts[2];const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
    let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const nl=Math.hypot(...n)||1;n=n.map(x=>x/nl);
    const toCam=[CAM.eye[0]-a[0],CAM.eye[1]-a[1],CAM.eye[2]-a[2]];
    if(!f.twoSided && n[0]*toCam[0]+n[1]*toCam[1]+n[2]*toCam[2]<0)continue;
    const lum=Math.max(0,n[0]*LIGHT[0]+n[1]*LIGHT[1]+n[2]*LIGHT[2]);
    const z=ps.reduce((s,p)=>s+p.z,0)/ps.length;items.push({f,z,ps,lum});
  }
  items.sort((x,y)=>y.z-x.z);
  for(const it of items){const f=it.f;ctx.save();ctx.globalAlpha=f.alpha==null?1:f.alpha;
    if(f.sphere){const r=f.r*it.p.k;const g=ctx.createRadialGradient(it.p.x-r*0.35,it.p.y-r*0.35,r*0.1,it.p.x,it.p.y,r);g.addColorStop(0,shade(f.color,1.15));g.addColorStop(1,shade(f.color,0.35));ctx.fillStyle=g;ctx.beginPath();ctx.arc(it.p.x,it.p.y,r,0,7);ctx.fill();}
    else{ctx.beginPath();it.ps.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();
      ctx.fillStyle=f.flat?f.color:shade(f.color,it.lum);ctx.fill();
      if(f.stroke){ctx.strokeStyle=f.stroke;ctx.lineWidth=f.lw||1;ctx.stroke();}
      if(f.glow){ctx.globalAlpha*=f.glow;ctx.fillStyle='#ffffff';ctx.fill();}}
    ctx.restore();}
  E.faces=[];
};

// ---------- 后期类效果 ----------
// 方向模糊（甩镜、急推用）：amount 像素，angle 弧度
E.motionBlur=function(amount,angle){if(amount<1)return;octx.clearRect(0,0,W,H);octx.drawImage(cv,0,0);
  const n=Math.min(14,Math.ceil(amount/6)+3);ctx.save();
  for(let i=0;i<n;i++){const k=(i/(n-1)-0.5)*amount;ctx.globalAlpha=1/(i+1);ctx.drawImage(off,Math.cos(angle)*k,Math.sin(angle)*k);}ctx.restore();};
// 径向缩放模糊（推进冲击用）
E.zoomBlur=function(amount){if(amount<0.005)return;octx.clearRect(0,0,W,H);octx.drawImage(cv,0,0);const n=8;ctx.save();
  for(let i=1;i<n;i++){const s=1+amount*i/n;ctx.globalAlpha=0.5/(i+1)*2;ctx.drawImage(off,W/2-W*s/2,H/2-H*s/2,W*s,H*s);}ctx.restore();};
// 画面震动：返回偏移，在画主体前 ctx.translate
E.shake=function(t,t0,strength,dur){const k=E.clamp(1-(t-t0)/(dur||0.4),0,1);if(t<t0||k<=0)return[0,0];return[Math.sin(t*90)*strength*k,Math.cos(t*73)*strength*k];};
E.flash=function(a,color){if(a<=0)return;ctx.save();ctx.globalAlpha=E.clamp(a,0,1);ctx.fillStyle=color||'#fff';ctx.fillRect(0,0,W,H);ctx.restore();};
// 把当前画面整体缩放/位移（做二维推拉、甩镜位移）
E.transformFrame=function(scale,dx,dy){octx.clearRect(0,0,W,H);octx.drawImage(cv,0,0);ctx.save();ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  ctx.translate(W/2+dx,H/2+dy);ctx.scale(scale,scale);ctx.drawImage(off,-W/2,-H/2);ctx.restore();};

// ---------- 文字 ----------
E.text=function(str,x,y,size,color,o){o=o||{};ctx.save();ctx.globalAlpha=o.alpha==null?1:o.alpha;
  ctx.font=`${o.weight||700} ${size}px "Microsoft YaHei","PingFang SC",sans-serif`;ctx.fillStyle=color||'#fff';ctx.textAlign=o.align||'center';ctx.textBaseline='middle';
  if(o.spacing)ctx.letterSpacing=o.spacing+'px';if(o.shadow){ctx.shadowColor=o.shadow;ctx.shadowBlur=o.blur||20;}ctx.fillText(str,x,y);ctx.restore();};

// ---------- 讲解层：当前是哪一段、用了哪些零件、音乐重拍在哪 ----------
// segs: [{t0,t1,label:'① 低机位跟走', parts:'运镜 · 跟拍 + 低角度'}]，beats: [秒,...]
function hud(t,D){
  ctx.save();
  const segs=D.segs||[];
  for(let i=0;i<segs.length;i++){const s=segs[i];
    const a=D.hudSnap?((t>=s.t0&&(t<s.t1||i===segs.length-1))?1:0):E.smooth(s.t0,s.t0+0.25,t)*(i===segs.length-1?1:1-E.smooth(s.t1-0.15,s.t1+0.05,t)); if(a<=0)continue;   // hudSnap：讲硬切的示意片用，标签跟着切点一下换，不淡入淡出；最后一段的标签留到片尾不淡出（12-27 Neon 看片提的）
    ctx.globalAlpha=a;ctx.font='700 32px "Microsoft YaHei",sans-serif';ctx.textAlign='left';ctx.textBaseline='top';
    const w1=ctx.measureText(s.label).width;ctx.font='500 22px "Microsoft YaHei",sans-serif';const w2=s.parts?ctx.measureText(s.parts).width:0;
    ctx.fillStyle='rgba(0,0,0,0.5)';ctx.fillRect(28,52,Math.max(w1,w2)+40,s.parts?96:60);
    ctx.fillStyle='#fff';ctx.font='700 32px "Microsoft YaHei",sans-serif';ctx.fillText(s.label,48,62);
    if(s.parts){ctx.fillStyle='#9fe1ff';ctx.font='500 22px "Microsoft YaHei",sans-serif';ctx.fillText(s.parts,48,106);}
  }
  ctx.globalAlpha=1;
  // 底部分段时间条
  const x0=28,x1=W-28,y=H-46,dur=D.dur;
  segs.forEach((s,i)=>{const a=x0+(x1-x0)*s.t0/dur,b=x0+(x1-x0)*s.t1/dur;const on=t>=s.t0&&t<s.t1;
    ctx.fillStyle=on?'rgba(159,225,255,0.35)':'rgba(255,255,255,0.14)';ctx.fillRect(a+2,y,b-a-4,8);});
  ctx.fillStyle='#9fe1ff';ctx.fillRect(x0,y,(x1-x0)*E.clamp(t/dur,0,1),8);
  // 音乐重拍：时间条上的小三角 + 发生时角落闪一下
  for(const b of (D.beats||[])){const bx=x0+(x1-x0)*b/dur;ctx.fillStyle='#ffd166';ctx.beginPath();ctx.moveTo(bx,y-4);ctx.lineTo(bx-7,y-16);ctx.lineTo(bx+7,y-16);ctx.fill();
    const k=1-E.clamp((t-b)/0.6,0,1); if(t>=b&&k>0){ctx.globalAlpha=k;ctx.fillStyle='rgba(0,0,0,0.5)';ctx.fillRect(W-196,H-128,168,56);ctx.fillStyle='#ffd166';ctx.font='700 28px "Microsoft YaHei",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('♪ 重拍',W-112,H-100);ctx.globalAlpha=1;}}
  ctx.restore();
}

E.start=function(D){
  window.DUR=D.dur;
  window.render=function(t){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.filter='none';ctx.clearRect(0,0,W,H);E.faces=[];D.draw(t);ctx.setTransform(1,0,0,1,0,0);if(!D.noHud)hud(t,D);};
  if(!location.search.includes('capture')){let t0=null;const loop=ts=>{if(t0===null)t0=ts;const t=((ts-t0)/1000)%(D.dur+1);window.render(Math.min(t,D.dur));requestAnimationFrame(loop);};requestAnimationFrame(loop);}
  else window.render(0);
};
window.E=E;
})();
