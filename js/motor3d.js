/* Kinetic Pro 4 · motor 3D propio, sin librerías.
   Un cuerpo de 27.000 triángulos con 60 huesos y 21 músculos se dobla en la tarjeta gráfica del móvil (WebGL 2) y proyecta su sombra.
   La postura son los puntos de las articulaciones: da igual si salen de un movimiento dibujado, de la cámara o de un cálculo.
   Ejes: x = su izquierda, y = arriba, z = hacia delante. Metros. */
(function(raiz){
'use strict';
var M=Math,PI=M.PI,R=PI/180;
/* ---------- Vectores ---------- */
function v(a,b,c){return [a,b,c];}
function sum(a,b){return [a[0]+b[0],a[1]+b[1],a[2]+b[2]];}
function res(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]];}
function por(a,k){return [a[0]*k,a[1]*k,a[2]*k];}
function mas(a,b,k){return [a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];}
function esc(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
function cru(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function lar(a){return M.sqrt(esc(a,a));}
function uni(a){var l=lar(a);return l<1e-9?[0,1,0]:[a[0]/l,a[1]/l,a[2]/l];}
function mez(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];}
function gira(p,e,g){var c=M.cos(g),s=M.sin(g),k=esc(p,e)*(1-c),q=cru(e,p);return [p[0]*c+q[0]*s+e[0]*k,p[1]*c+q[1]*s+e[1]*k,p[2]*c+q[2]*s+e[2]*k];}
/* Base de un hueso: y = hacia dónde va; x = su bisagra, puesta perpendicular */
function base(y,x){y=uni(y);var k=esc(x,y);x=mas(x,y,-k);var l=lar(x);if(l<1e-4)x=M.abs(y[0])<.9?uni(mas([1,0,0],y,-y[0])):uni(mas([0,0,1],y,-y[2]));else x=por(x,1/l);return [x,y,cru(x,y)];}
function bmez(a,b,t){return base(mez(a[1],b[1],t),mez(a[0],b[0],t));}
/* Gira la base «a» lo justo para que su eje y mire a d (sin torsión) */
function bala(a,d){d=uni(d);var e=cru(a[1],d),s=lar(e),c=esc(a[1],d);if(s<1e-5)return c>0?a:[por(a[0],1),por(a[1],-1),por(a[2],-1)];e=por(e,1/s);var g=M.atan2(s,c);return [gira(a[0],e,g),d,gira(a[2],e,g)];}

/* ---------- Cuerpo ---------- */
var C=null,cargando=null,LADO=['L','R'];
function lee(buf){
  var d=new DataView(buf),n=d.getUint32(4,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,n))),o=8+n,S={};
  h.sec.forEach(function(s){S[s[0]]=[o+s[1],s[2]];});
  C={h:h,buf:buf,S:S,nv:h.v,nt:h.t,B:h.huesos,ix:{},mus:{},rep:[]};
  h.huesos.forEach(function(b,i){C.ix[b]=i;});h.mus.forEach(function(m,i){C.mus[m]=i;});
  C.rep=h.J.map(function(J){var r=reposo(J);return {J:J,m:marcos(r,J),r:r};});
}
/* El cuerpo en reposo, descrito igual que cualquier postura */
function reposo(J){
  var P={pel:J.pelvis,nb:J.neck,cab:J.head,cup:[0,1,0],cfr:[0,0,1],esp:0};
  LADO.forEach(function(s){var g=s==='L'?1:-1;P['hip'+s]=J['hip'+s];P['kn'+s]=J['kn'+s];P['an'+s]=J['an'+s];P['toe'+s]=J['toe'+s];P['sh'+s]=J['sh'+s];P['el'+s]=J['el'+s];P['wr'+s]=J['wr'+s];
    var k=mez(J['f21'+s],J['f51'+s],.45),d=uni(res(k,J['wr'+s])),l=uni(res(J['f21'+s],J['f51'+s]));P['hd'+s]=d;P['hp'+s]=uni(por(cru(d,l),-g));P['hl'+s]=l;
    P['eb'+s]=uni(cru(res(J['el'+s],J['sh'+s]),res(J['wr'+s],J['el'+s])));P['kb'+s]=[1,0,0];P['cu'+s]=0;});
  return P;
}
/* Ángulo con signo de a a b alrededor de e */
function giro(a,b,e){e=uni(e);a=mas(a,e,-esc(a,e));b=mas(b,e,-esc(b,e));if(lar(b)<1e-4||lar(a)<1e-4)return 0;return M.atan2(esc(cru(a,b),e),esc(a,b));}
var REP={uaA:.35,thA:.3,faB:.6,shB:.5};
/* De los puntos de la postura a la base y el origen de cada hueso. J = cuerpo en reposo (medidas) */
function marcos(P,J){
  var O={},i;function pon(n,o,b){O[n]=[o,b];}
  var up=uni(res(P.nb,P.pel)),hx=res(P.hipL,P.hipR),sx=res(P.shL,P.shR);
  var bp=base(P.pup||up,hx),bc=base(P.cdir||up,sx),yn=J.neck[1];
  pon('pelvis',P.pel,bp);
  /* columna: curva suave entre la cadera y la base del cuello */
  var ld=lar(res(P.nb,P.pel)),c1=mas(P.pel,bp[1],ld*.36),c2=mas(P.nb,bc[1],-ld*.36);
  function cur(t){var u=1-t;return [0,1,2].map(function(k){return u*u*u*P.pel[k]+3*u*u*t*c1[k]+3*u*t*t*c2[k]+t*t*t*P.nb[k];});}
  ['lum','mid','chest'].forEach(function(n,k){var t=J[n][1]/yn,b=n==='chest'?bc:bmez(bp,bc,[.3,.68][k]),p=cur(t);pon(n,mas(p,b[2],J[n][2]-J.neck[2]*t),b);});
  var bh=base(P.cup,cru(P.cup,P.cfr));pon('neck',P.nb,bala(bmez(bc,bh,.45),res(P.cab,P.nb)));pon('head',P.cab,bh);
  LADO.forEach(function(s){var g=s==='L'?1:-1,cl=J['clav'+s];
    var co=mas(mas(mas(O.chest[0],bc[0],cl[0]-J.chest[0]),bc[1],cl[1]-J.chest[1]),bc[2],cl[2]-J.chest[2]),sh=P['sh'+s],el=P['el'+s],wr=P['wr'+s];
    var bcl=base(res(sh,co),bc[2]);pon('clav'+s,co,bcl);
    var du=res(el,sh),df=res(wr,el),e=cru(uni(du),uni(df)),q=lar(e),eb=P['eb'+s]||por(bc[0],-1);e=q>.02?uni(mez(eb,por(e,1/q),M.min(1,(q-.02)/.18))):eb;
    var A=bala(bcl,du),bu=base(du,e),bf=base(df,e),bm=base(P['hd'+s],P['hl'+s]||por(cru(P['hd'+s],P['hp'+s]),g));
    pon('uaA'+s,sh,A);O['uaA'+s][2]=giro(A[0],bu[0],du);pon('uaB'+s,sh,bu);
    pon('faA'+s,el,bf);pon('hand'+s,wr,bm);pon('faB'+s,el,bf);O['faB'+s][2]=giro(bf[0],bm[0],df);
    var h=P['hip'+s],k=P['kn'+s],a=P['an'+s],dt=res(k,h),ds=res(a,k),w=cru(uni(dt),uni(ds)),z=lar(w),kb=P['kb'+s]||bp[0];w=z>.03?uni(mez(kb,por(w,1/z),M.min(1,(z-.03)/.2))):kb;
    var bt=base(dt,w),bs=base(ds,w),At=bala([por(bp[0],1),por(bp[1],-1),por(bp[2],-1)],dt);
    pon('thB'+s,h,bt);pon('thA'+s,h,At);O['thA'+s][2]=giro(At[0],bt[0],dt);pon('shA'+s,k,bs);
    var ft=res(P['toe'+s],a),bo=base(ft,w);pon('foot'+s,a,bo);pon('shB'+s,k,bs);O['shB'+s][2]=giro(bs[0],bo[0],ds);pon('toe'+s,P['toe'+s],P.td&&P.td[s]?base(P.td[s],w):bo);
  });
  return O;
}
/* Matrices (3 filas de 4) para la tarjeta gráfica */
var MT=new Float32Array(60*12);
function matrices(P,sx,T){
  T=T||MT;var rp=C.rep[sx||0],J=rp.J,O=marcos(P,J),B0=rp.m,n=C.B.length,i,j,k;
  function mete(i,b0,o0,b,o,esp){ /* R = b·b0ᵗ ; T = o − R·o0 */
    for(j=0;j<3;j++){var r=[0,0,0];for(k=0;k<3;k++)r[k]=b[0][j]*b0[0][k]+b[1][j]*b0[1][k]+b[2][j]*b0[2][k];
      T[i*12+j*4]=r[0];T[i*12+j*4+1]=r[1];T[i*12+j*4+2]=r[2];T[i*12+j*4+3]=o[j]-esc(r,o0);}}
  for(i=0;i<n;i++){var nom=C.B[i],q=O[nom],q0=B0[nom];if(!q)continue;var b=q[1],t=q[2]!=null?REP[nom.slice(0,3)]:0;
    if(t){var g=q[2]-q0[2];g-=2*PI*M.round(g/(2*PI));g=(q0[2]+g)*t-q0[2]*t;b=[gira(b[0],b[1],g),b[1],gira(b[2],b[1],g)];}
    mete(i,q0[1],q0[0],b,q[0]);}
  /* dedos: cada falange gira sobre la línea de los nudillos */
  LADO.forEach(function(s){var ih=C.ix['hand'+s],H=T.subarray(ih*12,ih*12+12),cu=P['cu'+s]||0,g=s==='L'?1:-1,r=rp.r;
    for(var f=1;f<=5;f++){var ax=f===1?uni(mez(por(r['hd'+s],-1),por(r['hp'+s],.9),.5)):por(r['hl'+s],-g),ac=null,oj=null;
      for(var h=1;h<=3;h++){var a=(f===1?(P['pu'+s]!=null?P['pu'+s]:cu)*[18,26,30][h-1]:cu*[66,88,52][h-1])*R*(f===1?g:1),o=J['f'+f+h+s],c=M.cos(a),z=M.sin(a),e=ax,l=[];
        for(j=0;j<3;j++){l[j]=[];for(k=0;k<3;k++){var ep=j===k?c:0,w=e[j]*e[k]*(1-c);ep+=w;if(j!==k){var m=3-j-k,sg=((j+1)%3===k)?-1:1;ep+=sg*e[m]*z;}l[j][k]=ep;}}
        var t0=res(o,[esc(l[0],o),esc(l[1],o),esc(l[2],o)]),L=[l[0].concat(t0[0]),l[1].concat(t0[1]),l[2].concat(t0[2])];
        ac=ac?mul(ac,L):L;var I=C.ix['f'+f+h+s];
        for(j=0;j<3;j++)for(k=0;k<4;k++){T[I*12+j*4+k]=H[j*4]*ac[0][k]+H[j*4+1]*ac[1][k]+H[j*4+2]*ac[2][k]+(k===3?H[j*4+3]:0);}
      }}});
  return T;
}
function mul(a,b){var r=[],j,k;for(j=0;j<3;j++){r[j]=[];for(k=0;k<4;k++)r[j][k]=a[j][0]*b[0][k]+a[j][1]*b[1][k]+a[j][2]*b[2][k]+(k===3?a[j][3]:0);}return r;}

