(function(){'use strict';
function decode(s){if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(s).buffer;const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer}
const cs=a=>Math.cos(a*Math.PI/180),sn=a=>Math.sin(a*Math.PI/180);
const X=a=>[1,0,0,0,cs(a),sn(a),0,-sn(a),cs(a)],Z=a=>[cs(a),sn(a),0,-sn(a),cs(a),0,0,0,1];
function mul(a,b){const m=[];for(let c=0;c<9;c+=3)for(let j=0;j<3;j++)m.push(a[j]*b[c]+a[3+j]*b[c+1]+a[6+j]*b[c+2]);return m}
function fit(m,p,D){D=D||7;let ex=0,ey=0,ext=1;for(let pass=0;pass<4;pass++){let l=9,b=9,h=-9,u=-9;
 for(let k=0;k<p.length;k+=3){const x=p[k],y=p[k+1],z=p[k+2],d=D-m[2]*x-m[5]*y-m[8]*z,a=(x*m[0]+y*m[3]+z*m[6]-ex)/d,v=(x*m[1]+y*m[4]+z*m[7]-ey)/d;l=Math.min(l,a);h=Math.max(h,a);b=Math.min(b,v);u=Math.max(u,v)}
 ex+=(h+l)*D/2;ey+=(u+b)*D/2;ext=Math.max(-l,h,-b,u)}return [ex,ey,ext]}
// b1183: 돌릴 때 크기가 바뀌지 않게 — 크기(ext)는 모양의 처음 포즈(R0)에서 한 번만 재고, 중심은 바운딩 박스 가운데를 돌려서 씀
const FC=new Map();
function fit2(m,p,R0,D){let f=FC.get(p);if(!f){const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let k=0;k<p.length;k+=3)for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],p[k+j]);hi[j]=Math.max(hi[j],p[k+j])}
 const c=lo.map((v,j)=>(v+hi[j])/2);f={c,e:fit(R0||m,p,D)[2]};FC.set(p,f)}
 const c=f.c;return [m[0]*c[0]+m[3]*c[1]+m[6]*c[2],m[1]*c[0]+m[4]*c[1]+m[7]*c[2],f.e]}
function prog(g,vs,fs){const P=g.createProgram();for(const [k,sc] of [[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,fs]]){const sh=g.createShader(k);g.shaderSource(sh,sc);g.compileShader(sh);if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh));g.attachShader(P,sh)}
 g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))throw Error(g.getProgramInfoLog(P));return P}
