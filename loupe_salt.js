/* 루페 소금 모듈 — 원본: ChatGPT가 만든 Salt Viewer (과산 제공) */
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
const VS=`#version 300 es
precision highp float;
precision highp int;
layout(location=0) in vec3 coord;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 aux;
layout(location=3) in vec4 site;
layout(location=4) in vec2 weather;
flat out vec2 density;
uniform mat3 model;
uniform vec4 framing;
uniform float zoom,span,fill,packing;
uniform int group;
out vec3 point,n0,meta;
flat out vec4 loc;
void main(){
 vec3 p=coord,n=normal;
 loc=site; density=weather;
 float radius=(site.w<.5?1.02:1.81)/2.83*(.5+.484*packing);
 if(group==6){
  vec3 C=model*site.xyz;
  vec3 ray=vec3(0.,0.,span/.36)-C;
  vec3 front=normalize(ray),across=normalize(cross(vec3(0.,1.,0.),front)),up=cross(front,across);
  float k=radius*inversesqrt(1.-radius*radius/dot(ray,ray));
  vec3 X=C+k*(across*coord.x+up*coord.y);
  float w=1.-.36*X.z/span;
  gl_Position=vec4(X.xy/span*zoom*framing.xy+framing.zw*w,0.,w);
  point=site.xyz;n0=front;meta=coord;return;
 }
 if(group==2){
   if(aux.y>1.5)p.y*=.11+1.18*fill;
   p.y+=aux.x*(-.672+fill*.945);
   if(aux.y>.5)p.y=max(-.813,p.y);
   p.xz*=1.006-.018*smoothstep(-.75,.32,p.y);
 }else if(group==4){
   float r=radius;
   p=site.xyz+r*p;
 }else if(group==5){
   p.xz*=.048;
   if(site.w<.5){p=p.yzx;n=n.yzx;}else if(site.w>1.5){p=p.zxy;n=n.zxy;}
   p+=site.xyz;
 }
 n0=n;point=p;meta=aux;
 vec3 v=model*p/span;
 float w=1.-.17*v.z;
 gl_Position=vec4(v.xy*framing.xy*zoom+framing.zw*w,-v.z*.51,w);
}`;
const FS=`#version 300 es
precision highp float;
precision highp int;
uniform highp sampler3D field;
uniform highp sampler2D ink;
uniform mat3 model;
uniform float zoom,span,fill,packing,azimuth;
uniform int group,tone;
uniform bool labels;uniform int mode;const bool bright=false;
in vec3 point,n0,meta;
flat in vec4 loc;
flat in vec2 density;
out vec4 color;
const float PI=3.141592654;
float sat(float a){return clamp(a,0.,1.);}
float sq(float x){return x*x;}
float G(float x){return exp(-x*x);}
float rnd(vec3 p){return textureLod(field,(p+.5)/64.,0.).r;}
float noise3(vec3 p){
 vec3 u=fract(p);return rnd(floor(p)+u*u*(3.-2.*u));
}
float fb(vec3 p){
 return .44*noise3(p)+.258*noise3(2.13*p+.39)+.159*noise3(4.57*p+.71)+.093*noise3(9.37*p+2.21)+.05*noise3(19.1*p);
}
float dotP(vec3 n,vec3 d){return sat(dot(n,normalize(d)));}
vec3 gradN(vec3 p,vec3 n,float bump){
 vec3 x=dFdx(p),y=dFdy(p),a=cross(y,n),b=cross(n,x);
 float det=dot(x,a);
 vec3 tangent=dFdx(bump)*a+dFdy(bump)*b;
 return normalize(n-sign(det)*tangent/max(abs(det),1e-11));
}
mat3 room;
vec3 lamp;
float panel(vec3 w,vec3 dir,float x,float y,float blur,float roll){
 vec3 center=normalize(dir);
 vec3 a=normalize(cross(center,vec3(sin(roll),cos(roll),.053)));
 vec3 b=cross(center,a);
 vec2 coord=abs(vec2(dot(w,a),dot(w,b)))-vec2(x,y);
 float edge=length(max(vec2(0.),coord))+min(0.,max(coord.x,coord.y));
 return smoothstep(.18,.68,dot(center,w))*(1.-smoothstep(-blur,blur,edge));
}
vec3 environment(vec3 d,float blur){
 vec3 w=room*d;
 vec3 c=vec3(.032,.027,.052);
 float h=w.y+.072*w.x;
 c+=vec3(.62,.72,.93)*smoothstep(-.07,.79,h);
 c+=vec3(.92,.82,.79)*smoothstep(.22,.77,-h);
 c+=vec3(.42,.375,.34)*smoothstep(.32,.84,w.z)*smoothstep(.05,.24,-h);
 c+=vec3(.84,.87,1.)*panel(w,vec3(.92,.26,-.77),.16,.69,blur*1.4,.28)*2.1;
 c+=vec3(1.,.84,.727)*panel(w,vec3(-.7,-.56,-.57),.59,.092,blur*1.1,.43)*2.2;
 c+=vec3(.69,.82,1.)*panel(w,vec3(.63,.5,.78),.081,.373,blur*.86,-.5)*2.5;
 c+=vec3(.92,.94,1.)*panel(w,vec3(-.1,.89,-.71),.73,.165,blur+.048,-.29)*3.5;
 float mainPanel=panel(w,vec3(-.76,.78,.72),.352,.248,blur,.26);
 float div=panel(w,vec3(-.628,.706,.79),.022,.316,blur,.26);
 c+=vec3(1.,.96,.93)*(mainPanel*(1.-.5*div))*9.8;
 c+=vec3(1.,.992,.96)*panel(w,vec3(-.35,.86,.62),.064,.213,blur*.85,.26)*6.3;
 c+=vec3(1.,.94,.85)*pow(dotP(w,vec3(-.76,.78,.72)),37.)*11.;
 c+=vec3(.75,.89,1.)*G((w.z+.95)*16.)*1.84;
 if(bright)c+=vec3(.45)*smoothstep(-.33,.65,-w.z);
 return c;
}
vec3 displayRGB(vec3 col){
 vec3 x=max(col,vec3(0.));
 vec3 a=max(x-.46,vec3(0.));
 return pow(min(x,vec3(.46))+.54*(1.-exp(-a/.60)),vec3(.45454));
}
float peak(vec3 a,vec3 b,float e){return pow(dotP(a,b),e);}
float ring(float x,float t){return 1.-smoothstep(t,t+.002,abs(x));}
vec3 steel(vec3 n,vec3 v){
 vec3 p=point;
 float a=atan(p.x,p.z);
 vec2 x=p.xz;
 float r=length(x),d=abs(mod(a+PI/7.,2.*PI/7.)-PI/7.);
 float hole=min(length(vec2(cos(d),sin(d))*r-vec2(.155,0.)),r)-.035;
 vec3 N=gradN(p,n,.000024*rnd(vec3(9.*p.x,p.y*1964.,6.*p.z))+.00002*rnd(p*388.)+.0022*G((hole-.004)*171.)-.0027*G((r-.268)*186.)*step(.913,p.y));
 vec3 refl=reflect(-v,N);
 vec3 s=environment(refl,.092);
 vec3 w=room*refl;
 float h=w.x+.16*w.y;
 float band=.22+.26*smoothstep(-.6,.1,h)+.29*G((h-.61)*9.)+.46*G((h+.49)*9.);
 vec3 brushed=vec3(.82,.88,.96)*(.081+band*s+.08*vec3(.8,.87,.98)*peak(w,vec3(.5,-.34,.7),9.));
 brushed*=.89+.12*rnd(vec3(4.*p.x,p.y*1787.,p.z*9.))+.04*rnd(p*510.);
 if(p.y>.93){
  float a=dot(N,v);
  vec3 inside=vec3(.009,.013,.024)+.163*smoothstep(-.021,0.,hole)*(.13+.87*dotP(normalize(vec3(p.x,.23,p.z)),v));
  brushed=mix(inside,brushed,smoothstep(-.001,.001,hole));
 }
 return brushed*(.58+.42*smoothstep(.665,.696,p.y));
}
float lineBox(vec2 q,vec2 h,float r){vec2 d=abs(q)-h+r;return min(0.,max(d.x,d.y))+length(max(d,0.))-r;}
vec4 bottle(vec3 n,vec3 v){
 vec3 p=point;
 bool front=gl_FrontFacing;
 if(!front)n=-n;
 float nv=sat(dot(n,v)),fres=.05+.91*pow(1.-nv,4.);
 float da=atan(p.x,p.z);
 vec3 refl=reflect(-v,n);
 vec3 env=environment(refl,.068);
 vec3 inner=environment(reflect(v,n),.19);
 float core=1.-smoothstep(.016,.088,abs(p.y+.88));
 float shoulder=smoothstep(.31,.49,p.y);
 float ribs=smoothstep(.895,.994,abs(sin(6.*da)))*meta.x;
 float thickness=core+shoulder+.22*ribs;
 float caustic=.35*G((p.y+.828)*98.)+.17*G((p.y-.62)*78.)+.18*G((p.y+.796)*125.);
 float e=dot(env,vec3(.26,.52,.22));
 vec3 c=vec3(.48,.72,.85)*(.067+.17*thickness)+env*(.45+.64*fres)+.19*inner+.028*float(bright);
 c*=vec3(.78,.914,1.);
 c+=vec3(.45,.7,.84)*(caustic+.14*ribs);
 c*=.55+.45*(1.-smoothstep(.61,.649,p.y));
 float strength=.075+.88*fres+.18*thickness+.22*ribs+caustic+.69*(1.-exp(-e*.42));
 float alpha=sat(strength)*(front?.91:.56);
 if(length(p.xz)>.41&&p.y>-.62&&p.y<.25&&abs(da)<1.3){
  vec2 uv=vec2(da*.452,p.y+.185);
  float d=lineBox(uv,vec2(.38,.239),.067);
  if(d<.002){
   float inkMask=texture(ink,clamp(vec2(.5+uv.x/.674,.28125-uv.y/.625),vec2(0.),vec2(1.,.57))).r;
   float trim=ring(d+.017,.0026)+.5*ring(d+.028,.0008);
   float glow=.42+.57*dotP(n,lamp)+.06*rnd(p*360.);
   vec3 enamel=vec3(.014,.051,.096)*(.9+.1*noise3(p*63.));
   enamel=mix(enamel,vec3(.94,.79,.5),sat(trim));
   enamel=mix(enamel,uv.y<-.076||uv.y>.091?vec3(.99,.8,.48):vec3(.958,.993,1.),inkMask);
   return vec4(displayRGB(enamel*glow+.015*sqrt(env)),front?.995:.73);
  }
 }
 return vec4(displayRGB(c),alpha);
}
vec3 saltPowder(vec3 n,vec3 v){
 vec3 p=point;
 vec3 baseN=normalize(vec3(p.x,.001,p.z));
 float side=1.-smoothstep(.367,.392,length(p.xz));
 vec3 N=normalize(mix(baseN,vec3(0.,1.,0.),side));
 float a=.22+.51*dotP(N,lamp)+.27*dotP(N,vec3(.85,.41,.3));
 vec3 s=tone==2?vec3(.94,.66,.56):tone==1?vec3(.84,.92,.99):vec3(.90,.915,.955);
 float grit=rnd(floor(p*175.));
 if(meta.y>.5){
   float spec=peak(reflect(-v,n),lamp,28.);
   a*=.67+.36*dotP(n,lamp)+.28*meta.z+.16*grit;
   s+=.4*spec+1.7*peak(reflect(-v,n),lamp,115.);
 }else{
   float u=rnd(floor(p*91.));
   a*=.56+.37*grit+.35*u+.44*smoothstep(.81,1.,u);
 }
 return s*a*(.8+.2*smoothstep(-.8,-.68,p.y))+.052;
}
const vec3 extent=vec3(.98,.932,1.);
vec3 windowLight(vec3 w){
 vec3 d=room*w;
 vec3 col=environment(w,.20);
 float h=dot(d,vec3(.76,.29,.05));
 float stripe=.8*G((h-.49)*11.)+.35*G((h-.4)*19.);
 vec3 deep=bright?vec3(.29,.36,.45):vec3(.014,.033,.073);
 vec3 lit=deep+.18*col+vec3(.64,.84,1.)*(stripe+.065);lit=1.25*lit/(1.+1.5*lit);
 float sector=smoothstep(-.9,.9,sin(7.*d.x+1.3*d.y))*.62+.34;
 return lit*sector;
}
vec3 backTerrace(vec3 p,vec3 side){
 vec3 a=abs(side);
 vec2 uv=a.x>.5?p.yz:(a.y>.5?p.zx:p.xy);
 float r=max(abs(uv.x),abs(uv.y));
 float v=1.-r;
 float ledge=abs(fract(10.*v+.12)-.5);
 float slope=1.-smoothstep(.018,.066,ledge);
 float sparkle=G((r-.99)*192.)+.65*G((r-.944)*266.)+.5*G((r-.854)*217.);
 return vec3(slope,sparkle,r);
}
vec3 microVeil(vec3 q,vec3 d,float len){
 vec3 f=vec3(0.);
 for(int j=0;j<6;j++){
  float t=float(j);
  vec3 axis=(j==0||j==3)?vec3(0.,1.,0.):((j==1||j==4)?vec3(1.,0.,0.):vec3(0.,0.,1.));
  float offset=(-.74+t*.27+.088*sin(4.*t));
  float s=(offset-dot(q,axis))/(dot(d,axis)+.000001);
  if(s<=.003||s>=len)continue;
  vec3 p=q+d*s;
  vec2 r=abs(vec2(dot(axis,p.yzx),dot(axis,p.zxy))-.47*vec2(sin(t*5.),cos(t*4.)));
  float a=max(r.x,r.y);
  float dirt=noise3(p*5.9);
  float line=G((a-.337)*323.)+.5*G((a-.349)*385.);
  float fleck=pow(rnd(p*167.),9.)*(1.-smoothstep(.17,.49,a));
  f+=vec3(.55,.81,1.)*smoothstep(.32,.76,dirt)*(.12*line+.5*fleck+.012*step(a,.337));
 }
 return f;
}
vec3 brineBox(vec3 q,vec3 d){
 vec3 s=vec3(0.);
 for(int j=0;j<8;j++){
  float t=float(j);vec3 c=vec3(sin(t*2.4+.6),sin(t*4.1+2.),cos(t*3.3+.4))*vec3(.62,.58,.62),h=vec3(.014+.026*fract(t*.618))*vec3(1.,.8+.5*fract(t*.37),1.);
  vec3 a=(c-h-q)/d,b=(c+h-q)/d,lo=min(a,b),hi=max(a,b);float n=max(max(lo.x,lo.y),lo.z),m=min(min(hi.x,hi.y),hi.z);
  if(m>max(n,0.)){vec3 u=abs(q+d*n-c)/h;vec2 e=u.x>.999?u.yz:u.y>.999?u.zx:u.xy;float rim=smoothstep(.62,.97,max(e.x,e.y));
   float air=smoothstep(.55,.42,length((q+d*(.5*(n+m))-c)/h-vec3(.25,.3,0.)));s+=vec3(.60,.80,1.)*(.03+.20*rim+.26*air);}
 }
 return s;
}
vec4 mineral(vec3 n,vec3 v){
 vec3 p=point;
 float id=meta.x,level=meta.y;
 float face=step(.5,meta.z),rim=step(1.5,meta.z);
 float cloud=clamp(fill,0.,1.);
 float cold=fb(3.77*p+7.);
 float grain=rnd(p*339.);
 vec2 uv=id<2.?p.yz:(id<4.?p.zx:p.xy);
 float glint=rnd(vec3(uv*vec2(13.,382.),id));
 vec3 jitter=.00075*vec3(noise3(p*16.),glint,grain)+.00058*sin(12.*p+point.yzx*27.);
 vec3 tilt=.0016*sin(vec3(3.12,6.01,5.88)*level+id);
 vec3 ns=normalize(n+jitter+tilt);
 vec3 d=refract(-v,ns,1./1.544),refl=reflect(-v,ns);
 if(dot(d,d)<.5)d=-v;
 vec3 q=p,brine=brineBox(p,d);
 float F=.046+.954*pow(1.-sat(dot(v,ns)),5.);
 vec3 ret=vec3(0.),dust=vec3(0.);
 float power=1.,path=0.,edges=0.;
 for(int k=0;k<5;k++){
  vec3 b=extent;
  vec3 t=(b-sign(d)*clamp(q,-b+.00015,b-.00015))/max(abs(d),vec3(.00001));
  float lengthRay=min(min(t.x,t.y),t.z);
  vec3 wall=normalize(sign(d)*step(t,vec3(lengthRay)));
  if(k==0)dust=microVeil(q,d,lengthRay);
  path+=power*lengthRay;
  q+=d*lengthRay;
  vec3 z=backTerrace(q/b,wall);
  edges+=power*(z.y+.3*z.x);
  vec3 outgoing=refract(d,-wall,1.544);
  float through=step(.01,dot(outgoing,outgoing));
  float fres=.046+.954*pow(1.-sat(dot(d,wall)),5.);
  if(through>.5){
   ret+=power*(1.-fres)*(.74*windowLight(outgoing)+.23*windowLight(reflect(d,wall))+.014);
  }
  ret+=power*vec3(.025,.046,.071)*(.25+.75*z.x);
  power*=mix(.934,fres,through);
  if(power<.012)break;
  d=reflect(d,wall);q+=d*.0004;
 }
 vec3 tint=tone==2?vec3(1.,.65,.477):(tone==0?vec3(.955,.983,1.):vec3(.859,.958,1.));
 vec3 trans=pow(tint,vec3(.62*path));
 vec3 fade=vec3(1.)-exp(-cloud*vec3(.9,1.,1.12)*(.18+1.5*cold)*path);
 float light=dotP(ns,lamp);
 vec3 c=trans*ret;
 c+=dust*.7+.075*edges*vec3(.71,.93,1.)+brine*(1.-.8*cloud);
 c=mix(c,tint*(.32+.6*light+.22*cold+.038*grain),fade*.86);
 vec3 reflected=environment(refl,.039+.079*cloud);
 c=c*(1.-F)+F*reflected;
 float wear=smoothstep(.25,.8,noise3(p*vec3(3.1,3.7,2.9)+id*3.));c+=face*(.012+.10*wear*wear+.05*glint*wear+.05*edges)+rim*(.05+.09*wear);
 c*=.992+.012*grain;
 c+=.0009*pow(grain,10.);
 float alpha=clamp(.56+.24*face+.38*F+.32*cloud+.47*max(max(c.r,c.g),c.b),.56,1.);
 return vec4(displayRGB(c),alpha);
}
vec4 distantIon(){
 float fog=density.y;
 vec2 uv=meta.xy;
 float rho=dot(uv,uv);
 float edge=max(1.4*fwidth(rho),.004)+.14*smoothstep(.5,1.95,fog);
 float cover=1.-smoothstep(1.-edge,1.+edge,rho);
 if(cover<=0.)discard;
 vec3 forward=normalize(n0),right=normalize(cross(vec3(0.,1.,0.),forward)),up=cross(forward,right);
 vec3 n=normalize(right*uv.x+up*uv.y+forward*sqrt(max(1.-rho,.00001)));
 vec3 r=reflect(-forward,n),l=model*lamp;
 float nl=max(0.,dot(n,l)),nv=max(0.,dot(n,forward));
 float rim=pow(1.-nv,2.3);
 vec3 base=loc.w<.5?vec3(.289,.174,.967):vec3(.028,.672,.413);
 vec3 c=base*(.085+.72*nl+.26*sat(.5+.5*n.y)+.12*peak(n,vec3(1.,.15,.2),4.));
 c+=vec3(.07,.112,.21)*pow(1.-nv,1.4)+vec3(.22,.36,.49)*rim;
 vec3 axes=abs(transpose(model)*n);
 c*=1.-.42*pow(max(max(axes.x,axes.y),axes.z),11.);
 c+=(.94*peak(r,l,51.)+.28*peak(r,l,8.))*vec3(1.,.979,.957);
 c+=vec3(.34,.53,.72)*peak(r,vec3(.91,.59,-.48),12.);
 vec3 painted=displayRGB(c);
 vec2 tc=vec2(uv.x,-uv.y)*.697+.5;
 float symbol=texture(ink,vec2(.5*(clamp(tc.x,.004,.996)+loc.w),.561+.435*clamp(tc.y,.01,.99))).r;
 if(labels)painted=mix(painted,vec3(.98,1.,1.),symbol*smoothstep(.5,.95,density.x)*(1.-smoothstep(.024,.232,fog)));
 float mist=1.-exp(-1.44*fog);
 vec3 haze=bright?vec3(.775,.85,.913):vec3(.055,.085,.125);
 painted=mix(painted,haze,mist);
 return vec4(painted,cover*density.x*(1.-smoothstep(.21,2.31,fog)));
}
vec3 latticeShade(vec3 n,vec3 v){
 vec3 p=point;
 vec3 refl=reflect(-v,n);
 vec3 sky=environment(refl,.185);
 vec3 base=loc.w<.5?vec3(.277,.221,.95):vec3(.012,.61,.328);
 if(group==5)base=vec3(.39,.53,.66);
 float nv=sat(dot(n,v));
 float nl=dotP(n,lamp);
 vec3 nn=model*n;
 float f=.027+.38*pow(1.-nv,3.);
 vec3 c=base*(.11+.76*nl+.26*sat(.5+.5*nn.y)+.16*peak(nn,vec3(1.,.2,.38),4.));
 c+=vec3(.092,.14,.21)*pow(1.-nv,1.72);
 if(group==4){
  vec3 toward=abs(n);
  float axial=max(toward.x,max(toward.y,toward.z));
  float shade=1.-(.117+.164*packing)*pow(axial,12.);
  c*=shade;
 }
 c+=sky*(f+.006)+.75*peak(refl,lamp,79.);
 if(group==4)c=mix(c,c*.45+vec3(1.,.13,.07)*(.35+.9*pow(1.-nv,1.6)),density.x);
 float dz=(model*p).z/span;
 c*=.80+.419*dz;
 if(group==5){
  float t=length(p-loc.xyz);
  c*=.49+.49*G((t-.5)*4.);
 }else{
  vec3 toCam=normalize(transpose(model)*vec3(0.,0.,span/.17)-loc.xyz);
  vec3 ax=normalize(cross(transpose(model)*vec3(0.,1.,0.),toCam));
  vec2 uv=vec2(dot(n,ax),-dot(n,cross(toCam,ax)))*.69+vec2(.5);
  if(labels&&max(abs(uv.x-.5),abs(uv.y-.5))<.49){
   vec2 at=vec2(.5*(uv.x+loc.w),.561+.435*uv.y);
   float symbol=texture(ink,at).r;
   c=mix(c,vec3(1.),symbol*.98);
  }
 }
 return c;
}
vec3 uvl(vec3 c){float l=dot(c,vec3(.3,.5,.2));return vec3(.17,.12,.46)*(.18+1.1*l);}
void main(){
 vec3 eye=transpose(model)*vec3(0.,0.,span/.17);
 vec3 v=normalize(eye-point),n=normalize(n0);
 float a=azimuth-.65;
 room=mat3(cos(a),0.,sin(a),0.,1.,0.,-sin(a),0.,cos(a))*model;
 lamp=transpose(room)*normalize(vec3(-.76,.78,.72));
 if(mode==2){color=vec4(vec3(.50,.76,.90)*.75,.75);return;}
 if(group==0){color=bottle(n,v);if(mode==1)color.rgb=uvl(color.rgb);return;}
 if(group==3){color=mineral(n,v);if(mode==1)color.rgb=uvl(color.rgb);color.rgb*=color.a;return;}
 if(group==6){color=distantIon();if(mode==1)color.rgb=uvl(color.rgb);return;}
 vec3 c=group==1?steel(n,v):group==2?saltPowder(n,v):latticeShade(n,v);
 color=vec4(displayRGB(c),1.);if(mode==1)color.rgb=uvl(color.rgb);
}`;
/* 루페 소금 모듈 (b1467) — 원본: ChatGPT가 만든 Salt Viewer (과산 제공). 0 소금통 · 1 암염 결정 · 2 결정 구조(LP_SLM: 0 끝없이 · 1 단위세포 · 2 Na 이웃 · 3 Cl 이웃 · 4 밀어 보기). LP_SLQ = 슬라이더 값(모드별), LP_SLT = 떨림 시계 */
const Y=a=>[cs(a),0,-sn(a),0,1,0,sn(a),0,cs(a)],rot=(y,p,r)=>mul(Z(r),mul(X(p),Y(y))),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),PI=Math.PI,TAU=2*PI,{sin,cos,abs,sqrt,pow}=Math,LT=matchMedia('(pointer:coarse)').matches;
function lettering(){
 const data=new Uint8Array(512*512),run=atob("/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8AaQX/ALAGCQUmCAoF/wCwBwgFIw4HBf8AsAcIBSIPBwX/ALAIBwUhEAcF/wCwCAcFIAcHAwcF/wCwCQYFHwYLAQcF/wCwCgUFCQoMBRQF/wCwBQEEBQUHDgoFFAX/ALAFAQUEBQcPCAUVBf8AsAUCBAQFBw8IBRUF/wCwBQIFAwUHAggGBwUVBf8AsAUDBAMFEgUHBRUF/wAodhIFAwUCBQoNBwUVBRN2nnYSBQQEAgUIDwcFFQUTdv8AJwUEBQEFBxAHBRUF/wCwBQUEAQUGBgYFCAUUBf8AsAUFCgYFBwUIBRQF/wCwBQYJBgUGBggGCwEHBf8AsAUGCQYGBAcJBwcDBwX/ALAFBwgGEQoQBwX/ALAFCAcHEAsPBwX/ALAFCAcICQEFDA4HBf8AsAUJBgkGAwUPCAoF/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wCNDf8A8BUPA0AD/wCUGg0DQAM6JTZRqwwKCAsDPwU5JTZRqQsQBwgEPwU5JTZQqQoVBQcEPgY+GjwSDw4PEqgJGAYFBD4HQBQ/DxIOEw6nCRoOPgdBEkANFA4VDKYJHQw9CEIQQQsWDhYLpQkfCz0JQRBBChcOGAmkCSALPApBEEEJGA4YCaMKIQo8C0EOQggZDhkIowkjCTwLQQ5CCBkOGgeiCiQIOwxBDkIHGg4aB6IKJAg7DUAOQgcaDhsGoQomBzsNQA5CBhsOGwahCiYHOg8/DkIGGw4bBqEKJwY6Dz8OQgYbDhwFoQonBjkQPw5CBhsOHAWgCycGORE+DkIFHA4cBaALKAU5AwENPg5CBRwOHAWgCygFOAMCDj0OQgUcDhwFoAsoBTgDAg49DkIFHA4dBKALKAU3AwQNPQ5CBRwOHQSgDCgENwMEDjwOQgUcDh0EoAwoBDcDBQ08DkIEHQ4dBKAMKAQ2AwYOOw5CBB0OHQSgDScENgMGDjsOQgQdDh0EoA0nBDUEBw07DkIEHQ4eA6AOJgQ1AwgOOg5CBB0OHgOgDl8DCA46DkIEHQ4eA6EOXQMKDjkOQgQdDh4DoQ9cAwoOOQ5jDsIQWgQLDTkOYw7DEFkDDA44DmMOwxFYAwwOOA5jDsMTVQMODjcOYw7EE1QDDg43DmMOxRRSAw8NNw5jDsUVUAMQDjYOYw7GFk4DEA42DmMOxxZMAxINNg5jDscYSgMSDjUOYw7IGUgDEg41DmMOyRlGAxQONA5jDsoaRAMUDjQOYw7LGkIDFg00DmMOzRpAAxYOMw5jDs4bPgMWDjMOYw7PGzwDGA4yDmMO0Rs6AxgOMg5jDtIbOAMZDjIOYw7UGjcDGg4xDmMO1Rs1AxoOMQ5jDtcaMwMcDjAOYw7YGjIDHA4wDmMO2howAxwOMA5jDtwZLgMeDi8OYw7dGS0DHg4vDmMO3xgrAyAOLg5jDuAYKgMgDi4OYw7iFioDIA4uDmMO4xYoMy0OYw7lFSczLQ5jDuYVJTUsDmMO5xQlAyQOLA5jDukTJAMkDiwOYw7qEiMDJg4rDmMO6xEjAyYOKw5jDsEEJxEhAycPKg5jDsEEKBAhAygOKg5jDsEEKBAhAygOKg5jDsEEKRAfAykPKQ5jDsEEKg8fAyoOKQ4uAzIOwQQqDx4DKw4pDi4DMg7BBCsOHgMsDigOLgMyDsEEKw4eAywOKA4uAzIOwQUqDh0DLQ8nDi0EMg7BBSsNHQMuDicOLQQyDsEFKw0dAi8OJw4tBDIOwQUrDRwDMA4mDi0EMg7BBSsNHAMwDiYOLQQyDsEGKg0bAzEPJQ4tBDIOwQYqDRsDMg4lDiwFMg7BBioMHAMyDiUOLAUyDsEHKQwbAzMPJA4sBTIOwQcpDBsDNA4kDiwFMg7BBykMGgQ0DyMOKwYyDsEIJwwbBDUOIw4rBjIOwQgnDBsENQ4jDisGMg7BCSYLGwU1DyIOKgcyDsEKJQsbBDcOIg4qBzIOwQokCxsGNg8hDikIMg7BCyMKGwc2DyEOKQgxEMAMIQsbBzYQIA8nCTEQwA0fCxsINhAfECYKMRDADh0LGwo1ER4QJAwwEr8PGwsbDDQSHBIiDS8UvgQFBxkLGg8xFRsTHhAuFr0EBwcVCxoULBkXGBcUKxy6BAkHEQwaGyAiDUsjKrMDDAkKDRwbICINSyMqswMOHB4bICINSyMqswMQF/8A7g7/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wBZCAwGCwgMAwgDBgMHBAcEFgcHAwYDCAMQBgwJCQMICAwK/wACCQoKCQoKAwgDBgMHBAcEFQkGAwYDCAMOCgoKCAMICgoK/wABAwYBCQQEBAgDBAQJAwgDBgMHBQUFEwQGAQYDBgMIAw0EBAQJAwQEBwMIAwQECQP/AAgDEAMGAwgDBgMIAwgDBgMHBQUFEwMOAwYDCAMNAwYDCQMFAwcDCAMGAwgD/wAIAw8DCAMHAwcDBwMIAwYDBwYDBhIDDwMGAwgDDAMIAwgDBQMHAwgDBwMHA/8ACAYMAwgDBwMHAwcDCAMGAwcDAQIDAgEDEgMPAwYDCAMMAwgDCAMFAwcDCAMHAwcD/wAJCAkDCAMHAwcDBwMIAwYDBwMBAwEDAQMSAw8MCAMMAwgDCAMEAwgDCAMHAwcJ/wAECAgDCAMHAwcDBwMIAwYDBwMCAgECAgMSAw8MCAMMAwgDCAoIAwgDBwMHCf8ABwYHAwgDBwMHAwcDCAMGAwcDAgUCAxIDDwMGAwgDDAMIAwgKCAMIAwcDBwP/ABADBwMIAwcDBgQHAwgDBgMHAwMDAwMSAw8DBgMIAwwDCAMIAwQDCAMIAwYEBwP/ABADCAMGAwgDBgMIAwgDBgMHAwMDAwMTAw4DBgMIAw0DBgMJAwUDBwMIAwYDCAP/AAgCBgMIBAQECAMEBAkDCQMEAwgDCQMTBAYBBgMGAwgDDQQEBAkDBQQGAwgDBAQJA/8ACAoKCgkKCgMJCggDCQMVCQYDBgMICgcKCgMGAwYDCAoKCv8AAggNBgsIDAMLBgoDCQMWBwcDBgMICgkGDAMGBAUDCAgMCv8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/ACAJuRP/ACwJjhAbE/8ALAmJGhYTjhccE1cJhSETE44XHBNXCYMmEBOOGBsTVwmBKw0TjhgbE1cJfy8LE44ZGhNXCX0xCxOOGRoTVwl8MgsTjhoZE1cJejQLE44aGRNXCXk1CxOOGxgTVwl4NgsTjhwXE1cJdzcLE44cFxNXCXY4CxOOHRYTVwl1OQsTjh0WE1cJdB4MEAsTjh4VE1cJcxwTDAsTjh4VE0YrYhoYCQsTGitJHxQTRithGR0GCxMaK0kfFBNGK2AZIAQLExorSSATExwSGCtgGCMCCxMaK0kgExMVHhMrXxglAQsTGitJIRITECYQK18XMhMaK0khEhMOKw0rXhczExorSSIREw4sDCteFjQTGitJIhETDi4KK14WNBMaK0kjEBMOLxoJbhY1E44kDxMOMBkJbhY1E44TARAPEw4xGAluFTYTjhMBEQ4TDjEYCW0WNhOOEwIQDhMOMhcJbRY2E44TAhENEw4zFgltFTcTjhMDEA0TDg0NGRYJbRU3E44TAxEMEw4JFRYVCW0VNxOOEwQQDBMOBhoUFQlsFjcTjhMEEQsTDgMeExUJbBU4E44TBRALEw4BIRMUCWwVOBOOEwURChMwExQJbBU4E44TBhAKEzATFAlsFTgTjhMGEQkTMRIUCWwVOBOOEwcQCRMxEhQJbBU4E44TBxEIEzETEwlsFTgTjhMIEQcTMRMTCWwVOBOOEwkQBxMxE4gVOBOOEwkRBhMdJ4gVOBOOEwoQBhMYLIgVOBOOEwoRBRMVL4gVOBOOEwsQBRMSMogVOBOOEwsRBBMRM4gVOBOOEwwQBBMPNYgWNxOOEwwRAxMONokVNxOOEw0QAxMNN4kVNxOOEw0RAhMMOIkVNxOOEw4QAhMMOIkWNhOOEw4RARMLOYkWNhOOEw8QARMLGA4TihU2E44TDyQKFhETihY1E44TECMKFBMTihY1E44TESIKExQTixY0E44TESIJFBQTixY0E44TEiEJExUTixczE44TEiEJExQUjBcyE44TEyAJExQUjBglAQsTjhMTIAkTFBSNGCMCCxOOExQfCRMTFY0ZIAQLE44TFB8JExMVjhkdBgsTjhMVHgkUERaPGhgJCxOOExUeCRQQF48cEwwLE44TFh0JFQ4YkB8LEAsTjhMWHQoVCxqROQsTjhMXHAoXBxySOAsTjhMXHAo6kzcLE44TGBsLOZQ2CxOOExkaCzmVNQsTjhMZGgwkAROWNAsTjhMaGQ0iAhOXMwsTjhMaGQ0hAxOZMQsTjhMbGA4fBBObLwsTjhMbGA8dBROcLA0TjhMcFxEZBxOfJhATjhMcFxIXCBOhIRMT6RLCGv8AFgvLD/8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wAb");
 let j=0;for(let k=0;k<run.length;k++){let end=j+run.charCodeAt(k);if(k&1)data.fill(255,j,end);j=end}return data
}


