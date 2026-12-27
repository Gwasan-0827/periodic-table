/* 루페 세슘 앰풀 모듈 */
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
/* 루페 세슘 앰풀 (b1492, 과산 「루페에 세슘 앰풀 넣을까ㅋ」): 모델 파일 없이 식으로. 네모 한 장에서 광선 추적 — 유리(1.47) 겉 → 굴절 → 속벽 → 세슘/빈 곳. LP_CST = 온도(℃), 28.5에서 녹음. 녹으면 세슘 윗면이 늘 수평(부피 그대로) */
const Y=a=>[cs(a),0,-sn(a),0,1,0,sn(a),0,cs(a)],PI=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const VS=`#version 300 es
layout(location=0) in vec2 q0;uniform vec2 asp;uniform float zoom,up;out vec2 q;
void main(){q=q0*1.16;gl_Position=vec4(q*zoom*asp+vec2(0.,up),0.,1.);}`;
const FS=`#version 300 es
precision highp float;in vec2 q;out vec4 color;uniform mat3 model;uniform vec3 G;uniform float lev,melt,ang,px;uniform int mode;uniform sampler2D ink;
const float D=7.2;
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
/* 겉: 둥근 바닥의 관 + 어깨 + 가는 목 + 불로 녹여 막은 끝 */
float outr(vec3 p){vec2 c=vec2(length(p.xz),p.y);vec2 e=abs(vec2(c.x,c.y+.29))-vec2(.16,.45);float b=length(max(e,0.))+min(max(e.x,e.y),0.)-.17;
 float t=clamp((c.y-.2)/.62,0.,1.);float n=length(c-vec2(0.,.2+.62*t))-mix(.088,.052,t);float s=smin(b,n,.24);return smin(s,length((c-vec2(0.,.862))*vec2(1.,.86))-.072,.05);}
float inn(vec3 p){return max(outr(p)+mix(.036,.026,smoothstep(.25,.5,p.y)),p.y-.735);}
/* 굳은 윗면: 조각마다 기울기가 다른 결정 */
float bump(vec3 p){vec2 x=p.xz*9.,i=floor(x);float o=-9.;for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){vec2 c=i+vec2(j,k);vec3 r=h33(vec3(c,3.)),z=h33(vec3(c,9.));vec2 v=x-c-r.xy;o=max(o,r.z*.55-dot(v,v)*.32+dot(v,z.xy-.5)*1.1);}return o*.060-.03;}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=0.;for(int k=0;k<8;k++){vec3 o=vec3(k&1,(k>>1)&1,k>>2);vec3 w=mix(1.-f,f,o);a+=w.x*w.y*w.z*h33(i+o).x;}return a;}
float ces(vec3 p){float w=inn(p);return (dot(p,G)-lev-(melt<.999?bump(p)*(1.-melt):0.)-.020*exp(min(w,0.)/.028)*melt)*.8;}
vec3 gO(vec3 p){vec2 e=vec2(.0015,0.);return normalize(vec3(outr(p+e.xyy)-outr(p-e.xyy),outr(p+e.yxy)-outr(p-e.yxy),outr(p+e.yyx)-outr(p-e.yyx)));}
vec3 gC(vec3 p){vec2 e=vec2(.003,0.);return normalize(vec3(ces(p+e.xyy)-ces(p-e.xyy),ces(p+e.yxy)-ces(p-e.yxy),ces(p+e.yyx)-ces(p-e.yyx)));}
vec3 L;
/* 촬영장: 큰 확산판 하나, 옆 띠등 둘, 어두운 바닥 */
vec3 env(vec3 dm,float ro){vec3 d=normalize(model*dm);float s=.03+ro*.5;vec3 c=mix(vec3(.030,.028,.034),vec3(.17,.17,.20),smoothstep(-.8,.9,d.y));
 vec3 u=normalize(cross(vec3(0.,1.,.02),L)),v=cross(L,u);float f=dot(d,L);vec2 a=vec2(dot(d,u),dot(d,v))/max(f,.05);
 float k=f>0.?smoothstep(.62+s,.62-s,abs(a.x))*smoothstep(.80+s,.80-s,abs(a.y)):0.;c+=vec3(1.,.97,.92)*k*(2.9-ro);
 float b=smoothstep(.10+s,.10-s*.5,abs(d.x+.80))*smoothstep(.95,.35,abs(d.y))*step(-.75,d.z);c+=vec3(.80,.90,1.)*b*1.25;
 float w=smoothstep(.07+s,.07-s*.5,abs(d.x-.90))*smoothstep(.9,.3,abs(d.y));c+=vec3(1.,.90,.78)*w*.8;
 c+=vec3(.30,.27,.25)*pow(max(0.,.5+.5*dot(d,normalize(vec3(0.,-.4,1.)))),4.)*.55;
 return mode==1?c*vec3(.10,.05,.30):c;}
float fre(float c,float n){c=clamp(c,0.,1.);float s=n*n*(1.-c*c);if(s>=.9995)return 1.;float t=sqrt(1.-s),a=(n*c-t)/(n*c+t),b=(c-n*t)/(c+n*t);return .5*(a*a+b*b);}
/* 세슘: 창백한 금빛. 유리에 닿은 면은 알갱이마다 결이 다름, 녹으면 거울 */
vec3 metal(vec3 p,vec3 n,vec3 d,float wall){float sol=1.-melt;vec3 N=n;float gr=0.,sh=1.;
 if(sol>.001){vec3 x=(p+.035*(vec3(n3(p*9.),n3(p*9.+7.),n3(p*9.+13.))-.5))*vec3(10.5,7.5,10.5),i=floor(x);float a=9.,b=9.;vec3 id=vec3(0.),cc=id;for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++)for(int l=-1;l<=1;l++){vec3 c=i+vec3(j,k,l),r=h33(c);vec3 v=c+r-x;float e=dot(v,v);if(e<a){b=a;a=e;id=r;cc=v;}else if(e<b)b=e;}
  vec3 t=normalize(id-.5),w=normalize(cross(t,n)+1e-4);float f=dot(p,w)*120.+n3(p*24.)*5.;gr=sin(f)*smoothstep(2.4,.7,fwidth(f));
  N=normalize(n+sol*((id-.5)*mix(.34,.46,wall)+w*gr*.16+(n3(p*30.)-.5)*.10));sh=1.-.34*sol*smoothstep(.13,.0,sqrt(b)-sqrt(a));}
 vec3 r=reflect(d,N);float c=clamp(dot(-d,N),0.,1.);vec3 F0=vec3(.95,.655,.265),F=F0+(1.-F0)*pow(1.-c,5.);
 vec3 e=env(r,mix(.03,.42,sol));e+=.10*sol*vec3(1.,.95,.9);if(mode==1)return e*F*1.2+vec3(.010,.004,.022);return e*F*sh;}
vec3 disp(vec3 x){x=max(x,0.);x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);return pow(clamp(x,0.,1.),vec3(1./2.2));}
void main(){L=normalize(vec3(sin(ang)*.86,.52,.35+cos(ang)*.62));
 vec3 ro=transpose(model)*vec3(0.,0.,D),rd=transpose(model)*normalize(vec3(q,-D));
 /* 바깥 원통에 안 걸리면 바로 끝 */
 float A=dot(rd.xz,rd.xz),B=dot(ro.xz,rd.xz),C=dot(ro.xz,ro.xz)-.125,H=B*B-A*C;float t0=D-1.25,t1=D+1.25;if(H<0.&&C>0.)discard;if(H>0.&&A>1e-6){float r=sqrt(H);t0=max(t0,(-B-r)/A);t1=min(t1,(-B+r)/A);}
 float t=t0,m=9.,tm=t;bool hit=false;for(int i=0;i<56;i++){float d=outr(ro+rd*t);if(d<m){m=d;tm=t;}if(d<.0006){hit=true;break;}t+=d*.92;if(t>t1)break;}
 float cov=1.;if(!hit){cov=1.-m/px;if(cov<=0.)discard;t=tm;}
 vec3 p=ro+rd*t,n=gO(p);float c0=max(dot(-rd,n),0.);
 if(mode==2){vec2 g=vec2(atan(p.x,p.z)/.2618,p.y*14.);vec2 w=fwidth(g);if(w.x>1.)w.x=.03;vec2 e=abs(fract(g-.5)-.5)/max(w,vec2(1e-4));float l=1.-smoothstep(.6,1.6,min(e.x,e.y));bool in1=inn(p-n*.045)<0.&&ces(p-n*.045)<0.;color=vec4(mix(in1?vec3(.16,.12,.05):vec3(.04,.065,.085),vec3(.62,.84,.95),l),cov);return;}
 float F=fre(c0,1./1.47);vec3 col=env(reflect(rd,n),0.)*F;float al=F*.55;
 vec3 d=refract(rd,n,1./1.47),x=p+d*.004;bool in0=false;float s=.004;
 for(int i=0;i<26;i++){float a=-outr(x),b=inn(x);if(b<.0007){in0=true;break;}if(a<.0004)break;x+=d*max(min(a+.0006,b),.0012);}
 float T=1.-F;vec3 body=vec3(0.);float ba=0.;
 if(in0){vec3 n1=gO(x);
  if(ces(x)<0.){body=metal(x,n1,d,1.);ba=1.;}
  else{float F1=fre(max(dot(-d,n1),0.),1.47);col+=T*F1*env(reflect(d,n1),0.)*.8;al+=T*F1*.4;T*=1.-F1;vec3 d2=refract(d,n1,1.47);
   if(dot(d2,d2)<.5){body=env(reflect(d,n1),0.)*.7;ba=.55;T=1.-F;}
   else{x+=d2*.004;bool mt=false,wl=false;for(int i=0;i<40;i++){float w=-inn(x),e=ces(x);if(e<.0008){mt=true;break;}if(w<.0006){wl=true;break;}x+=d2*max(min(w+.0008,e),.0014);}
    if(mt){body=metal(x,gC(x),d2,0.);ba=1.;}
    else{vec3 n2=gO(x);/* 뒤쪽 벽: 비침 + 안쪽에 비친 빛 */float F2=fre(max(dot(d2,n2),0.),1./1.47);vec3 o=refract(d2,-n2,1./1.47),z=n2;float bend=1.-abs(dot(o,rd));body=env(reflect(d2,-n2),0.)*F2*1.3+env(o,.1)*(.05+min(.7,bend*7.));ba=clamp(.07+F2+bend*7.,0.,.8);
     /* 증기가 식으며 유리에 앉은 얇은 금빛 */if(melt<.99){float hh=dot(x,G)-lev;float v=n3(x*17.)*.65+n3(x*52.)*.35;float f=smoothstep(-.02,.05,v-.46-hh*.95)*step(0.,hh)*(1.-melt);vec3 mm=metal(x,-n2,d2,1.);body=mix(body,mm*.9,f*.8);ba=mix(ba,.92,f*.8);}}}}}
 else{/* 벽만 지나간 가장자리 */vec3 n2=gO(x);body=env(d,.08)*.55+env(reflect(d,-n2),0.)*.35;ba=.62;}
 /* 유리 속을 스치면 살짝 푸르게 */body*=mix(vec3(.80,.93,.95),vec3(1.),smoothstep(0.,.45,c0));
 col+=T*body;al=clamp(al+T*ba,0.,1.);
 /* 앞면 인쇄 */{float an=atan(p.x,p.z)*.33;vec2 uv=vec2(an/.48+.5,(p.y-.045)/.24+.5);if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){float k=texture(ink,vec2(uv.x,1.-uv.y)).r*.94;vec3 wc=vec3(.80,.80,.77)*(.18+.95*max(0.,dot(normalize(model*n),L))+.22);if(mode==1)wc*=vec3(.25,.16,.7);col=mix(col,wc,k);al=mix(al,1.,k);}}
 vec3 z=disp(col);al=max(al,max(z.r,max(z.g,z.b))*.92);color=vec4(z/max(al,.02),al*cov);color.rgb=min(color.rgb,1.);}`;
