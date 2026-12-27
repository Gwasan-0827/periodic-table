/* 루페 진주 모듈 — 원본: ChatGPT가 만든 Pearl Viewer (과산 제공) */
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
layout(location=0) in vec3 coord;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 aux;
uniform mat3 model,piece;
uniform vec3 offset;
uniform vec4 bounds;uniform vec2 asp;uniform float up;
uniform float zoom;
out vec3 position,source,n0,attribute3;
void main(){
 vec3 p=piece*coord+offset;
 position=p;source=coord;n0=piece*normal;attribute3=aux;
 vec3 eye=model*(p-bounds.xyz)/bounds.w;
 float w=1.-eye.z/7.2;
 gl_Position=vec4(eye.xy*zoom*asp+vec2(0.,up)*w,-eye.z*.48,w);
}`;
const FS=`#version 300 es
precision highp float;
precision highp int;
in vec3 position,source,n0,attribute3;
uniform highp sampler3D field;
uniform mat3 model,piece;
uniform vec4 bounds;
uniform vec3 seat;
uniform float opening,orient,azimuth;
uniform int group,tone;
uniform bool solo;uniform int mode;const bool bright=false;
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
vec3 laminate(vec3 n,vec3 v,vec3 l,float depthNoise,float spread){
 float nv=sat(dot(n,v)),nl=sat(dot(n,l));
 float a=sqrt(1.-.382*(1.-nv*nv)),b=sqrt(1.-.382*(1.-nl*nl));
 float incidence=.72*a+.28*b;
 vec3 waves=vec3(1./632.,1./544.,1./461.);
 float thick=394.+spread*(depthNoise-.5)+15.*(1.-nl);
 vec3 sum=vec3(0.);
 float weight=1.,total=0.;
 for(int j=0;j<6;j++){
  float layer=float(j);
  float t=thick+sin(1.72*layer+depthNoise*4.4)*17.+3.5*layer;
  vec3 phase=(4.*PI*1.60*t*incidence)*waves;
  vec3 ray=.5+.5*cos(phase+vec3(.06,.1,.17)+layer*.095);
  sum+=weight*ray;total+=weight;
  weight*=.81;
 }
 sum/=total;
 return sum-dot(sum,vec3(.29,.55,.16));
}
float glintPit(vec3 sphere,vec3 center,float radius){
 float l=length(sphere-normalize(center))/radius;
 return -.00105*G(l*1.34)+.000215*G((l-1.)*4.1);
}
vec3 pearl(vec3 n,vec3 v,vec3 local){
 float silk=fb(local*3.1+11.);
 float slow=fb(local*1.24+12.);
 float blot=fb(local*8.7+5.13);
 float fine=rnd(local*224.);
 float rip=local.y*27.+2.4*silk+.32*blot+.94*local.x*local.z+.044*fine;
 float lines=sin(6.28318*rip);
 float band=G((fract(rip)-.47)*9.);
 float scale=1.-smoothstep(.33,1.28,fwidth(rip));
 float h=(.000025*lines+.000016*band)*scale+.000067*(blot-.5)+.000013*(fine-.5);
 h+=glintPit(local,vec3(.43,.12,.95),.011);
 h+=glintPit(local,vec3(.39,.165,.95),.006);
 h+=glintPit(local,vec3(-.36,-.18,.75),.014);
 h+=glintPit(local,vec3(-.1,.61,.77),.008);
 h+=glintPit(local,vec3(.09,-.4,-.95),.012);
 h+=glintPit(local,vec3(-.085,.71,-.64),.009);
 vec3 ns=gradN(position,n,h);
 float nv=sat(dot(ns,v)),nl=sat(dot(ns,lamp));
 vec3 refl=reflect(-v,ns);
 vec3 ns2=normalize(mix(n,ns,.25));
 vec3 rv=reflect(-v,ns2);
 float fres=.047+.09*pow(1.-nv,4.)*smoothstep(0.,.30,nv);
 float density=.55*slow+.45*silk;
 vec3 stack=laminate(ns2,v,lamp,density,134.);
 vec3 base=vec3(.82,.8,.818),sheen=vec3(1.,.911,.891),deep=vec3(.712,.681,.74);
 float mass=1.,tint=.29;
 if(tone==1){
  base=vec3(.88,.66,.60);deep=vec3(.80,.45,.42);sheen=vec3(1.,.712,.743);tint=.3;
 }else if(tone==2){
  base=vec3(.868,.47,.095);deep=vec3(.786,.269,.022);sheen=vec3(1.,.726,.303);mass=.96;tint=.255;
 }else if(tone==3){
  base=vec3(.035,.044,.059);deep=vec3(.019,.021,.042);sheen=vec3(.424,.562,.517);mass=.88;tint=.44;
 }
 float H=dotP(ns2,normalize(lamp+v));
 float wave=pow(H,6.);
 float rim=pow(1.-nv,1.47);
 float lightSide=smoothstep(.04,.92,dot(lamp,ns2)*.5+.5);
 
 vec3 wall=room*rv;
 float horizon=wall.y+.19*wall.x+.16*wall.x*wall.x+.04*(blot-.5);
 float shade=.76-.29*G((horizon+.13)*2.32)*smoothstep(-.58,.53,wall.z)*(.75+.25*wall.x);
 float roll=smoothstep(.15,.86,-horizon);
 float glow=0.,power=1.;
 for(int j=0;j<6;j++){
  float k=float(j);
  glow+=power*pow(H,10.+k*3.)*(.75+.25*nl);
  power*=.8;
 }
 vec3 bloom=environment(rv,.33);
 vec3 studio=environment(refl,.074+.044*blot);
 vec3 veil=mix(deep,base,.37+.59*lightSide);
 vec3 subsurface=veil*(.25+.47*lightSide+.098*wave+.23*roll)*shade;
 subsurface+=sheen*(.072*glow+.031*roll+.037*rim)*mass;
 subsurface+=base*.082*sqrt(bloom+.007);
 vec3 orientTint=vec3(1.)+stack*vec3(1.,.86,1.05)*tint;
 float rose=sin(8.4*(1.-nv)+2.*nl+8.*density);
 float emerald=G((nv-.27+.18*nl)*4.4);
 if(tone==0)orientTint+=vec3(.06,-.054,-.02)*rose+vec3(-.062,.063,.054)*emerald;
 if(tone==1)orientTint+=vec3(.118,-.065,.02)*rose+vec3(.036,-.043,.012);
 if(tone==2)orientTint+=vec3(.056,.104,-.048)*rose;
 if(tone==3){
  float blend=.5+.5*sin(8.4*nv-2.15*nl+1.4*wall.x+7.7*density);
  vec3 peacock=mix(vec3(.048,.002,.074),vec3(.003,.100,.067),blend);
  subsurface+=peacock*(.41+.64*wave+.76*rim)*orient;
 }
 vec3 body=subsurface*mix(vec3(1.),orientTint,orient);
 body*=.968+.066*silk+.032*(blot-.5)+.009*lines*scale;
 float ao=1.;
 if(!solo){
  float low=smoothstep(-.361,-.16,position.y);
  ao=.24+.76*low;
  ao*=.25+.75*smoothstep(.02,.61,opening);
  vec3 catchLight=vec3(.95,.83,.728);
  float china=smoothstep(.12,.71,-refl.y);
  studio=mix(studio,catchLight*(.55+.9*nl),china*.85);
  float cup=smoothstep(.31,.79,-refl.z);
  studio=mix(studio,vec3(.55,.52,.46)*(1.+.57*nl),cup*.65*opening);
  body+=deep*(.07+.03*rose)*smoothstep(.17,.7,-ns.y);
 }
 body*=mix(tone==3?.55:.50,1.,smoothstep(0.,.62,nv));body+=sheen*(tone==3?.05:.035)*orient*G((nv-.30)*5.);
 studio=min(studio,mix(vec3(1.5),studio,smoothstep(.12,.45,nv)));
 vec3 reflection=studio*(.72*fres+.011)+vec3(1.,.968,.93)*pow(dotP(refl,normalize(lamp+vec3(.16,.17,0.))),188.)*.89;
 return (body*(1.-.57*fres)+reflection)*ao;
}
vec3 shell(vec3 n,vec3 v){
 float u=attribute3.x,outer=attribute3.y,w=attribute3.z;
 vec3 s=source;
 float grain=rnd(s*280.);
 float micro=fb(s*88.);
 float medium=fb(s*22.);
 float large=fb(s*4.+8.);
 float dir=atan(s.x,s.z+.77);
 float teeth=fb(vec3(59.*dir,3.*w,7.));
 float radials=fb(vec3(143.*dir,12.9*w,1.2));
 float ribs=w*33.2+1.31*large+.53*medium+.134*micro;
 float thread=G((fract(ribs)-.26)*6.8);
 float lay=G((fract(ribs*.48)-.55)*10.);
 float worn=G((fract(ribs*2.58)-.55)*7.);
 float h=(.00062*medium+.00014*micro+.00029*thread+.000093*worn+.000074*grain);
 float rim=smoothstep(.731,.965,u+.102*(large-.5)+.098*(medium-.5));
 float rough=max(outer,rim);
 h+=rough*(.00144*thread+.00165*micro+.0021*radials+.00063*grain+.0015*worn);
 vec3 ns=gradN(position,n,h*(.60+.4*rough));
 float nv=sat(dot(ns,v)),nl=sat(dot(ns,lamp));
 float side=dot(ns,lamp)*.5+.5;
 vec3 refl=reflect(-v,ns);
 float fr=.058+.88*pow(1.-nv,4.);
 vec3 env=environment(refl,.19+.17*rough);
 vec3 surf=vec3(.787,.741,.66);
 float region=.43*large+.32*medium+.11*teeth+.14*micro;
 vec3 inter=laminate(ns,v,lamp,region+.055*thread,538.);
 float stripe=sin(13.*u+10.*large+2.9*teeth+2.9*nv);
 vec3 tint=vec3(1.)+inter*.565+vec3(.109,-.053,.066)*stripe;
 vec3 nacre=surf*mix(vec3(1.),tint,orient);
 nacre*=.131+.528*side+.18*medium+.161*large;
 nacre*=.78+.24*nl+.11*large;
 nacre*=1.-.093*thread-.039*worn;
 nacre+=env*(fr*.59+.014)+.062*sqrt(env+.01);
 float glimmer=smoothstep(.55,.86,u)*orient;
 nacre+=vec3(.023,.045,.034)*glimmer;
 vec3 rimTint=mix(vec3(.028,.043,.046),vec3(.227,.177,.082),smoothstep(.34,.68,region));
 rimTint*=vec3(.81,1.01,.97)+orient*inter*1.13;
 float border=u+.119*(large-.5)+.086*(medium-.5)+.034*(radials-.5)+.019*(micro-.5);
 float lip=smoothstep(.79,.896,border);
 float pearlLine=G((border-.802)*97.);
 vec3 lipColor=rimTint*(.47+.77*side)+.64*fr*env+.064*vec3(.44,.67,.48)*radials;
 vec3 face=mix(nacre,lipColor,lip);
 face+=.14*pearlLine*vec3(.756,.771,.553);
 float ko=1.-sat((s.z+.77)*3.03);
 float ligament=smoothstep(.38,.98,ko);
 face=mix(face,vec3(.048,.022,.016)*(.56+radials+medium),ligament);
 float crust=.29*large+.22*medium+.17*teeth+.14*radials+.13*micro+.05*grain;
 float salt=smoothstep(.55,.69,crust+.14*lay-.041*thread);
 vec3 shellBase=mix(vec3(.047,.041,.035),vec3(.396,.312,.229),smoothstep(.314,.674,crust));
 shellBase=mix(shellBase,vec3(.736,.69,.586),salt);
 shellBase*=.72+.42*grain-.23*thread+.24*worn-.22*lay;
 shellBase*=.24+.36*side+.47*nl;
 shellBase+=vec3(.035,.033,.031)*pow(dotP(refl,lamp),5.);
 float weather=smoothstep(.935,.988,border+.043*(teeth-.5));
 face=mix(face,shellBase,weather);
 vec3 sp=position-seat;
 float dist=length(sp);
 float occ=smoothstep(.315,.61,dist);
 float cone=length(sp-lamp*min(dot(sp,lamp),0.));
 float shadowRay=(1.-smoothstep(.13,.47,cone))*smoothstep(.11,.45,-dot(sp,lamp));
 float occlusion=(.225+.775*occ)*(1.-.55*shadowRay);
 float interior=mix(.105,1.,smoothstep(.01,.64,opening))*(1.-.42*ko);
 float reflection=1.-smoothstep(.04,.44,length(cross(refl,sp)));
 vec3 pearlTint=tone==2?vec3(.97,.55,.14):tone==3?vec3(.085,.099,.135):tone==1?vec3(.86,.62,.59):vec3(.97,.9,.9);
 face=mix(face,pearlTint*side,.17*reflection*smoothstep(.03,.15,-dot(refl,sp)));
 face*=occlusion*interior;
 return mix(face,shellBase,smoothstep(.05,.86,outer));
}
vec3 displayRGB(vec3 col){
 vec3 x=max(col,vec3(0.));
 vec3 a=max(x-.46,vec3(0.));
 return pow(min(x,vec3(.46))+.54*(1.-exp(-a/.60)),vec3(.45454));
}
void main(){
 mat3 inv=transpose(model);
 vec3 eye=inv*vec3(0.,0.,bounds.w*7.2)+bounds.xyz;
 vec3 view=normalize(eye-position),n=normalize(n0);
 float a=azimuth-.65;
 mat3 lightRot=mat3(cos(a),0.,sin(a),0.,1.,0.,-sin(a),0.,cos(a));
 room=lightRot*model;
 lamp=transpose(room)*normalize(vec3(-.76,.78,.72));
 vec3 result=group>=2?pearl(n,view,normalize(source)):shell(n,view);
 if(mode==2){vec2 q;if(group>=2){vec3 a3=normalize(attribute3);q=vec2(asin(clamp(a3.y,-1.,1.))/.17453,atan(a3.z,a3.x)/.261799);}else q=vec2(atan(source.x,source.z+.77)/.1309,length(source.xz-vec2(0.,-.77))*9.);
  vec2 w=fwidth(q);if(w.x>1.)w.x=.03;if(w.y>1.)w.y=.03;vec2 e=abs(fract(q-.5)-.5)/max(w,vec2(1e-4));float m=1.-smoothstep(.6,1.6,min(e.x,e.y));color=vec4(mix(vec3(.04,.065,.085),vec3(.62,.84,.95),m),1.);return;}
 if(mode==1){float l=sqrt(max(0.,dot(result,vec3(.3,.5,.2))));vec3 k=group<2?vec3(.16,.20,.46):tone==3?vec3(.62,.10,.10):tone==2?vec3(.80,.74,.34):vec3(.46,.66,1.);result=k*(group<2?.05+.32*l:tone==3?.10+1.2*l:.14+.72*l);}
 color=vec4(displayRGB(result),1.);
}`;
/* 루페 진주 모듈 (b1465) — 원본: ChatGPT가 만든 Pearl Viewer (과산 제공). 조개 · 진주 모양은 그 자리에서 식으로 만들고, 광택은 진주층 여섯 겹을 계산. 0 조개 · 1 둥근 진주 · 2 바로크(골든은 치킨너겟). LP_PRO = 조개 열린 정도, LP_PRI = 간섭색 */
const Y=a=>[cs(a),0,-sn(a),0,1,0,sn(a),0,cs(a)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),PI=Math.PI,TAU=2*PI,{sin,cos,abs,sqrt,pow}=Math,LT=matchMedia('(pointer:coarse)').matches;
const herm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const hinge=-.744;
function lathe(cols,rows,fn,flip=false){
 const count=2+cols*(rows-1),vert=new Float32Array(count*9),faces=new Uint32Array(6*cols*(rows-1));
 let k=0,f=0;
 for(let j=0;j<=rows;j++){
  const steps=(j===0||j===rows)?1:cols;
  for(let i=0;i<steps;i++){
   const p=fn(i*TAU/cols,j,rows);
   vert[k]=p[0];vert[k+1]=p[1];vert[k+2]=p[2];vert[k+6]=p[3];vert[k+7]=p[4];vert[k+8]=p[5];k+=9
  }
 }
 const index=(j,i)=>j===0?0:j===rows?count-1:1+(j-1)*cols+i%cols;
 function triangle(a,b,c){
  if(flip){let t=b;b=c;c=t}
  faces[f++]=a;faces[f++]=b;faces[f++]=c;
  a*=9;b*=9;c*=9;
  let ux=vert[b]-vert[a],uy=vert[b+1]-vert[a+1],uz=vert[b+2]-vert[a+2],vx=vert[c]-vert[a],vy=vert[c+1]-vert[a+1],vz=vert[c+2]-vert[a+2];
  const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
  const invWeight=1/Math.sqrt(nx*nx+ny*ny+nz*nz);
  for(let j=0;j<3;j++){let p=3+(j===0?a:j===1?b:c);vert[p]+=nx*invWeight;vert[p+1]+=ny*invWeight;vert[p+2]+=nz*invWeight}
 }
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  let a=index(j,i),b=index(j,i+1),c=index(j+1,i),d=index(j+1,i+1);
  if(j>0)triangle(a,b,c);if(j+1<rows)triangle(b,d,c)
 }
 for(let j=3;j<vert.length;j+=9){let l=Math.hypot(vert[j],vert[j+1],vert[j+2]);vert[j]/=l;vert[j+1]/=l;vert[j+2]/=l}
 const hull=[];
 for(let j=0;j<count;j+=13)hull.push(vert[9*j],vert[9*j+1],vert[9*j+2]);
 return {vert,faces,hull:new Float32Array(hull)}
}
function shellMesh(lid){
 const N=LT?84:118;
 return lathe(LT?224:320,2*N+4,(t,j,rows)=>{
  const s=sin(t),c=cos(t),q=lid?1:-1,d=lid?.53:2.349;
  const irregular=.024*sin(3*t+.6)+.017*sin(7*t+1)+.012*cos(11*t)+.007*cos(23*t-.4)+.005*sin(39*t+sin(7*t))+.003*cos(81*t);
  let w=1+irregular+.024*c+.045*s;
  let x=1.066*c*w*(1-.079*s+.24*Math.exp(-((s+.79)**2)/.013)),z=.91*s*w;
  let isHinge=Math.min(1,z<hinge?hinge/z:1);
  x*=isHinge;z=Math.max(hinge,z);
  let rim=herm(hinge,hinge+.16,z);
  const back=j>N+3,edge=j>N&&j<=N+3;
  const radius=1-pow(1-(edge?1:(back?rows-j:j)/N),1.32);
  let u=radius;
  if(j===N+1)u=1.003;if(j===N+2)u=1.005;if(j===N+3)u=1.003;
  x*=u;z*=u;z=Math.max(hinge,z);
  const v=(z-hinge)*.643;
  const fan=Math.atan2(x,v+.028);
  const wave=Math.hypot(.88*x,v);
  const grow=wave+.012*sin(4*fan+wave*6)+.008*sin(17*fan+.7*sin(13*wave))+.003*sin(44*fan-wave*10);
  const a=sin(11*fan+1.75*sin(3*fan)+2*wave),b=sin(26*fan+cos(7*fan)+wave*1.2),h=sin(53*fan+.6*sin(11*fan));
  const fold=.027*a+.01*b+.004*h;
  const ripple=.012*sin(5*t+.44)+.013*sin(13*t+.2)+.006*sin(25*t+1.4)+.004*cos(36*t);
  const crease=rim*herm(.22,.99,u)*(fold*.92+ripple);
  const middle=pow(Math.max(0,1-u*u),1.62);
  let cup=(lid?.353:.365)*middle;
  cup+=herm(.28,.7,u)*(1-herm(.82,.975,u))*(.011*sin(8*t+d+.87*cos(3*t))+.007*cos(23*u+3*t+d)+.014*a);
  cup+=herm(.12,.45,u)*(1-herm(.82,.98,u))*(.004*sin(39*grow+.94*sin(19*grow+d))+.0024*cos(74*grow+d)+.0014*sin(148*grow+.84*cos(9*fan)));
  cup+=.008*herm(.865,.888,u)*(1-herm(.91,.964,u));
  let sh=2.4*grow+q;
  let flake=.021*pow(.5+.5*sin(124*grow+.9*cos(23*grow+d)+sin(3*fan+sh)),3)+.008*sin(85*grow+d)+.005*sin(235*grow+d);
  let teeth=(.7+.25*cos(9*fan+12*grow+d)+.28*cos(15*fan-grow*3+d))*flake;
  const thickness=.037+.037*(1-u*u)+.025*(1-rim)*u+.024*Math.exp(-((u-.73)**2)/.025);
  let y;
  if(edge)y=crease+q*thickness*[0,.09,.48,.91][j-N];
  else if(back)y=crease+q*(cup+thickness+herm(0,.28,u)*(.026*a+.012*b+.008*h+teeth)*(.54+.34*u)*(1-herm(.95,1,u)));
  else y=crease+q*(Math.max(cup,0)+.00032*(1-u));
  return [x,y,z,u,edge?(j-N)*.25:back?1:0,grow]
 },lid)
}
function gemMesh(drop,soft){
 return lathe(192,116,(t,i,rows)=>{
  const a=i*PI/rows,x=cos(t)*sin(a),z=sin(t)*sin(a),y=cos(a);
  if(soft){const k=.075*sin(2.3*x+1.4*y+.5)*cos(1.9*z-.8*y)+.05*sin(2.1*z+1.7*y+1.2)+.035*cos(3.1*x-1.6*z+1.1*y),st=y+.16*x-.10*z,q=1+k-.075*Math.exp(-((st-.40)**2)/.026)+.03*Math.exp(-((st-.68)**2)/.05)-.03*Math.exp(-((st+.34)**2)/.016),m=(1-.30*y-.06*y*y)*q;
   return [.262*x*m+.05*y*y-.02+.03*sin(1.6*y),.372*y*(1+.6*k),.262*z*m+.03*y,x,y,z]}
  const irregular=.28*sin(5*x+3*y)*cos(6*z-2*x)+.26*cos(7*y+5*z+cos(6*x))+.19*sin(8*x-3*y+z)*sin(11*z+4*y)+.13*cos(13*y+2*x)*sin(15*x+4*z);
  const rad0=drop?1+.083*irregular:1+.0068*irregular;
  if(!drop)return [.322*x*rad0,.322*y*rad0,.322*z*rad0,x,y,z];
  const stripe=y+.052*x-.062*z+.033*sin(6*z+9*x);
  const neck=1-.175*Math.exp(-((stripe-.66)**2)/.015)+.072*Math.exp(-((stripe-.814)**2)/.009)-.036*Math.exp(-((stripe+.22)**2)/.0033)+.013*cos(stripe*26);
  const radius=(1-.37*y-.09*y*y)*rad0*neck;
  const bend=.082*y*y+.034*sin(4*y+.7)-.014;
  return [.236*x*radius+bend,.399*y*rad0+.011*sin(7*x+z*4)*sin(a),.245*z*radius+.041*y+.016*sin(5*y+1),x,y,z]
 })
}

const pearlRot=[Z(0),mul(Y(-8),Z(-63))];
const seat=[[.006,-.03165,.09],[.02,-.01737,.05]];
function transform(A,x,y,z){return [A[0]*x+A[3]*y+A[6]*z,A[1]*x+A[4]*y+A[7]*z,A[2]*x+A[5]*y+A[8]*z]}
function parts(open,alone,drop){
 if(alone)return [[2+drop,[0,0,0],drop?Z(-15):Z(0)]];
 const H=X(-open*1.12);
 return [[0,[0,0,0],X(0)],[1,[0,-hinge*H[7],hinge*(1-H[8])],H],[2+drop,seat[drop],pearlRot[drop]]]
}
function cameraFrame(pieces,shapes){
 let x0=2,y0=2,z0=2,x1=-2,y1=-2,z1=-2;
 for(const [key,offset,A] of pieces.slice(0,2)){
  const v=shapes[key].hull;
  for(let k=0;k<v.length;k+=3){
   const x=v[k],y=A[4]*v[k+1]+A[7]*v[k+2]+offset[1],z=A[5]*v[k+1]+A[8]*v[k+2]+offset[2];
   x0=Math.min(x0,x);y0=Math.min(y0,y);z0=Math.min(z0,z);x1=Math.max(x1,x);y1=Math.max(y1,y);z1=Math.max(z1,z)
  }
 }
 return [(x0+x1)*.5,(y0+y1)*.5,(z0+z1)*.5,Math.max(1.33,(y1-y0)*.493+.28,(z1-z0)*.508+.34)]
}

window.LP_PRL=function(g){
 const P=prog(g,VS,FS),L={},u=k=>k in L?L[k]:(L[k]=g.getUniformLocation(P,k)),M=[],G=[];
 const geo=k=>G[k]||(G[k]=k<2?shellMesh(k===1):k===2?gemMesh(false):gemMesh(true,k===3));
 const vao=k=>{if(M[k])return M[k];const m=geo(k),ab=g.getParameter(g.ARRAY_BUFFER_BINDING),v=g.createVertexArray();g.bindVertexArray(v);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,m.vert,g.STATIC_DRAW);for(let j=0;j<3;j++){g.enableVertexAttribArray(j);g.vertexAttribPointer(j,3,g.FLOAT,false,36,12*j)}g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,m.faces,g.STATIC_DRAW);g.bindVertexArray(null);g.bindBuffer(g.ARRAY_BUFFER,ab);m.vert=null;const n=m.faces.length;m.faces=null;return M[k]={v,n}};
 const a=new Uint8Array(64*64*64);for(let i=0;i<a.length;i++){let n=i+6761;n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);a[i]=(n^(n>>>16))&255}
 const T3=g.createTexture(),al=g.getParameter(g.UNPACK_ALIGNMENT),fy=g.getParameter(g.UNPACK_FLIP_Y_WEBGL);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.activeTexture(g.TEXTURE0+7);const o0=g.getParameter(g.TEXTURE_BINDING_3D);g.bindTexture(g.TEXTURE_3D,T3);g.texImage3D(g.TEXTURE_3D,0,g.R8,64,64,64,0,g.RED,g.UNSIGNED_BYTE,a);for(const p of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_3D,p,g.LINEAR);g.bindTexture(g.TEXTURE_3D,o0);g.activeTexture(g.TEXTURE0);g.pixelStorei(g.UNPACK_ALIGNMENT,al);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,fy);
 const FR={},W0=.8;
 return {draw(o){
  const solo=o.id>0,tone=o.preset||0,op=solo?0:clamp(window.LP_PRO===undefined?W0:window.LP_PRO,0,1),kq=Math.round(op*100)/100,drop=o.id===2,PC=parts(op*100/100*100,solo,drop?1:0);
  if(drop)PC[0][0]=tone===2?4:3;
  let B;if(solo)B=[0,0,0,drop?.44:.373];else{const ps=[0,1].map(geo);const w=FR.w||(FR.w=cameraFrame(parts(W0*100,false,0),ps)[3]);const c=FR[kq]||(FR[kq]=cameraFrame(parts(kq*100,false,0),ps));B=[c[0],c[1],c[2],w]}
  const vs=PC.map(p=>vao(p[0])),s=begin(g,P,null);g.disable(g.CULL_FACE);g.activeTexture(g.TEXTURE0+7);const o3=g.getParameter(g.TEXTURE_BINDING_3D);g.bindTexture(g.TEXTURE_3D,T3);g.uniform1i(u('field'),7);g.activeTexture(g.TEXTURE0);
  g.uniformMatrix3fv(u('model'),false,o.R);g.uniform2fv(u('asp'),o.asp);g.uniform1f(u('up'),(o.asp[0]===1&&o.asp[1]===1&&!o.ph&&o.W<500?0:o.ph?.10:.13)*o.asp[1]);g.uniform4fv(u('bounds'),B);g.uniform3fv(u('seat'),PC[PC.length-1][1]);g.uniform1f(u('zoom'),o.zoom);
  g.uniform1i(u('solo'),+solo);g.uniform1f(u('azimuth'),o.angle*PI/180);g.uniform1f(u('opening'),op);g.uniform1f(u('orient'),window.LP_PRI===undefined?.74:window.LP_PRI);g.uniform1i(u('tone'),tone);g.uniform1i(u('mode'),o.wire?2:o.uv?1:0);
  g.enable(g.CULL_FACE);g.frontFace(window.LP_PFF||g.CCW);[...PC.keys()].reverse().forEach(i=>{const [k,off,A]=PC[i];g.uniform1i(u('group'),Math.min(k,3));g.uniformMatrix3fv(u('piece'),false,A);g.uniform3fv(u('offset'),off);g.bindVertexArray(vs[i].v);g.drawElements(g.TRIANGLES,vs[i].n,g.UNSIGNED_INT,0)});g.frontFace(g.CCW);
  g.activeTexture(g.TEXTURE0+7);g.bindTexture(g.TEXTURE_3D,o3);g.activeTexture(g.TEXTURE0);end(g,s)}}};
})();