const unit=p=>{let l=Math.hypot(...p)||1;return p.map(x=>x/l)};
const tr=(M,[x,y,z])=>[M[0]*x+M[3]*y+M[6]*z,M[1]*x+M[4]*y+M[7]*z,M[2]*x+M[5]*y+M[8]*z];
function mesh(){
 const v=[],f=[];
 function vertex(p,n,data=[0,0,0]){v.push(...p,...n,...data);return v.length/9-1}
 function quad(a,b,c,d){f.push(a,b,c,a,c,d)}
 function end(){return {v:new Float32Array(v),i:new Uint32Array(f)}}
 return {vertex,quad,tri:(a,b,c)=>f.push(a,b,c),end}
}
function lathe(rows,N,facets=0){
 let m=mesh();
 for(let j=0;j<rows.length-1;j++){
  let [r,y,w=0]=rows[j],[r1,y1,w1=0]=rows[j+1];
  const ny=r-r1,nr=y1-y;
  for(let i=0;i<N;i++){
   let t=i*TAU/N;
   function end(t,e){
    const a=(e?r1:r),b=(e?y1:y),f=e?w1:w;
    const half=PI/12,k=facets?((t+TAU+half)%(half*2))-half:0;
    const facet=Math.sign(k)*Math.min(abs(k),(.2618-abs(k))*5);
    const angle=t-facet*f,amp=Math.min(.03,1/cos(k)-1);
    let rad=a*(1+f*(amp-.015)),gg=0;
    if(!facets&&f>0){rad+=f*.00185*cos(96*t);gg=f*.24*sin(96*t)}
    const adj=rows[j+(e?2:-1)]||[a,b];
    const [dr,dy]=unit([(adj[1]-b)*(e?1:-1),(a-adj[0])*(e?1:-1)]);
    const [cr,cy]=unit([nr,ny]),smooth=(dr*cr+dy*cy>.36)?.98:.06;
    const n=unit([(cr+smooth*dr)*sin(angle+gg),cy+smooth*dy,(cr+smooth*dr)*cos(angle+gg)]);
    return m.vertex([sin(t)*rad,b,cos(t)*rad],n,[f,0,0]);
   }
   m.quad(end(t,0),end(t+TAU/N,0),end(t+TAU/N,1),end(t,1))
  }
 }
 return m.end()
}
const glass=()=>lathe([
 [0,-.93],[.31,-.93],[.36,-.946],[.413,-.956],[.444,-.949],[.462,-.929],[.474,-.886],[.472,-.844],[.453,-.831],[.455,-.808],[.479,-.78,.65],[.476,-.743,1],[.435,.102,1],[.431,.274,1],[.424,.338,.91],[.402,.407,.79],[.365,.466,.42],[.311,.524],[.297,.556],[.297,.593],[.34,.60],[.347,.621],[.338,.655],[.296,.664],[.297,.728],[.262,.728],[.262,.514],[.325,.444],[.362,.391,.36],[.391,.314,.58],[.42,-.72,.58],[.409,-.768],[.38,-.81],[.316,-.828],[0,-.828]],192,1);
