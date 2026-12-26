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
/* 루페 돌 모듈 (b1295, 만우절) — 과산 「돌.」. 모델 파일 없이 전부 식으로 만든 그냥 돌. 확대하면 결이 계속 나옴(픽셀 크기에 맞춰 잔무늬를 더함) */
const vertex=`#version 300 es
layout(location=0) in vec3 pos;layout(location=1) in vec3 normal;layout(location=2) in vec4 attrs;
uniform mat3 model;uniform vec3 eye;uniform float zoom;uniform vec2 asp;out vec3 P0;out vec3 N0;out vec4 at;
void main(){vec3 p=model*pos-eye;P0=pos;N0=normal;at=attrs;gl_Position=vec4(p.xy*zoom*asp,-1.38*p.z-8.5,-p.z);}`;
const frag=`#version 300 es
precision highp float;in vec3 P0;in vec3 N0;in vec4 at;out vec4 color;uniform mat3 model;uniform vec3 eye;uniform float ang,preset,uvOn,wire,bow;uniform vec3 bc,fO,fX,fY;
float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fw;
/* 값 + 기울기를 한 번에 (b1296): 전엔 요철 하나에 노이즈를 네 번 불렀음 */
vec4 nd(vec3 x){vec3 i=floor(x),w=fract(x),u=w*w*(3.-2.*w),du=6.*w*(1.-w);float a=h3(i),b=h3(i+vec3(1,0,0)),c=h3(i+vec3(0,1,0)),d=h3(i+vec3(1,1,0)),e=h3(i+vec3(0,0,1)),f=h3(i+vec3(1,0,1)),g=h3(i+vec3(0,1,1)),h=h3(i+vec3(1));
 float k1=b-a,k2=c-a,k3=e-a,k4=a-b-c+d,k5=a-c-e+g,k6=a-b-e+f,k7=-a+b+c-d+e-f-g+h;return vec4(du*(vec3(k1,k2,k3)+u.yzx*vec3(k4,k5,k6)+u.zxy*vec3(k6,k4,k5)+k7*u.yzx*u.zxy),a+k1*u.x+k2*u.y+k3*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z);}
vec4 bump(vec3 p){vec4 s=vec4(0.);float a=.5,f=5.;const mat3 Q=mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64);mat3 M=Q;for(int i=0;i<9;i++){float k=1.-smoothstep(.18,.55,f*fw);if(k<=0.)break;vec4 n=nd(M*p*f+float(i)*7.3);n.xyz=n.xyz*M;if(i>2){float q=2.*n.w-1.;n=vec4(n.xyz*-2.*sign(q),1.-abs(q));}s+=a*k*vec4(n.xyz*f,n.w);a*=.53;f*=2.13;M=Q*M;}return s;}
float grain(vec3 p,float f){return mix(.5,ns(p*f),1.-smoothstep(.3,.9,f*fw));}
/* UwU (b1424, 과산): 돌 겉에 먹으로 그린 얼굴. fO = 얼굴 가운데, fX · fY = 얼굴 평면 */
float uu(vec2 p,float R,float h){return p.y>0.?length(vec2(abs(p.x)-R,max(p.y-h,0.))):abs(length(p)-R);}
float face(vec3 P){vec3 q=P-fO;vec2 p=vec2(dot(q,fX),dot(q,fY))/1.45;float e=uu(vec2(abs(p.x)-.31,p.y-.02),.088,.085)-.021,w=uu(vec2(abs(p.x)-.052,p.y+.055),.052,.028)-.0165;return min(e,w)*1.45;}
void main(){
 if(wire>1.5){color=vec4(.74,.76,.8,1.);return;}
 if(at.y>.5){/* 리본: 새틴. at.z = 가운데 매듭에 가까운 정도(주름 그늘), at.w = 줄 방향 위치 */
  vec3 n=normalize(model*N0);
  if(at.y>3.5){/* 시그마: 금 */if(wire>.5){color=vec4(.30,.22,.06,1.);return;}vec3 V=normalize(vec3(eye.xy,eye.z)-model*P0);float a=radians(ang);vec3 L=normalize(vec3(cos(a),sin(a),.8));n=normalize(n+.035*(vec3(ns(P0*170.),ns(P0*170.+5.),ns(P0*170.+9.))-.5));vec3 r=reflect(-V,n);float d=max(0.,dot(n,L)),nh=max(0.,dot(n,normalize(L+V))),en=smoothstep(-.5,1.,r.y)*.55+.75*smoothstep(.55,.95,dot(r,normalize(vec3(-.35,.55,.75))))+.35*smoothstep(.75,.98,dot(r,normalize(vec3(.8,.15,.6))));
   vec3 g=vec3(1.,.66,.20),c=g*(.10+.55*d+.95*en)+vec3(1.,.9,.6)*pow(nh,60.)*1.3;if(uvOn>.5)c*=vec3(.30,.16,.75);c=c/(1.+c*.28);color=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);return;}
  if(at.y>1.5){/* 픽셀 선글라스 (그림: 과산) */if(wire>.5){color=vec4(vec3(at.y>2.5?.5:.1),1.);return;}vec3 V=normalize(vec3(eye.xy,eye.z)-model*P0);float a=radians(ang);vec3 L=normalize(vec3(cos(a),sin(a),.8));float d=max(0.,dot(n,L)),nh=max(0.,dot(n,normalize(L+V)));
   vec3 c=at.y>2.5?vec3(.80)*(.55+.55*d):vec3(.013)*(.5+1.2*d)+vec3(.09,.10,.13)*pow(nh,24.);if(uvOn>.5)c*=vec3(.45,.30,1.);color=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);return;}
  if(!gl_FrontFacing)n=-n;if(wire>.5){color=vec4(.20,.05,.11,1.);return;}
  vec3 V=normalize(vec3(eye.xy,eye.z)-model*P0);float a=radians(ang);vec3 L=normalize(vec3(cos(a),sin(a),.8)),H=normalize(L+V);
  float weave=.5+.5*sin(at.w*260.);n=normalize(n+.03*(weave-.5)*vec3(1.,.3,0.));
  float d=max(0.,(dot(n,L)+.35)/1.35),nh=max(0.,dot(n,H)),nv=max(0.,dot(n,V));vec3 al=(bow>1.5?vec3(.030,.034,.052):vec3(.78,.085,.24))*mix(1.,.34,at.z),sh=bow>1.5?vec3(.62,.68,.85):vec3(1.,.62,.74);
  vec3 c=al*(mix(vec3(.24,.17,.2),vec3(.42,.38,.44),n.y*.5+.5)+vec3(1.,.95,.9)*1.75*d)+sh*(pow(nh,34.)*.62+pow(nh,7.)*.11)*(1.-.7*at.z)+(bow>1.5?vec3(.25,.30,.45):vec3(1.,.45,.62))*pow(1.-nv,3.)*.22;
  if(uvOn>.5)c=(al+(bow>1.5?.1:0.))*vec3(.32,.05,.6)*(.4+1.1*d);
  c=c/(1.+c*.28);color=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);return;}
 fw=length(fwidth(P0));vec3 N=normalize(N0);float cut=at.x;
 if(wire>.5){color=vec4(vec3(.06,.063,.075),1.);return;}
 float amp=mix(.085,.03,cut),b;vec4 bg=bump(P0);b=bg.w;vec3 G=bg.xyz;G-=N*dot(G,N);
 float gl=length(G);G*=min(1.,14./max(gl,1e-4));vec3 No=normalize(N-G*amp),n=normalize(model*No),n0=normalize(model*N);
 vec3 V=normalize(vec3(eye.xy,eye.z)-model*P0);float a=radians(ang);vec3 L=normalize(vec3(cos(a),sin(a),.8));
 vec3 W=P0+.011*(vec3(ns(P0*41.),ns(P0*41.+5.),ns(P0*41.+9.))-.5)+.004*(vec3(ns(P0*130.),ns(P0*130.+5.),ns(P0*130.+9.))-.5);float mot=ns(P0*2.3+4.),g1=grain(W+3.,34.),g2=grain(W+9.,47.),g3=.6*grain(W+21.,95.)+.25*grain(W+2.,230.)+.15*grain(P0+7.,610.);
 vec3 al=mix(vec3(.115,.113,.112),vec3(.205,.198,.188),mot);al*=.78+.44*g3;
 al=mix(al,vec3(.42,.40,.37),smoothstep(.66,.74,g1)*.6);al=mix(al,vec3(.022,.022,.025),smoothstep(.68,.74,g2)*.85);
 al=mix(al,al*vec3(1.12,.97,.8),smoothstep(.5,.8,ns(P0*3.7+30.))*.6*(1.-cut));al*=mix(1.,.55+.75*smoothstep(.22,.62,b),1.-.6*cut);
 al=mix(al,al*1.35+vec3(.012),cut);
 if(bow>.5)al*=mix(.4,1.,smoothstep(.10,.42,length((P0-bc)*vec3(.8,1.,1.))));
 if(bow>.5&&bow<1.5&&dot(N,cross(fX,fY))>.15){vec3 wP=P0+.006*(vec3(ns(P0*60.),ns(P0*60.+5.),ns(P0*60.+9.))-.5);float e=face(wP),k=1.-smoothstep(-.004,.004+fw,e);al=mix(al,vec3(.006,.005,.006),k*.97);n=normalize(mix(n,n0,k*.6));}
 float wet=0.,moss=0.;if(preset>.5&&preset<1.5)al*=.42;else if(preset>1.5&&preset<2.5){wet=1.;al=pow(al,vec3(1.18))*.62*vec3(.94,1.,1.05);}
 else if(preset>2.5){moss=smoothstep(.42,.62,.5*N.y+.34*ns(P0*3.1+11.)+.28*ns(P0*9.+2.)+.16*grain(P0,60.))*(1.-cut);
  vec3 mc=mix(vec3(.016,.036,.006),vec3(.105,.155,.028),grain(P0+5.,70.)*.6+grain(P0+1.,150.)*.5);al=mix(al,mc,moss);n=normalize(mix(n,n0+.7*(vec3(grain(P0,120.),grain(P0+3.,120.),grain(P0+6.,120.))-.5),moss*.8));}
 float nl=dot(n,L),wrap=mix(.06,.34,moss),d=max(0.,(nl+wrap)/(1.+wrap))*smoothstep(-.12,.3,dot(n0,L)+.1);
 vec3 amb=mix(vec3(.10,.095,.10),vec3(.30,.32,.36),n.y*.5+.5)*(.55+.6*smoothstep(.2,.6,b));
 vec3 c=al*(amb+vec3(1.,.955,.87)*2.7*d+vec3(.35,.42,.55)*.35*max(0.,dot(n,normalize(vec3(-L.x,-L.y*.3,.25)))));
 vec3 Hh=normalize(L+V);float nh=max(0.,dot(n,Hh)),fr=pow(1.-max(0.,dot(n,V)),5.);
 c+=vec3(.035)*pow(nh,14.)*step(0.,nl)*(1.-moss);
 if(cut>.5)c+=vec3(1.)*smoothstep(.86,.95,grain(P0+41.,120.))*pow(nh,6.)*.5*d;
 if(wet>.5){vec3 nw=normalize(mix(n,n0,.55)),r=reflect(-V,nw);float w=max(0.,dot(nw,Hh));c+=vec3(1.,.98,.95)*(pow(w,120.)*1.7+pow(w,28.)*.28)+vec3(.55,.62,.72)*(.04+.6*pow(1.-max(0.,dot(nw,V)),4.))*smoothstep(-.1,.7,r.y);}
 c+=vec3(.5,.55,.65)*fr*.10*(1.-moss);
 if(uvOn>.5)c=al*vec3(.10,.06,.26)*(.25+1.2*d);
 c=c/(1.+c*.28);color=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`;