/* ---------- Tarjeta gráfica ---------- */
var LZ='vec3 luz=normalize(vec3(-.42,.86,.55));';
var VC='#version 300 es\nprecision highp float;layout(location=0)in vec4 a0;layout(location=1)in vec4 a1;layout(location=2)in vec4 a2;layout(location=3)in vec4 a3;layout(location=4)in vec4 a4;layout(location=5)in vec4 a5;layout(location=6)in float a6;'+
 'uniform vec4 B[180];uniform vec4 Mu[24];uniform mat4 VP,LM;uniform vec2 ec;out vec3 wp,nn;out vec4 rop,lp;out vec4 mu;out vec3 fb,cm;flat out ivec2 mi;'+
 'void main(){ivec4 b=ivec4(a2+.5)*3;vec4 w=a3;vec4 r0=B[b.x]*w.x+B[b.y]*w.y+B[b.z]*w.z+B[b.w]*w.w,r1=B[b.x+1]*w.x+B[b.y+1]*w.y+B[b.z+1]*w.z+B[b.w+1]*w.w,r2=B[b.x+2]*w.x+B[b.y+2]*w.y+B[b.z+2]*w.z+B[b.w+2]*w.w;'+
 'vec3 n0=a1.xyz;int m1=int(a4.x+.5),m2=int(a4.z+.5);float w1=a4.y/255.,w2=a4.w/255.,h1=Mu[m1].w*w1,h2=Mu[m2].w*w2;float c=min(1.,h1+h2)*ec.y;cm=(Mu[m1].rgb*(h1+1e-4)+Mu[m2].rgb*(h2+1e-4))/(h1+h2+2e-4);vec4 p=vec4(a0.xyz*ec.x+n0*(c*c*.0075+max(0.,a5.x)*.004+max(0.,a5.y)*.003+smoothstep(0.,.25,a5.z)*.007+smoothstep(0.,.15,a5.w)*.004),1.);'+
 'wp=vec3(dot(r0,p),dot(r1,p),dot(r2,p));nn=vec3(dot(r0.xyz,n0),dot(r1.xyz,n0),dot(r2.xyz,n0));rop=a5;fb=vec3(a0.w,a1.w,a6);mu=vec4(h1,h2,max(w1,w2),w1-w2);mi=w1>=w2?ivec2(m1,int(w1*200.)):ivec2(m2,int(w2*200.));lp=LM*vec4(wp,1.);gl_Position=VP*vec4(wp,1.);}';
