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
function end(g,s){g.bindVertexArray(null);g.useProgram(s.p);if(!s.c)g.disable(g.CULL_FACE)}
/* 루페 커런덤 자리 표시 (b1312, 과산 「모델이 없으니 아직 플레이스홀더」): 진짜 모델이 오기 전까지 육각 통 모양 결정의 홀로그램 뼈대. 모델이 오면 이 모듈만 바꾸면 됨 */
const vertex=`#version 300 es
layout(location=0) in vec3 pos;layout(location=1) in vec3 normal;layout(location=2) in vec4 attrs;
uniform mat3 model;uniform vec3 eye;uniform float zoom;uniform vec2 asp;out vec3 P0;out vec3 N1;out vec4 at;out vec3 V1;
void main(){vec3 q=model*pos;vec3 p=q-eye;P0=pos;N1=model*normal;V1=-p;at=attrs;gl_Position=vec4(p.xy*zoom*asp,-1.38*p.z-8.5,-p.z);}`;
const frag=`#version 300 es
precision highp float;in vec3 P0;in vec3 N1;in vec4 at;in vec3 V1;out vec4 color;uniform float time,wire,uvOn,ang;
void main(){vec3 n=normalize(N1),v=normalize(V1);float f=abs(dot(n,v)),sw=fract(P0.y*.42+.5-time*.13),scan=smoothstep(.10,0.,abs(sw-.5));
 /* 왼쪽은 루비, 오른쪽은 사파이어 */vec3 rb=vec3(1.,.30,.40),sp=vec3(.34,.52,1.),tint=mix(rb,sp,smoothstep(-.42,.42,P0.x));
 vec3 c;float a;
 if(at.x>.5){float d=at.y,da=smoothstep(.40,.46,abs(fract(d*7.-time*.10)-.5)*1.);float on=1.-da*.75;c=mix(tint,vec3(1.),.42+.4*scan)*(.62+.38*f);a=(.55+.45*on)*(.6+.4*f)+scan*.3;}
 else {float fr=pow(1.-f,2.2);float g=smoothstep(.93,1.,abs(fract(P0.y*9.)-.5)*2.);a=.05+.24*fr+.20*scan+.035*g;vec3 L=normalize(vec3(cos(radians(ang)),sin(radians(ang)),.8));a+=.12*pow(max(0.,dot(n,normalize(L+v))),24.);c=mix(tint,vec3(1.),.18+.3*scan);if(wire>.5)a*=.25;}
 if(uvOn>.5)c=mix(c,tint*1.2,.7);a=clamp(a,0.,1.);color=vec4(c*a,a);}`;
window.LP_COR=function(g){
 /* 통 모양: 위아래가 잘린 육각 쌍뿔. 고리 다섯 */
 const R=[[-1.02,.40],[-.52,.60],[0,.70],[.52,.60],[1.02,.40]],ring=([y,r])=>[0,1,2,3,4,5].map(i=>[Math.cos(i*Math.PI/3+.26)*r,y,Math.sin(i*Math.PI/3+.26)*r]),Q=R.map(ring);
 const sb=(a,b)=>a.map((v,i)=>v-b[i]),cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
 const F=[],T=[];const tri=(a,b,c)=>{let n=nm(cr(sb(b,a),sb(c,a)));const m=a.map((v,i)=>v+b[i]+c[i]);if(n[0]*m[0]+n[1]*m[1]+n[2]*m[2]<0){[b,c]=[c,b];n=n.map(v=>-v)}for(const p of [a,b,c])F.push(...p,...n,0,0,0,0)};
 for(let k=0;k<4;k++)for(let i=0;i<6;i++){const j=(i+1)%6;tri(Q[k][i],Q[k][j],Q[k+1][j]);tri(Q[k][i],Q[k+1][j],Q[k+1][i])}
 for(const k of [0,4])for(let i=1;i<5;i++)tri(Q[k][0],Q[k][i],Q[k][i+1]);
 const tube=(a,b,r)=>{const d=nm(sb(b,a)),u=nm(cr(d,Math.abs(d[1])<.9?[0,1,0]:[1,0,0])),w=cr(d,u),L=Math.hypot(...sb(b,a)),P=(p,i)=>{const t=i*Math.PI/3,n=u.map((v,j)=>v*Math.cos(t)+w[j]*Math.sin(t));return [p.map((v,j)=>v+n[j]*r),n]};for(let i=0;i<6;i++){const A=P(a,i),B=P(a,i+1),C=P(b,i+1),D=P(b,i);for(const [p,t] of [[A,0],[B,0],[C,L],[A,0],[C,L],[D,L]])T.push(...p[0],...p[1],1,t,0,0)}};
 for(let k=0;k<5;k++)for(let i=0;i<6;i++){tube(Q[k][i],Q[k][(i+1)%6],k===0||k===4||k===2?.0095:.0065);if(k<4)tube(Q[k][i],Q[k+1][i],.0095)}
 const mk=a=>{const v=new Float32Array(a),i=new Uint16Array(v.length/10);for(let k=0;k<i.length;k++)i[k]=k;return {v,i}},M=[mk(F),mk(T)],V=vaos(g,M),P=prog(g,vertex,frag),loc=Object.fromEntries(['model','eye','zoom','asp','time','wire','uvOn','ang'].map(k=>[k,g.getUniformLocation(P,k)])),lim=Q.flat(2);
 return {draw(o){const m=o.R,[ex,ey,ext]=fit2(m,lim,o.R0),s=begin(g,P,V[0]),bl=g.isEnabled(g.BLEND);g.enable(g.BLEND);g.blendFuncSeparate(g.ONE,g.ONE_MINUS_SRC_ALPHA,g.ONE,g.ONE_MINUS_SRC_ALPHA);g.disable(g.DEPTH_TEST);g.disable(g.CULL_FACE);
  g.uniformMatrix3fv(loc.model,false,m);g.uniform3fv(loc.eye,[ex,ey,7]);g.uniform1f(loc.zoom,(.889/ext)*o.zoom);g.uniform2fv(loc.asp,o.asp);g.uniform1f(loc.time,performance.now()/1000%3600);g.uniform1f(loc.wire,o.wire?1:0);g.uniform1f(loc.uvOn,o.uv?1:0);g.uniform1f(loc.ang,o.angle);
  g.drawElements(g.TRIANGLES,M[0].i.length,g.UNSIGNED_SHORT,0);g.bindVertexArray(V[1]);g.drawElements(g.TRIANGLES,M[1].i.length,g.UNSIGNED_SHORT,0);
  if(!bl)g.disable(g.BLEND);g.enable(g.DEPTH_TEST);if(s.c)g.enable(g.CULL_FACE);end(g,s)}}};
})();