function vaos(g,geom){const ab=g.getParameter(g.ARRAY_BUFFER_BINDING);const r=geom.map(m=>{const v=g.createVertexArray();g.bindVertexArray(v);for(const [t,b] of [[g.ARRAY_BUFFER,m.v],[g.ELEMENT_ARRAY_BUFFER,m.i]]){g.bindBuffer(t,g.createBuffer());g.bufferData(t,b,g.STATIC_DRAW)}for(let k=0;k<3;k++){g.enableVertexAttribArray(k);g.vertexAttribPointer(k,k===2?4:3,g.FLOAT,false,40,12*k)}return v});g.bindVertexArray(null);g.bindBuffer(g.ARRAY_BUFFER,ab);return r}
function vaos2(g,geom){const ab=g.getParameter(g.ARRAY_BUFFER_BINDING);const r=geom.map(m=>{const v=g.createVertexArray();g.bindVertexArray(v);for(const [t,b] of [[g.ARRAY_BUFFER,m.v],[g.ELEMENT_ARRAY_BUFFER,m.i]]){g.bindBuffer(t,g.createBuffer());g.bufferData(t,b,g.STATIC_DRAW)}for(let k=0;k<2;k++){g.enableVertexAttribArray(k);g.vertexAttribPointer(k,3,g.FLOAT,false,24,12*k)}return v});g.bindVertexArray(null);g.bindBuffer(g.ARRAY_BUFFER,ab);return r}
/* b1242: 모듈마다 자기 텍스처를 기억했다가 그릴 때 다시 묶음 — 전엔 나중에 불러온 모듈 텍스처가 4·5번 자리를 덮어써서 앞 모듈이 남의 조명·결을 썼음 */
const TX=[];function tex(g,unit,w,h,f,ifmt,type,data,mip,wrapT){g.activeTexture(g.TEXTURE0+unit);const T=g.createTexture();TX.push([unit,T]);g.bindTexture(g.TEXTURE_2D,T);g.texImage2D(g.TEXTURE_2D,0,ifmt,w,h,0,f,type,data);if(mip){g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR)}else{g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST)}if(wrapT)g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.activeTexture(g.TEXTURE0)}
function begin(g,P,vao){const s={p:g.getParameter(g.CURRENT_PROGRAM),c:g.isEnabled(g.CULL_FACE)};g.useProgram(P);for(const [u,T] of TX){g.activeTexture(g.TEXTURE0+u);g.bindTexture(g.TEXTURE_2D,T)}g.activeTexture(g.TEXTURE0);g.bindVertexArray(vao);g.enable(g.CULL_FACE);g.enable(g.DEPTH_TEST);return s}
/* 카우스틱용(b1316): 면 방정식을 반지름 1쯤으로 줄여서 넘김 */
const CQ=new Map();function cau(geo,m,p,ex,ey,D,zoom,sg,hz){let q=CQ.get(p);if(!q){let r=0;for(let k=0;k<p.length;k+=3)r=Math.max(r,Math.hypot(p[k],p[k+1],p[k+2]));const s=1.05/r,c=Array.from(m.c);for(let k=3;k<c.length;k+=4)c[k]*=s;q={s,c};CQ.set(p,q)}const s=q.s;return {geo,cuts:q.c,np:m.n,ex:ex*s,ey:ey*s,dist:D*s,zoom,abs:sg.map(v=>v/s),hz}}
/* 메시 → 볼록한 면 방정식(b1318). fib = 0: 넓고 평평한 면만 모음 / n: 둥근 것은 사방 n방향에서 닿는 면으로 어림 */
const HQ=new Map();function hull(m,fib,add){let r=HQ.get(m);if(r)return r;const v=m.v,N=v.length/10,p=new Float32Array(N*3);for(let k=0;k<N;k++)for(let j=0;j<3;j++)p[3*k+j]=v[10*k+j];const C=[];
 if(fib)for(let i=0;i<fib;i++){const y=1-2*(i+.5)/fib,q=Math.sqrt(1-y*y),a=i*2.399963;C.push([q*Math.cos(a),y,q*Math.sin(a)])}
 else{const S=[];let T=0;for(let k=0;k<m.i.length;k+=3){const P=j=>{const q=m.i[k+j]*3;return [p[q],p[q+1],p[q+2]]},a=P(0),b=P(1).map((q,j)=>q-a[j]),c=P(2).map((q,j)=>q-a[j]),n=[b[1]*c[2]-b[2]*c[1],b[2]*c[0]-b[0]*c[2],b[0]*c[1]-b[1]*c[0]],l=Math.hypot(...n);if(l<1e-10)continue;T+=l;const g=S.find(s=>(s.s[0]*n[0]+s.s[1]*n[1]+s.s[2]*n[2])/Math.hypot(...s.s)/l>.98);if(g){g.a+=l;for(let j=0;j<3;j++)g.s[j]+=n[j]}else S.push({s:n,a:l})}
  S.sort((a,b)=>b.a-a.a);for(const s of S.slice(0,40))if(s.a>T*.0015){const l=Math.hypot(...s.s);C.push(s.s.map(q=>q/l))}}
 if(add)C.push(...add);const c=[];for(const n of C){let w=-9;for(let k=0;k<p.length;k+=3)w=Math.max(w,p[k]*n[0]+p[k+1]*n[1]+p[k+2]*n[2]);c.push(...n,w)}r={c,n:C.length,p};HQ.set(m,r);return r}