var SOM='uniform highp sampler2DShadow sm;uniform float hs;float sombra(vec4 l,float b){if(hs<.5)return 1.;vec3 q=l.xyz*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.)return 1.;float s=0.;const float e=1./1024.;for(int i=0;i<9;i++){vec2 o=vec2(float(i%3)-1.,float(i/3)-1.)*e*1.35;s+=texture(sm,vec3(q.xy+o,q.z-b));}return s/9.;}';
var FC='#version 300 es\nprecision highp float;in vec3 wp,nn;in vec4 rop,lp,mu;in vec3 fb,cm;flat in ivec2 mi;uniform vec3 ojo,piel,rojo;uniform float tpo,modo,brillo;out vec4 o;'+SOM+
 'void main(){if(modo>1.5){o=vec4(float(mi.x+1)/255.,float(mi.y)/255.,max(mu.z,0.),1.);return;}'+LZ+'vec3 n=normalize(nn),V=normalize(ojo-wp);float a=clamp(max(mu.x,mu.y)+.35*min(mu.x,mu.y),0.,1.);float ropa=max(rop.x,rop.y),zap=rop.w,pelo=rop.z;float pr=fwidth(ropa)*.8+.004,esr=smoothstep(-pr,pr,ropa),pz=fwidth(zap)*.8+.004,esz=smoothstep(-pz,pz,zap),esp=smoothstep(-.10,.10,pelo);float tela=max(esr,esz);'+
 /* fibras: surcos finos en la dirección del músculo, solo donde manda un músculo */
 'float fz=fb.x*330.,af=fwidth(fz);float fi=sin(fz)*.6+sin(fz*2.17+1.3)*.4;float vis=(1.-smoothstep(.9,2.4,af))*smoothstep(.25,.75,mu.w)*(1.-tela)*(1.-esp);float gr=vis*(.10+.55*a);'+
 'vec3 dx=dFdx(wp),dy=dFdy(wp);vec3 gx=cross(dy,n),gy=cross(n,dx);float det=dot(dx,gx);vec3 gg=(dFdx(fi)*gx+dFdy(fi)*gy)*sign(det);n=normalize(abs(det)*n-gg*gr*.0011);'+
 'float ao=fb.z;ao=mix(1.,ao,.92);if(!gl_FrontFacing){n=-n;ao*=.35;}float cv=fb.y;ao*=1.+.22*min(cv,0.);vec3 alb=piel*(1.+.20*cv)*(1.-.10*vis*(.5-.5*fi));'+
 'vec3 car=mix(cm*vec3(.58,.62,.9),cm,.35+.65*a);alb=mix(alb,car*(1.-.22*vis*(.5-.5*fi)),smoothstep(.02,.55,a)*.94*(1.-tela));'+
 'float borde=esr*(1.-smoothstep(.07,.11,ropa))*smoothstep(.035,.045,ropa);alb=mix(alb,vec3(.045,.043,.042),esr);alb=mix(alb,cm*.62,esr*smoothstep(.05,.7,a)*.86);alb=mix(alb,rojo*.85,borde*step(rop.y,rop.x)*(1.-.7*smoothstep(.05,.7,a)));float ru=fract(sin(dot(floor(wp*260.),vec3(12.9,78.2,37.7)))*43758.5);alb=mix(alb,vec3(.030,.025,.022)*(.55+.9*ru),esp*.95);alb=mix(alb,vec3(.06,.056,.053),esz);alb=mix(alb,rojo*.8,esz*(1.-smoothstep(.10,.13,zap))*smoothstep(.05,.06,zap));'+
 'float nl=dot(n,luz),s=sombra(lp,.0016+.004*(1.-max(nl,0.)));float d=max(nl,0.)*s;float wr=max(0.,(nl+.35)/1.35)*.18;'+
 'vec3 amb=mix(vec3(.10,.095,.10),vec3(.30,.31,.34),n.y*.5+.5)*ao;vec3 col=alb*(vec3(1.,.94,.86)*d*1.75+wr*vec3(1.,.5,.35)*.55+amb*.95);'+
 'vec3 l2=normalize(vec3(.75,.25,-.62));float r2=pow(1.-max(dot(n,V),0.),3.2);col+=alb*max(dot(n,l2),0.)*vec3(.42,.50,.62)*.95*ao;col+=r2*(vec3(.55,.62,.72)*max(dot(n,l2)*.7+.35,0.))*ao*(1.-.55*tela)*.8;'+
 'vec3 H=normalize(luz+V);float ro=mix(.42,.78,max(tela,esp));float e=2./(ro*ro*ro*ro)-2.;float sp=pow(max(dot(n,H),0.),e)*(e+2.)*.125;col+=vec3(1.,.96,.9)*sp*d*.10*(1.-.6*tela)*(1.+.8*a);'+
 'col+=cm*a*(.22+.10*sin(tpo*3.2))*(1.-.6*esr)*(1.-esz)*brillo;if(modo>.5){float rx=step(1.2,modo),f=pow(1.-abs(dot(n,V)),mix(1.6,1.25,rx));vec3 g=mix(mix(vec3(.34,.55,.72),vec3(.42,.70,.86),rx),cm*1.7,smoothstep(.03,.5,a));float fb2=vis*(.5+.5*fi);float al=clamp(f*mix(.85,.80,rx)+mix(.07,.13,rx)+a*mix(.6,.62+.22*fb2,rx),0.,1.);al*=1.-.45*rx*tela*(1.-a);o=vec4(pow(g*(f*(1.+.5*rx)+.25+a*(.6+.25*rx*fb2)+rx*.10*fb2),vec3(.8))*al,al);return;}'+
 'col=col/(1.+col*.28);o=vec4(pow(col,vec3(1./2.2)),1.);}';
