/* Kinetic Pro 4 · de los movimientos dibujados de lado o de frente a una postura en tres dimensiones.
   Cada movimiento de data/movimientos.js dice dónde están las articulaciones en su plano; aquí se les da profundidad: ancho de agarre, codos, rodillas, piernas abiertas… */
(function(raiz){
'use strict';
var M=Math,R=M.PI/180,F,K,X=null;
function usa(f,k,x){F=f;K=k;X=x||null;REF={};}
var SH=.2,HI=.1; /* medio ancho de hombros y caderas */
function op(p){var o={};(p||'').split(',').forEach(function(x){var m=x.match(/^([a-zA-Z]+)([\d.]*)$/);if(m)o[m[1]]=m[2]===''?1:+m[2];});return o;}
/* g = medio ancho de manos · co = apertura de codos (grados, 0 = pegados) · pi = medio ancho de pies · ro = apertura de rodillas · ag = agarre · cam = desde dónde se mira */
var D={
 fx:{g:.27,co:42,ag:'s',pi:.06,cam:-52},fxp:{g:.27,co:40,ag:'p',pi:.1,cam:-118},oru:{g:.25,co:25,ag:'s',pi:.12},cob:{g:.24,co:15,ag:'s',pi:.1},perro:{g:.24,co:20,ag:'s',pi:.12},prs:{g:.22,co:10,ag:'s'},wsl:{},hef:{g:.2,co:12,ag:'b',pi:.05},
 pk:{g:.26,co:38,ag:'s',pi:.1},hs:{g:.24,co:36,ag:'s',pi:.03},wallw:{g:.22,ag:'s',pi:.08},fd:{g:.27,co:14,ag:'l',pi:.06},fdb:{g:.22,co:12,ag:'bb',pi:.1},pl:{g:.22,co:8,ag:'s',pi:.03,cam:-50},crow:{g:.22,co:24,ag:'s',ro:30,pi:.06},tr:{g:.18,co:10,ag:'b',pi:.08},hin:{g:.27,co:35,ag:'s',pi:.2},mun:{g:.2,ag:'s'},lean:{g:.22,co:5,ag:'s',pi:.05},
 dm:{g:.27,co:58,ag:'b',pi:.05,cam:-145},rm:{g:.26,co:48,ag:'b',pi:.08,cam:-128},cur:{g:.17,co:12,ag:'u',pi:.08},fp:{g:.2,co:60,ag:'n',pi:.1},mu:{g:.25,co:34,ag:'b',pi:.04,cam:-125},fl:{g:.22,co:20,ag:'b',pi:.03,cam:-58},bl:{g:.22,ag:'b',pi:.03},stc:{g:.23,co:20,ag:'b',pi:.04},cu:{g:.03,co:30,ag:'c',pi:.06},cg:{g:.24,co:20,ag:'b',pi:.05},col:{g:.24,ag:'b',pi:.05},bal:{g:.24,ag:'b',pi:.05},pul:{g:.25,co:40,ag:'b',pi:.05},inv:{g:.23,ag:'b',pi:.03},sald:{g:.24,ag:'b',pi:.05},vall:{g:.24,ag:'b',pi:.08},
 fxarr:{cam:-28,el:20},aper:{cam:-28,el:20},
 dmf:{cam:-154,el:6},gir:{el:6},cruz:{el:6},
 ls:{g:.24,co:5,ag:'s',pi:.04},pla:{g:.2,pi:.08},plaa:{g:.25,ag:'s',pi:.08},cr:{pi:.12,ma:.09,co:78},el:{pi:.04,g:.25},hb:{pi:.03,g:.16},sup:{pi:.07,g:.2},ru:{g:.07,co:10,ag:'r',pi:.1},fal:{g:.2,ag:'n',pi:.08},ktr:{g:.25,ag:'s',pi:.06},df:{g:.14,co:40,ag:'a',pi:.03},mc:{g:.26,ag:'s',pi:.1},ab90:{pi:.04,g:.17},pte:{g:.24,co:10,ag:'s',pi:.16,hz:1},hf:{ag:'q'},pll:{tum:1},kb:{g:.07,pi:.16,ro:10,dos:1,giro:10,ag:'b'},bur:{g:.24,co:30,ag:'s',pi:.1},tj:{pi:.12,g:.27},pog:{pi:.09,g:.27},bal2:{},epi:{pi:.05,g:.12},flx:{pi:.12,g:.24},pro:{pi:.2,ro:26,g:.1,giro:22},disl:{pi:.09,g:.42,ag:'b2'},ehom:{g:.2,ag:'b',pi:.1},etor:{g:.14,pi:.12},gat:{g:.2,ag:'s',pi:.11},oso:{g:.2,co:16,ag:'s',pi:.12},ska:{pi:.1,g:.24},pato:{pi:.14,g:.2,ro:10},
 sq:{pi:.17,ro:24,g:.16,giro:14,cam:-38},zn:{pi:.1,g:.28,ro:4},pt:{pi:.09,g:.14,ro:5},ss:{pi:.1,g:.2,ro:4},nr:{pi:.12,g:.2},nc:{pi:.12,g:.14},fc:{pi:.1,g:.34},ge:{pi:.1,g:.24},pg:{pi:.14,g:.34,ro:5},bd:{pi:.1,g:.2},sub:{pi:.1,g:.26},scj:{pi:.15,g:.26,ro:14},sh:{pi:.14,g:.26}
};
function li(a,b,t){return a+(b-a)*t;}
/* Codo o rodilla en 3D: el punto del plano, llevado al tamaño real y abierto hacia fuera */
function dobla(A,B,l1,l2,pista,eje,g){
  var V=K.V,d=V.res(B,A),l=V.lar(d),u=V.uni(d),L=M.min(l,(l1+l2)*.9995);L=M.max(L,M.abs(l1-l2)+.001);
  var c=(l1*l1+L*L-l2*l2)/(2*L),h=M.sqrt(M.max(0,l1*l1-c*c)),p=V.res(pista,A);p=V.mas(p,u,-V.esc(p,u));var q=V.lar(p);p=q<1e-4?V.uni(V.mas(eje,u,-V.esc(eje,u))):V.por(p,1/q);
  if(g)p=V.gira(p,u,g);return V.sum(A,V.sum(V.por(u,c),V.por(p,h)));
}
/* ---------- Equilibrio ----------
   Una postura sostenida solo con las manos exige que el centro de masas quede justo encima (o debajo) del agarre; de pie, encima del pie.
   Aquí se corrige cada figura hasta que se cumple: la inclinación de una plancha o de un front lever sale de la física, no del dibujo. */
var EQ={pl:1,fl:1,bl:1,hs:1,ls:1,cg:1,prs:1,crow:1,stc:.8,inv:1,vall:.7,hef:.6,cu:.7,col:1,dm:.45,mu:.45,fd:.6,pul:.3,sald:0},PIE={sq:1,pt:1,ss:1,bd:1,kb:1,ge:1,pro:1,nr:0,tj:1};
var CUER=['pel','nb','cab','shL','shR','hipL','hipR','knL','knR','anL','anR','toeL','toeR'];
function brazos(P,ma){ /* recoloca codos y manos después de mover el tronco */
  var V=K.V,L=F.H.L;['L','R'].forEach(function(s){if(P.brz[s].una)return;var S=P['sh'+s],W=P['wr'+s];P['el'+s]=dobla(S,W,L.br,L.an,P['el'+s],V.por(P.fro,-1),0);});}
function equilibra(P,id,t,g,sx){
  var V=K.V,i,tot=0;if(!X||!g||P.w)return P;var W=P.brz.R.una?P.wrL:P.brz.L.una?P.wrR:V.mez(P.wrL,P.wrR,.5),hd=P.brz.L.una?P.hdR:V.mez(P.hdL,P.hdR,.5);W=V.mas(W,hd,.05);
  var s0=V.mez(P.shL,P.shR,.5),l0=V.lar(V.res(P.shR,P.wrR)),recto=l0>.525;
  if(id==='dm'&&t>.25){ /* dominada: también se adelanta la cadera */
    var c0=X.centro(P,sx),q=M.max(-.2,M.min(.2,W[2]-c0[2]))*.5*M.min(1,(t-.25)*3),an=M.atan2(q,.52),e=P.izq;['pel','hipL','hipR','knL','knR','anL','anR','toeL','toeR'].forEach(function(n){P[n]=V.sum(s0,V.gira(V.res(P[n],s0),[1,0,0],an*(P.fro[2]>0?-1:1)));});
    P.up=V.uni(V.res(P.nb,P.pel));}
  for(i=0;i<5;i++){var c=X.centro(P,sx),d=(W[2]-c[2])*(i?1:1)*1.08;if(g<1&&i)break;d*=g;if(M.abs(tot+d)>.3)d=(d>0?.3:-.3)-tot;if(M.abs(d)<.0015)break;tot+=d;
    var S=V.mez(P.shL,P.shR,.5),dy=0;if(recto){var wz=(P.wrL[2]+P.wrR[2])/2,wy=(P.wrL[1]+P.wrR[1])/2,xx=P.brz.R.una?0:M.abs(P.shR[0]-P.wrR[0]),r2=l0*l0-xx*xx,z1=S[2]+d-wz,nu=r2-z1*z1;if(nu>.0004)dy=(S[1]>wy?1:-1)*M.sqrt(nu)-(S[1]-wy);}
    CUER.forEach(function(n){P[n]=[P[n][0],P[n][1]+dy,P[n][2]+d];});brazos(P);}
  return P;
}
function dePie(P,id,t,sx){
  if(!X||P.w||!PIE[id])return P;var V=K.V,L=F.H.L,ap=['L','R'].filter(function(s){return P['an'+s][1]<.09||P['toe'+s][1]<.05;});if(!ap.length)return P;var a=0;ap.forEach(function(s){a+=P['an'+s][2]/ap.length;});if(ap.length===2&&M.abs(P.anL[2]-P.anR[2])>.1)return P;
  for(var i=0;i<4;i++){var c=X.centro(P,sx),q=c[2]-a,o=M.max(.012,M.min(.10,q))-q;if(M.abs(o)<.003)break;var k=o/M.max(.3,c[1]-.07);
    ['pel','nb','cab','shL','shR','hipL','hipR','elL','elR','wrL','wrR'].concat(ap.length<2?[ap[0]==='L'?'R':'L'].reduce(function(l,s){return l.concat(['kn'+s,'an'+s,'toe'+s]);},[]):[]).forEach(function(n){var p=P[n];P[n]=[p[0],p[1],p[2]+k*(p[1]-.07)];});
    ap.forEach(function(s){P['kn'+s]=dobla(P['hip'+s],P['an'+s],L.mu,L.es,V.mas(P['kn'+s],[0,0,1],k*(P['kn'+s][1]-.07)),P.fro,0);});
    if(ap.length<2){var s=ap[0]==='L'?'R':'L',H=P['hip'+s],kd=V.uni(V.res(P['kn'+s],H)),N=V.mas(H,kd,L.mu),ad=V.uni(V.res(P['an'+s],P['kn'+s])),A=V.mas(N,ad,L.es),td=V.uni(V.res(P['toe'+s],P['an'+s]));P['kn'+s]=N;P['an'+s]=A;P['toe'+s]=V.mas(A,td,.15);}
  }
  return P;
}
/* Postura en 3D de un movimiento en el instante t */
var REF={};
function pose(id,par,t,sx){
  if(PROPIA[id])return PROPIA[id](t,op(par));
  var mv=F.MOV[id],o=mv.f(t,par),P=deQ(F.arma(o),o,id,op(par),t,mv,par);
  if(P.fija){ /* barra o paralelas: no se mueven, son las muñecas las que se colocan para rodearlas */
    var k=id+'|'+par,r=REF[k];if(!r){var o0=mv.f(0,par),P0=t===0?P:deQ(F.arma(o0),o0,id,op(par),0,mv,par);r=REF[k]={L:puno(P0,'L'),R:puno(P0,'R')};}
    P.barra=r;for(var i=0;i<2;i++){['L','R'].forEach(function(s){if(!P.brz[s].una)alcanza(P,s,r[s]);});manos(P,P.brz,P.ag,P.izq,P.fro,P.up);}
    ['L','R'].forEach(function(s){if(!P.brz[s].una)alcanza(P,s,r[s]);});
  }
  if(EQ[id]&&!/^(x|a)$/.test(P.ag)){equilibra(P,id,t,EQ[id],sx||0);
    if(P.fija){manos(P,P.brz,P.ag,P.izq,P.fro,P.up);['L','R'].forEach(function(s){if(!P.brz[s].una)alcanza(P,s,P.barra[s]);});}else if(P.ag==='n')manos(P,P.brz,P.ag,P.izq,P.fro,P.up);}
  else if(PIE[id])dePie(P,id,t,sx||0);
  return P;
}
/* Centro del puño cerrado: por ahí pasa la barra */
var PU=.083,PP=.026;
function puno(P,s){var V=K.V;return V.mas(V.mas(P['wr'+s],P['hd'+s],P.ag==='l'?.062:PU),P['hp'+s],P.ag==='l'?.032:PP);}
function alcanza(P,s,B){var V=K.V,L=F.H.L,W=V.mas(V.mas(B,P['hd'+s],P.ag==='l'?-.062:-PU),P['hp'+s],P.ag==='l'?-.032:-PP),S=P['sh'+s],E=P['el'+s],l=V.lar(V.res(W,S));
  if(l>.549){W=V.sum(S,V.por(V.uni(V.res(W,S)),.549));}P['el'+s]=dobla(S,W,L.br,L.an,E,V.por(P.fro,-1),0);P['wr'+s]=W;}
function deQ(q,o,id,pa,t,mv,par){
  var V=K.V,c=D[id]||{},P={dat:c},fr=q.fr,L=F.H.L,w=q.vista;
  var mat=typeof mv.m==='function'?mv.m(par):mv.m||[],tipos={};mat.forEach(function(e){tipos[e[0]]=e;});
  var T=function(p,x){return w?[p[0],p[1],x||0]:[x||0,p[1],p[0]];};
  var g=c.g==null?.2:c.g;if(pa.anc&&!w)g=pa.anc/2;if(pa.pes)g=.10;
  /* tronco */
  var tv=[M.cos(q.t*R),M.sin(q.t*R)],ca=q.cue?F.H.angd(q.hom,q.cab):q.t,cv=[M.cos(ca*R),M.sin(ca*R)];
  var hom=T(q.hom,0),cad=T(q.cad,0),up=V.uni(V.res(hom,cad)),cup=w?[cv[0],cv[1],0]:[0,cv[1],cv[0]];
  /* hacia dónde mira: de lado, perpendicular al tronco en el sentido de la figura */
  var fro=w?[0,0,1]:[0,-fr*tv[0]*-1*-1,fr*tv[1]];if(!w)fro=[0,-fr*tv[0],fr*tv[1]];
  if(w&&c.fro)fro=c.fro;
  var izq=V.cru(up,fro); /* su izquierda */
  /* brazos por encima de la cabeza: las escápulas suben */
  var ma=V.res(T(mezp(q.n.c,q.f.c,.5),0),hom),al=V.esc(V.uni(ma),up),su=M.max(0,(al-.2)/.8);P.su=su;
  P.pel=cad;P.nb=V.mas(hom,up,.113-.05*su);P.cab=V.sum(P.nb,V.por(V.uni(V.mez(up,cup,.75)),.098));P.cup=cup;
  var cfr=V.uni(V.mas(fro,cup,-V.esc(fro,cup)));P.cfr=cfr;
  var brz={};
  ['L','R'].forEach(function(s){
    var sg=s==='L'?1:-1,br,pi,S,Hh,abre=0,lad;
    if(w){var der=V.esc(izq,[1,0,0])>0?s==='L':s==='R';br=der?q.n:q.f;pi=der?q.p:q.q;var h2=q.h2[der?1:0],c2=q.c2[der?1:0];S=[h2[0],h2[1],0];Hh=[c2[0],c2[1],0];lad=der?1:-1;}
    else{br=s==='R'?q.n:q.f;pi=s==='R'?q.p:q.q;S=V.mas(T(q.hb||q.hom,0),izq,sg*(SH-.02*su));Hh=V.mas(cad,izq,sg*HI);lad=sg;}
    P['hip'+s]=Hh;P['sh'+s]=S;
    /* brazo */
    var W,E,hd=V.uni(V.res(T(br.d,0),T(br.m,0))),una=!w&&s==='L'&&(o.f!=null&&!(o.f&&o.f.m)),gg=una?M.max(SH,.22):c.ma!=null?c.ma:g,caido=0;
    if(!w&&(una||!/^(s|p|b|bb|u|l|n|c|r)$/.test(c.ag||'x'))){var dz=V.esc(V.uni(V.res(T(br.m,0),T(q.hb||q.hom,0))),up);caido=M.max(0,M.min(1,(-dz-.45)/.4));if(!pa.pes&&!c.dos)gg=gg+(M.max(gg,.285)-gg)*caido;}
    if(w){W=[br.m[0],br.m[1],c.zm||0];E=[br.c[0],br.c[1],0];var pr=c.zc;if(pr)E[2]=pr;E=dobla(S,W,L.br,L.an,E,[0,0,1],0);}
    else{W=V.mas(T(br.m,0),izq,sg*gg);var E0=V.mas(T(br.c,0),izq,sg*(SH+gg)/2),co=(c.co||0)*(una?.4:1);
      E=dobla(S,W,L.br,L.an,E0,V.por(fro,-1),0);
      if(co){var u=V.uni(V.res(W,S)),p=V.res(E,S);p=V.mas(p,u,-V.esc(p,u));if(V.lar(p)>.004){var fue=V.por(izq,sg);fue=V.uni(V.mas(fue,u,-V.esc(fue,u)));var pu=V.uni(p),q1=V.uni(V.mez(pu,fue,M.min(1,co/90)));E=V.sum(S,V.sum(V.por(u,V.esc(V.res(E,S),u)),V.por(q1,V.lar(p))));}}}
    P['el'+s]=E;P['wr'+s]=W;brz[s]={d:hd,una:una};
    /* bisagra del codo con el brazo recto: el codo mira atrás y afuera */
    var ud=V.uni(V.res(E,S)),hi=V.por(izq,-1);hi=V.mas(hi,ud,-V.esc(hi,ud));if(V.lar(hi)<.2)hi=V.mas(up,ud,-V.esc(up,ud));P['eb'+s]=V.uni(hi);
    /* pierna */
    var pw=c.pi==null?.08:c.pi,Kn,An,To;
    if(w){var kz=c.zk||0;Kn=dobla(Hh,[pi.t[0],pi.t[1],0],L.mu,L.es,[pi.r[0],pi.r[1],kz+.02],[0,0,1],0);An=[pi.t[0],pi.t[1],0];var px=(pi.p[0]-pi.t[0])/.15,py=(pi.p[1]-pi.t[1])/.15;
      if(tipos.suelo&&An[1]<.3&&!c.tum){var la=px*.62,ty=py>.35?.8:-M.min(.9,(An[1]-.02)/.15+.02);To=V.sum(An,V.por(V.uni([la,M.max(-.95,ty),M.sqrt(M.max(.05,1-la*la-ty*ty))]),.15));}else To=V.sum(An,V.por(V.uni([pi.p[0]-pi.t[0],pi.p[1]-pi.t[1],c.pz==null?.05:c.pz]),.15));}
    else{
      var str=pa.str&&c.str!==0?1:0;
      if(str){var b0=V.uni(V.sum(V.res(T(q.p.t,0),cad),V.res(T(q.q.t,0),cad))),an=(c.ab||36)*R,dd=V.sum(V.por(b0,M.cos(an)),V.por(izq,sg*M.sin(an)));Kn=V.mas(Hh,dd,L.mu);An=V.mas(Kn,dd,L.es);To=V.mas(An,V.uni(V.sum(V.por(dd,.9),V.por(fro,.35))),.15);}
      else{
        An=V.mas(T(pi.t,0),izq,sg*pw);var ro=c.ro||0,K0=V.mas(T(pi.r,0),izq,sg*(HI+pw)/2);Kn=dobla(Hh,An,L.mu,L.es,K0,fro,0);
        if(ro){var u2=V.uni(V.res(An,Hh)),p2=V.res(Kn,Hh);p2=V.mas(p2,u2,-V.esc(p2,u2));if(V.lar(p2)>.01){var f2=V.por(izq,sg);f2=V.uni(V.mas(f2,u2,-V.esc(f2,u2)));var q2=V.uni(V.mez(V.uni(p2),f2,ro/90));Kn=V.sum(Hh,V.sum(V.por(u2,V.esc(V.res(Kn,Hh),u2)),V.por(q2,V.lar(p2))));}}
        var td=V.uni(V.res(T(pi.p,0),T(pi.t,0)));if(c.giro)td=V.uni(V.sum(td,V.por(izq,sg*M.tan(c.giro*R))));To=V.mas(An,td,.15);}
    }
    P['kn'+s]=Kn;P['an'+s]=An;P['toe'+s]=To;
  });
  manos(P,brz,w?(c.ag||(tipos.barraf?'b':tipos.anilla?'n':tipos.suelo?'x':'x')):(tipos.anilla&&c.ag!=='n'&&c.ag!=='r'?'n':tipos.paral&&/^(l|s)$/.test(c.ag||'')?'l':tipos.barra&&/^(s|l)$/.test(c.ag||'')?'b':pa.sup&&c.ag==='b'?'u':c.ag||'x'),izq,fro,up);
  P.fija=!!((tipos.barra||tipos.barraf||tipos.paral)&&/^(b|u|l|bb)$/.test(P.ag));P.brz=brz;P.izq=izq;P.fro=fro;P.up=up;P.mat=mat;P.w=w;P.g=g;return P;
}
function mezp(a,b,t){return [li(a[0],b[0],t),li(a[1],b[1],t)];}
/* Manos: dirección, línea de nudillos y cuánto se cierran, según dónde agarran */
function manos(P,brz,ag,izq,fro,up){
  var V=K.V;P.ag=ag;
  ['L','R'].forEach(function(s){
    var sg=s==='L'?1:-1,W=P['wr'+s],fa=V.uni(V.res(W,P['el'+s])),d=brz[s].d,hl,cu=0,a=brz[s].una?'x':ag;
    if(P.dat&&P.dat.hz&&a==='s')d=[0,0,P.dat.hz]; /* hl = del meñique al índice */
    if(a==='s'||a==='p'){hl=V.por(izq,-sg);d=V.uni(V.mas(d,a==='s'?[0,1,0]:fro,-V.esc(d,a==='s'?[0,1,0]:fro)));if(a==='s'&&V.lar(V.cru(d,hl))<.3)d=V.uni(V.mas(fro,[0,1,0],-fro[1]));d=V.uni(V.mas(d,izq,sg*.10));hl=V.uni(V.cru(d,a==='s'?[0,sg,0]:V.por(fro,-sg)));if(V.esc(hl,izq)*sg>0)hl=V.por(hl,-1);P['pu'+s]=.1;cu=.05;}
    else if(a==='b'||a==='bb'||a==='u'||a==='b2'){ /* barra de lado a lado: b prono, u supino */
      hl=V.por(izq,a==='u'?sg:-sg);if(a==='b'||a==='u'||a==='b2'){var e=V.mas(fa,izq,-V.esc(fa,izq));d=V.uni(e);}cu=1;P['pu'+s]=.9;}
    else if(a==='l'){hl=V.uni(V.mas(fro,[0,1,0],-fro[1]));if(V.lar(hl)<.3)hl=[0,0,1];d=V.uni(V.sum(V.por(izq,sg*.75),[0,-.66,0]));d=V.uni(V.mas(d,hl,-V.esc(d,hl)));cu=.95;P['pu'+s]=.8;}
    else if(a==='n'){var ab=fa[1]<-.3;if(ab){hl=V.uni(V.mas(V.sum(fro,V.por(izq,-sg*.35)),fa,-V.esc(V.sum(fro,V.por(izq,-sg*.35)),fa)));d=V.uni(V.sum(V.por(izq,sg*.8),V.por(fa,.6)));d=V.uni(V.mas(d,hl,-V.esc(d,hl)));}else{d=fa;var z=V.sum(V.por(izq,-sg*.75),V.por(fro,.66));hl=V.uni(V.mas(z,d,-V.esc(z,d)));}cu=1;P['pu'+s]=.9;}
    else if(a==='c'){d=fa;hl=V.uni(V.mas([0,1,0],d,-d[1]));d=V.uni(V.mas(d,hl,-V.esc(d,hl)));cu=1.05;P['pu'+s]=1;}
    else if(a==='q'){var hp2=[fa[0],0,fa[2]];d=V.uni(V.sum(V.uni(hp2),[0,0,-.55]));hl=[0,fa[1]>0?-1:1,0];cu=1;P['pu'+s]=.9;}
    else if(a==='r'){hl=V.por(izq,-sg);d=V.uni(V.mas(fa,izq,-V.esc(fa,izq)));cu=1;P['pu'+s]=.9;}
    else if(a==='a'){d=V.uni(V.sum(V.por(izq,-sg*.2),fa));hl=V.uni(V.cru(d,V.por(izq,1)));cu=.8;}
    else{d=V.uni(V.mez(fa,d,.35));var r=V.sum(V.por(fro,.9),V.por(izq,-sg*.5));hl=V.uni(V.mas(r,d,-V.esc(r,d)));cu=.22;P['pu'+s]=.3;}
    P['hd'+s]=d;P['hl'+s]=hl;P['hp'+s]=V.uni(V.por(V.cru(d,hl),-sg));P['cu'+s]=cu;
  });
}
/* Postura montada a mano: o = {pel, up, fro, W:{L,R}, pista(s) del codo, piernas(s) → [rodilla, tobillo, punta]} */
function monta(o,id,mat,ag,g){
  var V=K.V,L=F.H.L,P={dat:D[id]||{}},up=V.uni(o.up),fro=V.uni(V.mas(o.fro,up,-V.esc(o.fro,up))),izq=V.cru(up,fro),hom=V.mas(o.pel,up,L.to);
  P.su=0;P.pel=o.pel;P.nb=V.mas(hom,up,.113);P.cup=o.cup?V.uni(o.cup):up;P.cab=V.sum(P.nb,V.por(V.uni(V.mez(up,P.cup,.75)),.098));P.cfr=V.uni(V.mas(o.cfr||fro,P.cup,-V.esc(o.cfr||fro,P.cup)));
  var brz={};['L','R'].forEach(function(s){var sg=s==='L'?1:-1,S=V.mas(hom,izq,sg*SH),H=V.mas(o.pel,izq,sg*HI),W=o.W[s],E=dobla(S,W,L.br,L.an,V.sum(mezc3(S,W),o.codo(s,sg,izq,fro,up)),V.por(fro,-1),0),l=V.lar(V.res(W,E));
    if(l>L.an*1.01)W=V.mas(E,V.uni(V.res(W,E)),L.an);P['sh'+s]=S;P['hip'+s]=H;P['el'+s]=E;P['wr'+s]=W;brz[s]={d:o.d?o.d(s,sg):V.uni(V.res(W,E)),una:!!(o.una&&o.una[s])};P['eb'+s]=V.por(izq,-1);var k=o.pier(s,sg,H,izq,fro,up);P['kn'+s]=k[0];P['an'+s]=k[1];P['toe'+s]=k[2];});
  P.brz=brz;P.mat=mat;P.w=0;P.g=g||.27;manos(P,brz,ag,izq,fro,up);P.izq=izq;P.fro=fro;P.up=up;return P;
}
function mezc3(a,b){return [(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];}
/* Flexión con el pecho cerca del suelo, vista en el plano: sx = desplazamiento lateral, h = altura del hombro */
function prona(sx,h,W,una){
  var V=K.V,L=F.H.L,PL=L.mu+L.es,A=[0,.13,-1.33],hom=[sx,h,0],up=V.uni(V.res(hom,[A[0],A[1],-1.33])),pel=V.mas(hom,up,-L.to);
  return monta({pel:pel,up:up,fro:[0,-1,0],cup:V.sum(up,[0,.18,0]),W:W,una:una,d:function(s,sg){return una&&una[s]?[-.8,0,-.6]:V.uni([sg*.25,0,1]);},codo:function(s,sg){return [sg*.05,.25,-.35];},
    pier:function(s,sg,H){var a=[sg*.11,.13,A[2]+.02],d=V.uni(V.res(a,H));return [V.mas(H,d,L.mu),V.mas(H,d,PL),V.sum(V.mas(H,d,PL),V.por(V.uni([0,-.97,.22]),.15))];}},'fx',[['suelo',-3,3]],'s',.5);
}
var PROPIA={
 fxarr:function(t,o){var x=o.tip?.27*M.cos(t*M.PI):t*.27,h=o.una?.56-.34*t:o.tip?.23:.56-.33*t,w=o.una?.1:.5;if(o.una)x=.02;
   if(o.una)return prona(.03,.56-.33*t,{L:[.06,h+.13,-.40],R:[-.06,.045,.02]},{L:1});return prona(-x,h,{L:[w,.045,.04],R:[-w,.045,.04]});},
 /* giro completo en la barra: el cuerpo da la vuelta de verdad con las manos sueltas */
 gir:function(t,o){var V=K.V,Y=o.mu?1.75:2.15,kl=F.H.clave,k=o.mu?kl([[0,.5,0,0],[.12,.53,0,0],[.34,-.12,0,0],[.44,-.5,1,40],[.56,-.62,1,300],[.66,-.53,0,360],[.84,-.52,0,360],[1,.5,0,360]],t):kl([[0,.515,0,0],[.14,.53,0,0],[.34,.16,0,0],[.44,.03,1,.18*(o.v||360)],[.6,.08,1,.8*(o.v||360)],[.7,.26,0,o.v||360],[.84,.53,0,o.v||360],[1,.515,0,o.v||360]],t);
   var a=k[2]*R,fro=[M.sin(a),0,M.cos(a)],izq=[M.cos(a),0,-M.sin(a)],sy=Y-k[0],zz=-.10*(1-M.abs(k[0])/.55),pel=V.mas([0,sy-F.H.L.to,0],[0,0,1],o.mu&&k[0]<0?.05:-.12+zz*0),gr=k[1],arr=o.mu&&k[0]<-.2,W={};
   ['L','R'].forEach(function(s){var sg=s==='L'?1:-1,dr=k[2]>=180&&(o.v||360)%360!==0?-1:1,b=[sg*dr*.27,Y+(arr?.07:-.085),0],c=V.sum(V.mas([pel[0],sy-.16,pel[2]],izq,sg*.13),V.por(fro,.22));W[s]=V.mez(b,c,gr);});
   return monta({pel:pel,up:[0,1,0],fro:fro,W:W,d:function(s,sg){return gr>.5?V.uni([-izq[0]*sg*.5+fro[0]*.3,.8,-izq[2]*sg*.5+fro[2]*.3]):[0,arr?-.35:1,arr?.9:0];},codo:function(s,sg,iz,fr){return V.sum(V.por(iz,sg*.3),V.sum(V.por(fr,-.25),[0,arr?.05:-.25,0]));},
     pier:function(s,sg,H){var d=V.uni([sg*.02-izq[0]*sg*.03,-1,0]),kn=V.mas(V.mas(H,d,.43),fro,.03),an=V.mas(V.mas(kn,[0,-1,0],.412),fro,-.07-.05*gr);return [kn,an,V.sum(an,V.por(V.uni(V.sum(V.por(fro,.55),[0,-.84,0])),.15))];}},'gir',F.MOV.gir.m(o.mu?'mu':''),gr>.5?'x':'b',.27);},
 aper:function(t){var w=.2+.42*t,h=.58-.32*t;return prona(0,h,{L:[w,.045,.02],R:[-w,.045,.02]});}
};
/* De pie, relajado, para el mapa del cuerpo. res = respiración (-1 a 1) */
function parado(res){
  var y=(res||0)*.0035;return monta({pel:[0,.932,0],up:[0,1,0],fro:[0,0,1],W:{L:[.335,.90+y,.035],R:[-.335,.90+y,.035]},d:function(s,sg){return K.V.uni([sg*.08,-1,.10]);},codo:function(s,sg){return [sg*.10,0,-.16];},
    pier:function(s,sg){return [[sg*.118,.502,.022],[sg*.142,.078,-.012],[sg*.182,.032,.128]];}},'parado',[['suelo',-3,3]],'x',.3);
}
var API={alcanza:alcanza,monta:monta,parado:parado,puno:puno,usa:usa,pose:pose,deQ:deQ,D:D,PROPIA:PROPIA,op:op,dobla:dobla,manos:manos,SH:SH,HI:HI};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else{raiz.KPPose=API;usa(raiz.KPFigura,raiz.KP3D,raiz.KPFisica);}
})(typeof window!=='undefined'?window:this);