/* 모양: 잘게 나눈 정이십면체 → 납작하게 → 여기저기 깨진 면 → 울퉁불퉁 */
const H=(x,y,z)=>{let n=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return n-Math.floor(n)},NS=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),s=t=>t*t*(3-2*t),u=s(x-i),v=s(y-j),w=s(z-k),l=(a,b,t)=>a+(b-a)*t;
 return l(l(l(H(i,j,k),H(i+1,j,k),u),l(H(i,j+1,k),H(i+1,j+1,k),u),v),l(l(H(i,j,k+1),H(i+1,j,k+1),u),l(H(i,j+1,k+1),H(i+1,j+1,k+1),u),v),w)};
function ico(n){const t=(1+Math.sqrt(5))/2;let V=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(v=>{const l=Math.hypot(...v);return v.map(q=>q/l)}),F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
 for(let s=0;s<n;s++){const M=new Map(),m=(a,b)=>{const k=a<b?a*65536+b:b*65536+a;let q=M.get(k);if(q===undefined){const v=V[a].map((p,i)=>p+V[b][i]),l=Math.hypot(...v);q=V.length;V.push(v.map(p=>p/l));M.set(k,q)}return q},G=[];for(const [a,b,c] of F){const x=m(a,b),y=m(b,c),z=m(c,a);G.push([a,x,z],[b,y,x],[c,z,y],[x,y,z])}F=G}return [V,F]}