var VS='#version 300 es\nprecision highp float;layout(location=0)in vec4 a0;layout(location=2)in vec4 a2;layout(location=3)in vec4 a3;uniform vec4 B[180];uniform mat4 LM;uniform float esc;void main(){ivec4 b=ivec4(a2+.5)*3;vec4 w=a3;vec4 r0=B[b.x]*w.x+B[b.y]*w.y+B[b.z]*w.z+B[b.w]*w.w,r1=B[b.x+1]*w.x+B[b.y+1]*w.y+B[b.z+1]*w.z+B[b.w+1]*w.w,r2=B[b.x+2]*w.x+B[b.y+2]*w.y+B[b.z+2]*w.z+B[b.w+2]*w.w;vec4 p=vec4(a0.xyz*esc,1.);gl_Position=LM*vec4(dot(r0,p),dot(r1,p),dot(r2,p),1.);}';
var FS='#version 300 es\nprecision mediump float;void main(){}';
var VM='#version 300 es\nprecision highp float;layout(location=0)in vec3 p;layout(location=1)in vec3 n;uniform mat4 VP,LM,MO;out vec3 wp,nn;out vec4 lp;void main(){vec4 w=MO*vec4(p,1.);wp=w.xyz;nn=mat3(MO)*n;mat3 m=mat3(MO);nn=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));nn=m*(n/nn);lp=LM*w;gl_Position=VP*w;}';
var FM='#version 300 es\nprecision highp float;in vec3 wp,nn;in vec4 lp;uniform vec3 ojo,col;uniform float met,alf;out vec4 o;'+SOM+'void main(){'+LZ+'vec3 n=normalize(nn),V=normalize(ojo-wp);float nl=dot(n,luz),d=max(nl,0.)*sombra(lp,.002);vec3 H=normalize(luz+V);float sp=pow(max(dot(n,H),0.),mix(18.,90.,met));vec3 l2=normalize(vec3(.75,.25,-.62));vec3 c=col*(d*1.7+.32+.16*n.y)+col*max(dot(n,l2),0.)*vec3(.5,.6,.75)+vec3(1.,.95,.88)*sp*d*mix(.15,1.,met)+pow(1.-max(dot(n,V),0.),4.)*.18;c=c/(1.+c*.28);o=vec4(pow(c,vec3(1./2.2))*alf,alf);}';
var FF='#version 300 es\nprecision highp float;in vec3 wp,nn;in vec4 lp;uniform vec3 cen;uniform float rad,rej;uniform vec4 bor;out vec4 o;'+SOM+'void main(){float r=length(wp.xz-cen.xz)/rad;float f=1.-smoothstep(.25,1.,r);float s=sombra(lp,.0012);if(rej<0.){o=vec4(0.,0.,0.,(1.-s)*.55*f);return;}vec2 g=abs(fract(wp.xz*2.-.5)-.5)/fwidth(wp.xz*2.);float li=1.-min(min(g.x,g.y),1.);vec3 c=vec3(.085,.08,.076)+vec3(.05,.046,.042)*exp(-r*r*5.)+li*.045*rej;c*=mix(.30,1.,s);float a=f*.96;if(bor.z>0.){vec2 q=(gl_FragCoord.xy-bor.xy)/bor.zw;a*=smoothstep(0.,.16,q.x)*smoothstep(0.,.16,1.-q.x)*smoothstep(0.,.20,q.y);}o=vec4(pow(c,vec3(1./1.7))*a,a);}';
var gl=null,cv=null,PR={},G={},vaoC=[],som=null,perdido=false,ALTA=true;
function prog(a,b){var p=gl.createProgram();[[gl.VERTEX_SHADER,a],[gl.FRAGMENT_SHADER,b]].forEach(function(x){var s=gl.createShader(x[0]);gl.shaderSource(s,x[1]);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error(gl.getShaderInfoLog(s));gl.attachShader(p,s);});gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw new Error(gl.getProgramInfoLog(p));
  var u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS),i,x;for(i=0;i<n;i++){x=gl.getActiveUniform(p,i).name.replace('[0]','');u[x]=gl.getUniformLocation(p,x);}return {p:p,u:u};}
