/* Zoomies scenery: textured floors, walls and furniture in depth order, then light, then everything that glows.
   Same way of drawing as Friendly Fireball. Scene.draw(game, dt, view) paints one frame. */
const Scene=(()=>{
const TAU=Math.PI*2,D=Art.D,K=Art.K,T=16,cl=(v,a,b)=>v<a?a:v>b?b:v;
let S=null,VW=1,VH=1,LT=[],EM=[],cx=0,cy=0;
const LM=document.createElement('canvas'),lm=LM.getContext('2d');
const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
/* ---------- small helpers ---------- */
const R3=v=>Math.round(v*D)/D;
const put=(s,x,y,z=1,g=S)=>g.drawImage(s.c,s.x,s.y,s.w,s.h,R3(x-s.l*z),R3(y-s.t*z),s.w/D*z,s.h/D*z);
const shadow=(x,y,r,a=.3)=>{S.fillStyle=`rgba(28,12,34,${a})`;S.beginPath();S.ellipse(x+r*.3,y+r*.1,r*1.15,r*.6,.1,0,TAU);S.fill()};
const light=(x,y,r,c)=>LT.push([x,y,r,c]);
const glow=(x,y,r,c)=>{const q=S.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'#0000');S.globalCompositeOperation='lighter';S.fillStyle=q;S.fillRect(x-r,y-r,r*2,r*2);S.globalCompositeOperation='source-over'};
const dot=(x,y,r,c)=>{S.fillStyle=c;S.beginPath();S.arc(x,y,r,0,TAU);S.fill()};
const ring=(x,y,r,c,w,a=0,b=TAU)=>{S.strokeStyle=c;S.lineWidth=w;S.beginPath();S.arc(x,y,r,a,b);S.stroke()};
const words=(s,x,y,c,px=9)=>{S.font=`700 ${px}px "Pixelify Sans",monospace`;S.textAlign='center';S.lineJoin='round';S.strokeStyle='#2a1630';S.lineWidth=3;S.strokeText(s,x,y);S.fillStyle=c;S.fillText(s,x,y)};
/* ---------- floor textures. Each is a 128 by 128 patch that repeats ---------- */
const H2=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const PN=(x,y,p,s,px=p)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b),q=(m,n)=>H2(((m%px)+px)%px+s*57,((n%p)+p)%p+s*131);return(q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v};
const boards=(X,Y,c,ro,len)=>{const row=Y/ro|0,off=(H2(row,9)*len)|0,x=(X+off)%128,b=x/len|0,u=x%len,v=Y%ro,k=H2(row*7+b,3),e=Math.min(v,ro-v);let t=.86+k*.24+(PN(X*.0625,Y*2,128,1,8)-.5)*.2+(Math.abs(PN(X*.0625+(k*8|0),Y*.5,64,2,8)-.5)<.05?-.09:0);if(v<.45)t*=.6;else if(v<1)t*=1.1;if(u<.45)t*=.66;if(u<2.6&&u>1.6&&(Math.abs(v-1.8)<.5||Math.abs(v-ro+1.8)<.5))t*=.7;return[c[0]*t,c[1]*t,c[2]*t]};
const tiles=(X,Y,sz,c0,c1,gr,gl)=>{const a=X/sz|0,b=Y/sz|0,u=X%sz,v=Y%sz,e=Math.min(u,v,sz-u,sz-v);if(e<.55)return gr;const c=(a+b)&1?c0:c1;let t=.95+H2(a,b+40)*.08+(PN(X*.125,Y*.125,16,3)-.5)*.1;if(Math.min(u,v)<1.2)t*=1.07;if(Math.min(sz-u,sz-v)<1.2)t*=.9;const s=u+v*.9;if(gl&&s>sz*.42&&s<sz*.56)t*=1.05;return[c[0]*t,c[1]*t,c[2]*t]};
const rug=(X,Y,c,d)=>{const n=PN(X*.0625,Y*.0625,8,4)*.06+PN(X*.5,Y*.5,64,5)*.16+H2(X*3|0,Y*3|0)*.14;return c.map(v=>v*(.8+n)+(d||0))};
const C=h=>Art.rgb(h);
const PAINT={
 living:(x,y)=>boards(x,y,C('#d79a5a'),8,64),hall:(x,y)=>boards(x,y,C('#c78650'),8,64),office:(x,y)=>boards(x,y,C('#a9714a'),8,64),dining:(x,y)=>boards(x,y,C('#b86f4c'),8,64),deck:(x,y)=>boards(x,y,C('#b98458'),8,128),
 bath:(x,y)=>tiles(x,y,8,C('#ffffff'),C('#a5dcdb'),C('#7fb4b6'),1),kitchen:(x,y)=>tiles(x,y,16,C('#fff6e4'),C('#a3cfc0'),C('#a9b49c'),1),sun:(x,y)=>tiles(x,y,32,C('#e2c9a4'),C('#d6b78e'),C('#a98d6c'),0),
 bed:(x,y)=>rug(x,y,C('#eeb8a0'),0),play:(x,y)=>{const a=x%32-16,b=y%32-16,q=Math.hypot(a,b);return rug(x,y,q<3.4?C('#ffe08a'):q<4?C('#7a63b4'):C('#a690dc'),0)},
 garage:(x,y)=>{const n=PN(x*.0625,y*.0625,8,6)*.2+PN(x*.25,y*.25,32,7)*.1+H2(x*3|0,y*3|0)*.06,u=x%64,v=y%64;let t=.78+n;if(u<.5||v<.5)t*=.62;if(Math.abs(PN(x*.09375,y*.09375,12,8)-.5)<.008&&PN(x*.03125,y*.03125,4,12)>.68)t*=.72;return[176*t,170*t,178*t]},
 yard:(x,y)=>{const n=PN(x*.0625,y*.0625,8,9)*.5+PN(x*.1875,y*.1875,24,10)*.3+PN(x*.5,y*.5,64,11)*.2,m=(x/32|0)&1?1.05:.965,h=H2(x*3|0,y*3|0),q=[[74,140,62],[88,158,68],[104,176,76],[122,192,86]][cl((n*1.5-.25)*4+(h-.5)*.8,0,3)|0];return q.map(v=>v*m)}};