function end(g,s){g.bindVertexArray(null);g.useProgram(s.p);if(!s.c)g.disable(g.CULL_FACE)}
/* 루페 크리스마스트리 모듈 (b1299, 과산 「+ 트리ㅋ?」): 전부 식으로 만든 결정 나무. 가지 = 초록 육각 결정, 장식 = 루페 보석, 별 = 다이아몬드, 선물 = 황철석 */
const vertex=`#version 300 es
layout(location=0) in vec3 pos;layout(location=1) in vec3 normal;layout(location=2) in vec4 attrs;
uniform mat3 model;uniform vec3 eye,off;uniform float zoom,scl;uniform vec2 asp;out vec3 P0;flat out vec3 N0;out vec4 at;
void main(){vec3 p=model*pos*scl+off-eye;P0=pos;N0=normal;at=attrs;gl_Position=vec4(p.xy*zoom*asp,-1.38*p.z-8.5,-p.z);}`;
const frag=`#version 300 es
precision highp float;in vec3 P0;flat in vec3 N0;in vec4 at;out vec4 color;uniform mat3 model;uniform vec3 eye,off,tint;uniform float scl,ang,preset,uvOn,wire,time;
float h1(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
vec3 rz(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(c*v.x-s*v.y,s*v.x+c*v.y,v.z);}
vec3 env(vec3 d){float a=radians(ang);vec3 L=normalize(vec3(cos(a),sin(a),.7)),L2=normalize(vec3(-L.x,.35,.5));
 vec3 c=mix(vec3(.035,.04,.06),vec3(.20,.24,.32),smoothstep(-.4,1.,d.y));c+=vec3(1.,.95,.86)*(smoothstep(.80,.90,dot(d,L))*2.6+smoothstep(.2,.9,dot(d,L))*.42);c+=vec3(.6,.75,1.)*smoothstep(.84,.93,dot(d,L2))*1.1;
 vec3 q=rz(d,-a*.3);c+=vec3(.9,.95,1.)*smoothstep(.94,.99,abs(sin(q.x*5.+q.z*3.)))*.35*smoothstep(-.2,.5,d.z);return c;}
/* 선물에서 나온 보석: 면 25개로 줄인 브릴리언트 속에서 빛을 여섯 번까지 튕김 */
vec4 pl(int i){if(i==0)return vec4(0.,1.,0.,.34);int j=(i-1)%8,k=(i-1)/8;float a=(float(j)+(k==1?0.:.5))*.7853982;vec3 q=k==0?vec3(.658,-.753,.648):k==1?vec3(.7475,-.6645,.756):vec3(.594,.8046,.606);return vec4(cos(a)*q.x,q.y,sin(a)*q.x,q.z);}
vec3 gemc(vec3 n,vec3 V){vec3 rf=env(reflect(-V,n));float nv=max(0.,dot(n,V)),fr=.10+.90*pow(max(0.,1.-nv),5.);vec3 rd=normalize(transpose(model)*refract(-V,n,1./2.1)),ro=P0*.985,sig=-log(clamp(tint,.012,.985))*.42,acc=vec3(0.),th=vec3(1.);
 for(int b=0;b<6;b++){float t=9.;vec3 nn=vec3(0.,1.,0.);for(int i=0;i<25;i++){vec4 q=pl(i);float dn=dot(rd,q.xyz);if(dn>1e-4){float s=(q.w-dot(ro,q.xyz))/dn;if(s<t){t=s;nn=q.xyz;}}}t=max(t,0.);ro+=rd*t;th*=exp(-sig*t);float ci=min(1.,dot(rd,nn)),k=1.-4.41*(1.-ci*ci);
  if(k>0.){float F=.13+.87*pow(max(0.,1.-sqrt(k)),5.);vec3 o=normalize(2.1*rd-(2.1*ci-sqrt(k))*nn),d=nn*.055*(1.+float(b));vec3 w=vec3(env(model*normalize(o-d)).r,env(model*o).g,env(model*normalize(o+d)).b);acc+=th*(1.-F)*w*1.45;th*=F;}rd=reflect(rd,nn);}
 acc+=th*mix(vec3(.10),tint,.5)*.5;/* 캄캄한 쪽만 비친 면이 구멍처럼 안 보이게 */acc=mix(acc,acc+tint*.20+.012,smoothstep(.30,.0,max(acc.r,max(acc.g,acc.b))));return acc*(1.-fr)+rf*fr*1.15+tint*.045;}
void main(){
 if(wire>1.5){color=vec4(.66,.92,.78,1.);return;}if(wire>.5){color=vec4(.03,.06,.05,1.);return;}
 vec3 N=normalize(N0),n=normalize(model*N),V=normalize(eye-model*P0*scl-off);if(dot(n,V)<0.)n=-n;float m=floor(at.x+.5);vec3 col=tint.x>=0.?tint:at.yzw;
 if(m<.5){if(preset<.5)col*=vec3(.8,.80,.66);if(preset>.5&&preset<1.5)col=mix(vec3(.50,.80,.98),vec3(.80,.94,1.),col.g);else if(preset>1.5)col=mix(vec3(.95,.38,.55),vec3(1.,.70,.80),col.g);}
 float nv=max(0.,dot(n,V)),fr=.05+.95*pow(1.-nv,5.),id=h1(floor(N*40.+at.yzw*17.));vec3 refl=env(reflect(-V,n)),c;
 float dep=m<.5?smoothstep(0.,.62,length(P0.xz)/max(.12,(1.05-P0.y)*.56)):1.;
 if(m<2.5){vec3 r1=refract(-V,n,1./1.62),bn=normalize(vec3(h1(N*31.+1.),h1(N*31.+5.),h1(N*31.+9.))-.5+N*-.4),b1=normalize(model*bn),r2=reflect(r1,b1);
  vec3 tr=env(r2)*1.5+env(-r1)*.35+.07;vec3 ab=m>1.5?vec3(.98,.99,1.):pow(col,vec3(m<.5?1.25:1.1));c=tr*ab*(m<.5?mix(.22,1.15,dep):1.45)+refl*fr*1.1+ab*.05;
  if(m>1.5){float s=h1(floor(N*23.));vec3 f=.5+.5*cos(6.283*(dot(r2,vec3(.7,.5,.9))+s+vec3(0.,.33,.67)));c=c*mix(vec3(1.),f*1.5,.32)+.18;}}
 else if(m<3.5){c=env(reflect(-V,n))*col*1.7+col*.36+pow(max(0.,dot(reflect(-V,n),normalize(vec3(cos(radians(ang)),sin(radians(ang)),.7)))),18.)*vec3(1.,.93,.7);}
 else if(m<4.5){float a=radians(ang);c=col*(.22+1.1*max(0.,dot(n,normalize(vec3(cos(a),sin(a),.8)))))+refl*fr*.7+refl*.09;}
 else {float a=radians(ang);float d=max(0.,dot(n,normalize(vec3(cos(a),sin(a),.8)))*.6+.4);c=mix(vec3(.30,.40,.62),vec3(.97,.98,1.),d);}
 float bl=0.;if(m>.5&&m<2.5){float ph=h1(col*9.3)*6.283;bl=.5+.5*sin(time*2.1+ph);}
 if(m>.5&&m<1.5)c+=col*(.14+.55*bl*bl);if(m>1.5&&m<2.5)c+=vec3(1.,.93,.72)*(.12+.22*bl);
 if(uvOn>.5){vec3 dk=c*vec3(.035,.03,.09)+vec3(.006,.004,.02);if(m>.5&&m<1.5)c=dk+col*(.55+1.25*bl)*(.45+.75*nv);else if(m>1.5&&m<2.5)c=dk+vec3(.35,.55,1.)*(.7+.6*bl)*(.5+.7*nv);else if(m>2.5&&m<3.5)c=dk+col*.10;else c=dk+(m<.5?col*vec3(.02,.05,.06)*dep:vec3(0.));}
 if(tint.x>=0.){c=gemc(n,V);if(uvOn>.5)c=c*vec3(.08,.06,.18)+tint*.6*(.4+.6*nv);}
 c=c/(1.+c*.22);color=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`;
