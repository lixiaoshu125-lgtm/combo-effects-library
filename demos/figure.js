// 示意片共用 · 平滑人物（挂在 window.FIG 上）
// 用法：在 engine.js 后面 <script src="figure.js"></script>
//   FIG.draw(ctx, {x, y, scale, facing, view, yaw, pose, rim, warm, fill, coat, hair, hat, skin, shirt, reflect})
//     x,y     脚底中心的屏幕坐标；scale = 人物整身高度（像素）
//     facing  1 朝右 / -1 朝左（整体镜像）；默认 1
//     view    'front' 正面 | 'side' 侧面 | 'back' 背面 | '34' 正面四分之三；或直接给 yaw（弧度，0=正面，π/2=侧面，π=背面，连续可转，转多圈也行）
//     pose    关节角度（弧度）：{lean 前倾, twist 上身扭转, headTurn 头相对身体再转, headTilt 头歪,
//             lHip lKnee rHip rKnee lFoot rFoot 腿(髋前摆为正, 膝弯为正), lAbd rAbd 腿外展,
//             lSh lEl rSh rEl 臂(肩前摆为正, 肘弯为正), lSAbd rSAbd 臂外展(侧平举),
//             lift 离地高度(身高的倍数), dy 直接指定垂直偏移（给了就不自动贴地）, yaw 姿势自带的朝向}
//             l / r 是人物自己的左 / 右。不给的关节取站立默认值。
//     rimMix  -1..1 连续指定光源偏左 / 偏右（0=正背光两边都有边），镜头环绕时用它避免亮边突然换边
//     flat    true 画成一个平涂剪影（影子用，没有明暗和边光）
//     rim     逆光边颜色（亮的一侧在画面右边；想放左边就 rimSide:-1）；rimSide 默认 1
//     warm    可选：另一侧的暖色补光颜色（很淡）
//     fill    [上, 下] 衣服主色渐变，默认深蓝黑
//     pants   裤子颜色（不给就跟衣服渐变一个色）
//     coat    true 画及膝长外套；hair 'short' | 'long' | 'none'；hat true 戴帽；skin 肤色；shirt 衬衫领口颜色
//     reflect 0~1 在脚下画一个渐隐的倒影（舞台地面用）
//   现成姿势（都返回 pose 对象，可直接放进 draw 的 pose）：
//     FIG.stand()  FIG.walk(phase 0..1)  FIG.run(phase 0..1)  FIG.jump(t 0..1)  FIG.kick(t 0..1)
//     FIG.turn(t 0..1) 侧面连续转到正面（返回 pose.yaw，头先转、肩随后、再到身体）
//   FIG.mix(poseA, poseB, k) 两个姿势按 k 混合。
// 画法：每个部位是贝塞尔 / 胶囊形，按 3D 关节转到当前朝向再投影，部位按前后遮挡排序；
//   主体深色渐变 + 每个肢体一道边缘高光 + 整体轮廓逆光边；不画五官，只有鼻梁和下颌明暗。
(function(){
const TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const sm=(a,b,t)=>{const x=clamp((t-a)/(b-a),0,1);return x*x*(3-2*x);};
function rgb(h){h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return[n>>16,n>>8&255,n&255];}
function mix(a,b,t){const A=rgb(a),B=rgb(b);return `rgb(${Math.round(lerp(A[0],B[0],t))},${Math.round(lerp(A[1],B[1],t))},${Math.round(lerp(A[2],B[2],t))})`;}
function rgba(h,a){const A=rgb(h);return `rgba(${A[0]},${A[1]},${A[2]},${a})`;}

const P0={lean:0,twist:0,headTurn:0,headTilt:0,lift:0,dy:null,yaw:null,
  lHip:0,lKnee:0,rHip:0,rKnee:0,lAbd:0.035,rAbd:0.035,lFoot:0,rFoot:0,
  lSh:0.03,lEl:0.16,rSh:-0.03,rEl:0.16,lSAbd:0.09,rSAbd:0.09};

// ---------------- 姿势 ----------------
const FIG={};
FIG.mix=function(a,b,k){const o={};const keys=new Set([...Object.keys(P0),...Object.keys(a||{}),...Object.keys(b||{})]);
  for(const key of keys){const va=(a&&a[key]!=null)?a[key]:P0[key],vb=(b&&b[key]!=null)?b[key]:P0[key];
    if(va==null&&vb==null){o[key]=null;continue;} o[key]=lerp(va==null?vb:va,vb==null?va:vb,k);}return o;};
FIG.stand=function(){return {lSh:0.04,rSh:-0.02,lEl:0.18,rEl:0.14,lSAbd:0.1,rSAbd:0.1};};
FIG.walk=function(p){const s=Math.sin(p*TAU),c=Math.cos(p*TAU);
  return {lean:0.05,twist:0.12*s,
    lHip:0.42*s,rHip:-0.42*s,lKnee:0.1+0.7*Math.max(0,c),rKnee:0.1+0.7*Math.max(0,-c),
    lSh:-0.38*s,rSh:0.38*s,lEl:0.2+0.4*Math.max(0,-s),rEl:0.2+0.4*Math.max(0,s),lSAbd:0.08,rSAbd:0.08};};
FIG.run=function(p){const s=Math.sin(p*TAU),c=Math.cos(p*TAU);
  return {lean:0.24,twist:0.2*s,headTilt:0,
    lHip:0.85*s,rHip:-0.85*s,lKnee:0.35+1.25*Math.max(0,c),rKnee:0.35+1.25*Math.max(0,-c),lFoot:-0.2,rFoot:-0.2,
    lSh:-0.95*s,rSh:0.95*s,lEl:1.35+0.3*s,rEl:1.35-0.3*s,lSAbd:0.12,rSAbd:0.12,
    lift:0.045*Math.pow(Math.abs(c),1.5)};};
FIG.jump=function(t){
  const crouch=Math.max(sm(0,0.2,t)*(1-sm(0.2,0.28,t)),sm(0.78,0.88,t)*(1-sm(0.9,1,t)));
  const air=sm(0.2,0.3,t)*(1-sm(0.78,0.84,t));
  const C={lean:0.36,lHip:0.95,rHip:0.95,lKnee:1.75,rKnee:1.75,lSh:-0.7,rSh:-0.7,lEl:0.35,rEl:0.35,lFoot:0.1,rFoot:0.1};
  const A={lean:-0.04,lHip:0.55,rHip:0.35,lKnee:1.0,rKnee:0.8,lFoot:-0.5,rFoot:-0.5,lSh:2.5,rSh:2.5,lEl:0.25,rEl:0.25,lSAbd:0.45,rSAbd:0.45};
  let p=FIG.mix(FIG.stand(),C,crouch);p=FIG.mix(p,A,air);
  p.lift=0.32*Math.sin(Math.PI*clamp((t-0.22)/0.58,0,1));return p;};
FIG.kick=function(t){ // 助跑 → 腾空飞踢（右腿踢向身体前方）→ 悬停
  const K={lean:-0.42,twist:0.22,headTilt:-0.06,headTurn:0,
    rHip:1.52,rKnee:0.08,rFoot:0.55,lHip:-0.2,lKnee:1.45,lFoot:-0.5,lAbd:0.1,rAbd:0.05,
    lSh:-1.0,lEl:0.7,lSAbd:0.65,rSh:0.55,rEl:1.0,rSAbd:0.5,lift:0.3};
  const R=FIG.run(t*1.6);
  const k=sm(0.08,0.42,t);
  const p=FIG.mix(R,K,k);p.lift=lerp(R.lift,0.3+0.03*sm(0.42,1,t),k);return p;};
FIG.turn=function(t){const e=(x)=>{x=clamp(x,0,1);return x*x*(3-2*x);};
  const yaw=Math.PI/2*(1-e(t));
  const headYaw=Math.PI/2*(1-e(t*1.7)),shYaw=Math.PI/2*(1-e(t*1.3));
  const p=FIG.stand();p.yaw=yaw;p.headTurn=headYaw-yaw;p.twist=shYaw-yaw;p.lean=0.02;return p;};

// ---------------- 绘制 ----------------
const cache={fc:null,rc:null};
function getCanvas(k,w,h){let c=cache[k];if(!c){c=document.createElement('canvas');cache[k]=c;}
  if(c.width!==w||c.height!==h){c.width=w;c.height=h;}return c;}
function capsulePath(c,ax,ay,ra,bx,by,rb){
  const L=Math.hypot(bx-ax,by-ay);
  if(L<1e-3){c.moveTo(ax+Math.max(ra,rb),ay);c.arc(ax,ay,Math.max(ra,rb),0,TAU);return;}
  const th=Math.atan2(by-ay,bx-ax),al=Math.acos(clamp((ra-rb)/L,-1,1));
  c.moveTo(ax+Math.cos(th+al)*ra,ay+Math.sin(th+al)*ra);c.arc(ax,ay,ra,th+al,th+TAU-al,false);c.arc(bx,by,rb,th-al,th+al,false);c.closePath();}
function headPath(c,rx,ry){c.moveTo(0,-ry);c.bezierCurveTo(rx*0.66,-ry,rx,-ry*0.55,rx,-ry*0.1);c.bezierCurveTo(rx,ry*0.42,rx*0.5,ry*0.95,0,ry);c.bezierCurveTo(-rx*0.5,ry*0.95,-rx,ry*0.42,-rx,-ry*0.1);c.bezierCurveTo(-rx,-ry*0.55,-rx*0.66,-ry,0,-ry);c.closePath();}
function headShape(c,rx,ry,sH,cH){ // 不是正圆：下颌收窄、后脑勺鼓、侧面前后拉长
  const sa=Math.abs(sH),d=sH>=0?1:-1,N=32,pts=[],tf=0.3*(0.35+0.65*Math.max(0,cH));
  for(let i=0;i<N;i++){const a=i/N*TAU;let x=Math.cos(a)*rx,y=Math.sin(a)*ry;const jy=Math.max(0,y/ry);
    x*=1-tf*(1-0.4*sa)*Math.pow(jy,1.4);x*=1+0.12*sa;
    if(x*d<0)x*=1+0.1*sa;else if(y>0)x*=1-0.12*sa*jy;
    x-=d*0.08*rx*sa;pts.push([x,y]);}
  smoothClosed(c,pts);}
function smoothClosed(c,pts){const n=pts.length,m=i=>[(pts[i][0]+pts[(i+1)%n][0])/2,(pts[i][1]+pts[(i+1)%n][1])/2];
  const s=m(n-1);c.moveTo(s[0],s[1]);for(let i=0;i<n;i++){const e=m(i);c.quadraticCurveTo(pts[i][0],pts[i][1],e[0],e[1]);}c.closePath();}

FIG.draw=function(ctx,o){
  o=o||{};
  const S=o.scale||400,facing=o.facing==null?1:o.facing;
  const P=Object.assign({},P0,o.pose||{});
  let yaw=o.yaw!=null?o.yaw:(P.yaw!=null?P.yaw:({front:0,side:Math.PI/2,back:Math.PI,'34':Math.PI/4}[o.view||'side']));
  const rimC=o.rim||'#9fb8ff',rs=(o.rimSide==null?1:o.rimSide)*facing; // 画布内的亮边方向（最后整体镜像）
  const fill=o.fill||['#222a3c','#0d1118'];
  const skin=o.skin||'#4f3b35',hairC=o.hairColor||'#14161d';
  const hairType=o.hair==null?'short':o.hair;
  const shirt=o.shirt||'#c9ced9';
  // ---- 3D 关节 ----
  const hipY0=0.53,cl=Math.cos(P.lean),sl=Math.sin(P.lean);
  const up=p=>{const dy=p[1]-hipY0;return [p[0],hipY0+dy*cl-p[2]*sl,p[2]*cl+dy*sl];};
  const add=(a,d,l)=>[a[0]+d[0]*l,a[1]+d[1]*l,a[2]+d[2]*l];
  const J={};
  for(const [n,s] of [['l',-1],['r',1]]){
    const a=P[n+'Hip'],k=P[n+'Knee'],ab=P[n+'Abd'];
    const dir=ang=>[s*Math.sin(ab),-Math.cos(ab)*Math.cos(ang),Math.cos(ab)*Math.sin(ang)];
    const H=[s*0.055,hipY0,0],K=add(H,dir(a),0.245),A=add(K,dir(a-k),0.245);
    const pitch=0.45*(a-k)+P[n+'Foot'];
    const heel=[A[0],A[1]-0.018,A[2]-0.032],toe=[A[0],A[1]-0.026+Math.sin(pitch)*0.09,A[2]+Math.cos(pitch)*0.09];
    J[n+'leg']={H,K,A,heel,toe};
    const sh=up([s*0.128,0.804,0]);
    const sa=P[n+'Sh'],sab=P[n+'SAbd'],el=P[n+'El'];
    const adir=ang=>[s*Math.sin(sab),-Math.cos(sab)*Math.cos(ang),Math.cos(sab)*Math.sin(ang)];
    const E=add(sh,adir(sa),0.168),Wr=add(E,adir(sa+el),0.15),Hd=add(Wr,adir(sa+el+0.12),0.07);
    J[n+'arm']={sh,E,Wr,Hd};
  }
  const neckB=up([0,0.842,0]),neckT=up([0,0.89,0.008]),headC=up([0,0.948,0.014]);
  // 贴地
  let shift;
  if(P.dy!=null)shift=P.dy;else{let g=1e9;for(const n of ['l','r']){const L=J[n+'leg'];g=Math.min(g,L.A[1]-0.042,L.toe[1]-0.018,L.heel[1]-0.02);}shift=-g+(P.lift||0);}
  // ---- 画布 ----
  const W=Math.ceil(S*1.9),Hc=Math.ceil(S*2.3),ox=W/2,oy=Math.ceil(S*1.65);
  const fc=getCanvas('fc',W,Hc),c=fc.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,Hc);
  const psiL=yaw,psiU=yaw+P.twist,psiH=yaw+P.twist+P.headTurn;
  const pj=(p,psi)=>{const cs=Math.cos(psi),sn=Math.sin(psi);return {x:ox+(-p[0]*cs+p[2]*sn)*S,y:oy-(p[1]+shift)*S,d:p[2]*cs+p[0]*sn};};
  const lw=Math.max(1,S*0.0035);
  const flatC=mix(fill[0],fill[1],0.45);          // 衣服只用一个主色，明暗最后统一盖一层
  const vgrad=flatC;
  const lat=()=>'rgba(0,0,0,0)';
  // 柔和投影：只落在已经画好的像素上（肢体压在躯干上时的分离感，不画硬线）
  const softShadow=()=>{if(o.flat)return;c.save();c.globalCompositeOperation='source-atop';c.shadowColor='rgba(0,0,0,0.5)';c.shadowBlur=S*0.014;c.shadowOffsetX=30000;c.translate(-30000,0);c.fillStyle='#000';c.fill();c.restore();};
  const finish=(x0,x1,base)=>{softShadow();c.fillStyle=base||vgrad;c.fill();};
  const parts=[];
  // 胶囊形肢体 + 边缘高光
  const limb=(pa,pb,ra,rb,psi,col,hl)=>{const a=pj(pa,psi),b=pj(pb,psi);
    return {d:(a.d+b.d)/2,draw(){const x0=Math.min(a.x-ra*S,b.x-rb*S),x1=Math.max(a.x+ra*S,b.x+rb*S);
      c.beginPath();capsulePath(c,a.x,a.y,ra*S,b.x,b.y,rb*S);finish(x0,x1,col);
      if(hl!==false){const th=Math.atan2(b.y-a.y,b.x-a.x),al=Math.acos(clamp((ra-rb)*S/Math.max(1e-3,Math.hypot(b.x-a.x,b.y-a.y)),-1,1));
        const p1=th+al,p2=th-al,ph=Math.cos(p1)*rs>Math.cos(p2)*rs?p1:p2;
        const f=0.12;const ax=lerp(a.x,b.x,f)+Math.cos(ph)*ra*S*0.94,ay=lerp(a.y,b.y,f)+Math.sin(ph)*ra*S*0.94,
              bx=lerp(a.x,b.x,1-f)+Math.cos(ph)*rb*S*0.94,by=lerp(a.y,b.y,1-f)+Math.sin(ph)*rb*S*0.94;
        c.strokeStyle=rgba(rimC,0.3);c.lineWidth=Math.max(1.2,S*0.0034);c.lineCap='round';c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke();c.lineCap='butt';}}};};
  const legCol=o.pants||(o.coat?mix(fill[0],fill[1],0.7):null);
  // 一条肢体 = 若干段胶囊合成一条路径：先描外轮廓再整体填色，关节处不出现圆圈
  const chain=(segs,psi,col,tail)=>{ // segs:[[pa,pb,ra,rb],...] 首尾相接的关节链
    const q=segs.map(([pa,pb,ra,rb])=>{const a=pj(pa,psi),b=pj(pb,psi);return {a,b,ra:ra*S,rb:rb*S};});
    const d=q.reduce((s0,e)=>s0+(e.a.d+e.b.d)/2,0)/q.length;
    return {d,draw(){
      c.beginPath();for(const e of q)capsulePath(c,e.a.x,e.a.y,e.ra,e.b.x,e.b.y,e.rb);
      softShadow();c.fillStyle=col||vgrad;c.fill();
      // 一条连续的边缘高光（沿受光一侧，穿过关节不断开）
      if(!o.flat){const P=q.map(e=>[e.a.x,e.a.y,e.ra]);P.push([q[q.length-1].b.x,q[q.length-1].b.y,q[q.length-1].rb]);
        const off=P.map((pt,i)=>{const p0=P[Math.max(0,i-1)],p1=P[Math.min(P.length-1,i+1)];let dx=p1[0]-p0[0],dy=p1[1]-p0[1];const l=Math.hypot(dx,dy)||1;let nx=-dy/l,ny=dx/l;if(nx*rs<0){nx=-nx;ny=-ny;}return [pt[0]+nx*pt[2]*0.9,pt[1]+ny*pt[2]*0.9];});
        c.strokeStyle=rgba(rimC,0.24);c.lineWidth=Math.max(1.2,S*0.003);c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(off[0][0],off[0][1]);
        for(let i=1;i<off.length-1;i++){const m=[(off[i][0]+off[i+1][0])/2,(off[i][1]+off[i+1][1])/2];c.quadraticCurveTo(off[i][0],off[i][1],m[0],m[1]);}c.lineTo(off[off.length-1][0],off[off.length-1][1]);c.stroke();c.lineCap='butt';}
      if(tail)tail();}};};
  // 腿 + 脚
  for(const n of ['l','r']){const L=J[n+'leg'];
    const lg=chain([[L.H,L.K,0.066,0.049],[L.K,L.A,0.047,0.032]],psiL,legCol);
    const ft=chain([[L.heel,L.toe,0.032,0.021]],psiL,'#0a0c12');
    parts.push({d:lg.d-(o.coat?1:0),draw:lg.draw},{d:ft.d-(o.coat?1:0)+1e-4,draw:ft.draw});}
  // 手臂（肩头圆帽 + 袖口亮边 + 手）
  for(const n of ['l','r']){const A=J[n+'arm'];
    const w=pj(A.Wr,psiU),h=pj(A.Hd,psiU),e=pj(A.E,psiU);
    const arm=chain([[A.sh,A.sh,0.032,0.032],[A.sh,A.E,0.04,0.035],[A.E,A.Wr,0.037,0.028]],psiU,null,()=>{
      const dx=w.x-e.x,dy=w.y-e.y,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,rr=0.03*S;
      c.strokeStyle=rgba(rimC,0.5);c.lineWidth=Math.max(1.4,S*0.0045);c.beginPath();c.moveTo(w.x-dx/l*rr*0.3+nx*rr,w.y-dy/l*rr*0.3+ny*rr);c.lineTo(w.x-dx/l*rr*0.3-nx*rr,w.y-dy/l*rr*0.3-ny*rr);c.stroke();
      c.beginPath();c.ellipse((w.x+h.x)/2,(w.y+h.y)/2,0.022*S,0.032*S,Math.atan2(h.y-w.y,h.x-w.x)-Math.PI/2,0,TAU);
      c.fillStyle=mix(skin,'#000000',0.35);c.fill();c.fillStyle=lat(w.x-0.03*S,w.x+0.03*S);c.fill();});
    parts.push(arm);}
  // 躯干（收腰）；穿外套时一直连到下摆，一个整体形状
  {const lv=[[0.878,0.04,0.038,0.004,0],[0.864,0.054,0.044,0.004,0],[0.85,0.08,0.05,0.004,0],[0.834,0.108,0.056,0.004,0],[0.812,0.13,0.062,0.004,0],[0.765,0.126,0.07,0.008,0],[0.715,0.118,0.074,0.012,0],[0.65,0.1,0.062,0.006,0],[0.6,0.096,0.056,0.0,0],[0.55,0.104,0.062,-0.006,0.3],[0.5,0.1,0.062,-0.008,0.5]];
    if(o.coat){const sw=(J.lleg.K[2]+J.rleg.K[2])*0.5;
      lv.pop();lv.push([0.5,0.108,0.066,-0.01,0.6],[0.42,0.122,0.076,-0.014-0.04*sw,0.8],[0.34,0.138,0.088,-0.022-0.09*sw,1],[0.3,0.142,0.092,-0.026-0.1*sw,1]);}
    const L=[],R=[];
    for(const [y,wx,dz,zc,bl] of lv){const psi=lerp(psiU,psiL,bl);const cs=Math.abs(Math.cos(psi)),sn=Math.abs(Math.sin(psi));
      const ctr=pj(up([0,y,zc]),psi);const hw=(cs*wx+sn*dz)*S;L.push([ctr.x-hw,ctr.y]);R.push([ctr.x+hw,ctr.y]);}
    if(o.coat){const lb=L[L.length-1],rb=R[R.length-1];L.push([(lb[0]+rb[0])/2,lb[1]+0.014*S]);}
    const pts=L.concat(R.reverse());
    const xs=pts.map(p=>p[0]);const x0=Math.min(...xs),x1=Math.max(...xs);
    const tcol=o.coat?mix(fill[0],fill[1],0.5):null;
    parts.push({d:0,draw(){c.beginPath();smoothClosed(c,pts);finish(x0,x1,tcol);
      // 衬衫 V 领 + 翻领亮边（只在正面朝向时）
      const fa=Math.cos(psiU);if(fa>0.12){const nk=pj(up([0,0.846,0.03]),psiU),ch=pj(up([0,0.715,0.07]),psiU);
        c.fillStyle=mix(shirt,'#000000',0.35+0.3*(1-fa));c.globalAlpha=clamp(fa*1.5,0,1);
        c.beginPath();c.moveTo(nk.x-0.034*S*fa,nk.y);c.lineTo(nk.x+0.034*S*fa,nk.y);c.lineTo(ch.x,ch.y);c.closePath();c.fill();
        c.strokeStyle=rgba(rimC,0.38);c.lineWidth=Math.max(1.2,S*0.004);
        for(const sd of[-1,1]){const sh=pj(up([sd*0.05,0.838,0.03]),psiU),lp=pj(up([sd*0.012,0.69,0.07]),psiU);c.beginPath();c.moveTo(sh.x,sh.y);c.quadraticCurveTo(lerp(sh.x,lp.x,0.2)+sd*0.01*S,lerp(sh.y,lp.y,0.6),lp.x,lp.y);c.stroke();}
        if(o.coat){const a1=pj(up([0,0.69,0.07]),psiU),a2=pj(up([0,0.32,0.04]),psiL);c.strokeStyle='rgba(0,0,0,0.5)';c.lineWidth=lw*1.5;c.beginPath();c.moveTo(a1.x,a1.y);c.lineTo(a2.x,a2.y);c.stroke();}
        c.globalAlpha=1;}
      else{const a=pj(up([0,0.846,0]),psiU),b=pj(up([0,0.826,0]),psiU);c.strokeStyle=rgba(rimC,0.3);c.lineWidth=Math.max(1.2,S*0.004);c.beginPath();c.moveTo(a.x-0.04*S,a.y);c.lineTo(b.x+0.07*S*rs,b.y+0.01*S);c.stroke();}

      // 很淡的衣褶明暗：前襟一条、腰部一条
      {const f0=pj(up([0,0.7,0.07]),psiU),f1=pj(up([0,o.coat?0.34:0.52,0.05]),psiL);
       const wl=pj(up([-0.1,0.62,0.05]),psiU),wr=pj(up([0.1,0.62,0.05]),psiU);
       c.save();c.lineCap='round';
       c.strokeStyle='rgba(0,0,0,0.16)';c.lineWidth=S*0.014;c.beginPath();c.moveTo(f0.x+0.012*S*rs,f0.y);c.lineTo(f1.x+0.012*S*rs,f1.y);c.stroke();
       c.strokeStyle='rgba(0,0,0,0.14)';c.lineWidth=S*0.01;c.beginPath();c.moveTo(wl.x,wl.y);c.quadraticCurveTo((wl.x+wr.x)/2,wl.y+0.016*S,wr.x,wr.y);c.stroke();
       c.strokeStyle=rgba(rimC,0.07);c.lineWidth=S*0.006;c.beginPath();c.moveTo(wl.x,wl.y-0.012*S);c.quadraticCurveTo((wl.x+wr.x)/2,wl.y+0.004*S,wr.x,wr.y-0.012*S);c.stroke();c.restore();}
    }});
  }
  // 颈（在躯干后面，被衣领 / 斜方肌盖住根部）
  {const a=pj(neckB,psiU),b=pj(neckT,psiH);parts.push({d:-0.005,draw(){c.beginPath();capsulePath(c,a.x,a.y,0.036*S,b.x,b.y,0.032*S);finish(a.x-0.04*S,a.x+0.04*S,mix(skin,'#000000',0.35));}});}
  // 长发（在身后）
  const hc=pj(headC,psiH),hrx=0.06*S,hry=0.07*S,cH=Math.cos(psiH),sH=Math.sin(psiH);
  if(hairType==='long'){const front=cH>-0.25;const bk=pj(up([0,0.72,-0.04]),psiU);
    parts.push({d:front?-0.3:0.3,draw(){c.beginPath();c.moveTo(hc.x-hrx*1.0,hc.y-hry*0.2);c.bezierCurveTo(hc.x-hrx*1.5,hc.y+hry*3,hc.x-hrx*1.1,bk.y+0.05*S,hc.x-hrx*0.5-sH*hrx*0.4,bk.y+0.07*S);
      c.lineTo(hc.x+hrx*0.5-sH*hrx*0.4,bk.y+0.07*S);c.bezierCurveTo(hc.x+hrx*1.1,bk.y+0.05*S,hc.x+hrx*1.5,hc.y+hry*3,hc.x+hrx*1.0,hc.y-hry*0.2);c.closePath();
      softShadow();c.fillStyle=hairC;c.fill();}});}
  // 头：蛋形、有后脑勺和下颌，短发有发际线和体积，耳朵，无五官
  parts.push({d:0.05,draw(){
    c.save();c.translate(hc.x,hc.y);c.rotate(P.headTilt);
    c.beginPath();headShape(c,hrx,hry,sH,cH);
    const skinC=mix(skin,'#000000',0.12);c.fillStyle=skinC;c.fill();
    c.save();c.clip();
    // 鼻梁与下颌明暗
    const fa=Math.max(0,cH);if(fa>0){const nose=Math.abs(sH)*clamp(cH+0.35,0,1);
      const jg=c.createLinearGradient(0,hry*0.1,0,hry);jg.addColorStop(0,'rgba(0,0,0,0)');jg.addColorStop(1,`rgba(0,0,0,${0.3*fa})`);c.fillStyle=jg;c.fillRect(-hrx*1.3,0,hrx*2.6,hry);
      if(Math.abs(sH)<0.5){c.fillStyle=`rgba(0,0,0,${0.14*fa})`;c.fillRect(-hrx*0.1,-hry*0.1,hrx*0.2,hry*0.5);}}
    c.restore();
    const d=sH>=0?1:-1;
    // 鼻梁突起（侧面 / 四分之三）
    if(cH>-0.2){const nose=Math.abs(sH)*clamp(cH+0.35,0,1);if(nose>0.08){c.beginPath();c.moveTo(d*hrx*0.8*(1+0.12*Math.abs(sH))-d*hrx*0.08*Math.abs(sH),-hry*0.12);c.lineTo(d*hrx*(0.8+0.3*nose),hry*0.2);c.lineTo(d*hrx*0.8,hry*0.28);c.closePath();c.fillStyle=skinC;c.fill();}}
    // 头发：带体积（略大于头骨），发际线，鬓角
    if(hairType!=='none'){const k=(1-cH)/2;
      c.save();c.beginPath();c.rect(-hrx*2.5,-hry*2.5,hrx*5,hry*2.5+hry*0.62);c.clip();
      c.beginPath();c.ellipse(-sH*0.55*hrx,lerp(-1.3*hry,-0.02*hry,Math.pow(k,0.8)),hrx*lerp(1.16,1.13,k),hry*lerp(1.22,1.14,k),0,0,TAU);
      c.fillStyle=hairC;c.fill();
      if(cH>0.25){for(const sd of[-1,1]){c.beginPath();c.moveTo(sd*hrx*0.8,-hry*0.5);c.lineTo(sd*hrx*1.02,-hry*0.5);c.lineTo(sd*hrx*0.98,hry*0.12);c.lineTo(sd*hrx*0.86,hry*0.02);c.closePath();c.globalAlpha=clamp(cH*1.5,0,1);c.fill();c.globalAlpha=1;}}
      c.restore();}
    // 耳朵
    {const ec=mix(skin,'#000000',0.25);
     if(Math.abs(sH)>0.3){c.beginPath();c.ellipse(-d*0.1*hrx*Math.abs(sH)-d*0.04*hrx,hry*0.06,hrx*0.15,hry*0.23,0,0,TAU);c.fillStyle=ec;c.fill();}
     if(cH>0.3||cH<-0.3){const ea=clamp((Math.abs(cH)-0.3)*2,0,1);c.globalAlpha=ea;for(const sd of[-1,1]){c.beginPath();c.ellipse(sd*hrx*0.98,hry*0.08,hrx*0.1,hry*0.2,0,0,TAU);c.fillStyle=ec;c.fill();}c.globalAlpha=1;}}
    // 帽子
    if(o.hat){c.beginPath();c.ellipse(0,-hry*0.55,hrx*1.7,hry*0.2,0,0,TAU);c.fillStyle=mix(fill[0],'#000000',0.35);c.fill();
      c.beginPath();c.moveTo(-hrx*1.02,-hry*0.5);c.bezierCurveTo(-hrx*1.1,-hry*1.5,hrx*1.1,-hry*1.5,hrx*1.02,-hry*0.5);c.closePath();c.fillStyle=mix(fill[0],'#000000',0.2);c.fill();}
    c.restore();}});
  parts.sort((a,b)=>a.d-b.d);
  for(const p of parts)p.draw();
  // 统一明暗：整个人当一个剪影，只盖一层很淡的横向 + 竖向明暗（受光侧稍亮、背光侧稍暗、脚下稍暗），不按部位分段
  if(!o.flat){const xs=[];for(const n of ['l','r']){const L=J[n+'leg'],A=J[n+'arm'];for(const pt of [L.K,L.A,L.toe,A.E,A.Wr,A.Hd])xs.push(pj(pt,psiU).x);}
    const gx0=Math.min(...xs,ox-0.16*S)-0.04*S,gx1=Math.max(...xs,ox+0.16*S)+0.04*S;
    c.save();c.globalCompositeOperation='source-atop';
    const g=c.createLinearGradient(rs>0?gx1:gx0,0,rs>0?gx0:gx1,0);g.addColorStop(0,rgba(rimC,0.13));g.addColorStop(0.3,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,0.4)');c.fillStyle=g;c.fillRect(0,0,W,Hc);
    const v=c.createLinearGradient(0,oy-(1.02+shift)*S,0,oy-shift*S);v.addColorStop(0,'rgba(255,255,255,0.05)');v.addColorStop(0.5,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,0.14)');c.fillStyle=v;c.fillRect(0,0,W,Hc);
    c.restore();}
  // ---- 逆光边 / 补光 ----
  const sil=(col,dx,dy,alpha,shrink)=>{const mc=getCanvas('rc',W,Hc),m=mc.getContext('2d');m.setTransform(1,0,0,1,0,0);m.globalCompositeOperation='source-over';m.clearRect(0,0,W,Hc);
    m.drawImage(fc,0,0);m.globalCompositeOperation='source-in';m.fillStyle=col;m.fillRect(0,0,W,Hc);
    m.globalCompositeOperation='destination-out';m.drawImage(fc,dx,dy);m.globalCompositeOperation='source-over';
    c.save();c.globalAlpha=alpha;c.drawImage(mc,0,0);c.restore();};
  const dEdge=Math.max(2,S*0.009);
  const warmNeeded=!!o.warm;
  if(warmNeeded&&!o.flat)sil(o.warm,rs*dEdge*1.6,0,0.2);
  if(o.flat){}else if(o.rimMix!=null){const m=o.rimMix*facing; // -1..1：光源在左(-1)还是右(+1)；0 = 正背光，两边都有边
    const aR=clamp(0.5+m,0,1),aL=clamp(0.5-m,0,1);
    if(aR>0.02)sil(rimC,-dEdge*0.9,dEdge*0.2,aR);if(aL>0.02)sil(rimC,dEdge*0.9,dEdge*0.2,aL);}
  else sil(rimC,-rs*dEdge*0.9,dEdge*0.2,1);
  // ---- 贴到主画布 ----
  const X=o.x||0,Y=o.y||0;
  ctx.save();ctx.translate(X,Y);ctx.scale(facing,1);
  if(o.reflect){const rc2=getCanvas('rc',W,Hc),m=rc2.getContext('2d');m.setTransform(1,0,0,1,0,0);m.globalCompositeOperation='source-over';m.clearRect(0,0,W,Hc);
    m.setTransform(1,0,0,-1,0,2*oy);m.drawImage(fc,0,0);m.setTransform(1,0,0,1,0,0);m.globalCompositeOperation='destination-in';
    const g=m.createLinearGradient(0,oy,0,oy+S*0.55);g.addColorStop(0,`rgba(0,0,0,${o.reflect})`);g.addColorStop(1,'rgba(0,0,0,0)');m.fillStyle=g;m.fillRect(0,oy,W,S*0.6);
    ctx.drawImage(rc2,0,oy,W,S*0.6,-ox,0,W,S*0.6);}
  ctx.drawImage(fc,0,0,W,oy+S*0.06,-ox,-oy,W,oy+S*0.06);
  ctx.restore();
};
window.FIG=FIG;
})();