PAINT.side=PAINT.yard;
const patches={};
function patch(k){if(patches[k])return patches[k];const N=128*D,c=make(N,N),x=c.getContext('2d'),im=x.createImageData(N,N),d=im.data,f=PAINT[k];for(let j=0;j<N;j++)for(let i=0;i<N;i++){const q=f(i/D,j/D),o=(j*N+i)*4;d[o]=q[0];d[o+1]=q[1];d[o+2]=q[2];d[o+3]=255}x.putImageData(im,0,0);
 if(k=='yard'||k=='side'){const g=Art.rng(77);for(let i=0;i<1500;i++){const X=g()*126+1,Y=g()*122+4,h=4+g()*6|0,z=g();x.fillStyle=z<.4?'#4c8f41':z<.8?'#8fd069':'#a9e07c';for(let m=0;m<2;m++)x.fillRect(X*D+m*3|0,Y*D-h+m*2|0,1.6,h)}}return patches[k]=c}
/* ---------- floor in 64 by 64 pieces, painted as you reach them ---------- */
const TS=64;
function piece(g,px,py){const c=make(TS*D,TS*D),x=c.getContext('2d');x.scale(D,D);x.translate(-px*TS,-py*TS);const X0=px*4,Y0=py*4,W=96,at=(i,j)=>i<0||j<0||i>=W||j>=64?0:g.floor[j*W+i],name=(i,j)=>g.mat[j*W+i];
 for(let j=0;j<4;j++)for(let i=0;i<4;i++){const tx=X0+i,ty=Y0+j;if(!name(tx,ty))continue;const p=patch(name(tx,ty));x.drawImage(p,(tx%8)*T*D,(ty%8)*T*D,T*D,T*D,tx*T,ty*T,T,T)}
 const r=Art.rng(px*91+py*57+9);
 for(const q of g.rug)if(q[0]<X0+5&&q[1]<Y0+5&&q[0]+q[2]>X0-1&&q[1]+q[3]>Y0-1)rugOn(x,q);
 /* flowers and clover */
 for(let i=0;i<46;i++){const X=px*TS+r()*TS,Y=py*TS+r()*TS,z=r(),tx=X/T|0,ty=Y/T|0;if(at(tx,ty)!=='grass'||g.rug.some(q=>tx>=q[0]-1&&ty>=q[1]-1&&tx<=q[0]+q[2]&&ty<=q[1]+q[3]))continue;if(z<.1){const col=['#ffffff','#ffd84a','#ff9fc0','#b9a5ff'][r()*4|0];x.fillStyle='#2f6a3344';x.beginPath();x.ellipse(X+.6,Y+1.6,2.2,1,0,0,TAU);x.fill();for(let k=0;k<5;k++){x.fillStyle=col;x.beginPath();x.arc(X+Math.cos(k*1.26)*1.2,Y+Math.sin(k*1.26)*1.1,.85,0,TAU);x.fill()}x.fillStyle='#ffb02e';x.beginPath();x.arc(X,Y,.8,0,TAU);x.fill()}else if(z<.3){x.fillStyle='#5aa84b';for(let k=0;k<3;k++){x.beginPath();x.arc(X+Math.cos(k*2.1)*1.1,Y+Math.sin(k*2.1),1.05,0,TAU);x.fill()}}else if(z<.42){x.strokeStyle='#a5e07a';x.lineWidth=.5;for(let k=-2;k<3;k++){x.beginPath();x.moveTo(X+k*.4,Y);x.quadraticCurveTo(X+k*.8,Y-2.4,X+k*1.6,Y-3.6);x.stroke()}}}
 /* soft shade next to walls, and the shadow each piece of furniture throws */
 for(let j=-1;j<5;j++)for(let i=-1;i<5;i++){const tx=X0+i,ty=Y0+j;if(!at(tx,ty))continue;const X=tx*T,Y=ty*T,sh=(a,b,e,f,w,h)=>{const q=x.createLinearGradient(a,b,e,f);q.addColorStop(0,'rgba(40,16,48,.42)');q.addColorStop(1,'rgba(40,16,48,0)');x.fillStyle=q;x.fillRect(X,Y,w,h)};if(!at(tx,ty-1))sh(0,Y,0,Y+11,T,11);if(!at(tx-1,ty))sh(X,0,X+9,0,9,T);if(!at(tx+1,ty)){const q=x.createLinearGradient(X+T,0,X+T-4,0);q.addColorStop(0,'rgba(40,16,48,.25)');q.addColorStop(1,'rgba(40,16,48,0)');x.fillStyle=q;x.fillRect(X+T-4,Y,4,T)}}
 for(const f of g.furn){const X=f.x*T,Y=f.y*T,w=f.w*T,h=f.h*T;if(X>px*TS+90||Y>py*TS+90||X+w<px*TS-30||Y+h<py*TS-30)continue;x.fillStyle='rgba(34,14,42,.11)';if(f.k=='tree'){for(let i=0;i<4;i++){x.beginPath();x.ellipse(X+26,Y+24,34-i*3.4,24-i*2.6,.2,0,TAU);x.fill()}}else for(let i=0;i<4;i++){const e=3-i*1.6;x.beginPath();x.roundRect(X+3-e,Y+5-e,w+3+e*2,h-1+e*2,5);x.fill()}}
 return c}
function rugOn(x,q){const X=q[0]*T,Y=q[1]*T,W=q[2]*T,H=q[3]*T,k=q[4];
 if(k=='deck'){x.fillStyle='rgba(34,14,42,.3)';x.fillRect(X+3,Y+4,W,H+1);const p=patch('deck');for(let j=0;j<H;j+=128)for(let i=0;i<W;i+=128){const w=Math.min(128,W-i),h=Math.min(128,H-j);x.drawImage(p,0,0,w*D,h*D,X+i,Y+j,w,h)}x.fillStyle='#7d5233';x.fillRect(X,Y+H-1,W,4);x.fillStyle='#d9a572';x.fillRect(X,Y+H-1,W,.8);return}
 if(k=='pool'){x.fillStyle='rgba(34,14,42,.3)';x.beginPath();x.roundRect(X+4,Y+5,W,H,16);x.fill();for(const[e,c]of[[0,'#c9342a'],[1,'#ff6a54'],[3,'#ee4a3a'],[6,'#b52c26'],[7,'#3f9fc6'],[9,'#59c0e2']]){x.fillStyle=c;x.beginPath();x.roundRect(X+e,Y+e,W-e*2,H-e*2-(e<6?0:0),16-e);x.fill()}for(let i=0;i<10;i++){x.fillStyle=['#ffd84a','#ffffff'][i%2];x.beginPath();x.arc(X+10+i*(W-20)/9,Y+3.2,1.5,0,TAU);x.arc(X+10+i*(W-20)/9,Y+H-3.2,1.5,0,TAU);x.fill()}return}
 if(k=='mud'){blob(x,X+W/2,Y+H/2,W/2,H/2,3,['#5a3a22','#74502f','#8a6238']);return}
 /* woven rug with a border, pattern and fringe */
 const a=q[5],b=q[6];x.fillStyle='rgba(34,14,42,.24)';x.beginPath();x.roundRect(X+1.5,Y+2.5,W,H,2);x.fill();x.strokeStyle=b;x.lineWidth=.8;for(let j=1;j<H;j+=2){for(const[e,s]of[[X,-1],[X+W,1]]){x.beginPath();x.moveTo(e,Y+j);x.lineTo(e+s*3.4,Y+j+Math.sin(j)*.8);x.stroke()}}x.fillStyle=a;x.fillRect(X,Y,W,H);x.strokeStyle=b;x.lineWidth=1.4;x.strokeRect(X+4,Y+4,W-8,H-8);x.lineWidth=.6;x.strokeRect(X+7,Y+7,W-14,H-14);
 for(let i=15;i<W-10;i+=14)for(let j=15,n=0;j<H-10;j+=14,n++){const u=X+i,v=Y+j;x.fillStyle=(i/14+n|0)%2?b:'#ffffff66';x.beginPath();x.moveTo(u,v-3.4);x.lineTo(u+3.4,v);x.lineTo(u,v+3.4);x.lineTo(u-3.4,v);x.fill();x.fillStyle=a;x.beginPath();x.arc(u,v,1.1,0,TAU);x.fill()}
 x.fillStyle='#2a103018';for(let j=0;j<H;j+=1.4)x.fillRect(X,Y+j,W,.5);x.fillStyle='#ffffff12';for(let i=0;i<W;i+=1.7)x.fillRect(X+i,Y,.6,H)}