const sb=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],ad=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nm=a=>{const l=Math.hypot(...a)||1;return a.map(q=>q/l)};
let sd=7;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
function build(){const O=[],E=[];const tri=(a,b,c,m,k)=>{const n=nm(cr(sb(b,a),sb(c,a)));for(const p of [a,b,c])O.push(...p,...n,m,...k)};
 const edge=(a,b)=>E.push(a,b);
 const cry=(p,d,len,r,m,k,sh=.62)=>{d=nm(d);const u=nm(cr(d,Math.abs(d[1])<.9?[0,1,0]:[1,0,0])),v=cr(d,u),R=(t,q)=>[0,1,2,3,4,5].map(i=>{const a=i*Math.PI/3;return ad(ad(ad(p,d,len*t),u,Math.cos(a)*q),v,Math.sin(a)*q)}),A=R(0,r*.72),B=R(sh,r),T=ad(p,d,len);
  for(let i=0;i<6;i++){const j=(i+1)%6;tri(A[i],A[j],B[j],m,k);tri(A[i],B[j],B[i],m,k);tri(B[i],B[j],T,m,k);edge(B[i],T);edge(A[i],B[i]);edge(B[i],B[j])}};
 const ball=(p,r,m,k,n)=>{const t=(1+Math.sqrt(5))/2;let V=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(nm),F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]].map(f=>f.map(i=>V[i]));
  for(let s=0;s<n;s++)F=F.flatMap(([a,b,c])=>{const x=nm(ad(a,b)),y=nm(ad(b,c)),z=nm(ad(c,a));return [[a,x,z],[b,y,x],[c,z,y],[x,y,z]]});for(const f of F)tri(...f.map(q=>ad(p,q,r)),m,k)};
 const box=(c,s,ry,m,k)=>{const co=Math.cos(ry),si=Math.sin(ry),P=(x,y,z)=>[c[0]+(x*co+z*si)*s[0],c[1]+y*s[1],c[2]+(-x*si+z*co)*s[2]],Q=[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1],[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1]].map(q=>P(...q));for(const [a,b,d,e] of [[0,1,2,3],[5,4,7,6],[1,5,6,2],[4,0,3,7],[3,2,6,7],[4,5,1,0]]){tri(Q[a],Q[b],Q[d],m,k);tri(Q[a],Q[d],Q[e],m,k);edge(Q[a],Q[b]);edge(Q[b],Q[d])}};
 /* 줄기 = 연수정, 속을 채우는 심 */cry([0,-1.18,0],[0,1,0],.75,.125,4,[.20,.115,.06],.9);cry([0,-.80,0],[0,1,0],1.72,.30,0,[.02,.20,.09],.05);
 /* 가지: 층마다 바깥 아래로 뻗은 육각 결정 */const TI=[[-.74,.80,24],[-.42,.68,21],[-.11,.55,18],[.18,.43,15],[.45,.31,12],[.69,.20,9]];
 TI.forEach(([y,R,n],t)=>{for(let row=0;row<2;row++)for(let i=0;i<n;i++){const a=(i+(t%2)*.5+row*.5)/n*Math.PI*2+(rn()-.5)*.10,L=R*(row?.80:1)*(.9+.2*rn()),dn=row?.10:-.34,g=.36+.42*rn();cry([Math.cos(a)*.07,y+.17+row*.085,Math.sin(a)*.07],[Math.cos(a),dn+(rn()-.5)*.12,Math.sin(a)],L,.050+.028*R,0,[.02+.05*rn(),g,.13+.17*rn()],.80)}});
 for(let i=0;i<7;i++){const a=i/7*6.283;cry([0,.80,0],[Math.cos(a)*.42,1,Math.sin(a)*.42],.24,.035,0,[.03,.55,.24],.6)}
 /* 장식 */const GM=[[.62,.02,.05],[.06,.18,.85],[1.,.58,.06],[.95,.05,.22],[.50,.16,.88],[.05,.68,.80],[1.,.30,.05]];let gi=0;
 TI.slice(0,5).forEach(([y,R,n],t)=>{const c=[11,10,8,6,5][t];for(let i=0;i<c;i++){const a=(i+t*.37)/c*6.283,q=R*1.0+.012;ball([Math.cos(a)*q,y+.17-R*.33-.018,Math.sin(a)*q],.060-.0045*t,1,GM[gi++%7],1)}});
 /* 금줄: 나선 */for(let i=0;i<150;i++){const t=i/149,y=-.66+1.42*t,R=(1-t)*.76+.155,a=t*6.283*5.2;ball([Math.cos(a)*R,y+.03*Math.sin(t*90),Math.sin(a)*R],.0165,3,[1.,.70,.24],0)}
 /* 별 = 다이아몬드 */const sc=[0,1.115,0],r1=.175,r2=.072,dz=.062,S=[];for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?r2:r1;S.push([sc[0]+Math.sin(a)*r,sc[1]+Math.cos(a)*r,0])}for(let i=0;i<10;i++){const a=S[i],b=S[(i+1)%10];tri([0,sc[1],dz],b,a,2,[1,1,1]);tri([0,sc[1],-dz],a,b,2,[1,1,1]);edge(a,b);edge(a,[0,sc[1],dz])}
 /* 선물 자리 (b1321: 몸통과 뚜껑이 따로 — 아래 gifts) */
 /* 눈 바닥 */const n=40,rg=(r,y)=>[...Array(n)].map((_,i)=>{const a=i/n*6.283,q=r*(1+.05*Math.sin(a*3+1)+.03*Math.sin(a*7));return [Math.cos(a)*q,y+.012*Math.sin(a*5+r*9),Math.sin(a)*q]}),RR=[rg(.88,-1.235),rg(.84,-1.18),rg(.62,-1.145),rg(.3,-1.115)],sn=[1,1,1];for(let k=0;k<3;k++)for(let i=0;i<n;i++){const j=(i+1)%n;tri(RR[k][j],RR[k][i],RR[k+1][i],5,sn);tri(RR[k][j],RR[k+1][i],RR[k+1][j],5,sn)}for(let i=0;i<n;i++){const j=(i+1)%n;tri(RR[3][j],RR[3][i],[0,-1.10,0],5,sn);tri(RR[0][i],RR[0][j],[0,-1.25,0],5,sn)}
 const take=()=>{const v=new Float32Array(O),N=v.length/10,ix=new Uint16Array(N);if(N>65535)throw Error('tree verts '+N);for(let i=0;i<N;i++)ix[i]=i;const lv=new Float32Array(E.length*10);E.forEach((p,i)=>lv.set([...p,0,1,0,0,0,0,0],i*10));const li=new Uint16Array(E.length);for(let i=0;i<li.length;i++)li[i]=i;O.length=0;E.length=0;return {v,i:ix,lv,li}};
 const T=take(),v=T.v,pts=[];for(let i=0;i<v.length/10;i+=5)pts.push(v[i*10],v[i*10+1],v[i*10+2]);
 /* 선물 (b1321, 과산 「선물 상자ㄱ」): 원점이 상자 바닥 가운데인 좌표로 만들고 그릴 때 자리를 줌. 뚜껑은 뒤쪽(나무 쪽) 모서리를 축으로 젖혀짐 → 뚜껑 좌표의 원점 = 그 모서리 */
 const G=[.86,.66,.30],Gi=[.42,.27,.09],bx=(c,h,m,k)=>{const q=[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1],[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1]].map(p=>p.map((t,j)=>c[j]+t*h[j]));for(const [a,b,d,e] of [[0,1,2,3],[5,4,7,6],[1,5,6,2],[4,0,3,7],[3,2,6,7],[4,5,1,0]]){tri(q[a],q[b],q[d],m,k);tri(q[a],q[d],q[e],m,k);edge(q[a],q[b]);edge(q[b],q[d])}};
 const gifts=[[.44,.36,.125,.4,GM[0]],[-.42,.42,.10,-.5,GM[1]],[-.12,.60,.078,.2,GM[4]],[.18,-.52,.11,.9,GM[5]]].map(([x,z,s,ry,k])=>{const w=s*.07,H=1.62*s;
  /* 몸통: 벽 네 장 + 바닥(열면 안에서 금빛) + 리본 */bx([0,H/2,s-w],[s,H/2,w],3,G);bx([0,H/2,-s+w],[s,H/2,w],3,G);bx([s-w,H/2,0],[w,H/2,s-2*w],3,G);bx([-s+w,H/2,0],[w,H/2,s-2*w],3,G);bx([0,w,0],[s-2*w,w,s-2*w],3,Gi);bx([0,H*.42,0],[s-2.2*w,.002,s-2.2*w],1,[1.,.72,.22]);
  for(const q of [1,-1]){bx([0,H/2,q*s*1.012],[s*.19,H/2,s*.02],1,k);bx([q*s*1.012,H/2,0],[s*.02,H/2,s*.19],1,k)}const B=take();
  const L=1.075*s,h=.19*s;bx([0,h,L],[L,h,L],3,G);bx([0,h,L],[s*.19,h*1.12,L*1.015],1,k);bx([0,h,L],[L*1.015,h*1.12,s*.19],1,k);
  /* 매듭과 고리 */ball([0,h*2+s*.13,L],s*.15,1,k,1);for(const q of [1,-1]){const A=[0,h*2+s*.08,L],P=[[q*s*.30,h*2+s*.40,L-s*.10],[q*s*.62,h*2+s*.30,L],[q*s*.50,h*2+s*.03,L+s*.08],[q*s*.30,h*2+s*.24,L+s*.16]];for(let i=0;i<4;i++)tri(A,P[i],P[(i+1)%4],1,k);tri(P[0],P[1],P[2],1,k);tri(P[0],P[2],P[3],1,k)}const D=take();
  /* 젖혀질 쪽: 네 면 중 나무 쪽 */const di=Math.hypot(x,z);let best=0,bd=9;for(let q=0;q<4;q++){const a=ry+q*Math.PI/2,nx=Math.sin(a),nz=Math.cos(a),t=-(nx*x+nz*z)/di;if(-t<bd){bd=-t;best=a}}
  return {x,z,s,H,L,ry:best+Math.PI,k,B,D}});
 /* 튀어나오는 보석: 라운드 브릴리언트 (색은 tint) */{const c1=[1,1,1],T8=[...Array(8)].map((_,i)=>{const a=(i+.5)*Math.PI/4;return [Math.cos(a)*.56,.34,Math.sin(a)*.56]}),S=[...Array(8)].map((_,i)=>{const a=i*Math.PI/4;return [Math.cos(a)*.80,.17,Math.sin(a)*.80]}),W=y=>[...Array(16)].map((_,i)=>{const a=i*Math.PI/8;return [Math.cos(a),y,Math.sin(a)]}),U=W(.03),D=W(-.03),Pv=[...Array(8)].map((_,i)=>{const a=(i+.5)*Math.PI/4;return [Math.cos(a)*.42,-.50,Math.sin(a)*.42]}),C=[0,-.86,0];
  const t2=(a,b,c)=>{const n=cr(sb(b,a),sb(c,a)),q=[a[0]+b[0]+c[0],a[1]+b[1]+c[1],a[2]+b[2]+c[2]];n[0]*q[0]+n[1]*q[1]+n[2]*q[2]<0?tri(a,c,b,1,c1):tri(a,b,c,1,c1);edge(a,b);edge(b,c)};
  for(let i=0;i<8;i++){const j=(i+1)%8,p=(i+7)%8,g=2*i,n=(g+1)%16,m=(g+15)%16;t2([0,.34,0],T8[i],T8[j]);t2(T8[p],T8[i],S[i]);t2(S[i],T8[i],U[n]);t2(S[j],T8[i],U[n]);t2(S[i],U[g],U[n]);t2(S[i],U[m],U[g]);t2(D[g],D[n],Pv[i]);t2(D[n],D[(g+2)%16],Pv[i]);t2(D[g],Pv[p],Pv[i]);t2(Pv[i],D[(g+2)%16],D[n]);t2(C,Pv[p],Pv[i]);t2(D[g],Pv[p],Pv[i])}
  for(let i=0;i<16;i++){const n=(i+1)%16;t2(U[i],U[n],D[i]);t2(U[n],D[n],D[i])}}const J=take();
 /* 꽝: 돌. */{const rv=p=>{const f=1+.16*Math.sin(p[0]*3.1+1)+.13*Math.sin(p[1]*4.3+p[2]*2.2)+.08*Math.sin(p[2]*7+p[0]*5);return [p[0]*f*.95,p[1]*f*.68,p[2]*f*.86]};ball([0,0,0],1,4,[.40,.40,.42],3);for(let i=0;i<O.length;i+=30){const P=[0,1,2].map(k=>rv([O[i+10*k],O[i+10*k+1],O[i+10*k+2]])),n=nm(cr(sb(P[1],P[0]),sb(P[2],P[0])));for(let k=0;k<3;k++){O.splice(i+10*k,6,...P[k],...n)}}}const K=take();
 return {...T,pts,gifts,J,K}}