const CH=[];for(let i=0;i<17;i++){const y=1-2*(i+.5)/17,r=Math.sqrt(1-y*y),a=i*2.39996+.7;CH.push([Math.cos(a)*r,y,Math.sin(a)*r,.74+.2*H(i,3,8)])}
const CP=(()=>{const v=[.34,.16,.93],l=Math.hypot(...v);return v.map(q=>q/l)})(),CD=.16;
function shape(d,cut){let p=[d[0]*1.06,d[1]*1.02,d[2]*1.03];for(const c of CH){const s=p[0]*c[0]+p[1]*c[1]+p[2]*c[2]-c[3];if(s>-.04){const k=s>.05?s*.86:Math.pow((s+.04)/.09,2)*.043;p=p.map((q,j)=>q-c[j]*k)}}
 p=[p[0]*1.22,p[1]*.84,p[2]*.98];let h=0,a=.085,f=1.7;for(let i=0;i<4;i++){h+=a*(NS(p[0]*f+i*5,p[1]*f+9,p[2]*f+2)-.5)*2;a*=.5;f*=2.1}p=p.map((q,j)=>q+d[j]*h);let c=0;
 if(cut){const s=p[0]*CP[0]+p[1]*CP[1]+p[2]*CP[2]-CD-.05*(NS(p[0]*2.4,p[1]*2.4,7)-.5);if(s>0){p=p.map((q,j)=>q-CP[j]*s);c=1}}return [p,c]}