/* uneven puddle shape, darker at the rim */
function blob(x,X,Y,a,b,n,cs){cs.forEach((c,k)=>{x.fillStyle=c;x.beginPath();for(let i=0;i<=40;i++){const t=i/40*TAU,r=(1-k*.13)*(.9+Math.sin(t*3+n)*.06+Math.sin(t*5+n*2.3)*.05);x.lineTo(X+Math.cos(t)*a*r-k*.6,Y+Math.sin(t)*b*r-k*.7)}x.fill()})}
const pools={};function pool(k,n){const id=k+n;if(pools[id])return pools[id];const c=make(40*D,34*D),x=c.getContext('2d');x.scale(D,D);if(k=='mud'){blob(x,20,17,16.5,13,n,['#4a2e1a','#66442a','#7f5835','#94693f']);x.fillStyle='#c79a66aa';x.beginPath();x.ellipse(14,11,4,1.3,-.3,0,TAU);x.fill();for(let i=0;i<5;i++){x.fillStyle='#4a2e1a';x.beginPath();x.arc(20+Math.cos(i*2+n)*8,17+Math.sin(i*2+n)*6,1,0,TAU);x.fill()}}else{x.globalAlpha=.86;blob(x,20,17,16.5,13,n,['#3f93bb','#5cb8da','#86d3ec']);x.globalAlpha=1;x.fillStyle='#ffffffcc';x.beginPath();x.ellipse(13.4,10.6,4.4,1.3,-.35,0,TAU);x.fill();x.beginPath();x.arc(24,22,1,0,TAU);x.fill()}return pools[id]=c}
/* ---------- getting a level ready: what stands where ---------- */
const ROOMLIGHT={stand:[-2,-22,58,'#ffcf86'],desk:[14,-30,52,'#a9e2ff'],tv:[0,-10,96,'#8fd2ff'],fire:[0,8,110,'#ffab5a'],grill:[0,-20,54,'#ff9a50']};
function ready(g,P){if(g.scene)return;const W=96,V=g.floor,ok=(x,y)=>x>=0&&y>=0&&x<W&&y<64&&!!V[y*W+x],night=g.L.w==='night',names=Object.keys(P.ROOMS);
 g.mat=Array(W*64);const room=(x,y)=>{for(const n of g.L.rooms){const q=P.ROOMS[n].r;if(x>=q[0]&&y>=q[1]&&x<q[0]+q[2]&&y<q[1]+q[3])return n}return null};
 for(let y=0;y<64;y++)for(let x=0;x<W;x++)if(ok(x,y))g.mat[y*W+x]=room(x,y)||(V[y*W+x]=='grass'?'yard':V[y*W+x]=='tile'?'kitchen':'hall');
 g.furn=P.FURN.filter(f=>ok(f[1],f[2])).map((f,i)=>({k:f[0],x:f[1],y:f[2],w:f[3],h:f[4],v:i%3}));
 const shut=new Set;for(const s of g.closed)for(let y=s[3];y<s[3]+s[5];y++)for(let x=s[2];x<s[2]+s[4];x++)shut.add(y*W+x);
 const isWall=(x,y)=>{if(ok(x,y))return false;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)if(ok(x+i,y+j))return true;return false},rows=[];g.beams=[];
 for(let y=0;y<64;y++)for(let x=0;x<W;x++){if(!isWall(x,y))continue;const X=x*T+8,Y=(y+1)*T,put1=f=>rows.push({y:Y,x:X,f});
  if(y>38){const F=(a,b)=>b>38&&isWall(a,b);g.mat[y*W+x]='yard';const l=F(x-1,y),r=F(x+1,y),u=F(x,y-1),d=F(x,y+1);put1(()=>Art.fence(l,r,u,d));continue}
  const under=ok(x,y+1)?room(x,y+1)||(y==38?'yard':'hall'):y==38?'yard':null,tall=y<38&&![1,2,3].some(j=>ok(x,y-j)||ok(x-1,y-j)||ok(x+1,y-j))&&under;let deco=0;
  if(shut.has(y*W+x)&&under)deco=4;else if(tall&&under!='garage'){const m=x%7,free=j=>ok(x+j,y+1)&&!shut.has(y*W+x+j);if(m==2&&free(1))deco=1;else if(m==3&&free(-1))deco=2;else if(m==5)deco=3}
  if(deco==1)g.beams.push([X+8,Y]);put1(()=>Art.wall(under||'hall',!!tall,deco,night,x+y))}
 g.walls=rows;g.pieces=new Map;g.night=night;g.sunset=!night&&g.li%5>2;
 g.roomLights=[];for(const n of g.L.rooms){const q=P.ROOMS[n].r;if(n=='yard'||n=='side')continue;const w=q[2]*T,h=q[3]*T,nx=Math.max(1,Math.round(w/170)),ny=Math.max(1,Math.round(h/170));for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)g.roomLights.push([q[0]*T+w*(i+.5)/nx,q[1]*T+h*(j+.5)/ny,Math.max(w/nx,h/ny)*.95])}
 g.outside=g.L.rooms.filter(n=>n=='yard'||n=='side').map(n=>P.ROOMS[n].r.map(v=>v*T));g.prints=[];g.scene=true}