function bufer(t,d){var b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW);return b;}
function malla(p,n,i){var a=gl.createVertexArray();gl.bindVertexArray(a);bufer(gl.ARRAY_BUFFER,new Float32Array(p));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);bufer(gl.ARRAY_BUFFER,new Float32Array(n));gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,0,0);bufer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(i));gl.bindVertexArray(null);return {a:a,n:i.length};}
function formas(){
  var p=[],n=[],x=[],i,j,k;
  /* cilindro de radio 1 entre y=0 e y=1, con tapas */
  var S=20;for(i=0;i<=S;i++){var g=i/S*2*PI,c=M.cos(g),s=M.sin(g);p.push(c,0,s,c,1,s);n.push(c,0,s,c,0,s);if(i<S){k=i*2;x.push(k,k+1,k+2,k+2,k+1,k+3);}}
  [0,1].forEach(function(y){var b=p.length/3;p.push(0,y,0);n.push(0,y?1:-1,0);for(i=0;i<=S;i++){var g=i/S*2*PI;p.push(M.cos(g),y,M.sin(g));n.push(0,y?1:-1,0);if(i<S)y?x.push(b,b+i+2,b+i+1):x.push(b,b+i+1,b+i+2);}});
  G.cil=malla(p,n,x);p=[];n=[];x=[];
  [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].forEach(function(f){var u=f[1]?[1,0,0]:[0,1,0],w=cru(f,u),b=p.length/3;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q){for(k=0;k<3;k++)p.push((f[k]+u[k]*q[0]+w[k]*q[1])*.5);n.push(f[0],f[1],f[2]);});x.push(b,b+1,b+2,b,b+2,b+3);});
  G.caja=malla(p,n,x);p=[];n=[];x=[];
  /* aro de radio 1 en el plano xy; grosor relativo .135 */
  var A=40,Bb=12,rr=.135;for(i=0;i<=A;i++)for(j=0;j<=Bb;j++){var a=i/A*2*PI,b=j/Bb*2*PI;p.push((1+rr*M.cos(b))*M.cos(a),(1+rr*M.cos(b))*M.sin(a),rr*M.sin(b));n.push(M.cos(b)*M.cos(a),M.cos(b)*M.sin(a),M.sin(b));if(i<A&&j<Bb){k=i*(Bb+1)+j;x.push(k,k+Bb+1,k+1,k+1,k+Bb+1,k+Bb+2);}}
  G.aro=malla(p,n,x);p=[];n=[];x=[];
  for(i=0;i<=14;i++)for(j=0;j<=22;j++){var t=i/14*PI,f=j/22*2*PI,q=[M.sin(t)*M.cos(f),M.cos(t),M.sin(t)*M.sin(f)];p.push(q[0],q[1],q[2]);n.push(q[0],q[1],q[2]);if(i<14&&j<22){k=i*23+j;x.push(k,k+1,k+23,k+1,k+24,k+23);}}
  G.bola=malla(p,n,x);G.suelo=malla([-1,0,-1,1,0,-1,1,0,1,-1,0,1],[0,1,0,0,1,0,0,1,0,0,1,0],[0,2,1,0,3,2]);
}
function cuerpoGL(){
  var b=C.buf,S=C.S;function t(K,n){return new K(b,S[n][0],S[n][1]/K.BYTES_PER_ELEMENT);}
  var ih=bufer(gl.ARRAY_BUFFER,t(Uint8Array,'hu')),ip=bufer(gl.ARRAY_BUFFER,t(Uint8Array,'pe'));
  vaoC=['m','f'].map(function(s){var a=gl.createVertexArray(),B;gl.bindVertexArray(a);
    function at(i,n,d,tipo,norm){gl.bindBuffer(gl.ARRAY_BUFFER,d);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,tipo,norm,0,0);}
    at(0,4,bufer(gl.ARRAY_BUFFER,t(Int16Array,'pos_'+s)),gl.SHORT,true);at(1,4,bufer(gl.ARRAY_BUFFER,t(Int8Array,'nor_'+s)),gl.BYTE,true);at(2,4,ih,gl.UNSIGNED_BYTE,false);at(3,4,ip,gl.UNSIGNED_BYTE,true);at(4,4,bufer(gl.ARRAY_BUFFER,t(Uint8Array,'mus_'+s)),gl.UNSIGNED_BYTE,false);at(5,4,bufer(gl.ARRAY_BUFFER,t(Int8Array,'rop_'+s)),gl.BYTE,true);at(6,1,bufer(gl.ARRAY_BUFFER,t(Uint8Array,'ao_'+s)),gl.UNSIGNED_BYTE,true);
    B=bufer(gl.ELEMENT_ARRAY_BUFFER,t(Uint16Array,'idx'));gl.bindVertexArray(null);return a;});
}
function monta(){
  PR.c=prog(VC,FC);PR.cs=prog(VS,FS);PR.m=prog(VM,FM);PR.ms=prog(VM.replace('gl_Position=VP*w','gl_Position=LM*w'),FS);PR.f=prog(VM,FF);formas();cuerpoGL();
  som={t:gl.createTexture(),f:gl.createFramebuffer(),n:1024};gl.bindTexture(gl.TEXTURE_2D,som.t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,som.n,som.n);
  [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]].forEach(function(x){gl.texParameteri(gl.TEXTURE_2D,x[0],x[1]);});
  gl.bindFramebuffer(gl.FRAMEBUFFER,som.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,som.t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
}
function arranca(){
  if(gl)return true;if(typeof document==='undefined')return false;cv=document.createElement('canvas');cv.width=cv.height=2;
  try{gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:true,depth:true,preserveDrawingBuffer:false});}catch(e){gl=null;}
  if(!gl)return false;
  escucha(cv);
  try{monta();}catch(e){if(raiz.console)console.warn('3D',e);gl=null;return false;}return true;
}
/* Android puede quitarle la gráfica a la app cuando pasa al fondo. Lo normal es que la devuelva; si no, se empieza con un lienzo nuevo */
var tRe=0;
function escucha(c){
  c.addEventListener('webglcontextlost',function(e){e.preventDefault();if(c!==cv)return;perdido=true;clearTimeout(tRe);tRe=setTimeout(rehace,2500);});
  c.addEventListener('webglcontextrestored',function(){if(c!==cv)return;clearTimeout(tRe);try{pk=null;monta();perdido=false;}catch(e){tRe=setTimeout(rehace,1000);}});
}
function rehace(){if(!perdido)return;if(document.hidden){tRe=setTimeout(rehace,1500);return;}var v=cv,g=gl;gl=null;if(arranca()){pk=null;perdido=false;}else{gl=g;cv=v;}}
/* ---------- Matrices de cámara ---------- */
function mm(a,b){var r=new Float32Array(16),i,j,k;for(i=0;i<4;i++)for(j=0;j<4;j++){var s=0;for(k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];r[i*4+j]=s;}return r;}
function mira(o,c,u){var f=uni(res(c,o)),s=uni(cru(f,u)),w=cru(s,f);return new Float32Array([s[0],w[0],-f[0],0,s[1],w[1],-f[1],0,s[2],w[2],-f[2],0,-esc(s,o),-esc(w,o),esc(f,o),1]);}
function persp(fy,as,n,f,ox,oy){var t=1/M.tan(fy/2);return new Float32Array([t/as,0,0,0,0,t,0,0,ox||0,oy||0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]);}
function orto(s,n,f){return new Float32Array([1/s,0,0,0,0,1/s,0,0,0,0,2/(n-f),0,0,0,(f+n)/(n-f),1]);}
function ortoV(h,as,n,f){return new Float32Array([1/(h*as),0,0,0,0,1/h,0,0,0,0,2/(n-f),0,0,0,(f+n)/(n-f),1]);}
/* Pieza entre dos puntos (barra, cuerda) */
function entre(a,b,r,r2){var d=res(b,a),l=lar(d),B=base(d,[.31,.2,.93]);r2=r2||r;return new Float32Array([B[0][0]*r,B[0][1]*r,B[0][2]*r,0,d[0],d[1],d[2],0,B[2][0]*r2,B[2][1]*r2,B[2][2]*r2,0,a[0],a[1],a[2],1]);}
function caja(c,t,g){g=g||0;var co=M.cos(g),s=M.sin(g);return new Float32Array([t[0]*co,0,-t[0]*s,0,0,t[1],0,0,t[2]*s,0,t[2]*co,0,c[0],c[1],c[2],1]);}
function aroM(c,r,ej,x){var B=base(ej,x||[0,1,.01]);return new Float32Array([B[0][0]*r,B[0][1]*r,B[0][2]*r,0,B[2][0]*r,B[2][1]*r,B[2][2]*r,0,B[1][0]*r,B[1][1]*r,B[1][2]*r,0,c[0],c[1],c[2],1]);}
/* ---------- Dibujar una escena ----------
   e = {cuerpos:[{P,sexo,act,con,modo,piel}], piezas:[{f:'cil',m:mat,c:[r,g,b],b:metal,a:alfa}], cam:{o,c,fov}, w,h, suelo, fondo, solo (del suelo, solo la sombra)} */