function mesh(n,cut){const [V,F]=ico(n),S=V.map(d=>shape(d,cut)),N=V.map(()=>[0,0,0]);for(const [a,b,c] of F){const A=S[a][0],B=S[b][0],C=S[c][0],u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],v=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],q=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(const k of [a,b,c])for(let j=0;j<3;j++)N[k][j]+=q[j]}
 const o=new Float32Array(V.length*10);S.forEach(([p,c],i)=>{const l=Math.hypot(...N[i])||1;o.set([...p,N[i][0]/l,N[i][1]/l,N[i][2]/l,c,0,0,0],i*10)});return {v:o,i:new Uint16Array(F.flat()),pts:S.flatMap(q=>q[0]),F}}
/* 리본 (b1423, 과산 「리본만 추가ㅋ」, 가온느 님 「겉을 사랑스럽게 꾸며야지」): 볼록한 고리 둘 + 매듭 + 돌 겉을 따라 내려오는 꼬리 둘 */
const nrm=v=>{const l=Math.hypot(...v);return v.map(q=>q/l)},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],BD=nrm([.30,.86,.42]);
function bow(cut,tie){const v=[],ix=[],bd=tie?nrm(cut?[.21,-.66,.72]:[.33,-.52,.78]):BD,c0=shape(bd,cut)[0],Z=tie?nrm(cut?[.24,.05,.96]:[.38,.10,.90]):nrm([.10,.50,.86]),X0=tie?nrm(cut?[.961,.104,-.255]:[.897,.1,-.431]):nrm([.97,-.20,0]),Y=nrm(crs(Z,X0)),X=crs(Y,Z),C=c0.map((q,j)=>q+Z[j]*.075+Y[j]*(tie?0:.05)),K=tie?.80:1,KY=tie?.72:1,at=(x,y,z)=>C.map((q,j)=>q+X[j]*x*K+Y[j]*y*KY+Z[j]*z*K);
 const grid=(nu,nv,f,wrap)=>{const s=v.length/10,G=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const [p,sh,w]=f(i/nu,j/nv);G.push([p,sh,w])}const N=G.map(()=>[0,0,0]),T=[];for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+1,c=a+nv+1,d=c+1;T.push([a,c,b],[b,c,d])}
  for(const [a,b,c] of T){const A=G[a][0],B=G[b][0],D=G[c][0],q=crs(B.map((t,k)=>t-A[k]),D.map((t,k)=>t-A[k]));for(const k of [a,b,c])for(let j=0;j<3;j++)N[k][j]+=q[j]}
  if(wrap)for(let i=0;i<=nu;i++){const a=i*(nv+1),b=a+nv;for(let j=0;j<3;j++)N[a][j]=N[b][j]=N[a][j]+N[b][j]}
  G.forEach(([p,sh,w],i)=>v.push(...p,...nrm(N[i].map(q=>q+1e-9)),0,1,sh,w));for(const t of T)ix.push(...t.map(q=>q+s))};
 for(const sd of [1,-1])grid(40,56,(u,t)=>{const a=(sd>0?1:-1)*t*Math.PI*2,x=.035+.40*u,open=Math.sin(Math.min(1,u/.74)*Math.PI/2),end=Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,(u-.60)/.40),2.4))),hh=(.045+.165*open)*end,dd=(.045+.075*open)*end,k=(1-u)*(1-u),fold=1+.20*k*Math.cos(a*5+.6)+.05*Math.cos(a*3+u*4);
   const dent=.045*Math.exp(-Math.pow((u-.62)/.2,2))*Math.max(0,Math.sin(a))*Math.exp(-Math.pow(Math.cos(a)*1.9,2));return [at(sd*x,Math.cos(a)*hh*fold+(tie?0:.055*u*u),Math.sin(a)*dd*fold-dent-.05*u*u),Math.min(1,k*k*1.1+dent*9),u]},true);
 grid(18,36,(u,t)=>{const a=t*Math.PI*2,b=u*Math.PI,q=Math.sin(b),w=1+.07*Math.cos(a*4);return [at(Math.cos(a)*q*.066*w,Math.cos(b)*.078,Math.sin(a)*q*.066*w+.035),.12*(1-q),u]},true);
 /* 꼬리: 돌 겉에서 살짝 띄워 앞으로 늘어뜨림, 끝은 제비꼬리 */
 if(!tie)for(const sd of [1,-1])for(const side of [1,-1])grid(44,14,(u,t)=>{const m=t*2-1,len=(sd>0?.36:.34)*(1-.20*(1-Math.abs(m))*Math.pow(u,6)),tt=u*len,wd=(.028+.062*Math.min(1,u*2.2)),lx=sd*(.05+.46*tt+.05*Math.sin(tt*9)),d=nrm(BD.map((q,j)=>q+X[j]*(lx+m*wd*.95)+Y[j]*(-tt*1.25+sd*m*wd*.36))),p=shape(d,cut)[0],lift=.020+.055*Math.exp(-u*7)+.017*Math.sin(tt*15+1.2)*Math.min(1,u*3)+.004*side;return [p.map((q,j)=>q+nrm(d)[j]*lift),.75*Math.exp(-u*9),m*.25]});