/* ---------- floor on screen ---------- */
function floors(g,fast){const x0=Math.max(0,Math.floor(cx/TS)),y0=Math.max(0,Math.floor(cy/TS)),x1=Math.min(23,Math.floor((cx+VW)/TS)),y1=Math.min(15,Math.floor((cy+VH)/TS));let made=0;const has=(i,j)=>{for(let b=0;b<4;b++)for(let a=0;a<4;a++)if(g.mat[(j*4+b)*96+i*4+a])return true;return false};
 const get=(i,j,must)=>{const k=j*24+i;let t=g.pieces.get(k);if(t===undefined&&(must||made<2)){t=has(i,j)?(made++,piece(g,i,j)):null;g.pieces.set(k,t);if(g.pieces.size>170)for(const[o,c]of g.pieces){const a=o%24,b=o/24|0;if(a<x0-2||a>x1+2||b<y0-2||b>y1+2){if(c)c.width=0;g.pieces.delete(o);break}}}return t};
 for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const t=get(i,j,true);if(t)S.drawImage(t,i*TS,j*TS,TS,TS)}
 if(!fast)for(let e=1;e<3&&!made;e++)for(let j=Math.max(0,y0-e);j<=Math.min(15,y1+e)&&!made;j++)for(let i=Math.max(0,x0-e);i<=Math.min(23,x1+e)&&!made;i++)if(!g.pieces.has(j*24+i))get(i,j)}
/* ---------- light ---------- */
function lighting(g){const w=Math.ceil(VW/2),h=Math.ceil(VH/2);if(LM.width!==w||LM.height!==h){LM.width=w;LM.height=h}lm.setTransform(.5,0,0,.5,-cx*.5,-cy*.5);lm.globalCompositeOperation='source-over';lm.fillStyle=g.night?'#33356c':g.sunset?'#b592a0':'#b9adc0';lm.fillRect(cx,cy,VW,VH);
 for(const q of g.outside){lm.fillStyle=g.night?'#34407c':g.sunset?'#f7c49a':'#f5efe2';lm.fillRect(q[0]-T,q[1]-T,q[2]+T*2,q[3]+T*2)}
 lm.globalCompositeOperation='lighter';const L=(x,y,r,c)=>{if(x+r<cx||y+r<cy||x-r>cx+VW||y-r>cy+VH)return;const k=lm.createRadialGradient(x,y,0,x,y,r);k.addColorStop(0,c);k.addColorStop(.5,c+'88');k.addColorStop(1,'#0000');lm.fillStyle=k;lm.fillRect(x-r,y-r,r*2,r*2)};
 if(!g.night)for(const q of g.roomLights)L(q[0],q[1],q[2],g.sunset?'#7a5a44':'#6d6350');
 for(const[x,y]of g.beams){lm.fillStyle=g.night?'#3d4f96':g.sunset?'#7d4a24':'#5a4c2a';for(let i=0;i<3;i++){lm.globalAlpha=.42;lm.beginPath();lm.moveTo(x-13+i,y);lm.lineTo(x+13-i,y);lm.lineTo(x+41-i*3,y+62-i*4);lm.lineTo(x+9+i*3,y+62-i*4);lm.fill()}lm.globalAlpha=1}
 for(const q of LT)L(...q);
 for(const o of g.night?g.own:[]){lm.save();lm.translate(o.x,o.y-4);lm.rotate(o.h);const k=lm.createRadialGradient(0,0,4,0,0,150);k.addColorStop(0,'#cdbb92');k.addColorStop(.6,'#a8986e88');k.addColorStop(1,'#0000');lm.fillStyle=k;lm.beginPath();lm.moveTo(0,0);lm.arc(0,0,150,-.42,.42);lm.fill();lm.restore()}
 lm.setTransform(1,0,0,1,0,0);S.save();S.globalCompositeOperation='multiply';S.imageSmoothingEnabled=true;S.drawImage(LM,cx,cy,LM.width*2,LM.height*2);S.restore()}
/* ---------- drifting bits: petals and butterflies outside, dust in the sunbeams inside ---------- */
function air(g,t,calm){if(calm)return;const out=(x,y)=>g.outside.some(q=>x>q[0]&&y>q[1]&&x<q[0]+q[2]&&y<q[1]+q[3]);for(let i=0;i<26;i++){const a=H2(i,3),b=H2(i+40,7),x=((a*700+t*(10+b*12)-cx)%(VW+20)+VW+20)%(VW+20)-10+cx,y=((b*900+t*(6+a*9)+Math.sin(t+i)*9-cy)%(VH+20)+VH+20)%(VH+20)-10+cy;if(!out(x,y)){if(!g.night&&i%2&&g.beams.some(q=>x>q[0]-14&&x<q[0]+46&&y>q[1]&&y<q[1]+64))glow(x,y,1.6,'#fff0c0aa');continue}if(g.night){const f=.5+.5*Math.sin(t*3+i*2);glow(x,y,5,`rgba(214,255,110,${f*.8})`);dot(x,y,.6,'#f4ffb0')}else if(i%6==0){const w=Math.abs(Math.sin(t*9+i))*2.2+.4,c=['#ffffff','#ffd84a','#8fd0ff'][i%3];S.fillStyle=c;S.beginPath();S.ellipse(x-w*.6,y,w,1.9,.4,0,TAU);S.ellipse(x+w*.6,y,w,1.9,-.4,0,TAU);S.fill();S.fillStyle='#2a1630';S.fillRect(x-.3,y-1.4,.6,2.8)}else{S.save();S.translate(x,y);S.rotate(t*1.6+i);S.fillStyle=['#ffc2d6cc','#d9f0a0cc','#ffffffbb'][i%3];S.beginPath();S.ellipse(0,0,1.7,.8,0,0,TAU);S.fill();S.restore()}}}
/* ---------- the dog and the people ---------- */
const pose=d=>d.stun>0?'sit':d.spin?'spin':d.skid?'skid':d.s>12?'run':'stand';
function drawDog(g,o){const d=g.dog,z=g.Z.k,p=pose(d),fast=d.s>g.L.max*.78,hop=p=='run'?Math.abs(Math.sin(d.run*Math.PI*.5))*1.6*z:0;const ph=(d.run*.25)%1;
 if(fast&&!o.calm)for(let i=2;i>0;i--){S.globalAlpha=.16*(3-i);put(Art.dog(o.size,o.coat,d.h,ph,p,false),d.x-d.vx*.03*i,d.y+3-d.vy*.03*i-hop);S.globalAlpha=1}
 put(Art.dog(o.size,o.coat,d.h,ph,p,g.muddy&&g.wet>.05),d.x,d.y+3-hop);
 if(g.held){const s=Art.thing('toy');put(s,d.x+Math.cos(d.h)*16*z,d.y+Math.sin(d.h)*16*z-6*z-hop,.8)}
 if(g.wet>0&&!g.muddy)for(let i=0;i<5;i++){const t=(g.time*1.6+i*.21)%1;if(i/5>g.wet)break;dot(d.x+Math.sin(i*9+(g.time*1.6+i*.21|0)*5)*9*z,d.y-9*z+t*11*z,.9*(1-t*.5),'#a9e4fa')}
 light(d.x,d.y-6,g.night?112:58,g.night?'#c9bfae':g.outside.some(q=>d.x>q[0]&&d.y>q[1]&&d.x<q[0]+q[2]&&d.y<q[1]+q[3])?'#1c1a16':'#5a5148')}