const lid=()=>lathe([[0,.669],[.327,.669],[.356,.667],[.366,.673],[.372,.685],[.372,.699],[.368,.707],[.357,.711],[.36,.719,1],[.36,.79,1],[.358,.795],[.363,.801],[.366,.81],[.363,.823],[.355,.831],[.342,.832],[.338,.839],[.342,.853],[.338,.873],[.33,.893],[.31,.913],[.279,.932],[.244,.943],[.21,.95],[.178,.954],[.145,.957],[.098,.96],[0,.962]],384);
function pile(){
 let m=mesh(),state=9657;
 function r(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
 function rise(x,z){return .046-.26*(x*x+z*z)+.055*x+.009*sin(x*12+4*z)+.002*cos(z*42)}
 const L=144;
 for(let j=0;j<=42;j++)for(let i=0;i<L;i++){
  let a=i*TAU/L,b=Math.min(1,(42-j)/39);
  let lo=j<2,R=j==0?0:j==1?.388:j==2?.409:.393*b;
  let x=sin(a)*R,z=cos(a)*R;
  let k=m.vertex([x,lo?-.805:j==2?-.725:rise(x,z),z],j<2?[0,-1,0]:j<4?[sin(a),.03,cos(a)]:unit([.52*x-.055,1,.52*z]),[j>=3?1:0,0,.5]);
  if(j>0){let next=i<L-1?k+1:k-L+1;m.quad(k-L,next-L,next,k)}
 }
 for(let i=0;i<(LT?2700:5900);i++){
  const along=i<(LT?1100:2160),R=along?.392:.385*sqrt(r()),a=r()*TAU,x=R*sin(a),z=R*cos(a),y=rise(x,z)-(along?.68*r():0)+.011*(r()-.5);
  const A=rot(r()*360,r()*180,r()*180),h=.0048+.0087*r(),v0=r(),light=along?1:0;
  for(let k=0;k<3;k++)for(let s of [-1,1]){
   let q=[],n=[0,0,0];n[k]=s;n=tr(A,n);
   for(let [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    let p=[];p[k]=s*h;p[(k+1)%3]=a*h;p[(k+2)%3]=s*b*h;
    const d=tr(A,p);q.push(m.vertex([x+d[0],y+d[1],z+d[2]],n,[1,1+light,v0]))
   }m.quad(...q)
  }
 }
 return m.end()
}
function crystal(){
 const m=mesh(),ext=[.98,.932,1],cut=.015;
 const vertex=(pos,normal,face,band,w)=>{
  const p=pos.map((x,i)=>x*ext[i]);
  return m.vertex(p,unit(normal.map((x,i)=>x/ext[i])),[face,band,w])
 };
 function corner(k,a,b,c){let p=[];p[k]=a;p[(k+1)%3]=b;p[(k+2)%3]=c;return p}
 const levels=[.985,.947,.882,.854,.79,.711,.669,.574,.489,.459,.375,.265,.213];
 for(let k=0;k<3;k++)for(let s of [-1,1]){
  const u=(k+1)%3,v=(k+2)%3,id=2*k+(s>0?1:0);
  const layers=[{x:0,y:0,w:1-cut,h:1-cut,z:1,j:0}];
  let z=1;
  for(let j=1;j<levels.length;j++){
   const r=levels[j],dx=(1-r)*(.092*sin(4*id+1.2)+.012*sin(id+1.86*j)),dy=(1-r)*(.081*cos(2.5*id+.2)+.016*cos(.97*id+j));
   const w=r+.011*sin(j*1.78+id)*(.23+.77*(1-r)),h=r+.013*cos(j*1.73+id)*(.23+.77*(1-r));
   const depth=2.1*(.006+.008*(.5+.5*cos(j*1.22+id)))*(id===3?1.13:.89);
   layers.push({x:dx,y:dy,w,h,z,j});
   z-=depth;
   layers.push({x:dx,y:dy,w:w-.004,h:h-.004,z,j})
  }
  function loop(a){return [[1,-1],[1,1],[-1,1],[-1,-1]].map(([x,y])=>corner(k,s*a.z,a.x+x*a.w,a.y+s*y*a.h))}
  for(let t=0;t<layers.length;t++){
   let a=layers[t],b=layers[t+1],pa=loop(a),pb=b&&loop(b);
   const top=corner(k,s,0,0);
   if(!b){m.quad(...pa.map(p=>vertex(p,top,id,a.j,0)));break}
   for(let f=0;f<4;f++){
    const g=(f+1)%4,isWall=a.z!==b.z;
    const norm=isWall?corner(k,s*.004/(a.z-b.z),[-1,0,1,0][f],s*[0,-1,0,1][f]):top;
    m.quad(...[pa[f],pa[g],pb[g],pb[f]].map(p=>vertex(p,norm,id,a.j,isWall?1:0)))
   }
  }
 }
 for(let k=0;k<3;k++)for(let s of [-1,1])for(let t of [-1,1]){
  const f=(a,b,c)=>corner(k,a,b,c),d=1-cut;
  const p=[f(-d,s,t*d),f(d,s,t*d),f(d,s*d,t),f(-d,s*d,t)];
  if(s*t>0)p.reverse();
  m.quad(...p.map(a=>vertex(a,f(0,s,t),-1,0,2)))
 }
 for(let a of [-1,1])for(let b of [-1,1])for(let c of [-1,1]){
  const n=[a,b,c],verts=n.map((_,j)=>vertex(n.map((x,i)=>i===j?x:x*(1-cut)),n,-1,0,2));
  if(a*b*c<0)verts.reverse();m.tri(...verts)
 }
 return m.end()
}
function lattice(n,central){
 let sites=[],sticks=[];
 for(let x=-n;x<=n;x++)for(let y=-n;y<=n;y++)for(let z=-n;z<=n;z++){
  if(central!=null&&abs(x)+abs(y)+abs(z)>1)continue;
  const k=central==null?(n===1?0:1):central;
  sites.push([x,y,z,(k+x+y+z)&1])
 }
 if(central==null)for(let p of sites)for(let d=0;d<3;d++){
  let q=p.slice(0,3);q[d]++;
  if(q[d]<=n&&(central==null||q.reduce((a,t)=>a+abs(t),0)<=1))sticks.push([...p.slice(0,3),d])
 }
 return {sites,sticks}
}
function sprite(){
 const m=mesh();
 for(const p of [[-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0]])m.vertex(p,[0,0,1]);
 m.quad(0,1,2,3);return m.end()
}
function sphere(){
 const m=mesh(),N=36,M=24;
 for(let i=0;i<=M;i++)for(let j=0;j<N;j++){
  const a=TAU*j/N,b=PI*i/M;
  const n=[cos(a)*sin(b),cos(b),sin(a)*sin(b)];
  let k=m.vertex(n,n),l=j==N-1?k-N+1:k+1;
  if(i>0)m.quad(k-N,l-N,l,k)
 }
 return m.end()
}
function link(){
 const m=mesh(),N=14;
 for(let k=0;k<N;k++){
  let t=k*TAU/N,x=cos(t),z=sin(t);
  m.vertex([x,0,z],[x,0,z]);m.vertex([x,1,z],[x,0,z]);
  m.quad(2*k,2*k+1,(2*k+3)%(2*N),(2*k+2)%(2*N))
 }
 return m.end()
}

const smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u)},osc=(x,y,z,T)=>{const q=TAU/32;return [.0052*sin(T*11+q*(x*7+y*3+z*13))+.0018*sin(T*17+q*(z*9-y*11)),.0052*cos(T*12.7+q*(x*3-y*7+z*9))+.0018*sin(T*18.3+q*(x*9-y*11)),.0052*sin(T*9.2+q*(x*13+y*5-z*3))+.0018*cos(T*15.6+q*(y*7-z*11))]};
const OFF=[];for(let x=-10;x<=10;x++)for(let y=-10;y<=10;y++)for(let z=-10;z<=10;z++)if(x*x+y*y+z*z<=100)OFF.push([x,y,z]);
/* 끝없는 격자: 앞은 또렷하고 뒤로 갈수록만 흐려짐. 앞쪽은 시선에 수직인 면에서 잘라 냄 */
function field(M,C,T,ax,ay,mg){const wide=ax>ay,L=[],a=Math.round(C[0]),b=Math.round(C[1]),c=Math.round(C[2]);
 for(const o of OFF){const I=a+o[0],J=b+o[1],K=c+o[2],x=I-C[0],y=J-C[1],z=K-C[2],vz=M[2]*x+M[5]*y+M[8]*z;if(vz>1.5||vz<-6.5)continue;const w=(3.17-vz*.36)/mg,X=M[0]*x+M[3]*y+M[6]*z,Yy=M[1]*x+M[4]*y+M[7]*z;if(abs(X)>ax*w+.7||abs(Yy)>ay*w+.7)continue;
  const r2=X*X+Yy*Yy,sx=abs(X)/(ax*w),sy=abs(Yy)/(ay*w),ed=wide?smooth(.34,.74,Math.hypot(sx,sy*.42)):smooth(.40,.80,Math.hypot(sy,sx*.30)),al=smooth(0,.17,1.5-vz)*smooth(-6.5,-4.6,vz)*(1-smooth(44,84,r2))*(1-.97*ed);if(al<.012)continue;const d=T===null?[0,0,0]:osc(I,J,K,T);
  L.push([x+d[0],y+d[1],z+d[2],(I+J+K)&1,al,.052*pow(Math.max(0,.7-vz),1.55)+.5*ed,vz])}
 L.sort((p,q)=>p[6]-q[6]);return L}