/* 선글라스 (b1431, 그림: 과산 sungrass.png): 그림의 칸 24×5를 그대로 블록으로. # 검정 · w 하양 */
 if(tie){const FX=cut?[.961,.104,-.255]:[.897,.1,-.431],FY=cut?[-.135,.985,-.109]:[-.207,.956,-.208],FZ=nrm(crs(FX,FY)),dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],GR=['########################','.#w#w######..#w#w######.','..#w#w#####..##w#w####..','...#w#w###....##w#w##...','....#####......#####....'],k=.060,cx=.02,cy=.13;let z0=-9;
  for(const d of ico(4)[0]){const q=shape(d,cut)[0],x=dt(q,FX)-cx,y=dt(q,FY)-cy;if(Math.abs(x)<.62&&y<.02&&y>-.31)z0=Math.max(z0,dt(q,FZ))}
  const W=(x,y,z)=>FX.map((q,j)=>q*x+FY[j]*y+FZ[j]*z),box=(x0,x1,y0,y1,za,zb,m)=>{for(const [n,c] of [[[0,0,1],[[x0,y0,zb],[x1,y0,zb],[x1,y1,zb],[x0,y1,zb]]],[[0,0,-1],[[x1,y0,za],[x0,y0,za],[x0,y1,za],[x1,y1,za]]],[[1,0,0],[[x1,y0,zb],[x1,y0,za],[x1,y1,za],[x1,y1,zb]]],[[-1,0,0],[[x0,y0,za],[x0,y0,zb],[x0,y1,zb],[x0,y1,za]]],[[0,1,0],[[x0,y1,zb],[x1,y1,zb],[x1,y1,za],[x0,y1,za]]],[[0,-1,0],[[x0,y0,za],[x1,y0,za],[x1,y0,zb],[x0,y0,zb]]]]){const b=v.length/10,N=W(...n);for(const p of c)v.push(...W(...p),...N,0,m,0,0);ix.push(b,b+1,b+2,b,b+2,b+3)}};
  z0+=.012;GR.forEach((l,j)=>[...l].forEach((c,i)=>{if(c!=='.')box(cx+(i-12)*k,cx+(i-11)*k,cy-(j+1)*k,cy-j*k,z0,z0+.05,c==='w'?3:2)}));/* 다리: 옆에서 봐도 걸쳐 있게 */for(const x of [cx-12*k,cx+11*k])box(x,x+k,cy-k,cy,z0-.62,z0,2)}
 return {v:new Float32Array(v),i:new Uint16Array(ix),pts:v.filter((_,i)=>i%10<3),c:c0,f:cut?[[.02,-.17,.02],[.961,.104,-.255],[-.135,.985,-.109]]:[[.03,-.16,.02],[.897,.1,-.431],[-.207,.956,-.208]]/* 처음 자세에서 보는 화면의 가로 · 세로 방향 */}}