const inR=(r,y)=>{const sm=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25},e=[Math.abs(r)-.16,Math.abs(y+.29)-.45],b=Math.hypot(Math.max(e[0],0),Math.max(e[1],0))+Math.min(Math.max(e[0],e[1]),0)-.17,t=clamp((y-.2)/.62,0,1),n=Math.hypot(r,y-.2-.62*t)-(.088-.036*t),o=sm(sm(b,n,.24),Math.hypot(r,(y-.862)*.86)-.072,.05);return Math.max(o+.036,y-.735)};
/* 속 부피를 점으로 채워 두고, 기울기마다 「아래쪽 FILL 만큼」이 잠기는 높이를 찾음 */
const PT=[];{let q=9173;const r=()=>(q=q*16807%2147483647)/2147483647;while(PT.length<6000*3){const x=r()*.62-.31,y=r()*1.68-.92,z=r()*.62-.31;if(inR(Math.hypot(x,z),y)<0)PT.push(x,y,z)}}
const FILL=.44,level=G=>{const n=PT.length/3,a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=PT[3*i]*G[0]+PT[3*i+1]*G[1]+PT[3*i+2]*G[2];a.sort();return a[Math.floor(n*FILL)]};
window.LP_CES=function(g){
 const P=prog(g,VS,FS),C={},u=k=>k in C?C[k]:(C[k]=g.getUniformLocation(P,k)),ab=g.getParameter(g.ARRAY_BUFFER_BINDING),v=g.createVertexArray();g.bindVertexArray(v);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.bindVertexArray(null);g.bindBuffer(g.ARRAY_BUFFER,ab);
 const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#000';x.fillRect(0,0,1024,512);x.fillStyle='#fff';x.strokeStyle='#fff';x.lineWidth=7;x.textBaseline='alphabetic';x.font='800 250px system-ui,sans-serif';x.fillText('Cs',210,300);const w=x.measureText('Cs').width;x.font='700 84px system-ui,sans-serif';x.fillText('55',232+w,176);x.font='600 60px system-ui,sans-serif';x.fillText('132.905',232+w,298);x.fillRect(214,340,610,7);x.font='700 62px system-ui,sans-serif';x.fillText('28.5 °C',214,430);x.textAlign='right';x.fillText('Ar',824,430);
 const im=x.getImageData(0,0,1024,512).data,R8=new Uint8Array(1024*512);for(let i=0;i<R8.length;i++)R8[i]=im[4*i];const al=g.getParameter(g.UNPACK_ALIGNMENT),fy=g.getParameter(g.UNPACK_FLIP_Y_WEBGL);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);tex(g,4,1024,512,g.RED,g.R8,g.UNSIGNED_BYTE,R8,true,true);g.pixelStorei(g.UNPACK_ALIGNMENT,al);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,fy);
 const l0=level([0,1,0]);
 return {draw(o){const T=window.LP_CST===undefined?22:window.LP_CST,k=clamp((T-27.9)/1.2,0,1),m=k*k*(3-2*k),R=o.R,up=[R[1],R[4],R[7]];let G=[up[0]*m,1-m+up[1]*m,up[2]*m];const h=Math.hypot(...G)||1;G=h<.02?up:G.map(q=>q/h);const lv=m>0?level(G):l0;
  const s=begin(g,P,v),bl=g.isEnabled(g.BLEND);g.disable(g.CULL_FACE);g.enable(g.BLEND);g.blendFuncSeparate(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA,g.ONE,g.ONE_MINUS_SRC_ALPHA);
  g.uniform2fv(u('asp'),o.asp);g.uniform1f(u('zoom'),o.zoom);g.uniform1f(u('up'),(o.asp[0]===1&&o.asp[1]===1&&!o.ph&&o.W<500?0:o.ph?.10:.13)*o.asp[1]);g.uniformMatrix3fv(u('model'),false,R);g.uniform3fv(u('G'),G);g.uniform1f(u('lev'),lv);g.uniform1f(u('melt'),m);g.uniform1f(u('ang'),o.angle*PI/180);g.uniform1f(u('px'),2.2/(o.zoom*Math.max(o.W||800,200)*Math.min(o.asp[0],1)));g.uniform1i(u('mode'),o.wire?2:o.uv?1:0);g.uniform1i(u('ink'),4);
  g.drawArrays(g.TRIANGLE_STRIP,0,4);if(!bl)g.disable(g.BLEND);end(g,s)}}};
})();