function drawMan(g,o,calm){const fl=o.st==='dive'||o.st==='down',act=o.st==='wind'||o.st==='toss'?1:o.st==='dive'?2:0,run=o.st==='run'&&Math.hypot(o.vx,o.vy)>8,up=o.st==='dive'?Math.sin(Math.min(1,o.t/.36)*Math.PI)*7:0;put(Art.man(o.i,o.h,run?(o.run*.5)%1:-1,act,fl,g.rage>1),o.x,o.y+3-up);
 const top=o.y-29;if(g.rage&&o.st!=='wind'&&!fl)EM.push(()=>{const n=Math.min(3,g.rage);for(let i=0;i<n;i++){const t=calm?.4:(g.time*1.2+i/n)%1;S.globalAlpha=1-t;for(const e of[-1,1])dot(o.x+e*(7+t*7),top+4-t*9,1.6+t*2.6,i%2?'#ffffff':'#ff9a7a')}S.globalAlpha=1});
 if(o.st==='wind')EM.push(()=>{const k=calm?0:Math.sin(g.time*40)*.6;words('!',o.x+k,top+1,'#ff5a3c',20)});if(o.st==='lure')EM.push(()=>words('?',o.x,top+2,'#ffe08a',13));if(o.st==='down')EM.push(()=>{for(let i=0;i<3;i++){const a=g.time*6+i*2.1;star(o.x+Math.cos(o.h)*12+Math.cos(a)*9,o.y+Math.sin(o.h)*12-12+Math.sin(a)*3.4,2.2,'#ffe45c')}})}