/* 선물 상태: 화면 쪽 스크립트와 나눠 씀. op[i] = 연 시각(ms), gem = {c 색 | rock, i 상자, t0, end}, hit = 화면 자리 */
const TG=window.LP_TRG={op:[0,0,0,0],wt:-1,wob:0,gem:null,hit:[]};
const eB=t=>{t=Math.min(1,Math.max(0,t));const c=1.9;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)},eO=t=>1-Math.pow(1-Math.min(1,Math.max(0,t)),3),RY=a=>{const c=Math.cos(a),s=Math.sin(a);return [c,0,-s,0,1,0,s,0,c]},RX=a=>{const c=Math.cos(a),s=Math.sin(a);return [1,0,0,0,c,s,0,-s,c]},mv=(m,p)=>[m[0]*p[0]+m[3]*p[1]+m[6]*p[2],m[1]*p[0]+m[4]*p[1]+m[7]*p[2],m[2]*p[0]+m[5]*p[1]+m[8]*p[2]];
window.LP_TRE=function(g){const M=build(),P=prog(g,vertex,frag),loc=Object.fromEntries(['model','eye','zoom','asp','ang','preset','uvOn','wire','time','off','scl','tint'].map(k=>[k,g.getUniformLocation(P,k)])),Q=[M,...M.gifts.flatMap(q=>[q.B,q.D]),M.J,M.K],V=vaos(g,Q),VL=vaos(g,Q.map(q=>({v:q.lv,i:q.li})));
 return {n:M.i.length,draw(o){const m=o.R,[ex,ey,ext]=fit2(m,M.pts,o.R0),s=begin(g,P,V[0]),zm=(.889/ext)*o.zoom,now=performance.now(),still=document.documentElement.classList.contains('lpRM');g.disable(g.CULL_FACE);
  g.uniform3fv(loc.eye,[ex,ey,7]);g.uniform1f(loc.zoom,zm);g.uniform2fv(loc.asp,o.asp);g.uniform1f(loc.ang,o.angle);g.uniform1f(loc.preset,o.preset||0);g.uniform1f(loc.uvOn,o.uv?1:0);g.uniform1f(loc.time,now/1000%1000);
  const dr=(k,mt,of,sc,ti)=>{g.uniformMatrix3fv(loc.model,false,mt);g.uniform3fv(loc.off,of);g.uniform1f(loc.scl,sc);g.uniform3fv(loc.tint,ti||[-1,0,0]);g.uniform1f(loc.wire,o.wire?1:0);if(o.wire){g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(1,1)}g.bindVertexArray(V[k]);g.drawElements(g.TRIANGLES,Q[k].i.length,g.UNSIGNED_SHORT,0);
   if(o.wire){g.disable(g.POLYGON_OFFSET_FILL);g.bindVertexArray(VL[k]);g.uniform1f(loc.wire,2);g.drawElements(g.LINES,Q[k].li.length,g.UNSIGNED_SHORT,0)}};
  dr(0,m,[0,0,0],1);const hit=[];
  M.gifts.forEach((q,i)=>{const t=TG.op[i]?(now-TG.op[i])/1000:-1,w=(now-TG.wob)/1000,wb=t<0&&!still&&w>i*.12&&w<i*.12+.55?Math.sin((w-i*.12)*34)*.085*(1-(w-i*.12)/.55):t<0&&TG.wt===i&&!still?Math.sin(now/27)*.05:0,sq=t>=0&&t<.16&&!still?1-.12*Math.sin(t/.16*Math.PI):1;
   const mt=mul(m,mul(RY(q.ry),wb?mul(Z(wb*57.3),RX(wb*.5)):[1,0,0,0,1,0,0,0,1])),b=mv(m,[q.x,-1.155,q.z]),a=t<0?0:still?1:t<.13?0:eB((t-.13)/.5);
   dr(1+2*i,mt,b,sq);const e=mv(mt,[0,q.H*sq,-q.L]),ld=mul(mt,RX(-a*1.92));dr(2+2*i,ld,e.map((v,j)=>v+b[j]),sq);
   const c=mv(m,[q.x,-1.155+q.s,q.z]),d=7-c[2];hit.push({x:(c[0]-ex)*zm*o.asp[0]/d,y:(c[1]-ey)*zm*o.asp[1]/d,r:q.s*1.75*zm*o.asp[0]/d,z:c[2],y0:0})});
  TG.gp=null;const G=TG.gem;if(G){const q=M.gifts[G.i],t=still?9:(now-G.t0)/1000-.3,out=G.end?eO((now-G.end)/380):0;if(t>0&&out<1){const f=mv(m,[q.x,-1.155+q.s,q.z]),to=[ex,ey+(o.ph?.36:.06),1.7],k=eO(t/1.15),up=Math.sin(Math.min(1,k)*Math.PI)*.42,p=f.map((v,j)=>v+(to[j]-v)*k);p[1]+=up+(k>=1?Math.sin(now/620)*.018:0);
    const sc=(.05+.30*eB(t/1.15))*(1-out),r=mul(RX(.62),RY(now/1000*.9+7*(1-k)));
    /* 반짝이: 상자에서 터져 나옴 */if(!still&&t<1.5&&!G.rock)for(let i=0;i<18;i++){const a=i*2.4,v=.35+.5*((i*7%11)/11),x=t*1.25,l=1-t/1.5,pp=[f[0]+Math.cos(a)*v*x*.8,f[1]+v*2.0*x-1.35*x*x+.05,f[2]+.25+Math.sin(a)*v*x*.6];if(l>0)dr(9,mul(RX(now/170+i),RY(now/210+i)),pp,.034*l+.004,i%3?[1.,.78,.30]:G.c)}
    /* 진짜 모델(b1322)은 화면 쪽 lpGfDraw가 이 자리에 그림. 못 불러왔을 때만 유리 보석 */if(G.real){const d=7-p[2];TG.gp={x:(p[0]-ex)*zm*o.asp[0]/d,y:(p[1]-ey)*zm*o.asp[1]/d,r:sc*1.5*zm*o.asp[0]/d,a:still?0:-400*(1-k)+30*Math.sin(Math.max(0,t-1.0)*.9)}}else dr(G.rock?10:9,r,p,sc*(G.rock?.86:1),G.rock?null:G.c)}}
  if(!o.lz){TG.hit=hit;TG.on=!o.wire}
  if(s.c)g.enable(g.CULL_FACE);end(g,s)}}};
})();