var PIEL=[.60,.515,.425],ROJO=[.86,.115,.055];
var UM=new Float32Array(96);
/* act = {músculo: intensidad 0-1}; col = {músculo: [r,g,b]} si no es el rojo de siempre */
function colores(b){var c=b.color||ROJO,i,k;for(i=0;i<24;i++){UM[i*4]=c[0];UM[i*4+1]=c[1];UM[i*4+2]=c[2];UM[i*4+3]=0;}for(k in b.act){i=C.mus[k];if(i==null)continue;UM[i*4+3]=b.act[k];if(b.col&&b.col[k]){UM[i*4]=b.col[k][0];UM[i*4+1]=b.col[k][1];UM[i*4+2]=b.col[k][2];}}return UM;}
function dibuja(e){
  if(!gl||perdido||gl.isContextLost())return null;var w=e.w|0,h=e.h|0,i;if(w<2||h<2)return null;
  if(cv.width<w||cv.height<h||cv.width>w*2.2){cv.width=w;cv.height=h;}var X=0,Y=cv.height-h;
  var c=e.cam,cen=e.cen||c.c,lz=uni([-.42,.86,.55]),ra=e.radio||1.5,LV=mira(mas(cen,lz,4),cen,[0,0,1]),LM=mm(orto(ra,.5,8),LV);
  var V=mira(c.o,c.c,c.u||[0,1,0]),as=w/h,VP=mm(c.orto?ortoV(c.orto,as,.05,40):persp(c.fov||.5,as,.05,40,c.ox,c.oy),V);
  var cu=e.cuerpos||[],pz=e.piezas||[];
  cu.forEach(function(b){b._m=b._m||new Float32Array(720);matrices(b.P,b.sexo,b._m);});
  gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.depthMask(true);
  var hs=e.sombra===false?0:1;
  if(hs){gl.bindFramebuffer(gl.FRAMEBUFFER,som.f);gl.viewport(0,0,som.n,som.n);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);
    gl.useProgram(PR.cs.p);gl.uniformMatrix4fv(PR.cs.u.LM,false,LM);gl.uniform1f(PR.cs.u.esc,C.h.s);cu.forEach(function(b){if(b.modo)return;gl.uniform4fv(PR.cs.u.B,b._m);gl.bindVertexArray(vaoC[b.sexo||0]);gl.drawElements(gl.TRIANGLES,C.nt*3,gl.UNSIGNED_SHORT,0);});
    gl.useProgram(PR.ms.p);gl.uniformMatrix4fv(PR.ms.u.LM,false,LM);pz.forEach(function(p){if(p.a!=null&&p.a<.9)return;gl.uniformMatrix4fv(PR.ms.u.MO,false,p.m);gl.bindVertexArray(G[p.f].a);gl.drawElements(gl.TRIANGLES,G[p.f].n,gl.UNSIGNED_SHORT,0);});
    gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null);}
  gl.viewport(X,Y,w,h);gl.enable(gl.SCISSOR_TEST);gl.scissor(X,Y,w,h);var f=e.fondo;gl.clearColor(f?f[0]:0,f?f[1]:0,f?f[2]:0,f?1:0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,som.t);
  function com(p){gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.VP,false,VP);gl.uniformMatrix4fv(p.u.LM,false,LM);if(p.u.ojo)gl.uniform3fv(p.u.ojo,c.o);gl.uniform1i(p.u.sm,0);gl.uniform1f(p.u.hs,hs);}
  if(e.suelo!==false){com(PR.f);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);var rs=e.rsuelo||1.9,fy=e.ysuelo||0;gl.uniform3f(PR.f.u.cen,cen[0],fy,cen[2]);gl.uniform1f(PR.f.u.rad,rs);gl.uniform1f(PR.f.u.rej,e.solo?-1:1);if(e.borde)gl.uniform4f(PR.f.u.bor,X,Y,w,h);else gl.uniform4f(PR.f.u.bor,0,0,0,0);gl.uniformMatrix4fv(PR.f.u.MO,false,new Float32Array([rs,0,0,0,0,1,0,0,0,0,rs,0,cen[0],fy,cen[2],1]));gl.bindVertexArray(G.suelo.a);gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,0);gl.disable(gl.BLEND);gl.depthMask(true);}
  com(PR.m);function pinta(p){gl.uniformMatrix4fv(PR.m.u.MO,false,p.m);gl.uniform3fv(PR.m.u.col,p.c||[.3,.3,.3]);gl.uniform1f(PR.m.u.met,p.b||0);gl.uniform1f(PR.m.u.alf,p.a==null?1:p.a);gl.bindVertexArray(G[p.f].a);gl.drawElements(gl.TRIANGLES,G[p.f].n,gl.UNSIGNED_SHORT,0);}
  pz.forEach(function(p){if(p.a==null||p.a>=1)pinta(p);});
  cu.forEach(function(b){com(PR.c);var u=PR.c.u;gl.uniform4fv(u.B,b._m);gl.uniform2f(u.ec,C.h.s,b.con==null?1:b.con);gl.uniform4fv(u.Mu,colores(b));gl.uniform3fv(u.piel,b.piel||PIEL);gl.uniform3fv(u.rojo,b.color||ROJO);gl.uniform1f(u.tpo,e.tpo||0);gl.uniform1f(u.brillo,b.brillo==null?1:b.brillo);gl.uniform1f(u.modo,b.modo?1:0);gl.bindVertexArray(vaoC[b.sexo||0]);
    if(b.modo){gl.colorMask(false,false,false,false);gl.drawElements(gl.TRIANGLES,C.nt*3,gl.UNSIGNED_SHORT,0);gl.colorMask(true,true,true,true);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);}
    gl.drawElements(gl.TRIANGLES,C.nt*3,gl.UNSIGNED_SHORT,0);if(b.modo){gl.disable(gl.BLEND);gl.depthFunc(gl.LESS);}});
  var tr=pz.filter(function(p){return p.a!=null&&p.a<1;});if(tr.length){com(PR.m);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);tr.forEach(pinta);gl.depthMask(true);gl.disable(gl.BLEND);}
  gl.disable(gl.SCISSOR_TEST);gl.bindVertexArray(null);e.VP=VP;return {c:cv,x:X,y:0,w:w,h:h};
}
/* Qué músculo hay en ese punto de la última escena (x, y de 0 a 1) */
var pk=null;
function toca(e,x,y){
  if(!gl||perdido||!e.VP)return null;var W=256,H=M.max(8,M.round(256*e.h/e.w)),b=e.cuerpos[0];
  if(!pk||pk.h!==H){pk={h:H,f:gl.createFramebuffer(),c:gl.createRenderbuffer(),d:gl.createRenderbuffer()};gl.bindRenderbuffer(gl.RENDERBUFFER,pk.c);gl.renderbufferStorage(gl.RENDERBUFFER,gl.RGBA8,W,H);gl.bindRenderbuffer(gl.RENDERBUFFER,pk.d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,W,H);gl.bindFramebuffer(gl.FRAMEBUFFER,pk.f);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,pk.c);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,pk.d);}
  gl.bindFramebuffer(gl.FRAMEBUFFER,pk.f);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
  var u=PR.c.u;gl.useProgram(PR.c.p);gl.uniformMatrix4fv(u.VP,false,e.VP);matrices(b.P,b.sexo,b._m);gl.uniform4fv(u.B,b._m);gl.uniform2f(u.ec,C.h.s,0);gl.uniform4fv(u.Mu,colores({act:{}}));gl.uniform1f(u.modo,2);gl.bindVertexArray(vaoC[b.sexo||0]);gl.drawElements(gl.TRIANGLES,C.nt*3,gl.UNSIGNED_SHORT,0);gl.bindVertexArray(null);
  var q=new Uint8Array(4*25),X=M.max(0,M.min(W-5,M.round(x*W)-2)),Y=M.max(0,M.min(H-5,M.round((1-y)*H)-2)),n={},i,k,m=null;gl.readPixels(X,Y,5,5,gl.RGBA,gl.UNSIGNED_BYTE,q);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  for(i=0;i<25;i++){if(q[i*4+3]>200&&q[i*4]>0&&q[i*4+1]>50){k=C.h.mus[q[i*4]-1];n[k]=(n[k]||0)+1;}}for(k in n)if(!m||n[k]>n[m])m=k;return m;
}
/* Punto del mundo → píxel */
function pantalla(VP,p,w,h){var x=VP[0]*p[0]+VP[4]*p[1]+VP[8]*p[2]+VP[12],y=VP[1]*p[0]+VP[5]*p[1]+VP[9]*p[2]+VP[13],q=VP[3]*p[0]+VP[7]*p[1]+VP[11]*p[2]+VP[15];return [(x/q*.5+.5)*w,(.5-y/q*.5)*h,q];}
function carga(url){
  if(C&&gl)return Promise.resolve(true);if(cargando)return cargando;
  cargando=fetch(url||'atleta/cuerpo.bin').then(function(r){if(!r.ok)throw new Error('cuerpo '+r.status);return r.arrayBuffer();}).then(function(b){lee(b);if(!arranca()){return false;}return true;}).catch(function(e){cargando=null;throw e;});
  return cargando;
}
var puede=null;function soporta(){if(puede!=null)return puede;try{var c=document.createElement('canvas'),g=c.getContext('webgl2');puede=!!g;if(g){var x=g.getExtension('WEBGL_lose_context');if(x)x.loseContext();}}catch(e){puede=false;}return puede;}
var API={V:{v:v,sum:sum,res:res,por:por,mas:mas,esc:esc,cru:cru,lar:lar,uni:uni,mez:mez,gira:gira,base:base,bala:bala,bmez:bmez},carga:carga,soporta:soporta,dibuja:dibuja,toca:toca,pantalla:pantalla,entre:entre,caja:caja,aroM:aroM,lee:lee,marcos:marcos,matrices:matrices,reposo:reposo,listo:function(){return !!(C&&gl);},datos:function(){return C;},lienzo:function(){return cv;}};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else raiz.KP3D=API;
})(typeof window!=='undefined'?window:this);