const star=(x,y,r,c)=>{S.fillStyle=c;S.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-1.57,q=i%2?r*.45:r;S.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}S.fill()};
const paw=(x,y,a,c)=>{S.save();S.translate(x,y);S.rotate(a+1.57);S.fillStyle=c;S.beginPath();S.ellipse(0,.8,1.5,1.2,0,0,TAU);for(const[u,v]of[[-1.5,-.9],[0,-1.6],[1.5,-.9]]){S.moveTo(u+.6,v);S.arc(u,v,.62,0,TAU)}S.fill();S.restore()};
/* ---------- one frame of the game ---------- */
function draw(g,dt,o){S=o.ctx;VW=o.VW;VH=o.VH;cx=R3(o.cx);cy=R3(o.cy);LT=[];EM=[];const d=g.dog,t=g.time,calm=o.calm,vis=(x,y,m=50)=>x>cx-m&&y>cy-m&&x<cx+VW+m&&y<cy+VH+m;
 const Q=D*(o.q||1);S.setTransform(Q,0,0,Q,0,0);S.imageSmoothingEnabled=Q<D;S.fillStyle=g.night?'#0d0a1e':'#2a1630';S.fillRect(0,0,VW,VH);S.save();S.translate(-cx,-cy);floors(g,o.fast);
 /* water that moves, tracks and skid marks */
 for(const q of g.rug)if(q[4]=='pool'&&vis(q[0]*T+48,q[1]*T+32,90)){const X=q[0]*T,Y=q[1]*T,W=q[2]*T,H=q[3]*T;S.save();S.beginPath();S.roundRect(X+9,Y+9,W-18,H-18,8);S.clip();S.strokeStyle='#c4f0fccc';S.lineWidth=1;for(let i=0;i<7;i++){S.beginPath();for(let u=0;u<=W;u+=6)S.lineTo(X+u,Y+6+i*9+Math.sin(u*.11+t*1.6+i*1.9)*2.2);S.stroke()}S.restore();put(Art.thing('duck'),X+W*.62+Math.sin(t*.8)*5,Y+H*.5+Math.cos(t*.6)*3)}
 if(g.wet>.05&&d.s>25&&(d.run|0)!==g.lastPaw){g.lastPaw=d.run|0;const e=(d.run|0)%2?1:-1;g.prints.push([d.x-Math.sin(d.h)*3.4*e*g.Z.k,d.y+Math.cos(d.h)*3.4*e*g.Z.k,d.h,7,g.muddy]);if(g.prints.length>90)g.prints.shift()}
 for(const p of g.prints){p[3]-=dt;if(p[3]<=0)continue;S.globalAlpha=Math.min(.75,p[3]/4);paw(p[0],p[1],p[2],p[4]?'#6a4529':'#5fb4d6');S.globalAlpha=1}
 for(const p of g.marks){S.globalAlpha=Math.min(.34,p[2]*.17);dot(p[0],p[1],1.3,'#4a2430')}S.globalAlpha=1;
 const Z=[];
 for(const c of g.cl){if(!vis(c.x,c.y))continue;if(c.h==='slick'){const m=c.k==='mudhole';S.drawImage(pool(m?'mud':'water',(c.x+c.y|0)%3),c.x-20,c.y-17,40,34);if(!m&&!calm){const k=(t*.5+c.x*.1)%1;S.globalAlpha=.5*(1-k);S.strokeStyle='#fff';S.lineWidth=.6;S.beginPath();S.ellipse(c.x+2,c.y+1,k*9,k*6,0,0,TAU);S.stroke();S.globalAlpha=1}continue}
  if(c===g.toy){if(g.held)continue;const q=c;EM.push(()=>{glow(q.x,q.y-3,19,'#ff9cc877');for(let i=0;i<3;i++){const a=t*1.6+i*2.1;star(q.x+Math.cos(a)*12,q.y-3+Math.sin(a)*8,1.5+Math.sin(t*5+i)*.6,'#fff0f6')}})}
  if(c.h!=='deco')shadow(c.x,c.y+2,c.r*.95,.26);const k=c.k==='ball'?((c.x+c.y)/4|0)%8:0,q=c.sq>0&&!calm?1+Math.sin(c.sq*9)*.16*c.sq:1,sp=Art.thing(c.k,k),up=c.h==='toy'||c.h==='light'?Math.min(9,Math.hypot(c.vx,c.vy)*.05)*Math.abs(Math.sin(t*9)):0;if(c.k==='lamp')light(c.x,c.y-14,60,'#ffcf86');
  Z.push({y:c.h==='deco'?c.y-20:c.y+c.r*.5,d:()=>{if(q===1)put(sp,c.x,c.y+3-up);else S.drawImage(sp.c,sp.x,sp.y,sp.w,sp.h,c.x-sp.l*q,c.y+3-sp.t/q,sp.w/D*q,sp.h/D/q)}})}
 for(const f of g.furn){const X=(f.x+f.w/2)*T,Y=(f.y+f.h)*T;if(X+f.w*8+40<cx||X-f.w*8-40>cx+VW||Y<cy-10||Y-f.h*T-70>cy+VH)continue;const L=ROOMLIGHT[f.k];if(L){const j=f.k==='fire'||f.k==='grill'?1+Math.sin(t*13+f.x)*.06+Math.sin(t*7.3)*.05:f.k==='tv'?.94+Math.sin(t*5)*.05:1;light(X+L[0],Y+L[1],L[2]*j*(g.night?1.25:1),L[3])}
  if(f.k==='tree'){const x=X,y=Y-6,near=(e)=>Math.abs(e.x-x)<34&&e.y<y+4&&e.y>y-66,hid=near(d)||g.own.some(near);Z.push({y:Y-2,d:()=>{S.globalAlpha=hid?.42:1;const s=Art.tree(f.v),w=calm?0:Math.sin(t*.9+f.x)*.012;S.save();S.translate(x,y);S.transform(1,0,-w,1,0,0);S.drawImage(s.c,s.x,s.y,s.w,s.h,-s.l,-s.t,s.w/D,s.h/D);S.restore();S.globalAlpha=1}});continue}
  Z.push({y:Y-1,d:()=>put(Art.furn(f.k,f.w,f.h),X,Y)});
  if(f.k==='fire')EM.push(()=>flame(X,Y-4,t,1.2));if(f.k==='fountain')EM.push(()=>{for(let i=0;i<22;i++){const k=(t*.9+i/22)%1,a=i*2.4,r=k*15;dot(X+Math.cos(a)*r,Y-32-24+Math.sin(a)*r*.7-Math.sin(k*3.1)*16+k*22,1.1-k*.4,'#d9f6ff')}});if(f.k==='grill'&&!calm)EM.push(()=>{for(let i=0;i<4;i++){const k=(t*.3+i/4)%1;S.globalAlpha=.22*(1-k);dot(X+Math.sin(k*6+i)*4,Y-32-k*30,3+k*7,'#e9e2ee')}S.globalAlpha=1})}
 for(const w of g.walls)if(w.x>cx-12&&w.x<cx+VW+12&&w.y>cy-4&&w.y<cy+VH+44)Z.push({y:w.y,d:()=>put(w.f(),w.x,w.y)});
 for(const q of g.doors)if(q.c>0){const v=q.h>q.w,X=q.x,Y=q.y;Z.push({y:v?Y+q.h:Y+q.h-2,d:()=>{S.save();S.beginPath();S.rect(X-1,Y-14,q.w+2,q.h+16);S.clip();if(v){const l=q.h/2,s=Art.panel(true,l);put(s,X+8,Y+l-(1-q.c)*l);put(s,X+8,Y+q.h+(1-q.c)*l)}else{const l=q.w/2,s=Art.panel(false,l);put(s,X+l/2-(1-q.c)*l,Y+15);put(s,X+q.w-l/2+(1-q.c)*l,Y+15)}S.restore()}})}
 for(const q of g.treats){const x=q.fx+(q.x-q.fx)*q.fly,y=q.fy+(q.y-q.fy)*q.fly,z=Math.sin(q.fly*Math.PI)*26;shadow(x,y+2,5,.24);Z.push({y:y+4,d:()=>put(Art.thing('treat'),x,y+2-z)});light(x,y,40,'#8a6a2c');if(q.fly>=1)EM.push(()=>{glow(x,y-2,17,'#ffd45e88');ring(x,y,11+Math.sin(t*6)*1.4,'#ffe9a0aa',1)})}
 /* spin spot: a glowing circle on the floor that fills as you spin */
 if(g.spot){const s=g.spot,R=24,w=calm?0:t*1.3;S.fillStyle='rgba(42,22,48,.26)';S.beginPath();S.arc(s.x,s.y,R+2,0,TAU);S.fill();for(let k=0;k<3;k++){S.strokeStyle='#dcf03f';S.lineWidth=2.6;S.lineCap='round';S.beginPath();for(let i=0;i<=16;i++){const a=w+k*2.094+i*.13,r=5+i*.92;S.lineTo(s.x+Math.cos(a)*r,s.y+Math.sin(a)*r)}S.stroke()}S.lineCap='butt';ring(s.x,s.y,R,'#2a1630',5);ring(s.x,s.y,R,'#fff3dc',2.4);light(s.x,s.y,56,'#4c4a30');EM.push(()=>{glow(s.x,s.y,32,'#dcf03f44');if(s.p>0){ring(s.x,s.y,R,'#dcf03f',4,-1.57,-1.57+TAU*Math.min(1,s.p));glow(s.x,s.y,40,'#dcf03f55')}for(let i=0;i<4;i++){const a=w*1.2+i*1.57;glow(s.x+Math.cos(a)*R,s.y+Math.sin(a)*R,5,'#ffffffcc')}})}
 for(const q of g.own){const f=q.st==='dive'||q.st==='down';shadow(q.x,q.y+3,f?15:11,.32);Z.push({y:q.y+4,d:()=>drawMan(g,q,calm)});if(g.night)light(q.x,q.y-8,34,'#b9a880')}
 shadow(d.x-Math.cos(d.h)*2,d.y+3,13*g.Z.k,.34);Z.push({y:d.y+4,d:()=>drawDog(g,o)});
 Z.sort((a,b)=>a.y-b.y);for(const q of Z)q.d();lighting(g);for(const f of EM)f();
 if(d.spin&&d.sv>=1&&d.aim!==null)for(let i=0;i<5;i++){const l=28+i*8,x=d.x+Math.cos(d.aim)*l,y=d.y+Math.sin(d.aim)*l;S.save();S.translate(x,y);S.rotate(d.aim);S.globalAlpha=1-i*.13;for(const[w,c]of[[5,'#2a1630'],[2.6,'#dcf03f']]){S.strokeStyle=c;S.lineWidth=w;S.lineJoin='round';S.beginPath();S.moveTo(-2.4,-4);S.lineTo(2,0);S.lineTo(-2.4,4);S.stroke()}S.restore()}
 if(d.spin&&!calm){S.lineCap='round';for(let i=0;i<4;i++){const a=t*(7+i)+i*1.6;ring(d.x,d.y-3,(15+i*2.4)*g.Z.k,`rgba(255,255,255,${.3+d.sv*.3})`,1.2,a,a+.9)}S.lineCap='butt'}
 if(d.stun>0)for(let i=0;i<4;i++){const a=t*7+i*1.57;star(d.x+Math.cos(d.h)*8+Math.cos(a)*11,d.y+Math.sin(d.h)*8-19*g.Z.k+Math.sin(a)*4,2.7,i%2?'#ffffff':'#ffe45c')}
 if(d.s>g.L.max*.78&&!calm&&!d.spin){const a=Math.atan2(d.vy,d.vx);S.lineCap='round';for(let i=0;i<6;i++){const l=20+Math.random()*16,e=(i-2.5)*5.4,n=9+Math.random()*13,x=d.x-Math.cos(a)*l-Math.sin(a)*e,y=d.y-5-Math.sin(a)*l+Math.cos(a)*e;S.strokeStyle=`rgba(255,250,235,${.25+Math.random()*.4})`;S.lineWidth=1.1;S.beginPath();S.moveTo(x,y);S.lineTo(x-Math.cos(a)*n,y-Math.sin(a)*n);S.stroke()}S.lineCap='butt'}
 particles(g);air(g,t,calm);for(const p of g.pop){S.globalAlpha=p.t<.25?p.t*4:1;const k=Math.min(1,(1-p.t)*7);words(p.s,p.x,p.y-8,'#e6f94a',8+5*k)}S.globalAlpha=1;S.restore();
 const v=S.createRadialGradient(VW/2,VH/2,Math.min(VW,VH)*.45,VW/2,VH/2,Math.max(VW,VH)*.72);v.addColorStop(0,'#0000');v.addColorStop(1,g.night?'#05031488':'#2a103040');S.fillStyle=v;S.fillRect(0,0,VW,VH)}
