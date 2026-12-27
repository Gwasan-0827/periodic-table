/* 루페 수은 접시 모듈 */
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
/* 루페 수은 페트리 접시 (b1495, 모델: 과산이 챗지피티로 만든 Mercury Viewer). hg_mk.py가 셰이더와 방울 계산을 뽑아 루페용으로 고침.
   저쪽 접시는 z가 위라 여기서 y로 세움. b1497: 원본의 기울이기/시점 회전, 한 덩이, 단면, 조명 3종 되살림(과산 「왜 원본에 있던거 왜 없앰」). 기울기는 방울 15도 / 꽉 참 3도까지, 놓으면 수평 */
const VS=`#version 300 es
layout(location=0) in vec2 q0;uniform vec2 asp;uniform float zoom,up;out vec2 q;
void main(){q=q0*1.24;gl_Position=vec4(q*zoom*asp+vec2(0.,up),0.,1.);}`;
const FS=`#version 300 es
precision highp float;precision highp int;uniform mat3 model;in vec2 q;uniform mat3 stage;uniform vec2 slope;uniform float azimuth;uniform float pixel;uniform vec3 upv;uniform float tm;uniform int count,mode,studio;uniform bool pool,section;const int MAX=18;uniform vec4 solids[MAX],shapes[MAX],tails[MAX],tips[MAX];out vec4 color;const float W=.962;const float H=.223;const float E=.000085;mat3 room;float sat(float u){return clamp(u,0.,1.);}
float sq(float x){return x*x;}
float g(float x){return exp(-x*x);}
float low(float a,float b,float k){return min(a,b)-.25*k*sq(max(0.,1.-abs(a-b)/k));}
float high(float a,float b,float k){return -low(-a,-b,k);}
float band(float v,float a,float b,float w){return smoothstep(a-w,a+w,v)*(1.-smoothstep(b-w,b+w,v));}
float env(vec3 p,vec3 d,float blur){
vec3 a=room*p;vec3 u=normalize(room*d+a*vec3(.39,.36,.045));float x=u.x,y=u.y,z=u.z;float k=.007+blur;float v=.008+.043*sq(sat(.46+z*.55))+.061*g(3.*x)*sat(z+.03);float q=y+.085*x+.033+.019*x*x;float panel=band(q,.039,.742,k*1.6)*band(x,-.902,.79,k)*smoothstep(.04,.32,z);float seam=1.-.85*band(x,-.401,-.357,k);float slat=1.-.93*band(y,.4,.464,k);if(studio==1){
panel=band(q,-.55,.762,k)*band(x,-.69,.82,k)*smoothstep(.11,.41,z);seam=(1.-.958*band(x,-.178,-.117,k))*(1.-.87*band(x,.409,.441,k));slat=1.-.966*band(y,.246,.299,k);}else if(studio==2){
panel=band(q,-.69,.68,k)*smoothstep(.15,.56,z);seam=band(x,-.73,-.62,k)+band(x,-.332,-.276,k)+band(x,.17,.43,k)+band(x,.56,.60,k);slat=1.;}
v+=panel*seam*slat*(2.+1.95*sat(.66-.8*x)+.72*z);v+=.84*g((q+.264)*5.)*smoothstep(.22,.91,z)*(.99-.83*sat(x+.67));v+=band(q,-.632,-.564,k)*smoothstep(.23,.63,z)*2.82;v+=.61*band(q,-.72,-.70,k)*smoothstep(.16,.45,z);v+=1.74*band(x,.81,.878,k)*smoothstep(.04,.30,z);v+=4.8*band(x,-.943,-.895,k)*smoothstep(-.1,.13,z);v+=2.6*smoothstep(.911,.952,dot(u,normalize(vec3(-.631,.622,.316))));v+=.72*band(z,.138,.176,k)*smoothstep(-.42,.6,x);v+=1.94*band(z,.031,.053,k)*smoothstep(.03,.5,-x);float desk=mix(.022,.185,sat(.45-.66*y+.28*x))+.29*sat(-z);desk*=.085+.915*sat(1.32+z*1.24);desk+=.32*g((z+.343)*16.)+.038*g(x*3.)+.16*g((x+.57)*2.);desk*=1.-.91*band(z,-.747,-.479,.059);v=mix(v,desk,smoothstep(.028,.146,-z));float horizon=z+.072+.05*x;v+=.57*g(horizon*36.)+.28*g((horizon+.14)*27.);return v;}
vec3 film(vec3 c){
c=max(vec3(0.),c);return pow(clamp((c*(2.51*c+.029))/(c*(2.43*c+.59)+.174),0.,1.),vec3(.457));}
float lobe(vec3 p,vec2 c,float r,float h,vec3 stretch){
vec2 u=p.xy-c;float x=dot(u,stretch.xy)/stretch.z;float y=dot(u,vec2(-stretch.y,stretch.x))*stretch.z;float rr=sqrt(x*x+y*y);float b=1.-h/r;float u0=clamp(rr/r,0.,1.);float wall=length(p.xy)-W;float gap=high(rr-r,wall-.145*h,.38*h);float edge=max(0.,gap+h);float z=p.z-.8*h;float slopeRatio=dot(slope,u)/h;float top=1.-.475*b*u0*u0+b*slopeRatio*inversesqrt(1.+sq(slopeRatio/.49))*.66;top-=.158*smoothstep(-.74*h,.01*h,wall);z/=z>0.?max(top,.197):1.;return max(length(vec2(edge,z))-h,wall);}
float heightAt(vec2 p){
float r=length(p);float height=.134+dot(slope,p)-.017*r*r;float a=sat(1.-(W-r)/.078);return height-.057*(1.-sqrt(max(.0002,1.-.986*a*a)));}
float liquid(vec3 p,int i){
if(pool){
float r=length(p.xy);float height=heightAt(p.xy);return max(p.z-height,r-W);}
vec4 b=solids[i],s=shapes[i];float d=lobe(p,b.xy,b.z,b.w,s.xyz);if(s.w<.9999){
vec4 j=tails[i],k=tips[i];float left=lobe(p,b.xy+j.xy,j.z,j.w,vec3(1.,0.,1.));float right=lobe(p,b.xy+k.xy,k.z,k.w,vec3(1.,0.,1.));float both=low(left,right,min(j.w,k.w)*(.47+.59*s.w));d=mix(both,d,s.w);}
return d;}
vec3 surface(vec3 p,int i){
vec2 e=vec2(.000224,0.);return normalize(vec3(liquid(p+e.xyy,i)-liquid(p-e.xyy,i),liquid(p+e.yxy,i)-liquid(p-e.yxy,i),liquid(p+e.yyx,i)-liquid(p-e.yyx,i)));}
vec2 cyl(vec3 o,vec3 d,float r){
float a=max(dot(d.xy,d.xy),1e-10);float b=dot(o.xy,d.xy);float det=b*b-a*(dot(o.xy,o.xy)-r*r);if(det<0.)return vec2(10.,-10.);float t=sqrt(det);return vec2(-b-t,-b+t)/a;}
float near1=9.;vec2 nearHit=vec2(0.,-1.);vec2 trace(vec3 o,vec3 d,float t0,float t1){
float best=t1;int owner=-1;for(int i=0;i<MAX;i++){
if(i>=count)break;vec4 b=solids[i];float radius=b.z*shapes[i].z+.00032;float ht=pool?.212:2.08*b.w;if(shapes[i].w<.9999){radius=max(radius,max(length(tails[i].xy)+tails[i].z,length(tips[i].xy)+tips[i].z)*1.18);ht+=.026;}
vec2 it=cyl(o-vec3(b.xy,0.),d,radius);float za=(ht-o.z)/d.z,zb=-o.z/d.z;float t=max(max(min(za,zb),it.x),t0),stop=min(min(it.y,max(za,zb)),best),lo=9.,lt=t;if(t>=stop)continue;bool ok=false;for(int n=0;n<70;n++){
float sd=liquid(o+t*d,i);if(sd<E){owner=i;best=t;ok=true;break;}
if(sd<lo){lo=sd;lt=t;}
t+=sd*(pool?.72:.601);if(t>stop)break;}
if(!ok&&lo<near1){near1=lo;nearHit=vec2(lt,float(i));}
}
return vec2(best,float(owner));}
float shadows(vec2 p){
float a=0.;for(int j=0;j<MAX;j++){
if(j>=count)break;vec4 b=solids[j];vec2 u=p-b.xy;float f=length(u)-b.z;float h=b.w;vec2 x=u+transpose(room)[1].xy*h*.52-transpose(room)[0].xy*h*.28;float g1=max(0.,length(x)-b.z+.38*h);float g2=max(0.,f+.234*h);a+=1.08*exp(-sq(g1/(h*.94)))+4.62*exp(-sq(g2/(h*.44)));}
return exp(-a);}
vec3 baseColor(vec3 p,vec3 d){
float r=length(p.xy);vec3 w=room*p;vec3 c=mix(vec3(.022,.031,.046),vec3(.114,.139,.172),sat(.68+.48*w.y-.24*w.x));float reflection=env(p,reflect(d,vec3(0,0,1)),.052);float F=.023+.57*pow(1.-abs(d.z),4.);c+=vec3(F*reflection*.395);c+=vec3(.04*g((r-.914)*92.)+.022*g((r-.87)*46.));c*=.64+.36*smoothstep(.0,.094,max(.0,W-r));c*=.94+.16*sat(1.-r);c+=vec3(.056,.081,.10)*g((r-.953)*165.);c*=.027+.973*shadows(p.xy);vec2 shift=d.xy/max(abs(d.z),.12);if(!pool)for(int j=0;j<MAX;j++){
if(j>=count)break;vec4 b=solids[j];float h=b.w;vec2 u=p.xy-b.xy+shift*h*.665;float R=length(u)-b.z;float edge=smoothstep(-.31*h,.14*h,R);float glint=g((R+.36*h)/(.24*h));c=mix(c,vec3(.008,.012,.017)+vec3(glint*.012),.46*(1.-edge));}

return c;}
vec3 silver(vec3 p,vec3 d,int id){
vec3 n=surface(p,id);vec3 b=reflect(d,n);float ao=1.,v=env(p,b,.0016);float best=3.;for(int j=0;j<MAX;j++){
if(j>=count)break;if(j==id)continue;vec4 m=solids[j];float dist=length(m.xy-p.xy);ao*=1.-.25*sat(1.-(dist-m.z)/(.77*m.z));vec3 axes=vec3(m.z,m.z,m.w*.94);vec3 dp=(p-vec3(m.xy,m.w*.86))/axes;vec3 dir=b/axes;float a=dot(dir,dir),h=dot(dir,dp),c=dot(dp,dp)-1.,disc=h*h-a*c;if(disc>0.&&h<0.){
float t=(-h-sqrt(disc))/a;if(t>.0001&&t<best){
best=t;vec3 w=normalize((dp+t*dir)/axes);v=.022+.56*env(p+t*b,reflect(b,w),.019);}
}
}
float edge=cyl(p,b,W).y;float z=p.z+edge*b.z;if(edge>0.&&z>=0.&&z<H&&edge<best){
v*=.76;v+=.56*g((z-H+.021)*119.)+.24*g((z-.015)*152.);}
v*=ao*(.075+.925*smoothstep(.001,.7*solids[id].w,p.z));v+=.096*exp(-sq((p.z-.08*solids[id].w)/(.061*solids[id].w)));v+=.014;return vec3(v*.932);}
float wallSpec(vec3 p,vec3 n,vec3 d){
return env(p,reflect(d,n),.005);}
vec3 wallColor(vec3 col,vec3 p,vec3 d,float z,float strength){
float a=abs(dot(normalize(p.xy),d.xy));float k=.04+.92*pow(1.-a,4.);vec3 n=normalize(vec3(p.xy,0.));float ref=wallSpec(p,n,d);float edge=.26*g((z-.009)*175.)+.48*g((z+.024)*254.)+.54*g((z-H+.034)*426.);float stripe=.12*g((z-.143)*66.)+.35*g((z-.16)*275.);float s=1.-smoothstep(.025,.09,min(abs(z+.037),abs(z-H)));vec3 fl=vec3(.048,.065,.076)*(1.+s)+vec3(k*ref*1.5);float at=.078+min(.74,k*.88)+s*.11;col=mix(col,fl,strength*at);col+=strength*vec3(.84,.942,1.)*(ref*k*.44+edge*(.22+.45*ref)+stripe*(.095+.28*k));return col;}
float rimHit(vec3 o,vec3 d,float z,float R,float w){
float a=(z+w-o.z)/d.z,b=(z-w-o.z)/d.z;if(a>b){float s=a;a=b;b=s;}
vec2 hit=cyl(o,d,R+w);a=max(a,hit.x);b=min(b,hit.y);if(a>b)return 20.;for(int j=0;j<48;j++){
vec3 p=o+a*d;float t=length(vec2(length(p.xy)-R,p.z-z))-w;if(t<.00011)return a;a+=t;if(a>b)break;}
return 20.;}
vec3 rimColor(vec3 c,vec3 p,vec3 d,float z,float R){
vec3 r=vec3(normalize(p.xy),0.);vec3 n=normalize(p-r*R-vec3(0,0,z));float a=sat(abs(dot(n,d)));float e=env(p,reflect(d,n),.012);float k=.058+.925*pow(1.-a,4.);vec3 rd=refract(d,n,1./1.485);float refl=env(p,reflect(rd,normalize(n-.65*r)),.032);float thin=g((a-.57)*27.)*.44+g((a-.82)*44.)*.231;vec3 glass=vec3(.78,.914,.998)*(.015+thin+.08*refl)+vec3(k*e+.106*e);return mix(c,glass,.69+.30*(1.-a))+.024;}
vec4 profileView(vec2 screen){
vec2 q=screen+vec2(.838,.089);float a=length(vec2(max(abs(q.x)-.98,0.),max(abs(q.y-.09)-.113,0.)))-.020;if(a>0.)return vec4(0.);float x=abs(q.x),z=q.y;float lip=length(vec2(x-.981,z-H+.019))-.019;bool glass=z<0.||x>W;if(z>H-.019&&lip>0.)return vec4(0.);float h=heightAt(vec2(q.x,0.));if(!glass&&z>h)return vec4(0.);float m=sin(azimuth)*.55;float t=x-W;float y=clamp(z/max(.001,h),0.,1.);float v=.02+.315*g((y-.28)*3.3)+.31*g((y-.85)*6.)+2.79*g((y-.945)*44.);v+=.45*g((x-.818-.172*m)*15.)*(.61+.39*y);v+=.56*g((x-.944)*98.)*y+.94*g((h-z)*870.);v*=.62+.38*smoothstep(0.,.016,z);if(!glass)return vec4(film(vec3(v)),1.);vec3 col=vec3(.046,.079,.101);float light=g(t*870.)+g((t-.036)*940.)+g(z*540.)+.36*g((z+.041)*736.);light+=.45*g(lip*980.)+.214*g((x-.975)*317.)+.25*g((z+.032)*309.);col+=vec3(.75,.905,.98)*light;if(z>H-.019)col+=vec3(.87,.947,.99)*.33*g((x-.978)*119.);return vec4(film(col)*.849,.849);}
float gline(vec2 u){vec2 w=fwidth(u);if(w.x>1.)w.x=.03;vec2 e=abs(fract(u-.5)-.5)/max(w,vec2(1e-4));return 1.-smoothstep(.6,1.6,min(e.x,e.y));}
vec4 dish(){
vec2 xy=q;mat3 inv=transpose(model);mat3 az=mat3(cos(azimuth),sin(azimuth),0.,-sin(azimuth),cos(azimuth),0.,0.,0.,1.);room=az*stage;vec3 d=inv*vec3(0.,0.,-1.);if(abs(d.z)<2e-4)d.z=d.z<0.?-2e-4:2e-4;vec3 o=inv*vec3(xy,0.)+vec3(0.,0.,.093);bool top=d.z<0.;vec2 outHit=cyl(o,d,1.),inHit=cyl(o,d,W);if(outHit.x>outHit.y)return vec4(0.);float t0=-o.z/d.z,upper=(H-o.z)/d.z,lower=(-.043-o.z)/d.z;float ta=min(upper,lower),tb=max(upper,lower);if(outHit.x>tb||outHit.y<ta)return vec4(0.);vec3 pt=o+t0*d;float rr=length(pt.xy);bool floorV=rr<1.;float cov=clamp((min(outHit.y,tb)-max(outHit.x,ta))/(9.*pixel),0.,1.);if(mode==2){
vec3 wf=vec3(.62,.84,.95),c=vec3(.03,.05,.065);float al=.55;vec2 hg=trace(o,d,top?-9.:t0,top?t0:9.);if(floorV){float a2=atan(pt.y,pt.x)/.2618;c=mix(c,wf,.55*gline(vec2(a2,rr*8.)));}
if(hg.y>=0.){int id=int(hg.y);vec3 p=o+hg.x*d;vec2 u=pool?p.xy:p.xy-solids[id].xy;vec3 n=surface(p,id);float R=pool?W:solids[id].z;c=mix(vec3(.10,.115,.135),wf,gline(vec2(atan(u.y,u.x)/.5236,pool?length(u)*12.:acos(clamp(n.z,-1.,1.))/.3927)));al=.97;}
for(int k=0;k<2;k++){float tt=k==0?outHit.y:outHit.x;vec3 p=o+tt*d;if(p.z<H&&p.z>-.043&&(k==1||hg.y<0.)){float l=gline(vec2(atan(p.y,p.x)/.1309,(p.z+.043)*15.04));c=mix(c,wf,l*(k==1?.95:.4));al=max(al,l*.95);}}
return vec4(c,al*cov);}
vec3 base=vec3(.009,.013,.022),scene=base;float alpha=.52;float z0=o.z+d.z*outHit.x,zi=o.z+d.z*inHit.x,back=o.z+d.z*outHit.y,bi=o.z+d.z*inHit.y;vec2 hg;bool metal;float depth,caus=0.;if(top){
if(floorV){scene=baseColor(pt,d);alpha=.93;}
else if(outHit.y>=lower){scene=base*.63+.016;alpha=.74;}
if(!floorV&&back<H&&back>=-.043)scene=wallColor(scene,o+outHit.y*d,d,back,1.);if(!floorV&&bi<H&&bi>0.)scene=wallColor(scene,o+inHit.y*d,d,bi,.81);if(rr>.962&&rr<1.&&floorV)scene*=.46;hg=trace(o,d,-9.,t0);}else{
/* 밑에서: 유리 바닥 너머로 봄 */
alpha=.40;if(back<H&&back>=-.043)scene=wallColor(scene,o+outHit.y*d,d,back,1.);if(bi<H&&bi>0.)scene=wallColor(scene,o+inHit.y*d,d,bi,.81);hg=trace(o,d,max(t0,-9.),9.);}
metal=hg.y>=0.;if(metal){
vec3 p=o+hg.x*d;if(!top&&p.z<.004){vec3 n=vec3(0.,0.,-1.);scene=vec3(.93*env(p,reflect(d,n),.012)+.02);}
else scene=silver(p,d,int(hg.y));alpha=1.;}else if(near1<pixel&&nearHit.y>=0.){
/* 은빛 테두리 다듬기 */
float k=1.-near1/pixel;scene=mix(scene,silver(o+nearHit.x*d,d,int(nearHit.y)),k);alpha=mix(alpha,1.,k);}
depth=metal?hg.x:(top?t0:8.);if(!top&&floorV){
/* 유리 바닥: 옅은 푸른빛과 반사 */
vec3 pb=o+lower*d;float F=.04+.9*pow(1.-abs(d.z),4.);scene=scene*vec3(.86,.92,.95)+vec3(.62,.76,.86)*F*env(pb,reflect(d,vec3(0.,0.,-1.)),.02)*.5+vec3(.05,.075,.09)*g((rr-.955)*60.);alpha=max(alpha,.46);}
if(zi>=0.&&zi<=H&&inHit.x<depth)scene=wallColor(scene,o+inHit.x*d,d,zi,.73);if(z0>=-.043&&z0<=H&&outHit.x<depth)scene=wallColor(scene,o+outHit.x*d,d,z0,1.);float rim=rimHit(o,d,H-.019,.981,.019);if(rim<depth){scene=rimColor(scene,o+rim*d,d,H-.019,.981);alpha=max(alpha,.96);}
float foot=rimHit(o,d,-.024,.978,.020);if(foot<depth+.006||(!floorV&&foot<10.)){scene=mix(scene,rimColor(scene,o+foot*d,d,-.024,.978),.81);alpha=max(alpha,.94);}
if(!metal&&floorV){caus=.35*g((rr-.955)*400.)+.19*g((rr-.943)*362.)+.15*g((rr-.971)*240.);scene+=vec3(.71,.87,.99)*caus;}
if(mode==1){float l=dot(scene,vec3(.3,.5,.2));scene=l*vec3(.13,.06,.40)+vec3(.006,.002,.016);}
return vec4(film(scene*.79),alpha*cov);}
/* 자외선(254nm)에서만 보이는 수은 증기: 뒤쪽 형광판 앞에 그림자처럼 피어오름 */
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
float vapor(vec2 x){
vec2 A=upv.xy*1.45;float L=dot(A,A)+.0004;vec2 dir=length(upv.xy)>.05?normalize(upv.xy):vec2(0.,1.);vec2 y=x*vec2(2.6,2.6)-dir*tm*.42;vec2 w=vec2(n2(y+3.1),n2(y.yx+7.7-tm*.05))-.5;float f=n2(y*1.3+w*2.4)*.62+n2(y*3.1+w*3.2-dir*tm*.35)*.38;float a=0.;for(int i=0;i<MAX;i++){
if(i>=count)break;float R=pool?.90:solids[i].z,hh=pool?.12:solids[i].w;vec2 c=(model*vec3(solids[i].xy,hh-.093)).xy,v=x-c;float s=clamp(dot(v,A)/L,0.,1.);vec2 e=v-A*s+w*(.06+.34*s);float wd=R*(.62+.10*s)+.035+.10*s;a+=R*R/(wd*(R+.10))*exp(-dot(e,e)/(wd*wd))*(1.-s)*(1.-.55*s)*smoothstep(-R*abs(upv.z)-.05,-R*abs(upv.z)*.35,dot(v,dir));}
return a*smoothstep(.22,.80,f)*2.3;}
void main(){
if(section){vec4 k=profileView(q*.262);k.rgb/=max(k.a,.01);if(mode==1)k.rgb=dot(k.rgb,vec3(.3,.5,.2))*vec3(.42,.24,.95);k.a*=smoothstep(-1.2,-.85,q.x);if(k.a<=0.)discard;color=k;return;}
vec4 c=dish();if(mode==1){
/* 뒤쪽 형광판: 가장자리가 번져서 사라짐 */
vec2 b=(q-vec2(0.,.25))/vec2(1.22,.99);float rb=pow(pow(abs(b.x),3.)+pow(abs(b.y),3.),1./3.);float pl=smoothstep(1.,.45,rb)*.92;vec3 P=vec3(.24,.70,.47)*(.80+.20*exp(-dot(b,b)*2.))*(.985+.03*h2(floor(q*420.)));float v=vapor(q);P*=exp(-v*vec3(1.55,1.35,1.45));c.rgb*=exp(-v*.5);float al=1.-(1.-pl)*(1.-c.a);c=vec4((P*pl*(1.-c.a)+c.rgb*c.a)/max(al,1e-3),al);}
if(c.a<=0.)discard;color=c;}`;
const PI=Math.PI,rad=PI/180,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),len=Math.hypot,Y=a=>[cs(a),0,-sn(a),0,1,0,sn(a),0,cs(a)];
const WALL=.962,MAX=18;
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
function profile(r){
 const h=r/Math.pow(1+(r/.086)**4,.25),flat=1-h/r;
 return [h,flat]
}
function volume(r){
 const [h,f]=profile(r);
 let v=0;
 for(let i=0;i<72;i++){
  const x=(i+.5)/72,u=Math.max(0,1-r*(1-x)/h);
  const cap=Math.sqrt(1-u*u);
  v+=x*(cap+Math.min(.8,cap)-.475*f*x*x*smooth(cap))
 }
 return 2*PI*r*r*h*v/72
}
function radius(v){
 let a=0,b=1.4;
 for(let i=0;i<19;i++){const m=(a+b)/2;if(volume(m)<v)a=m;else b=m}
 return (a+b)/2
}
function ball(x,y,r,vx=0,vy=0){
 return {x,y,r,vx,vy,v:volume(r),h:profile(r)[0],join:null,phase:1,ax:1,ay:0,kick:0,age:2}
}
const start=[[-.115,.074,.337],[.476,.288,.153],[-.546,-.307,.137],[.387,-.36,.201],[-.653,.261,.091],[-.249,-.555,.067],[.114,.625,.054],[.699,-.109,.064],[.112,-.705,.037],[-.44,.556,.055],[-.753,-.096,.046],[.39,.578,.028],[-.051,-.407,.039]];
let drops=[],mode=0,tilt=[0,0],wish=[0,0],baseMass=0,seed=33731;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const sumVolume=()=>drops.reduce((s,b)=>s+b.v,0);
function scatter(){
 const mass=sumVolume();
 const V=Array.from({length:15},()=>.2+random()**2*4.3).sort((a,b)=>b-a);
 const total=V.reduce((a,b)=>a+b,0),out=[];
 for(const vol of V){
  const r=radius(vol*mass/total);let best,space=-20;
  for(let j=0;j<380;j++){
   const a=random()*PI*2,t=Math.sqrt(random())*(WALL-r-.013),x=t*Math.cos(a),y=t*Math.sin(a);
   const gap=out.reduce((d,p)=>Math.min(d,len(p.x-x,p.y-y)-r-p.r),1);
   if(gap>space){space=gap;best=ball(x,y,r)}
   if(gap>.037)break
  }
  best.v=vol*mass/total;out.push(best)
 }
 drops=out
}
function merge(a,b){
 const v=a.v+b.v,f=b.v/v,k=1-f;
 const z=ball(a.x*k+b.x*f,a.y*k+b.y*f,radius(v),a.vx*k+b.vx*f,a.vy*k+b.vy*f);
 const dx=b.x-a.x,dy=b.y-a.y,l=len(dx,dy)||1;
 z.v=v;z.ax=dx/l;z.ay=dy/l;z.kick=.16*Math.sqrt(4*f*k);z.age=0;
 z.join=[a,b].map(p=>[p.x-z.x,p.y-z.y,p.r,p.h]);
 z.phase=0;return z
}
function confine(b,dt){
 let r=len(b.x,b.y);
 if(r<.0001)return;
 let nx=b.x/r,ny=b.y/r;
 const pressure=clamp((nx*tilt[0]+ny*tilt[1])*7.3,0,1);
 const broad=1-b.h/b.r;
 const limit=WALL-b.r+(.024+.31*broad*pressure)*b.r;
 if(r>limit){
  const vn=nx*b.vx+ny*b.vy;
  let s=limit+(r-limit)*Math.exp(-dt*48);
  s=Math.min(s,WALL-b.r*(1-.36*broad-.025));
  b.x=nx*s;b.y=ny*s;
  if(vn>0){
   let k=vn>.21?1.29:1;
   b.vx-=k*vn*nx;b.vy-=k*vn*ny;
   if(vn>.32&&b.age>.23){b.ax=ny;b.ay=-nx;b.kick=Math.min(.18,vn*.097);b.age=0}
  }
 }
}
function integrate(dt){
 let live=false;
 for(let j=0;j<2;j++){
  const d=wish[j]-tilt[j];
  if(Math.abs(d)>.000015){tilt[j]+=d*(1-Math.exp(-dt*14));live=true}else tilt[j]=wish[j]
 }
 if(mode===2)return live;
 for(let b of drops){
  b.age+=dt;
  if(b.age<1.1)live=true;
  if(b.join){b.phase=Math.min(1,b.phase+dt/(.137+.235*b.r));if(b.phase>=1)b.join=null;live=true}
  const drag=1.95+.102/(.017+b.r),k=Math.exp(-dt*drag);
  b.vx=(b.vx+tilt[0]*dt*18.8)*k;b.vy=(b.vy+tilt[1]*dt*18.8)*k;
  const speed=len(b.vx,b.vy);
  const slow=Math.max(0,1-.041*dt/Math.max(1e-7,speed));
  b.vx*=slow;b.vy*=slow;
  b.x+=b.vx*dt;b.y+=b.vy*dt;confine(b,dt);
  if(Math.abs(b.vx)+Math.abs(b.vy)>.00005)live=true
 }
 for(let i=0;i<drops.length;i++)for(let j=i+1;j<drops.length;j++){
  const a=drops[i],b=drops[j],d=len(a.x-b.x,a.y-b.y);
  const reach=a.r+b.r-(a.h+b.h)+Math.sqrt((a.h+b.h)**2-(.8*(a.h-b.h))**2);
  if(d>reach+.001)continue;
  const p=merge(a,b);confine(p,dt);
  drops[i]=p;drops.splice(j,1);j--;live=true
 }
 return live
}
function deform(p){
 const vel=len(p.vx,p.vy);
 let s=p.kick*Math.exp(-4.9*p.age)*Math.cos(22*p.age);
 const n=len(p.x,p.y)||1,wall=smooth((n+p.r-WALL+.012)/(.28*p.r+.01));
 const ax=vel>.00001?p.vx/vel:1,ay=vel>.00001?p.vy/vel:0;
 const run=Math.min(.092,.045*vel*vel),el=.116*(1-p.h/p.r)*wall;
 const xx=(p.ax*p.ax-p.ay*p.ay)*s+(ax*ax-ay*ay)*run+(p.y*p.y-p.x*p.x)/(n*n)*el;
 const yy=2*(p.ax*p.ay*s+ax*ay*run-p.x*p.y/(n*n)*el);
 const theta=Math.atan2(yy,xx)*.5;
 return [Math.cos(theta),Math.sin(theta),1+Math.min(.19,len(xx,yy)),smooth(p.phase)]
}
function pack(){
 const solids=[],shapes=[],tails=[],tips=[];
 const append=(arr,x)=>arr.push(...x);
 for(let p of drops){
  append(solids,[p.x,p.y,p.r,p.h]);append(shapes,deform(p));
  append(tails,p.join?p.join[0]:[0,0,0,0]);append(tips,p.join?p.join[1]:[0,0,0,0])
 }
 return {solids,shapes,tails,tips}
}