/* 시그마 (b1432, 과산 「시그마 돌 넣을까ㅋ」): Σ 모양 금덩이를 돌 앞에 박음. 모서리를 깎아서 반짝임 */
function sig(cut){const v=[],ix=[],FX=cut?[.961,.104,-.255]:[.897,.1,-.431],FY=cut?[-.135,.985,-.109]:[-.207,.956,-.208],FZ=nrm(crs(FX,FY)),dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cx=.02,cy=-.02,K=.72;let z0=-9;
 const O=[[-.46,.60],[.46,.60],[.46,.28],[.36,.28],[.33,.40],[-.13,.40],[.20,.02],[-.16,-.40],[.35,-.40],[.39,-.26],[.49,-.26],[.46,-.60],[-.48,-.60],[-.48,-.44],[-.06,.01],[-.46,.45]],n=O.length,I=O.map((p,i)=>{const a=O[(i+n-1)%n],b=O[(i+1)%n],e=(q,w)=>{const l=Math.hypot(w[0]-q[0],w[1]-q[1]);return [(w[1]-q[1])/l,-(w[0]-q[0])/l]},u=e(a,p),w=e(p,b),m=[u[0]+w[0],u[1]+w[1]],k=.030/Math.max(.35,1+u[0]*w[0]+u[1]*w[1]);return [p[0]+m[0]*k,p[1]+m[1]*k]});
 for(const d of ico(4)[0]){const q=shape(d,cut)[0];if(Math.abs(dt(q,FX)-cx)<.36&&Math.abs(dt(q,FY)-cy)<.42)z0=Math.max(z0,dt(q,FZ))}
 const z1=z0+.075,W=(x,y,z)=>FX.map((q,j)=>q*(cx+x*K)+FY[j]*(cy+y*K)+FZ[j]*z),quad=P=>{const a=P[0],b=P[1],c=P[2];let N=crs(b.map((q,j)=>q-a[j]),c.map((q,j)=>q-a[j]));N=nrm(N);const s=v.length/10;for(const q of P)v.push(...q,...N,0,4,0,0);for(let i=1;i<P.length-1;i++)ix.push(s,s+i,s+i+1)};
 for(let i=0;i<n;i++){const j=(i+1)%n;quad([W(...O[j],z0-.30),W(...O[i],z0-.30),W(...O[i],z1-.026),W(...O[j],z1-.026)]);quad([W(...O[j],z1-.026),W(...O[i],z1-.026),W(...I[i],z1),W(...I[j],z1)])}
 for(const f of [[0,15,5,4,1],[1,4,3,2],[15,14,6,5],[14,13,7,6],[13,12,11,8,7],[8,11,10,9]])quad(f.map(i=>W(...I[i],z1)));
 return {v:new Float32Array(v),i:new Uint16Array(ix),pts:v.filter((_,i)=>i%10<3),c:W(0,0,z0),f:[[0,0,0],FX,FY]}}