const block=[];for(let x=-2;x<=2;x++)for(let y=-2;y<=1;y++)for(let z=-2;z<=2;z++)block.push([x,y,z,(1+x+y+z)&1]);
/* 밀어 보기: 위 두 층이 옆으로 한 칸. 같은 전하끼리 마주 보면(p≥.72) 위로 튕겨 나감 */
function push(p,T){const s=Math.min(1,p/.72),k=smooth(.72,1,p),hot=smooth(.42,.70,p)*(1-smooth(.80,1,p));return block.map(([x,y,z,t])=>{const d=T===null?[0,0,0]:osc(x,y,z,T),up=y>=0,sh=hot*.018,a=-.16*k;let X=x-.5*s+(up?s:0),Yy=y+.5;if(up){X+=.35*k;Yy+=1.55*k;const c=cos(a),n=sin(a),q=X;X=q*c-Yy*n;Yy=q*n+Yy*c}else Yy-=.5*k;return [X+d[0]+(T===null?0:sh*sin(T*90+x*3+z)),Yy+d[1],z+d[2],t,y===0||y===-1?hot:0,0,0]})}
const cells=[null,lattice(1),lattice(1,0),lattice(1,1)],SPAN=[1.167,1.817,3.17],SP2=[3.17,2.41,1.755,1.755,3.75];
window.LP_HAL=function(g){
 const P=prog(g,VS,FS),Lc={},u=k=>k in Lc?Lc[k]:(Lc[k]=g.getUniformLocation(P,k)),M={},mk={glass,lid,pile,crystal,sphere,link,sprite},ID={glass:0,lid:1,pile:2,crystal:3,sphere:4,link:5,sprite:6};
 const buf=g.createBuffer(),wb=g.createBuffer();
 const vao=k=>{if(M[k])return M[k];const m=mk[k](),v=g.createVertexArray();g.bindVertexArray(v);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,m.v,g.STATIC_DRAW);for(let j=0;j<3;j++){g.enableVertexAttribArray(j);g.vertexAttribPointer(j,3,g.FLOAT,false,36,12*j)}g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,m.i,g.STATIC_DRAW);g.bindVertexArray(null);return M[k]={v,n:m.i.length}};
 const al=g.getParameter(g.UNPACK_ALIGNMENT),fy=g.getParameter(g.UNPACK_FLIP_Y_WEBGL),pm=g.getParameter(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
 const a=new Uint8Array(64*64*64);for(let i=0;i<a.length;i++){let n=i+6761;n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);a[i]=(n^(n>>>16))&255}
 const T3=g.createTexture();g.activeTexture(g.TEXTURE0+7);const o0=g.getParameter(g.TEXTURE_BINDING_3D);g.bindTexture(g.TEXTURE_3D,T3);g.texImage3D(g.TEXTURE_3D,0,g.R8,64,64,64,0,g.RED,g.UNSIGNED_BYTE,a);for(const p of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_3D,p,g.LINEAR);g.bindTexture(g.TEXTURE_3D,o0);
 /* 글자 그림: 가장자리 계단을 없애려고 두 배로 키워 살짝 번지게 한 뒤 씀 */
 const LD=lettering(),c1=document.createElement('canvas');c1.width=c1.height=512;const x1=c1.getContext('2d'),im=x1.createImageData(512,512);for(let i=0;i<LD.length;i++){im.data[4*i]=im.data[4*i+1]=im.data[4*i+2]=LD[i];im.data[4*i+3]=255}x1.putImageData(im,0,0);const c2=document.createElement('canvas');c2.width=c2.height=1024;const x2=c2.getContext('2d',{willReadFrequently:true});x2.imageSmoothingQuality='high';x2.filter='blur(1.6px)';x2.drawImage(c1,0,0,1024,1024);const px=x2.getImageData(0,0,1024,1024).data,R8=new Uint8Array(1024*1024);for(let i=0;i<R8.length;i++)R8[i]=clamp((px[4*i]-88)*3.2,0,255);
 g.activeTexture(g.TEXTURE0+4);const TI=g.createTexture();TX.push([4,TI]);g.bindTexture(g.TEXTURE_2D,TI);g.texImage2D(g.TEXTURE_2D,0,g.R8,1024,1024,0,g.RED,g.UNSIGNED_BYTE,R8);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.activeTexture(g.TEXTURE0);
 g.pixelStorei(g.UNPACK_ALIGNMENT,al);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,fy);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pm);
 return {draw(o){const V=window.LP_SLQ||{},m=o.id===2?(window.LP_SLM||0):-1,tone=o.preset||0,T=window.LP_SLT===undefined?null:window.LP_SLT,wire=!!o.wire;
  const need=o.id===0?['lid','pile','glass']:o.id===1?['crystal']:m===0&&!wire?['sprite']:['sphere','link'];const ab=g.getParameter(g.ARRAY_BUFFER_BINDING);need.forEach(vao);
  const s=begin(g,P,null),bl=g.isEnabled(g.BLEND),dm=g.getParameter(g.DEPTH_WRITEMASK);g.disable(g.CULL_FACE);g.activeTexture(g.TEXTURE0+7);const o3=g.getParameter(g.TEXTURE_BINDING_3D);g.bindTexture(g.TEXTURE_3D,T3);g.uniform1i(u('field'),7);g.uniform1i(u('ink'),4);g.activeTexture(g.TEXTURE0);
  const up=(o.ph?.10:o.id===2&&m===0?.06:.13)*o.asp[1],fl=o.id===0?(V.f===undefined?.78:V.f):o.id===1?(V.c===undefined?[.5,.05,.16][tone]:V.c):0,pk=wire?-.55:o.id!==2?1:m===0?1:m===1?(V.i===undefined?.27:V.i):m===4?.82:1,sp=o.id===2?SP2[m]:SPAN[o.id];
  g.uniform4f(u('framing'),o.asp[0],o.asp[1],0,up);g.uniformMatrix3fv(u('model'),false,o.R);g.uniform1f(u('zoom'),o.zoom);g.uniform1f(u('span'),sp);g.uniform1f(u('azimuth'),o.angle*PI/180);g.uniform1f(u('fill'),fl);g.uniform1f(u('packing'),pk);g.uniform1i(u('tone'),tone);g.uniform1i(u('labels'),wire?0:1);g.uniform1i(u('mode'),wire?2:o.uv?1:0);
  const dr=(k,sites,wr)=>{const q=vao(k);g.bindVertexArray(q.v);g.uniform1i(u('group'),ID[k]);if(!sites){g.drawElements(wire?g.LINES:g.TRIANGLES,q.n,g.UNSIGNED_INT,0);return}
   const n=wr?4:7,D=new Float32Array(n*sites.length);for(let i=0;i<sites.length;i++)D.set(sites[i],i*n);g.bindBuffer(g.ARRAY_BUFFER,wr?wb:buf);g.bufferData(g.ARRAY_BUFFER,D,g.DYNAMIC_DRAW);g.enableVertexAttribArray(3);g.vertexAttribPointer(3,4,g.FLOAT,false,4*n,0);g.vertexAttribDivisor(3,1);if(!wr){g.enableVertexAttribArray(4);g.vertexAttribPointer(4,2,g.FLOAT,false,28,16);g.vertexAttribDivisor(4,1)}g.drawElementsInstanced(g.TRIANGLES,q.n,g.UNSIGNED_INT,0,sites.length)};
  const on=()=>{g.enable(g.BLEND);g.blendFuncSeparate(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA,g.ONE,g.ONE_MINUS_SRC_ALPHA)};
  if(o.id===0){dr('lid');if(!wire&&fl>0)dr('pile');if(wire)dr('glass');else{on();g.enable(g.CULL_FACE);g.depthMask(false);g.cullFace(g.FRONT);dr('glass');g.cullFace(g.BACK);dr('glass');g.depthMask(true)}}
  else if(o.id===1)dr('crystal');
  else if(m===0&&!wire){const C=[.35,.2+(T||0)*.11,.15+(T||0)*.16].map(v=>v%32);on();g.disable(g.DEPTH_TEST);dr('sprite',field(o.R,C,T,1/o.asp[0],1/o.asp[1],o.zoom));g.enable(g.DEPTH_TEST)}
  else{const c=m===4?null:cells[Math.max(1,m)],S=c?c.sites.map(([x,y,z,t])=>{const d=T===null?[0,0,0]:osc(x,y,z,T);return [x+d[0],y+d[1],z+d[2],t,0,0,0]}):push(V.p||0,T);if(m===1||wire&&m===0)dr('link',c.sticks,1);dr('sphere',S)}
  g.disable(g.CULL_FACE);g.cullFace(g.BACK);if(!bl)g.disable(g.BLEND);g.depthMask(dm);g.bindVertexArray(null);g.bindBuffer(g.ARRAY_BUFFER,ab);g.activeTexture(g.TEXTURE0+7);g.bindTexture(g.TEXTURE_3D,o3);g.activeTexture(g.TEXTURE0);end(g,s)}}};
})();
