/* 루페 래브라도라이트 모듈 */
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
/* 루페 래브라도라이트 (b1518, 모델: 과산이 챗지피티로 만든 Labradorite Viewer). lab_mk.py가 만듦. 연마석 · 원석 · 카보숑, 색 넷(o.preset), LP_LBP = 발색 강도(0~1) */
const VS=`#version 300 es
precision highp float;layout(location=0) in vec3 point;layout(location=1) in vec3 normal;uniform mat3 model;uniform vec2 k;uniform vec2 up;out vec3 pos,normal0;
void main(){pos=point;normal0=normal;vec3 r=model*point;float w=1.-.14*r.z;gl_Position=vec4(r.xy*k+up*w,-.52*r.z,w);}`;
const FS=`#version 300 es
precision highp float;precision highp sampler3D;uniform sampler3D field;uniform mat3 model;uniform float lamp,flash;uniform int kind,hue;uniform float uv;in vec3 pos,normal0;out vec4 color;float noiseAt(vec3 point){return textureLod(field,(point+.5)/64.,0.).r;}
float n(vec3 point){return noiseAt(point)-.5;}
float soft(vec3 p){return n(p)+.51*n(p*2.07)+.265*n(p*4.21)+.132*n(p*8.3);}
float sq(float x){return x*x;}
float sat(float x){return clamp(x,0.,1.);}
float area(vec2 st,vec2 wh,float t){return 1.-smoothstep(-t,t,max(abs(st.x)-wh.x,abs(st.y)-wh.y));}
float stripe(float d,float w){
float t=max(fwidth(d),.0002);return (1.-smoothstep(0.,w+.7*t,abs(d)))*min(1.,w/t*1.45);}
vec3 glint(float w){
vec3 a=mix(vec3(.28,.117,.807),vec3(.014,.31,.99),smoothstep(406.,453.,w));a=mix(a,vec3(.028,.82,1.),smoothstep(450.,494.,w));a=mix(a,vec3(.27,.936,.74),smoothstep(490.,527.,w));a=mix(a,vec3(1.,.851,.288),smoothstep(520.,574.,w));a=mix(a,vec3(.981,.353,.11),smoothstep(569.,629.,w));a=mix(a,vec3(.868,.292,.638),smoothstep(620.,685.,w));return a;}
vec2 rift(vec3 p,float depth,float width,float seed){
vec3 a=p+seed;float f=n(a*vec3(1.,.18,.54))+.09*n(a*vec3(1.1,1.6,.36))+.044*n(a*3.31)+.024*n(a*10.9);float m=smoothstep(-.195,.186,n(a*vec3(1.,.53,.82)+2.31));float g=stripe(f,width);return vec2(g,stripe(f-width*1.02,.52*width))*m*depth;}
void main(){
float raw=kind==1?1.:0.;mat3 local=transpose(model);vec3 V=normalize(local*vec3(0.,0.,7.142857)-pos);vec3 L=local*normalize(vec3(.83*cos(lamp),.83*sin(lamp),1.));vec3 N=normalize(normal0);vec3 S=N;float incidence=sat(dot(N,V)),lights=sat(dot(N,L));vec3 p=pos;float torn=raw*(1.-.77*smoothstep(.82,.996,S.z));vec3 grit=vec3(n(86.*p),n(82.*p+11.),n(93.*p-6.))+.68*vec3(n(211.*p+4.),n(223.*p),n(237.*p-25.));N=normalize(N+(.0017+.24*torn)*grit);vec3 ray=-refract(-V,S,1./1.56),src=-refract(-L,S,1./1.56);vec3 q=p-(.052+.04*max(0.,S.z))*ray;vec3 b=vec3(.902*q.x+.431*q.y,-.431*q.x+.902*q.y,q.z);b+=kind==1?vec3(1.58,.66,.0):kind==2?vec3(-.11,.24,0.):vec3(0.);float grain=soft(b*vec3(6.,3.5,5.));float weather=soft(p*29.3);float dust=n(p*358.)+.69*n(p*173.);float warpy=soft(b*vec3(7.21,4.1,7.3)+3.);vec3 a=b+vec3(.084*grain+.017*weather,.064*warpy,.0);float shear=b.x-.29*b.y+.104*b.z+.013*warpy+.002*weather;float lane=n(vec3(shear*18.,b.y*1.2,b.z*1.4)+.48);float hair=n(vec3(shear*163.,b.y*4.,b.z*3.));float twinned=n(vec3(shear*468.,b.y*6.,b.z*4.));float shift=step(.11,lane)-.34;float folia=n(a*vec3(3.7,1.45,2.4));float plate=smoothstep(-.024,.024,folia+.06*warpy)-.51;float crossgrain=b.y+.21*b.x+.045*b.z+.062*warpy+.007*weather;float band=n(vec3(b.x*1.6,crossgrain*7.,b.z*1.5)+6.16);float seam=smoothstep(.06,.09,band)-.37;float distribution=soft(a*vec3(1.27,1.95,1.)+vec3(.43,4.1,3.2));float zeta=grain*.33+warpy*.24+folia*.80+.11*lane+.028*hair+.03*weather;vec3 normalBand=normalize(vec3(.082*plate+.063*shift+.094*grain+.052*seam+.026*hair-.038,
-.094*plate+.13*seam+.06*warpy+.022*lane+.034,1.));vec3 halfWay=normalize(ray+src);vec3 delta=cross(halfWay,normalBand);float facing=exp(-sq(delta.x/.217)-sq(delta.y/.257));float side=abs(dot(normalBand,S));float share=pow(sat(incidence*lights),.36)*smoothstep(.19,.73,side);float base=distribution+.44*folia+.10*plate+.085*warpy+.1*band;float hot=smoothstep(.04,.31,base);float horizon=b.y+.185*b.x-.145*b.z+.012*grain+.003*weather;float slide=n(vec3(1.8*b.y,6.5*shear,1.61*b.z)+11.39);float bands=n(vec3(9.*shear,1.3*b.y,1.8*b.z)-.8);float slab=n(vec3(1.8*b.x,5.*horizon,2.1*b.z)+.26);float feathery=n(vec3(12.*b.x,350.*horizon,13.*b.z)+.5921);float whiteHair=n(vec3(4.4*b.x,146.*horizon,5.*b.z)+6.58);float twins=step(.10,slide)-.4;float striation=step(.17,slab)-.24;float planes=.38*twins+.14*bands+.4*striation;float nm=461.+49.*zeta+21.*plate+13.*seam+13.*shift+hot*103.;if(hue==1)nm=459.+43.*zeta+19.*plate+13.*seam+7.*shift+13.*distribution;if(hue==2)nm=562.+58.*zeta+24.*plate+14.*seam+10.*shift+35.*distribution;if(hue==3)nm=411.+29.*zeta+15.*plate+13.*seam+8.*shift+smoothstep(.015,.15,base)*262.;float cw=abs(dot(ray,normalBand));nm+=158.*(cw-.96)+4.*hair + 31.*planes;vec3 spectral=glint(nm);if(hue==3){
vec3 violet=mix(vec3(.255,.154,.79),vec3(.79,.424,.886),smoothstep(385.,454.,nm));vec3 rose=mix(vec3(1.,.66,.295),vec3(.945,.283,.554),smoothstep(548.,681.,nm));spectral=mix(violet,rose,smoothstep(467.,597.,nm));}
float polish=mix(.881,1.,noiseAt(vec3(52.*shear,2.*b.y,b.z)));vec2 crack=rift(vec3(4.*shear,5.*b.y,b.z*4.),1.18,.012,3.12);crack+=rift(vec3(5.3*crossgrain,-5.*b.x,b.z*4.),1.,.021,1.22);crack+=rift(vec3(15.*shear,13.*b.y,b.z*8.),.64,.021,8.);crack+=rift(vec3(21.*crossgrain,17.*b.x,b.z*19.),.46,.036,4.58);float fine=n(vec3(145.*b.x,154.*crossgrain,b.z*107.));float grainy=.18*weather+.096*dust+.11*feathery+.085*whiteHair+.14*hair+.102*twinned+.12*fine;float fracture=abs(n(1.9*a+4.)+.022*weather+.012*hair);float fault=1.-smoothstep(.0,.032,fracture);float cloud=soft(5.4*a+vec3(3.,1.,.1));float matrix=smoothstep(.135,.465,cloud+.12*lane+.18*grain+.115*weather+.1*fine);float shard=1.-smoothstep(.004,.034,abs(n(vec3(4.5*shear,1.88*b.y,b.z)+.322)+.017*weather));float split=1.-smoothstep(.008,.021,abs(n(vec3(1.17*b.x,6.*horizon,b.z)+1.96)+.008*dust));float incision=max(shard*smoothstep(-.29,.11,slab),split*smoothstep(-.23,.22,slide));float scars=smoothstep(.34,.52,feathery*.44+whiteHair*.44+bands*.28+weather*.26+hair*.21);float dark=sat((incision*.78+scars*.88)+crack.x*.94+matrix*.86+fault*.9+smoothstep(.34,.54,dust*.34+hair*.42+fine*.47+lane*.45)*.89);float lay=b.x-.307*b.y+.12*b.z+.0015*weather;float layer1=abs(fract(lay*9.84+.6)-.5);float lines=stripe(layer1,.011)*smoothstep(-.03,.34,slide+warpy*.28);float layer2=abs(fract((b.y+.206*b.x+.059*b.z+.0019*weather)*7.63+.4)-.5);lines+=stripe(layer2,.011)*smoothstep(.11,.34,slab+bands*.25);float planeDetail=lines+stripe(shear+.34,.002)+.5*stripe(shear+.354,.001)+.34*stripe(shear-.42,.004);float shards=pow(sat(.36+.91*n(b*vec3(372.,122.,214.))+.27*weather+.12*slide),5.);float inclusion=smoothstep(.35,.49,n(75.*q)+.27*hair+.25*weather)*smoothstep(.04,.3,slab+.24*grain);dark=sat(dark+inclusion*.9+shards*.64);float tint=(.974+grainy+.15*lane+.13*cloud+.092*plate)*polish;float uneven=1.-.79*smoothstep(.075,.47,-band-.25*lane+.23*warpy);float flashpower=sat(facing*share*(.99+.18*plate+grainy+.54*planes)*uneven)*flash*(1.-.94*dark);vec3 lightTint=vec3(.87,.94,1.);float body=.21+grainy*.5+.075*cloud+.057*band+.035*grain+.065*lane+(.094+.16*weather+.17*dust)*torn;body*=.62+.44*lights+.11*N.y-.27*dark;vec3 host=vec3(.88,.967,.983)*body+vec3(.03,.027,.022)*matrix;vec3 rgb=mix(host,spectral*max(tint,.02),pow(max(flashpower,.0),.72));rgb+=lightTint*min(1.,crack.y)*(.086+.145*facing*flash)*(.46+.49*lights);rgb+=vec3(.83,.96,1.)*min(1.,planeDetail)*(.11+.38*facing*flash)*(.6+.5*weather);rgb+=vec3(.93,.94,1.)*(shards*(.37+.35*lights)*smoothstep(.1,.31,grain+whiteHair*.3));rgb+=(.34+.36*facing)*smoothstep(.34,.52,dust*.49+fine*.37+weather*.34)*(1.-dark);vec3 R=model*reflect(-V,N);float x=dot(R.xy,vec2(cos(lamp),sin(lamp)));float y=dot(R.xy,vec2(-sin(lamp),cos(lamp)));float blur=.017+.21*torn;float gl=area(vec2(y+.563,x-.705),vec2(.215,.047),blur)*smoothstep(.12,.36,R.z);gl+=area(vec2(y+.56,x-.8),vec2(.217,.013),blur)*smoothstep(.12,.26,R.z)*.68;gl+=.56*area(vec2(y-.25,x+.961),vec2(.21,.031),blur)*smoothstep(-.42,-.15,R.z);gl+=.59*area(vec2(y-.91,x-.29),vec2(.047,.23),blur)*smoothstep(-.3,.2,R.z);float fres=.048+.74*pow(1.-incidence,4.);vec3 sky=lightTint*(.148+.40*pow(sat(R.y*.51+.5),2.)+.24*smoothstep(.56,.935,x));vec3 reflected=sky*(.145+fres*1.55)+lightTint*gl*(.89+.28*fres)*(1.-.67*torn);reflected+=vec3(1.)*pow(sat(dot(reflect(-V,N),L)),mix(260.,20.,torn))*(.156-.07*raw);reflected+=vec3(.28,.32,.39)*exp(-sq((R.y+.36)*4.2))*smoothstep(-.29,.64,-R.z)*(.35+.86*fres);reflected+=lightTint*pow(sat((x+.32*R.z+.02)*.945),24.)*(.18-.09*torn);reflected+=vec3(.67,.71,.82)*area(vec2(y-.39,x-.513),vec2(.26,.019),.033+.3*torn)*smoothstep(.64,.87,R.z)*.43;reflected+=vec3(.33,.37,.42)*pow(sat(1.-abs(R.y-.47)),8.)*fres;rgb=sqrt(max(rgb*rgb+reflected*reflected,vec3(0.)));if(uv>.5)rgb=rgb*vec3(.13,.07,.34)+vec3(.012,.004,.03)*lights;color=vec4(rgb,1.);}`;
const LF=`#version 300 es
precision highp float;in vec3 pos,normal0;uniform float line;out vec4 color;void main(){color=line>.5?vec4(.62,.86,.93,1.):vec4(.045,.062,.08,1.);}`;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function randomField(){
 const a=new Uint8Array(64*64*64);
 for(let i=0;i<a.length;i++){let n=i+6761;n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);a[i]=(n^(n>>>16))&255}
 return a
}
const rockNoise=randomField();
function sampleRock(x,y,z){
 const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);
 const f=t=>t*t*(3-2*t),u=f(x-i),v=f(y-j),w=f(z-k);
 function row(a,b){let h=(a&63)*64+(b&63)*4096;return (1-u)*rockNoise[h+(i&63)]+u*rockNoise[h+((i+1)&63)]}
 return ((1-w)*((1-v)*row(j,k)+v*row(j+1,k))+w*((1-v)*row(j,k+1)+v*row(j+1,k+1)))/255-.5
}
const faces=[
 [1,.08,.13,.826],[-1,.16,.07,.868],[.23,1,-.1,.932],[-.21,-1,.08,.957],
 [-.88,.67,-.04,.965],[.8,.64,.06,.888],[-.72,-.56,-.14,.872],[.88,-.45,-.06,.859],
 [.44,.91,.12,.943],[-1,-.18,.1,.848],[-.52,.91,.05,1.018],[.45,-.96,.04,.865],
 [.025,.03,1,.322],[-.06,-.04,1,.34],[.18,.01,1,.397],[-.017,-.29,1,.481],
 [.16,.43,1,.638],[-.54,.36,1,.699],[.96,-.04,.78,.85],[-.8,-.14,1,.818],
 [-.1,-.15,-1,.39],[.13,.13,-1,.384],[-.18,.75,-1,.847],[.7,-.35,-1,.785],
 [-.87,.02,-1,.814],[.27,.67,-1,.695],[.29,-.83,.57,.773],[-.38,-.8,.59,.864]
];
function carveStone(type,x,y,z){
 let h=1/Math.hypot(x,y,z);x*=h;y*=h;z*=h;
 if(type===2)return [.81*x,1.08*y,z>=0?.48*z:-.151*Math.tanh(-z*3.3)];
 if(!type){
  const r=1+.068*(x*x*x-3*x*y*y)+.04*(x**4-6*x*x*y*y+y**4)+.013*Math.sin(7*x-2*y)*Math.cos(4*y);
  return [.86*x*r*(1-.106*y)+.052*y+.038*y*y,1.025*y*r+.05*x*x-.018,(z>0?.449:.311)*z*(1-.09*x+.055*y)+.011*Math.cos(4*x-2*y)]
 }
 x*=.88;y*=1.02;z*=.506;
 let a=0;
 for(let j=0;j<faces.length;j++){const f=faces[j];a=Math.max(a,(x*f[0]+y*f[1]+z*f[2])/f[3])}
 x/=a;y/=a;z/=a;
 let d=clamp((.33-z)*8,0,1),t=clamp((Math.hypot(x,.88*y)-.51)*3,0,1);
 const noise=(k,s=1)=>sampleRock(k*(x+.32*y),k*(y-.37*x)*s,k*z);
 const q=.067*noise(6,1.5)+.032*noise(13)+.017*noise(27,1.25)+.011*noise(58)+.006*noise(105);
 const step=Math.floor(18*(.83*x-.42*y+noise(4)*.12));
 const edge=(.14+.52*t+.94*d);
 const ledge=.024*sampleRock(step*.71,y*2,z*5)+.015*noise(9,1.9);
 const f=1+edge*(q+ledge*z/(z*z+.069));
 return [x*f,y*f,z*f]
}
function stoneMesh(type,q){
 const m=q||[60,128,56][type],d=m+1,L=new Map(),xyz=[],idx=[];
 function vertex(a,b,c){
  const key=(a*d+b)*d+c;
  let id=L.get(key);if(id!==undefined)return id;
  id=xyz.length/6;L.set(key,id);
  const t=v=>Math.tan((v/m-.5)*Math.PI/2);
  xyz.push(...carveStone(type,t(a),t(b),t(c)),0,0,0);
  return id
 }
 function tri(a,b,c){
  idx.push(a,b,c);a*=6;b*=6;c*=6;
  const x=xyz[b]-xyz[a],y=xyz[b+1]-xyz[a+1],z=xyz[b+2]-xyz[a+2];
  const u=xyz[c]-xyz[a],v=xyz[c+1]-xyz[a+1],w=xyz[c+2]-xyz[a+2];
  for(const k of [a,b,c]){xyz[k+3]+=y*w-v*z;xyz[k+4]+=z*u-w*x;xyz[k+5]+=x*v-u*y}
 }
 for(let axis=0;axis<3;axis++)for(const face of [0,m]){
  const at=(a,b)=>axis===0?vertex(face,a,b):axis===1?vertex(b,face,a):vertex(a,b,face);
  for(let j=0;j<m;j++)for(let i=0;i<m;i++){
   const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),e=at(i,j+1);
   if(face){tri(a,b,c);tri(c,e,a)}else{tri(a,c,b);tri(c,a,e)}
  }
 }
 for(let i=0;i<xyz.length;i+=6){
  const f=1/Math.hypot(xyz[i+3],xyz[i+4],xyz[i+5]);
  xyz[i+3]*=f;xyz[i+4]*=f;xyz[i+5]*=f
 }
 return {v:new Float32Array(xyz),i:new Uint32Array(idx)}
}
window.LP_LBM=function(g){
 const P=prog(g,VS,FS),Q=prog(g,VS,LF),un=p=>{const C={};return k=>k in C?C[k]:(C[k]=g.getUniformLocation(p,k))},u=un(P),w=un(Q);
 const T3=g.createTexture(),pi=[[g.UNPACK_ALIGNMENT,1],[g.UNPACK_FLIP_Y_WEBGL,false],[g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false]].map(([k,v])=>{const o=g.getParameter(k);g.pixelStorei(k,v);return [k,o]});
 g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_3D,T3);g.texImage3D(g.TEXTURE_3D,0,g.R8,64,64,64,0,g.RED,g.UNSIGNED_BYTE,rockNoise);for(const k of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_3D,k,g.LINEAR);g.activeTexture(g.TEXTURE0);pi.forEach(([k,o])=>g.pixelStorei(k,o));
 const MM={},up=(key,q,lines)=>{if(MM[key])return MM[key];const m=stoneMesh(+key[0],q),ab=g.getParameter(g.ARRAY_BUFFER_BINDING),v=g.createVertexArray();g.bindVertexArray(v);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,m.v,g.STATIC_DRAW);for(let j=0;j<2;j++){g.enableVertexAttribArray(j);g.vertexAttribPointer(j,3,g.FLOAT,false,24,12*j)}
  let ix=m.i;if(lines){const E=new Set(),L=[];for(let k=0;k<ix.length;k+=3)for(let j=0;j<3;j++){const a=ix[k+j],b=ix[k+(j+1)%3],q=Math.min(a,b)*1e5+Math.max(a,b);if(!E.has(q)){E.add(q);L.push(a,b)}}ix=new Uint32Array(L)}
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,ix,g.STATIC_DRAW);g.bindVertexArray(null);g.bindBuffer(g.ARRAY_BUFFER,ab);return MM[key]={v,n:ix.length}};
 return {draw(o){const k=o.id||0,K=.835*o.zoom,kk=[K*o.asp[0],K*o.asp[1]],Q_=o.lz||o.W<500?[0,0]:window.LP_LBQ||[0,0],up_=(o.asp[0]===1&&o.asp[1]===1&&!o.ph&&o.W<500?0:o.ph?.10:.135)*o.asp[1];
  if(o.wire){const A=up(k+'f',16),B=up(k+'l',16,1),s=begin(g,Q,A.v);g.uniformMatrix3fv(w('model'),false,o.R);g.uniform2fv(w('k'),kk);g.uniform2f(w('up'),Q_[0]*o.asp[0],up_+Q_[1]*o.asp[1]);g.uniform1f(w('line'),0);g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(1,1);g.drawElements(g.TRIANGLES,A.n,g.UNSIGNED_INT,0);g.disable(g.POLYGON_OFFSET_FILL);g.bindVertexArray(B.v);g.uniform1f(w('line'),1);g.drawElements(g.LINES,B.n,g.UNSIGNED_INT,0);end(g,s);return}
  const M=up(k+'m'),s=begin(g,P,M.v);g.activeTexture(g.TEXTURE4);const was=g.getParameter(g.TEXTURE_BINDING_3D);g.bindTexture(g.TEXTURE_3D,T3);g.activeTexture(g.TEXTURE0);
  g.uniform1i(u('field'),4);g.uniformMatrix3fv(u('model'),false,o.R);g.uniform2fv(u('k'),kk);g.uniform2f(u('up'),Q_[0]*o.asp[0],up_+Q_[1]*o.asp[1]);g.uniform1i(u('kind'),k);g.uniform1i(u('hue'),o.preset||0);g.uniform1f(u('lamp'),o.angle*Math.PI/180);g.uniform1f(u('flash'),window.LP_LBP===undefined?1:window.LP_LBP);g.uniform1f(u('uv'),o.uv?1:0);
  g.drawElements(g.TRIANGLES,M.n,g.UNSIGNED_INT,0);g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_3D,was);g.activeTexture(g.TEXTURE0);end(g,s)}}};
})();