window.LP_STN=function(g){
 const P=prog(g,vertex,frag),loc=Object.fromEntries(['model','eye','zoom','asp','ang','preset','uvOn','wire','bow','bc','fO','fX','fY'].map(k=>[k,g.getUniformLocation(P,k)])),geom=[mesh(6,0),mesh(6,1)],low=[mesh(3,0),mesh(3,1)];
 for(const m of low){const E=new Set(),L=[];for(const f of m.F)for(let j=0;j<3;j++){const a=f[j],b=f[(j+1)%3],k=Math.min(a,b)+'_'+Math.max(a,b);if(!E.has(k)){E.add(k);L.push(a,b)}}m.li=new Uint16Array(L)}
 const V=vaos(g,geom),W=vaos(g,low),WL=vaos(g,low.map(m=>({v:m.v,i:m.li}))),lim=geom.map(m=>{const o=[];for(let i=0;i<m.pts.length;i+=21)o.push(m.pts[i],m.pts[i+1],m.pts[i+2]);return o});const BWS=[];
 let fn=0;window.LP_STC=1120;return {draw(o){const t0=performance.now(),id=o.id,m=o.R,lv=o.preset===4?1:o.preset===5?2:o.preset===6?3:0;if(lv&&!BWS[lv]){const B=lv===3?[sig(0),sig(1)]:[bow(0,lv===2),bow(1,lv===2)];BWS[lv]={B,V:vaos(g,B),lim:B.map((b,i)=>lim[i].concat(b.pts))}}const BW=BWS[lv],[ex,ey,ext]=fit2(m,lv?BW.lim[id]:lim[id],o.R0),s=begin(g,P,o.wire?W[id]:V[id]);
  g.uniformMatrix3fv(loc.model,false,m);g.uniform3fv(loc.eye,[ex,ey,7]);g.uniform1f(loc.zoom,(.889/ext)*o.zoom);g.uniform2fv(loc.asp,o.asp);g.uniform1f(loc.ang,o.angle);g.uniform1f(loc.preset,lv===3?1:lv?0:o.preset||0);g.uniform1f(loc.bow,lv);if(lv){const b=BW.B[id];g.uniform3fv(loc.bc,b.c);g.uniform3fv(loc.fO,b.f[0]);g.uniform3fv(loc.fX,b.f[1]);g.uniform3fv(loc.fY,b.f[2])}g.uniform1f(loc.uvOn,o.uv?1:0);g.uniform1f(loc.wire,o.wire?1:0);
  if(o.wire){g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(1,1);g.drawElements(g.TRIANGLES,low[id].i.length,g.UNSIGNED_SHORT,0);g.disable(g.POLYGON_OFFSET_FILL);g.bindVertexArray(WL[id]);g.uniform1f(loc.wire,2);g.drawElements(g.LINES,low[id].li.length,g.UNSIGNED_SHORT,0)}
  else g.drawElements(g.TRIANGLES,geom[id].i.length,g.UNSIGNED_SHORT,0);
  if(lv){const cf=g.isEnabled(g.CULL_FACE);g.disable(g.CULL_FACE);g.uniform1f(loc.wire,o.wire?1:0);g.bindVertexArray(BW.V[id]);g.drawElements(g.TRIANGLES,BW.B[id].i.length,g.UNSIGNED_SHORT,0);if(cf)g.enable(g.CULL_FACE)}end(g,s);
  /* 돌 전용 화질 조절: 정말 느린 기기에서만 내림 */if(o.fast&&++fn%5===0){g.finish();const ms=performance.now()-t0;if(ms>20)LP_STC=Math.max(640,LP_STC*.92);else if(ms<12)LP_STC=Math.min(1120,LP_STC*1.08)}}}};
})();