function addBall(){
 if(drops.length>=MAX)return false;
 let spot,best=-1;
 for(let i=0;i<55;i++){
  const a=2*PI*random(),r=Math.sqrt(random())*.838,x=r*Math.cos(a),y=r*Math.sin(a);
  const gap=drops.reduce((s,b)=>Math.min(s,len(x-b.x,y-b.y)-b.r),10);
  if(gap>best){best=gap;spot=[x,y]}
 }
 if(best<.035)return false;
 let radius=Math.min(.042+random()*.05,best*.87);
 const z=ball(...spot,radius);
 z.age=0;z.kick=.19;
 drops.push(z);return true
}
function rotation(pitch,yaw){
 const bearing=Math.atan2(tilt[1],tilt[0])/rad,angle=Math.atan(len(...tilt))/rad;
 const raw=mul(Z(yaw),mul(Z(bearing),mul(Y(angle),Z(-bearing))));
 return mul(X(-Math.min(84-angle,pitch)),raw)
}


const amount=()=>Math.tan(rad*(mode===2?3:15));
/* 모양 0 방울 1 한 덩이 2 꽉 참 3 단면. 기울이기(드래그한 만큼 기울고 놓으면 수평) / 시점 회전은 원본 그대로. 밑으로는 안 넘어감 */
const fresh=i=>i===0?start.map(a=>ball(...a)):i===1?[ball(.03,0,radius(baseMass))]:[ball(0,0,1.32)];
drops=fresh(0);baseMass=sumVolume();
const SETS=[drops,fresh(1),fresh(2),null];SETS[3]=SETS[2];
let id=0,FI=.016,SLW=0,TM=0,pt=0,req=0,lastN=-1,timer=0,yaw=0,pitch=47,drive=[0,0],orbitOn=false,held=false,light=0;
let CALM=false;const wake=()=>{if(!req){req=1;requestAnimationFrame(()=>{req=0;try{const G=LP_GET();if(G.GEMS[G.gi].st==='mercury')G.update(!CALM||!!SLW)}catch(e){}})}};
const PV=[[47,0],[0,0],[76,-90],[72,180],[76,0]];
window.LP_HGX=k=>{[pitch,yaw]=PV[k]||PV[0];drive=[0,0];wake()};
/* 드래그: 손가락이면 고른 방식대로, 그 밖(눈덩이 따위)은 시점만 */
window.LP_HGO=(dx,dy,n)=>{const W=innerWidth,H=innerHeight;dx/=.39;dy/=.39;if(n===1&&(!orbitOn||id===3)){held=true;const sp=clamp(Math.min(W,H)*.27,67,215);drive=[drive[0]+dx/sp,drive[1]-dy/sp]}else if(id!==3){yaw=(yaw+.31*dx)%360;pitch=clamp(pitch+dy*.24,0,81);if(n===1)held=true}wake();return !orbitOn||id===3};
window.LP_HGR=()=>{held=false;drive=[0,0];wake()};
window.LP_HGC={add:()=>{const o=mode!==2&&addBall();wake();return o},split:()=>{scatter();wake()},reset:i=>{SETS[i]=fresh(i);if(i>1)SETS[2]=SETS[3]=SETS[i];if(id===i){drops=SETS[i];tilt=[0,0]}wake()},n:()=>drops.length,max:MAX,vol:()=>sumVolume(),orbit:v=>{if(v!==undefined){orbitOn=v;drive=[0,0]}return orbitOn},light:()=>{light=(light+1)%3;wake();return light}};
window.LP_HG=function(g){
 const P=prog(g,VS,FS),C={},u=k=>k in C?C[k]:(C[k]=g.getUniformLocation(P,k)),ab=g.getParameter(g.ARRAY_BUFFER_BINDING),v=g.createVertexArray();g.bindVertexArray(v);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.bindVertexArray(null);g.bindBuffer(g.ARRAY_BUFFER,ab);
 return {draw(o){
  if(o.id!==id){SETS[id]=drops;id=o.id;drops=SETS[id];mode=id>1?2:0;tilt=[0,0];drive=[0,0]}
  const pool=mode===2,now=performance.now(),auto=now-(window.LP_HGA||-9e9)<200;
  if(!o.lz){const dt=clamp((now-pt)/1000,0,.079)||1/60;pt=now;let live=false;const n=Math.max(1,Math.ceil(dt*135));
   for(let k=0;k<n;k++){let [x,y]=drive;if(auto){timer+=dt/n;x=.92*Math.cos(timer*1.85);y=.68*Math.sin(timer*1.85+.28)}else timer=0;if(id===3)y=0;const gn=amount()/Math.max(1,len(x,y));wish=[(x*cs(yaw)+y*sn(yaw))*gn,(-x*sn(yaw)+y*cs(yaw))*gn];live=integrate(dt/n)||live}
   CALM=!live&&!auto&&!held;if(o.uv&&!o.wire&&id!==3){TM+=dt;/* 증기는 계속 그림. 느린 기기면 가벼운 화질로 */FI+=(dt-FI)*.06;if(FI>.032)SLW=1;wake()}else FI=.016;if(live)wake();
   if(drops.length!==lastN){lastN=drops.length;window.LP_HGU&&LP_HGU()}}
  const ZM=o.zoom*(o.ph&&id!==3?1-.18*clamp((cs(pitch)-.72)/.28,0,1):1),M=rotation(pitch,yaw),T=[1,0,0,0,1,0,0,0,1],UP=mul(X(-pitch),[1,0,0,0,1,0,0,0,1]).slice(6),pk=pack();
  const s=begin(g,P,v),bl=g.isEnabled(g.BLEND);g.disable(g.CULL_FACE);g.enable(g.BLEND);g.blendFuncSeparate(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA,g.ONE,g.ONE_MINUS_SRC_ALPHA);
  g.uniform2fv(u('asp'),o.asp);g.uniform1f(u('zoom'),ZM);g.uniform1f(u('up'),(o.asp[0]===1&&o.asp[1]===1&&!o.ph&&o.W<500?0:o.ph?.19:.13)*o.asp[1]);g.uniformMatrix3fv(u('model'),false,M);g.uniformMatrix3fv(u('stage'),false,T);g.uniform2fv(u('slope'),tilt);g.uniform3fv(u('upv'),UP);g.uniform1f(u('tm'),TM);g.uniform1f(u('azimuth'),(o.angle+86)*rad);
  g.uniform1f(u('pixel'),2/(ZM*Math.max(o.W||800,200)*Math.min(o.asp[0],1)));g.uniform1i(u('mode'),o.wire?2:o.uv?1:0);g.uniform1i(u('pool'),+pool);g.uniform1i(u('section'),+(id===3));g.uniform1i(u('studio'),light);g.uniform1i(u('count'),drops.length);for(const k in pk)g.uniform4fv(u(k+'[0]'),pk[k]);
  g.drawArrays(g.TRIANGLE_STRIP,0,4);if(!bl)g.disable(g.BLEND);end(g,s)}}};
})();