const DUST=new Set(['#fff3dc','#e8d2ab']),WATER=new Set(['#8fd4ea','#58b7d8','#fff']);
function particles(g){for(const p of g.parts){const a=Math.min(1,p.t*3);if(DUST.has(p.c)){S.globalAlpha=a*.5;dot(p.x,p.y-3-(.6-p.t)*8,p.r*(2.4-p.t*1.6),p.c)}else if(WATER.has(p.c)){S.globalAlpha=a;dot(p.x,p.y-4+(.5-p.t)*8,p.r*.62,p.c==='#fff'?'#ffffff':'#9fe2fa')}else if(p.c==='#dcf03f'){S.globalAlpha=a;star(p.x,p.y-5,p.r*1.25,'#f4ff7a')}else{S.globalAlpha=a;S.save();S.translate(p.x,p.y-4);S.rotate(p.t*14+p.r*5);S.fillStyle=p.c;S.fillRect(-p.r*.6,-p.r*.4,p.r*1.2,p.r*.8);S.restore()}}S.globalAlpha=1}
const FC=['#c23a1c','#ff7a2c','#ffb83c','#fff0a8'];
function flame(x,y,t,k){S.globalCompositeOperation='lighter';for(let i=0;i<4;i++){const e=1-i*.23,h=(11+Math.sin(t*11+i)*2.4)*k*e,w=7*k*e,b=Math.sin(t*8+i*1.4)*2;S.globalAlpha=.7;S.fillStyle=FC[i];S.beginPath();S.moveTo(x-w,y);S.quadraticCurveTo(x-w,y-h*.5,x+b,y-h);S.quadraticCurveTo(x+w,y-h*.5,x+w,y);S.fill()}S.globalAlpha=1;S.globalCompositeOperation='source-over'}
/* ---------- small pictures at the edge of the screen for things out of view ---------- */
function edge(x,y,k,i,ang){S.save();S.translate(x,y);S.fillStyle='#2a1630';S.beginPath();S.arc(0,0,11,0,TAU);S.fill();S.save();S.rotate(ang);S.beginPath();S.moveTo(16,0);S.lineTo(8,-7);S.lineTo(8,7);S.fill();S.restore();S.fillStyle=k==='man'?'#ff6a54':k==='toy'?'#fff0f6':'#dcf03f';S.beginPath();S.arc(0,0,9.4,0,TAU);S.fill();S.beginPath();S.arc(0,0,9.4,0,TAU);S.clip();if(k==='man'){const s=Art.man(i,1.57,-1,0);put(s,0,[17,18,15,13][i],.95)}else if(k==='toy')put(Art.thing('toy'),0,3,.9);else{S.strokeStyle='#2a1630';S.lineWidth=2;S.beginPath();for(let j=0;j<=24;j++)S.lineTo(Math.cos(j*.36)*j*.26,Math.sin(j*.36)*j*.26);S.stroke()}S.restore()}
/* ---------- the big moving picture on the title screen ---------- */
const HERO={};const hero=(k,f)=>HERO[k]||(HERO[k]=f());
function title(ctx,t,o){S=ctx;VW=240;VH=130;cx=cy=0;LT=[];EM=[];const calm=o.calm,sh=calm?40:t*150,bz=.42,W=v=>((v%1000)+1000)%1000;S.setTransform(D,0,0,D,0,0);S.imageSmoothingEnabled=false;
 const back=hero('wall',()=>{const c=make(320*D,80*D),x=c.getContext('2d');x.scale(D,D);x.fillStyle='#ef9f74';x.fillRect(0,0,320,80);for(let i=0;i<20;i++){x.fillStyle=i%2?'#f7ae84':'#eb9669';x.fillRect(i*16,0,16,64);for(let j=0;j<5;j++){x.fillStyle='#ffd9a888';x.beginPath();x.moveTo(i*16+8,j*14+3);x.lineTo(i*16+11,j*14+8);x.lineTo(i*16+8,j*14+13);x.lineTo(i*16+5,j*14+8);x.fill()}}x.fillStyle='#fff6e6';x.fillRect(0,64,320,16);x.fillStyle='#e8d3b4';for(let i=0;i<10;i++){x.fillRect(i*32+3,67,26,.8);x.fillRect(i*32+3,67,.8,9)}x.fillStyle='#d9bf9a';x.fillRect(0,78.6,320,1.4);x.fillStyle='#ffffff';x.fillRect(0,63.4,320,1.4);
  for(const X of[28,188]){x.fillStyle='#00000022';x.fillRect(X+2,8,84,50);x.fillStyle='#fffaf0';x.fillRect(X,5,84,50);const s=x.createLinearGradient(0,8,0,52);s.addColorStop(0,'#6fc6ee');s.addColorStop(1,'#d3f1fb');x.fillStyle=s;x.fillRect(X+4,9,76,42);x.fillStyle='#fff6b8';x.beginPath();x.arc(X+62,18,5,0,TAU);x.fill();x.fillStyle='#ffffffee';for(const[a,b,q]of[[22,20,5],[28,17,6],[35,20,5],[50,28,4],[55,26,4.6]]){x.beginPath();x.arc(X+a,b,q,0,TAU);x.fill()}x.save();x.beginPath();x.rect(X+4,9,76,42);x.clip();x.fillStyle='#7cc45f';x.beginPath();x.ellipse(X+24,54,34,14,0,0,TAU);x.fill();x.fillStyle='#5dab4c';x.beginPath();x.ellipse(X+66,55,26,12,0,0,TAU);x.fill();x.restore();x.fillStyle='#ef9f74';x.fillRect(X-1,51,86,6);x.fillStyle='#fffaf0';x.fillRect(X,51,84,4);x.fillRect(X+40.4,8,3,44);x.fillRect(X+4,28,76,2);for(const m of[0,1]){const a=m?X+70:X-6;for(let i=0;i<6;i++){x.fillStyle=i%2?'#e2503c':'#f4705a';x.fillRect(a+i*3.4,3,3.6,52)}}x.fillStyle='#b8763f';x.fillRect(X-10,1.6,104,2.2)}
  x.fillStyle='#c9933c';x.fillRect(132,12,36,30);x.fillStyle='#ffe9c8';x.fillRect(134.4,14.4,31.2,25.2);const pd=Art.bake(()=>Art.pup(Art.coats()[1],{k:.8,hd:1.2,sn:.9},.7,0,'stand'),20,26,20,14);x.imageSmoothingEnabled=false;x.drawImage(pd.c,pd.x,pd.y,pd.w,pd.h,130,8,pd.w/D,pd.h/D);x.fillStyle='#ef9f74';x.fillRect(125,8,7,40);return c});
 const bx=(sh*bz)%320;for(let i=-1;i<2;i++)S.drawImage(back,i*320-bx+(i<0?0:0),-6,320,80);
 /* floor in perspective: nearer boards are wider and pass faster */
 const p=patch('living'),fy=74;for(let j=0;j<7;j++){const h=5+j*1.5,y=fy+j*5+j*(j-1)*.75,sp=(sh*(bz+j*.12))%128;for(let i=-1;i<4;i++)S.drawImage(p,0,(j*8%128)*D,128*D,8*D,i*128*(.62+j*.09)-sp*(.62+j*.09),y,128*(.62+j*.09)+.4,h+.4)}
 const rx=300-W(sh*.9)*.9;S.fillStyle='#b8443c';S.beginPath();S.ellipse(rx+80,104,120,17,0,0,TAU);S.fill();S.strokeStyle='#f0c06a';S.lineWidth=2;S.beginPath();S.ellipse(rx+80,104,110,14,0,0,TAU);S.stroke();S.fillStyle='rgba(40,16,48,.25)';S.fillRect(0,fy,240,3);
 const fx=(k,off,w,h,z)=>{const x=320-W(sh*.55+off)*.8;if(x>-120&&x<360)put(Art.furn(k,w,h),x,fy+8,z)};fx('dresser',0,4,2,1);fx('stand',260,2,2,1);fx('plant',420,2,2,1.1);fx('shelf',620,6,2,1);fx('tv',860,6,2,1);
 const F=calm?1:(t*2.3*8|0)%8,G=calm?2:(t*1.7*8|0)%8,man=(i,x,y,k,f)=>{shadow(x,y,20*k,.3);const s=hero('m'+i+f,()=>{const o=Art.PEOPLE[i],q={...o,s:o.s*2.1,mad:1};return Art.bake(()=>Art.biped(q,.12,.12,f/8,0,0),q.s*15,q.s*22+4,q.s*15,q.s*9)});put(s,x,y-Math.abs(Math.sin(f/8*TAU))*2,k)};
 man(1,18,100,.86,(G+4)%8);man(0,48,114,1,G);
 const Zs=Art.sizes()[o.size],zz={...Zs,k:2.15*[.84,1,1.12][o.size]},ds=hero('d'+o.size+o.coat+F,()=>Art.bake(()=>Art.pup(Art.coats()[o.coat],zz,.1,F/8,'run'),27*zz.k,24*zz.k,27*zz.k,9*zz.k)),X=150,Y=117,hop=calm?3:Math.abs(Math.sin(t*2.3*Math.PI))*6;shadow(X-4,Y+1,30-hop,.36);put(ds,X,Y-hop);
 for(let i=0;i<9;i++){const k=(t*2.2+i/9)%1;S.globalAlpha=.55*(1-k);dot(X-44-k*46,Y-k*13-(i%3)*2,3+k*6,'#fff0da')}S.globalAlpha=1;
 const b=calm?.5:Math.abs(Math.sin(t*3.6)),bs=hero('ball'+(t*9|0)%8,()=>Art.thing('ball',(t*9|0)%8));shadow(224,119,9-b*3,.26);put(bs,224,116-b*40,2);
 light(120,50,230,'#6a5a48');light(X,Y-20,90,'#4a4238');S.save();S.globalCompositeOperation='multiply';const q=S.createLinearGradient(0,0,0,130);q.addColorStop(0,'#fff6ea');q.addColorStop(1,'#e9c9c6');S.fillStyle=q;S.fillRect(0,0,240,130);S.restore();S.globalCompositeOperation='lighter';S.fillStyle='#ffdf9a16';for(const X0 of[40,200]){const x=X0-bx+(X0-bx<-120?320:0);S.beginPath();S.moveTo(x,20);S.lineTo(x+66,20);S.lineTo(x+128,130);S.lineTo(x+44,130);S.fill()}S.globalCompositeOperation='source-over'}
/* bake things ahead of time while the menu is up, a little each frame */
let jobs=[];function plan(list){jobs=list}function work(ms){const a=performance.now();while(jobs.length&&performance.now()-a<ms)jobs.shift()()}
return{draw,ready,title,edge,plan,work,patch,use:(c,w,h)=>{S=c;VW=w;VH=h},put}})();
