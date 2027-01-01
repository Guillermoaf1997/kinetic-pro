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
 pk:{g:.26,co:38,ag:'s',pi:.1},hs:{g:.24,co:36,ag:'s',pi:.03},wallw:{g:.22,ag:'s',pi:.08},fd:{g:.27,co:14,ag:'l',pi:.06},fdb:{g:.22,co:12,ag:'bb',pi:.1},pl:{g:.22,co:8,ag:'s',pi:.03,cam:-50,hz:1,yaw:38},crow:{g:.22,co:24,ag:'s',ro:30,pi:.06},tr:{g:.18,co:10,ag:'b',pi:.08},hin:{g:.27,co:35,ag:'s',pi:.2},lean:{g:.22,co:5,ag:'s',pi:.05},
 dm:{g:.27,co:58,ag:'b',pi:.05,cam:-145},rm:{g:.26,co:48,ag:'b',pi:.08,cam:-128},cur:{g:.17,co:12,ag:'u',pi:.08},fp:{g:.2,co:60,ag:'n',pi:.1},mu:{g:.25,co:34,ag:'b',pi:.04,cam:-125},fl:{g:.22,co:20,ag:'b',pi:.03,cam:-58},bl:{g:.22,ag:'b',pi:.03},stc:{g:.23,co:20,ag:'b',pi:.04},cu:{g:.03,co:30,ag:'c',pi:.06},cg:{g:.24,co:20,ag:'b',pi:.05},col:{g:.24,ag:'b',pi:.05},bal:{g:.24,ag:'b',pi:.05},pul:{g:.25,co:40,ag:'b',pi:.05},inv:{g:.23,ag:'b',pi:.03},sald:{g:.24,ag:'b',pi:.05,libre:1},vall:{g:.24,ag:'b',pi:.08},
 gie:{g:.25,co:6,ag:'b',pi:.04,libre:1,cam:-62},mun:{g:.2,ag:'s',pi:.12},mal:{cam:-42,el:16},vic:{cam:-42,el:16},dra:{cam:-28},zcr:{cam:24},fxt:{cam:-38,el:14},and:{cam:-40},pat2:{cam:14},com:{cam:-120},plc:{cam:-38,el:14},rot:{cam:-150},ela:{cam:24},fxg:{cam:-44,el:14},gra:{cam:-46,el:16},cad:{cam:-50},
 nov:{g:.24,co:16,ag:'s',pi:.04,yaw:25},tig:{g:.19,co:4,ag:'s',pi:.04},dmi:{g:.21,co:30,ag:'n',pi:.04},bay:{g:.25,co:0,ag:'n',pi:.06},lac:{g:.25,co:10,ag:'b',pi:.05,libre:1,cam:-60},hex:{g:.27,pi:.1,banco:.36},cdp:{g:.2,pi:.1},tgu:{g:.22,pi:.12,pn:1,cam:-40},bal:{g:.25,ag:'b',pi:.05},
 fxarr:{cam:-28,el:20},aper:{cam:-28,el:20},
 dmf:{cam:-154,el:6},gir:{el:6},cruz:{el:6},
 ls:{g:.24,co:5,ag:'s',pi:.04},pla:{g:.2,pi:.08},plaa:{g:.25,ag:'s',pi:.08},cr:{pi:.12,ma:.09,co:78,sube:.02},el:{pi:.04,g:.25,sube:.02},hb:{pi:.03,g:.16,sube:.02},sup:{pi:.07,g:.2,sube:.02},ru:{g:.07,co:10,ag:'r',pi:.1},fal:{g:.2,ag:'n',pi:.08},ktr:{g:.25,ag:'s',pi:.06},df:{g:.17,co:-18,ag:'b2',pi:.03},mc:{g:.26,ag:'s',pi:.1},ab90:{pi:.04,g:.17},pte:{g:.24,co:10,ag:'s',pi:.16,hz:1},hf:{ag:'q'},pll:{tum:1},kb:{g:.07,pi:.16,ro:10,dos:1,giro:10,ag:'b'},bur:{g:.24,co:30,ag:'s',pi:.1},tj:{pi:.12,g:.27},pog:{pi:.09,g:.27},bal2:{},epi:{pi:.05,g:.12,sube:.01},flx:{pi:.12,g:.24},pro:{pi:.2,ro:26,g:.1,giro:22},disl:{pi:.09,g:.42,ag:'b2'},ehom:{g:.2,ag:'b',pi:.1},etor:{g:.14,pi:.12},gat:{g:.2,ag:'s',pi:.11},oso:{g:.2,co:16,ag:'s',pi:.12},ska:{pi:.1,g:.24},pato:{pi:.14,g:.2,ro:10},
 sq:{pi:.17,ro:24,g:.16,giro:14,cam:-38},zn:{pi:.1,g:.28,ro:4},pt:{pi:.09,g:.14,ro:5},ss:{pi:.1,g:.2,ro:4},nr:{pi:.12,g:.2},nc:{pi:.12,g:.14},fc:{pi:.1,g:.34,sube:.03},ge:{pi:.1,g:.24},pg:{pi:.14,g:.34,ro:5,sube:.03},bd:{pi:.1,g:.2},sub:{pi:.1,g:.26},scj:{pi:.15,g:.26,ro:14},sh:{pi:.14,g:.26}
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
var EQ={dmi:1,pl:1,fl:1,bl:1,hs:1,ls:1,cg:1,prs:1,crow:1,stc:.8,inv:1,vall:.7,hef:.6,cu:.7,col:1,dm:.45,mu:.45,fd:.6,pul:.3,sald:0},PIE={sq:1,pt:1,ss:1,bd:1,kb:1,ge:1,pro:1,nr:0,tj:1};
var CUER=['pel','nb','cab','shL','shR','hipL','hipR','knL','knR','anL','anR','toeL','toeR'];
function libres(P){var l=[];['L','R'].forEach(function(s){if(P.brz[s].una)l.push('el'+s,'wr'+s);});return l;}
/* Ningún brazo se estira: si la mano apoyada queda lejos, se acerca el cuerpo; si está libre, se acerca la mano */
function acerca(P,ap,pies){
  var V=K.V,L=F.H.L,h=0,MX=.5485;['L','R'].forEach(function(s){var S=P['sh'+s],W=P['wr'+s],l=V.lar(V.res(W,S));if(l<=MX)return;if(P.brz[s].una||!ap){P['wr'+s]=V.mas(S,V.uni(V.res(W,S)),MX);return;}var r=M.hypot(W[0]-S[0],W[2]-S[2]),dy=M.sqrt(M.max(.0009,MX*MX-r*r)),k=S[1]>W[1]?W[1]+dy-S[1]:W[1]-dy-S[1];if(M.abs(k)>M.abs(h))h=k;});
  if(h){if(pies)asienta(P,h,L);else CUER.concat(libres(P)).forEach(function(n){P[n]=V.sum(P[n],[0,h,0]);});}
  brazos(P);['L','R'].forEach(function(s){var S=P['sh'+s],E=P['el'+s],W=P['wr'+s],l=V.lar(V.res(W,S));if(l>MX+.003&&!P.brz[s].una)P['wr'+s]=V.mas(E,V.uni(V.res(W,E)),L.an);if(P.brz[s].una){P['el'+s]=dobla(S,W,L.br,L.an,E,V.por(P.fro,-1),0);}});return P;
}
function brazos(P,ma){ /* recoloca codos y manos después de mover el tronco */
  var V=K.V,L=F.H.L;['L','R'].forEach(function(s){if(P.brz[s].una)return;var S=P['sh'+s],W=P['wr'+s];P['el'+s]=dobla(S,W,L.br,L.an,P['el'+s],V.por(P.fro,-1),0);});}
function equilibra(P,id,t,g,sx){
  var V=K.V,i,tot=0;if(!X||!g||P.w)return P;var W=P.brz.R.una?P.wrL:P.brz.L.una?P.wrR:V.mez(P.wrL,P.wrR,.5),hd=P.brz.L.una?P.hdR:V.mez(P.hdL,P.hdR,.5);W=V.mas(W,hd,.05);
  var s0=V.mez(P.shL,P.shR,.5),l0=V.lar(V.res(P.shR,P.wrR)),recto=l0>.525;
  if(id==='dm'&&t>.25){ /* dominada: también se adelanta la cadera */
    var c0=X.centro(P,sx),q=M.max(-.2,M.min(.2,W[2]-c0[2]))*.5*M.min(1,(t-.25)*3),an=M.atan2(q,.52),e=P.izq;['pel','hipL','hipR','knL','knR','anL','anR','toeL','toeR'].forEach(function(n){P[n]=V.sum(s0,V.gira(V.res(P[n],s0),[1,0,0],an*(P.fro[2]>0?-1:1)));});
    P.up=V.uni(V.res(P.nb,P.pel));}
  for(i=0;i<5;i++){var c=X.centro(P,sx),d=(W[2]-c[2])*(i?1:1)*1.08;if(g<1&&i)break;d*=g;if(M.abs(tot+d)>.3)d=(d>0?.3:-.3)-tot;if(M.abs(d)<.0015)break;tot+=d;
    var S=P.brz.L.una?P.shR:V.mez(P.shL,P.shR,.5),dy=0;if(recto){var wz=P.brz.L.una?P.wrR[2]:(P.wrL[2]+P.wrR[2])/2,wy=P.brz.L.una?P.wrR[1]:(P.wrL[1]+P.wrR[1])/2,xx=P.brz.R.una?0:M.abs(P.shR[0]-P.wrR[0]),r2=l0*l0-xx*xx,z1=S[2]+d-wz,nu=r2-z1*z1;if(nu>.0004)dy=(S[1]>wy?1:-1)*M.sqrt(nu)-(S[1]-wy);}
    CUER.concat(libres(P)).forEach(function(n){P[n]=[P[n][0],P[n][1]+dy,P[n][2]+d];});brazos(P);}
  return P;
}
function dePie(P,id,t,sx){
  if(!X||P.w||!PIE[id]||P.pel[1]<.3||P.pa&&(P.pa.par||P.pa.flo))return P;var V=K.V,L=F.H.L,ap=['L','R'].filter(function(s){return P['an'+s][1]<.09||P['toe'+s][1]<.05;});if(!ap.length)return P;var a=0;ap.forEach(function(s){a+=P['an'+s][2]/ap.length;});if(ap.length===2&&M.abs(P.anL[2]-P.anR[2])>.1)return P;
  for(var i=0;i<4;i++){var c=X.centro(P,sx),q=c[2]-a,o=M.max(.012,M.min(.10,q))-q;if(M.abs(o)<.003)break;var k=o/M.max(.3,c[1]-.07);
    ['pel','nb','cab','shL','shR','hipL','hipR','elL','elR','wrL','wrR'].concat(ap.length<2?[ap[0]==='L'?'R':'L'].reduce(function(l,s){return l.concat(['kn'+s,'an'+s,'toe'+s]);},[]):[]).forEach(function(n){var p=P[n];P[n]=[p[0],p[1],p[2]+k*(p[1]-.07)];});
    ap.forEach(function(s){P['kn'+s]=dobla(P['hip'+s],P['an'+s],L.mu,L.es,V.mas(P['kn'+s],[0,0,1],k*(P['kn'+s][1]-.07)),P.fro,0);});
    if(ap.length<2){var s=ap[0]==='L'?'R':'L',H=P['hip'+s],kd=V.uni(V.res(P['kn'+s],H)),N=V.mas(H,kd,L.mu),ad=V.uni(V.res(P['an'+s],P['kn'+s])),A=V.mas(N,ad,L.es),td=V.uni(V.res(P['toe'+s],P['an'+s]));P['kn'+s]=N;P['an'+s]=A;P['toe'+s]=V.mas(A,td,.15);}
  }
  ['L','R'].forEach(function(s){var S=P['sh'+s],l=V.lar(V.res(P['wr'+s],S));if(l>.5485)P['wr'+s]=V.mas(S,V.uni(V.res(P['wr'+s],S)),.5485);P['el'+s]=dobla(S,P['wr'+s],L.br,L.an,P['el'+s],V.por(P.fro,-1),0);});return P;
}
/* Postura en 3D de un movimiento en el instante t */
var REF={};
function pose(id,par,t,sx){
  if(PROPIA[id])return PROPIA[id](t,op(par));
  if(/^(rm|oso)$/.test(id)&&op(par).esc){var Pe=pose(id,par.replace('esc','x'),0,sx),de=(id==='rm'?.055:-.055)*suav(t);[['nb',1],['cab',1],['pel',.55],['hipL',.55],['hipR',.55],['knL',.22],['knR',.22]].forEach(function(z){Pe[z[0]]=K.V.sum(Pe[z[0]],[0,de*(id==='oso'&&/kn|hip|pel/.test(z[0])?0:z[1]),0]);});Pe.su=M.max(0,(Pe.su||0)-t*.6);return Pe;}
  var mv=F.MOV[id],o=mv.f(t,par),P=deQ(F.arma(o),o,id,op(par),t,mv,par);
  if(P.fija){ /* barra o paralelas: no se mueven, son las muñecas las que se colocan para rodearlas */
    var k=id+'|'+par,r=REF[k];if(!r){var o0=mv.f(0,par),P0=t===0?P:deQ(F.arma(o0),o0,id,op(par),0,mv,par);r=REF[k]={L:puno(P0,'L'),R:puno(P0,'R')};}
    P.barra=r;var w0={L:P.wrL,R:P.wrR};
    for(var i=0;i<3;i++){ /* el cuerpo acompaña a la muñeca: colgado queda debajo de la barra; apoyado, encima */
      var dl=[0,0,0],nn=0;['L','R'].forEach(function(s){if(P.brz[s].una)return;var b=r[s],pu=P.ag==='l'?.062:PU,pp=P.ag==='l'?.032:PP,W=K.V.mas(K.V.mas(b,P['hd'+s],-pu),P['hp'+s],-pp);dl=K.V.sum(dl,K.V.res(W,w0[s]));w0[s]=W;nn++;});dl=K.V.por(dl,1/(nn||1));if(P.w)dl[0]=0;
      CUER.concat(['elL','elR'],libres(P)).forEach(function(n){P[n]=K.V.sum(P[n],dl);});['L','R'].forEach(function(s){if(!P.brz[s].una)alcanza(P,s,r[s]);});manos(P,P.brz,P.ag,P.izq,P.fro,P.up);}
    ['L','R'].forEach(function(s){if(!P.brz[s].una)alcanza(P,s,r[s]);});
  }
  var pies=P.mat.some(function(e){return e[0]==='suelo';})&&(P.anL[1]<.32||P.anR[1]<.32)&&!/^(pl|ls|hs|crow|prs|mal|vic)$/.test(id)&&P.pel[1]<1.05,apo=!/^(x|a|b2)$/.test(P.ag)&&!P.mat.some(function(e){return e[0]==='pesa'||e[0]==='disco';})&&id!=='disl';
  if(!PROPIA[id])acerca(P,apo,pies);
  if(EQ[id]&&!/^(x|a)$/.test(P.ag)){equilibra(P,id,t,EQ[id],sx||0);
    if(P.fija){manos(P,P.brz,P.ag,P.izq,P.fro,P.up);['L','R'].forEach(function(s){if(!P.brz[s].una)alcanza(P,s,P.barra[s]);});}else if(P.ag==='n')manos(P,P.brz,P.ag,P.izq,P.fro,P.up);}
  else if(PIE[id])dePie(P,id,t,sx||0);
  if(EQ[id]&&apo&&!P.fija&&!PROPIA[id])acerca(P,1,0);
  var kr=recto(id,op(par),t);if(kr>0)estira(P,kr);if(id==='pte'){var S0=P.shL,W0=P.wrL,r2=(W0[0]-S0[0])*(W0[0]-S0[0])+(W0[2]-S0[2])*(W0[2]-S0[2]);if(r2<.28)asienta(P,W0[1]+M.sqrt(.3-r2)-S0[1],F.H.L);}if(ESC[id]&&op(par).esc)escapulas(P,t,ESC[id]);
  return P;
}
/* ---------- Codos bloqueados ----------
   En un front lever, un L-sit, una cruz o colgado abajo del todo, el codo va recto. El cuerpo baja (o sube) por la vertical lo que falte: así no
   pierde el equilibrio. En las dominadas y los remos solo cuenta el punto de abajo. 1 = siempre recto */
var RECTO={fl:1,bl:1,ls:1,pl:1,stc:1,inv:1,lim:1,cg:1,col:1,bal:1,vic:1,mal:1,prs:1,cruz:1,lean:1},ABAJO={dmf:.3,com:.3,mu:.2,dm:.2,dmi:.2,pul:.2,hef:.25,plc:-.3,rm:.2},ESC={dm:.05,hs:-.045};
function recto(id,pa,t){
  if(pa.rem||pa.fle||pa.hea||pa.toa||pa.tip||pa.vue)return 0;if(id==='fd')return pa.iso?1:suav(1-t/.2);if(id==='hs')return pa.iso||pa.esc?1:suav(1-t/.2);
  if(id==='dm'&&pa.esc||RECTO[id])return 1;if(pa.iso||pa.neg&&0)return 0;var z=ABAJO[id];return z?suav(z>0?1-t/z:1+(1-t)/z):0;
}
function suav(x){x=M.max(0,M.min(1,x));return x*x*(3-2*x);}
function estira(P,k){
  var V=K.V,L=F.H.L,MX=.5478,it,h,n;
  for(it=0;it<(P.fija?3:1);it++){h=0;n=0;
    ['L','R'].forEach(function(s){if(P.brz[s].una)return;var S=P['sh'+s],W=P['wr'+s],r2=(W[0]-S[0])*(W[0]-S[0])+(W[2]-S[2])*(W[2]-S[2]),dy=W[1]-S[1],nu=MX*MX-r2;if(nu<.0016||P.w&&M.abs(dy)<.15)return;h+=dy-(dy<0?-1:1)*M.sqrt(nu);n++;});
    if(!n){ /* brazos en cruz: las manos se abren */['L','R'].forEach(function(s){if(P.brz[s].una)return;var S=P['sh'+s];P['wr'+s]=V.mas(S,V.uni(V.res(P['wr'+s],S)),MX);});brazos(P);break;}
    h=h/n*k;if(M.abs(h)<.0008)break;h=M.max(-.12,M.min(.12,h));CUER.concat(['elL','elR'],P.brz.L.una?['wrL']:[],P.brz.R.una?['wrR']:[]).forEach(function(m){P[m]=V.sum(P[m],[0,h,0]);});
    if(P.fija){manos(P,P.brz,P.ag,P.izq,P.fro,P.up);['L','R'].forEach(function(s){if(!P.brz[s].una)alcanza(P,s,P.barra[s]);});}else brazos(P);}
  return P;
}
/* Retracciones y elevaciones escapulares: el brazo no se dobla, es el tronco el que sube o baja entre los hombros */
function escapulas(P,t,d){var V=K.V;['pel','nb','cab','hipL','hipR','knL','knR','anL','anR','toeL','toeR'].forEach(function(n){P[n]=V.sum(P[n],[0,d*t,0]);});P.su=M.max(0,P.su-t*.9);}
/* Centro del puño cerrado: por ahí pasa la barra */
var PU=.083,PP=.026;
function puno(P,s){var V=K.V;return V.mas(V.mas(P['wr'+s],P['hd'+s],P.ag==='l'?.062:PU),P['hp'+s],P.ag==='l'?.032:PP);}
function alcanza(P,s,B){var V=K.V,L=F.H.L,W=V.mas(V.mas(B,P['hd'+s],P.ag==='l'?-.062:-PU),P['hp'+s],P.ag==='l'?-.032:-PP),S=P['sh'+s],E=P['el'+s],l=V.lar(V.res(W,S));
  if(l>.549){W=V.sum(S,V.por(V.uni(V.res(W,S)),.549));}P['el'+s]=dobla(S,W,L.br,L.an,E,V.por(P.fro,-1),0);P['wr'+s]=W;}
function deQ(q,o,id,pa,t,mv,par){
  var V=K.V,c=D[id]||{},P={dat:c},fr=q.fr,L=F.H.L,w=q.vista;
  var mat=typeof mv.m==='function'?mv.m(par):mv.m||[],tipos={};mat.forEach(function(e){tipos[e[0]]=e;});
  var T=function(p,x){return w?[p[0],p[1],x||0]:[x||0,p[1],p[0]];};
  var g=c.g==null?.2:c.g;if(pa.anc&&!w)g=pa.anc/2;if(pa.pes)g=.10;if(pa.dia)g=.062;if(pa.cie)g=.44-.27*(1-t);
  var vu=pa.exp&&id==='fx'?M.max(0,1-t/.22):0,YAW=pa.dia?-38:pa.pp>=.14?62:pa.yaw!=null?pa.yaw:id==='pl'?55:c.yaw||0,alza=pa.ded?.078:pa.nud?.046:0;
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
    if(w){var tg=V.mas(hom,izq,sg*.185),der=M.hypot(q.h2[1][0]-tg[0],q.h2[1][1]-tg[1])<M.hypot(q.h2[0][0]-tg[0],q.h2[0][1]-tg[1]);br=der?q.n:q.f;pi=der?q.p:q.q;var h2=q.h2[der?1:0],c2=q.c2[der?1:0];S=[h2[0],h2[1],0];Hh=[c2[0],c2[1],0];lad=der?1:-1;}
    else{br=s==='R'?q.n:q.f;pi=s==='R'?q.p:q.q;S=V.mas(T(q.hb||q.hom,0),izq,sg*(SH-.02*su));Hh=V.mas(cad,izq,sg*HI);lad=sg;}
    P['hip'+s]=Hh;P['sh'+s]=S;
    /* brazo */
    var W,E,hd=V.uni(V.res(T(br.d,0),T(br.m,0))),una=!w&&s==='L'&&(o.f!=null&&!(o.f&&o.f.m)),ayuda=una&&pa.asi&&id==='fx',gg=una?M.max(SH,.22):c.ma!=null?c.ma:id==='hs'&&pa.una?.10:g,caido=0;
    if(!w&&(una||!/^(s|p|b|bb|u|l|n|c|r)$/.test(c.ag||'x'))){var dz=V.esc(V.uni(V.res(T(br.m,0),T(q.hb||q.hom,0))),up);caido=M.max(0,M.min(1,(-dz-.45)/.4));if(!pa.pes&&!c.dos)gg=gg+(M.max(gg,.285)-gg)*caido;}
    if(w){W=[br.m[0],br.m[1],c.zm||0];E=[br.c[0],br.c[1],0];var pr=c.zc;if(pr)E[2]=pr;E=dobla(S,W,L.br,L.an,E,[0,0,1],0);}
    else{if(vu&&pa.pal)gg=li(gg,.035,vu);if(vu&&pa.alt)gg=li(.17,.36,t<.5?0:1);W=V.mas(T(br.m,0),izq,sg*gg);if(pa.esca)W[2]+=sg*.13;if(vu&&pa.pal)W=V.mas(W,[0,1,0],.10*vu);if(vu&&pa.esp)W=V.mez(W,V.sum(V.mas(S,izq,-sg*.15),V.sum(V.por(fro,-.17),V.por(up,-.27))),vu);if(pa.rel&&id==='fx')W=V.mas(W,[0,1,0],.085*M.max(0,(t-.82)/.18));if(vu&&(pa.vol||pa.azt))W=V.mez(W,V.sum(S,pa.vol?V.sum(V.por(up,.50),[0,.04,0]):V.sum(V.por(up,-.50),[0,-.16,0])),vu);if(una&&pa.asi&&id==='fx')W=[izq[0]*sg*.47,.262,.06];if(pa.toa)W[1]-=.13;if(alza)W[1]+=alza;var E0=V.mas(T(br.c,0),izq,sg*(SH+gg)/2),co=(pa.peg?6:pa.dia?30:pa.anc>.7?66:pa.anc&&pa.anc<.4?12:pa.bul?70:c.co||0)*(una?.4:1);
      E=dobla(S,W,L.br,L.an,E0,V.por(fro,-1),0);
      if(co){var u=V.uni(V.res(W,S)),p=V.res(E,S);p=V.mas(p,u,-V.esc(p,u));if(V.lar(p)>.004){var fue=V.por(izq,sg);fue=V.uni(V.mas(fue,u,-V.esc(fue,u)));var pu=V.uni(p),q1=V.uni(V.mez(pu,fue,M.min(1,co/90)));E=V.sum(S,V.sum(V.por(u,V.esc(V.res(E,S),u)),V.por(q1,V.lar(p))));}}}
    P['el'+s]=E;P['wr'+s]=W;brz[s]={d:ayuda?[0,-.2,1]:hd,una:una&&!ayuda};
    /* bisagra del codo con el brazo recto: el codo mira atrás y afuera */
    var ud=V.uni(V.res(E,S)),hi=V.por(izq,-1);hi=V.mas(hi,ud,-V.esc(hi,ud));if(V.lar(hi)<.2)hi=V.mas(up,ud,-V.esc(up,ud));P['eb'+s]=V.uni(hi);
    /* pierna */
    var pw=pa.una&&id==='fx'?(pa.jun?.05:.24):pa.abi?.3:c.pi==null?.08:c.pi,Kn,An,To;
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
  if(w&&id==='dmf'){var el_=M.max(0,M.min(1,(hom[1]-1.635)/.385)),zz=pa.nuca?.02+.12*el_:-(.015+.155*el_),gx=pa.nuca?0:-7.5*el_*R;['pel','nb','cab','shL','shR','hipL','hipR','knL','knR','anL','anR','toeL','toeR'].forEach(function(n){var v=V.gira(V.res(P[n],hom),[1,0,0],gx);P[n]=V.sum(V.sum(hom,v),[0,0,zz]);});up=V.gira(up,[1,0,0],gx);fro=V.gira(fro,[1,0,0],gx);P.cup=V.uni(V.gira(cup,[1,0,0],gx+(pa.nuca?.30:0)));P.cfr=V.uni(V.mas(fro,P.cup,-V.esc(fro,P.cup)));
    ['L','R'].forEach(function(s){var sg=s==='L'?1:-1;P['el'+s]=dobla(P['sh'+s],P['wr'+s],L.br,L.an,V.sum(P['el'+s],[0,0,zz*.6]),V.por(fro,-1),0);});}
  /* piernas que giran a un lado: oblicuas y péndulos */
  var gp=pa.obl?34*t:pa.osc?46*M.sin(t*2*M.PI):0;if(gp){var ej=id==='inv'||up[1]<-.5?fro:[0,1,0];['L','R'].forEach(function(s){var H0=P['hip'+s],H1=V.sum(cad,V.gira(V.res(H0,cad),ej,gp*.5*R));['kn','an','toe'].forEach(function(n){P[n+s]=V.sum(H1,V.gira(V.res(P[n+s],H0),ej,gp*R));});P['hip'+s]=H1;});}
  if(pa.scor&&!w){var Hs=P.hipL,ks=V.mas(Hs,V.uni(V.sum(V.por(up,-.62),V.sum([0,.52,0],V.por(izq,.10)))),L.mu);P.knL=ks;P.anL=V.mas(ks,V.uni(V.sum(V.por(izq,-.72),V.sum([0,.42,0],V.por(up,.28)))),L.es);P.toeL=V.mas(P.anL,V.uni([-.5,-.1,.6]),.15);}
  if(vu>0&&(pa.vol||pa.azt)){var al=.15*vu;['pel','nb','cab','shL','shR','hipL','hipR','knL','knR','anL','anR','toeL','toeR'].forEach(function(n){P[n]=V.sum(P[n],[0,al,0]);});['L','R'].forEach(function(s){P['wr'+s]=V.sum(P['wr'+s],[0,al,0]);P['el'+s]=V.sum(P['el'+s],[0,al,0]);});
    if(pa.azt){var ho2=mezc3(P.shL,P.shR),pz=V.sum(ho2,V.por(V.uni([0,M.sin(.62*vu)+.05,-M.cos(.62*vu)]),L.to));up=V.uni(V.res(ho2,pz));fro=V.cru(izq,up);P.pel=pz;P.nb=V.mas(ho2,up,.10);P.cab=V.sum(P.nb,V.por(up,.098));P.cup=up;P.cfr=fro;['L','R'].forEach(function(s){var sg=s==='L'?1:-1,H=V.mas(pz,izq,sg*HI),d=V.uni([0,-.55-.35*vu,-1+1.25*vu]);P['hip'+s]=H;P['kn'+s]=V.mas(H,d,L.mu);P['an'+s]=V.mas(H,d,L.mu+L.es);P['toe'+s]=V.mas(P['an'+s],V.uni([0,-.25,1]),.15);P['wr'+s]=V.mez(P['wr'+s],V.sum(P['toe'+s],[0,.07,-.02]),vu);P['el'+s]=dobla(P['sh'+s],P['wr'+s],L.br,L.an,V.sum(mezc3(P['sh'+s],P['wr'+s]),V.por(izq,sg*.1)),V.por(fro,-1),0);});}}
  if(pa.spi&&!w){var us=M.max(0,M.min(1,t)),HS=P.hipL,k2=V.sum(HS,V.sum(V.por(izq,.27),V.sum(V.por(up,.325),V.por(fro,.06)))),a2=V.sum(k2,V.sum(V.por(up,-.385),V.sum(V.por(izq,.14),V.por(fro,-.02))));k2=V.mas(HS,V.uni(V.mez(V.uni(V.res(P.knL,HS)),V.uni(V.res(k2,HS)),us)),L.mu);var k0=V.mas(HS,V.uni(V.res([P.anR[0]+.2,P.anR[1],P.anR[2]],HS)),L.mu);if(us<.999)k2=V.mas(HS,V.uni(V.mez(V.uni(V.res(k0,HS)),V.uni(V.res(V.sum(HS,V.sum(V.por(izq,.27),V.sum(V.por(up,.325),V.por(fro,.06)))),HS)),us)),L.mu);P.knL=k2;var b2=V.uni(V.mez(V.uni(V.res([P.anR[0]+.2,P.anR[1],P.anR[2]],HS)),V.uni(V.sum(V.por(up,-.385),V.sum(V.por(izq,.14),V.por(fro,-.02)))),us));P.anL=V.mas(k2,b2,L.es);P.toeL=V.mas(P.anL,V.uni(V.mez([0,-.97,.22],[.3,-.5,.4],us)),.15);}
  if(c.sube){P.brz=brz;P.izq=izq;P.fro=fro;if(id==='pg'||id==='fc'||id==='cr'){P.wrL=V.sum(P.wrL,[0,c.sube,0]);P.wrR=V.sum(P.wrR,[0,c.sube,0]);asienta(P,c.sube,L);}else CUER.concat(['elL','elR','wrL','wrR']).forEach(function(n){P[n]=V.sum(P[n],[0,c.sube,0]);});}
  P.t=t;
  var AG=w?(c.ag||(tipos.barraf?'b':tipos.anilla?'n':tipos.suelo?'x':'x')):(tipos.anilla&&c.ag!=='n'&&c.ag!=='r'?'n':tipos.paral&&/^(l|s)$/.test(c.ag||'')?'l':tipos.barra&&/^(s|l)$/.test(c.ag||'')?'b':pa.sup&&c.ag==='b'?'u':c.ag||'x');
  if(pa.neu&&AG==='b')AG='v';if(pa.neu&&AG==='s')AG='l';if(pa.toa)AG='t';if(pa.nud&&AG==='s')AG='k';if(pa.ded&&AG==='s')AG='d';if(c.libre&&!(o.n.m&&agarrada(o.n.m,mat)))AG='x';
  P.yaw=YAW;P.pa=pa;P.agS=pa.mix?{L:'b',R:'u'}:c.pn?{L:P.wrL[1]<.12?'s':'x',R:'b'}:vu>.02&&(pa.pal||pa.esp||pa.vol||pa.azt)?{L:'x',R:'x'}:null;
  if(alza||pa.neu&&AG==='l'&&!tipos.paral)asienta(P,alza||0,L);
  manos(P,brz,AG,izq,fro,up);if(0)manos(P,brz,w?(c.ag||(tipos.barraf?'b':tipos.anilla?'n':tipos.suelo?'x':'x')):(tipos.anilla&&c.ag!=='n'&&c.ag!=='r'?'n':tipos.paral&&/^(l|s)$/.test(c.ag||'')?'l':tipos.barra&&/^(s|l)$/.test(c.ag||'')?'b':pa.sup&&c.ag==='b'?'u':c.ag||'x'),izq,fro,up);
  P.fija=!c.libre&&!!((tipos.barra||tipos.barraf||tipos.paral)&&/^(b|u|l|bb|v)$/.test(P.ag));P.brz=brz;P.izq=izq;P.fro=fro;P.up=up;P.mat=mat;P.w=w;P.g=g;return P;
}
/* ¿Esa mano está en alguna barra? (al saltar de una a otra, no) */
function agarrada(m,mat){return mat.some(function(e){return e[0]==='barra'&&M.hypot(m[0]-e[1],m[1]-e[2])<.09;});}
/* Nudillos o puntas de los dedos: la muñeca queda más alta y el cuerpo sube con ella */
function asienta(P,h,L){if(!h)return;var V=K.V;['pel','nb','cab','shL','shR','hipL','hipR','elL','elR'].forEach(function(n){P[n]=V.sum(P[n],[0,h,0]);});['L','R'].forEach(function(s){var H=P['hip'+s],A=P['an'+s],l=V.lar(V.res(A,H));if(l>.8485){var A2=V.mas(H,V.uni(V.res(A,H)),.8485);P['toe'+s]=V.sum(P['toe'+s],V.res(A2,A));P['an'+s]=A2;}P['kn'+s]=dobla(H,P['an'+s],L.mu,L.es,V.sum(P['kn'+s],[0,h*.5,0]),P.fro||[0,0,1],0);});if(P.brz&&P.izq)brazos(P);}
function mezp(a,b,t){return [li(a[0],b[0],t),li(a[1],b[1],t)];}
/* Manos: dirección, línea de nudillos y cuánto se cierran, según dónde agarran */
function manos(P,brz,ag,izq,fro,up){
  var V=K.V;P.ag=ag;
  ['L','R'].forEach(function(s){
    var sg=s==='L'?1:-1,W=P['wr'+s],fa=V.uni(V.res(W,P['el'+s])),d=brz[s].d,hl,cu=0,a=brz[s].una?'x':P.agS&&P.agS[s]||ag;
    if(P.dat&&P.dat.hz&&a==='s')d=[0,0,P.dat.hz]; /* hl = del meñique al índice */
    if(a==='s'||a==='p'){hl=V.por(izq,-sg);d=V.uni(V.mas(d,a==='s'?[0,1,0]:fro,-V.esc(d,a==='s'?[0,1,0]:fro)));if(a==='s'&&V.lar(V.cru(d,hl))<.3)d=V.uni(V.mas(fro,[0,1,0],-fro[1]));d=V.uni(V.mas(d,izq,sg*.10));if(a==='s')hl=V.uni(V.cru(d,[0,sg,0]));else{hl=V.uni(V.cru(d,V.por(fro,-sg)));if(V.esc(hl,izq)*sg>0)hl=V.por(hl,-1);} /* en el suelo, la palma siempre abajo: con los dedos hacia los pies, el pulgar queda por fuera */if(P.yaw&&a==='s'){var ya=sg*P.yaw*R*(izq[0]<0?-1:1);d=V.gira(d,[0,1,0],ya);hl=V.gira(hl,[0,1,0],ya);}P['pu'+s]=.1;cu=.05;}
    else if(a==='k'){d=[0,-1,0];hl=V.uni(V.sum(V.por(izq,-sg),V.por(V.uni([fro[0],0,fro[2]+1e-3]),.0)));cu=1.05;P['pu'+s]=.9;}
    else if(a==='d'){d=V.uni([izq[0]*sg*.10,-.94,.30*(up[2]<0?-1:1)]);hl=V.uni(V.mas(V.por(izq,-sg),d,V.esc(V.por(izq,sg),d)));cu=.13;P['pu'+s]=.0;}
    else if(a==='v'){var e2=V.uni([fro[0],0,fro[2]]);hl=e2;d=V.uni(V.mas(fa,hl,-V.esc(fa,hl)));cu=1;P['pu'+s]=.9;}
    else if(a==='t'){hl=[0,1,0];d=V.uni(V.mas(V.sum(V.por(fro,.6),V.por(izq,-sg*.5)),hl,0));d=V.uni([d[0],0,d[2]]);cu=1.05;P['pu'+s]=.9;}
    else if(a==='b'||a==='bb'||a==='u'||a==='b2'){ /* barra de lado a lado: b prono, u supino */
      hl=V.por(izq,a==='u'?sg:-sg);if(a==='b'||a==='u'||a==='b2'){var e=V.mas(fa,izq,-V.esc(fa,izq));d=V.uni(e);}cu=1;P['pu'+s]=.9;}
    else if(a==='l'){hl=V.mas(fro,[0,1,0],-fro[1]);hl=V.lar(hl)<.3?[0,0,1]:V.uni(hl);d=V.uni(V.sum(V.por(izq,sg*.75),[0,-.66,0]));d=V.uni(V.mas(d,hl,-V.esc(d,hl)));cu=.95;P['pu'+s]=.8;}
    else if(a==='n'){var ab=fa[1]<-.3;if(ab&&P.pa&&P.pa.rto){var ar=(25+50*(1-(P.t||0)))*R,fh=V.uni([fro[0],0,fro[2]+(M.abs(fro[2])+M.abs(fro[0])<.2?1:0)]);hl=V.uni(V.sum(V.por(fh,M.cos(ar)),V.por(izq,sg*M.sin(ar))));hl=V.uni(V.mas(hl,fa,-V.esc(hl,fa)));d=V.uni(V.sum(V.por(V.cru(hl,[0,1,0]),-sg*.8*(1)),V.por(fa,.6)));d=V.uni(V.mas(d,hl,-V.esc(d,hl)));}else if(ab){hl=V.uni(V.mas(V.sum(fro,V.por(izq,-sg*.35)),fa,-V.esc(V.sum(fro,V.por(izq,-sg*.35)),fa)));d=V.uni(V.sum(V.por(izq,sg*.8),V.por(fa,.6)));d=V.uni(V.mas(d,hl,-V.esc(d,hl)));}else{d=fa;var z=V.sum(V.por(izq,-sg*.75),V.por(fro,.66));hl=V.uni(V.mas(z,d,-V.esc(z,d)));if(P.pa&&P.pa.pro)hl=V.gira(hl,d,sg*80*R*M.cos((P.t||0)*M.PI));}cu=1;P['pu'+s]=.9;}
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
function prona(sx,h,W,una,pie){
  var V=K.V,L=F.H.L,PL=L.mu+L.es,A=[0,.13+(pie||0),-1.33],hom=[sx,h,0],up=V.uni(V.res(hom,[A[0],A[1],A[2]])),pel=V.mas(hom,up,-L.to);
  return monta({pel:pel,up:up,fro:[0,-1,0],cup:V.sum(up,[0,.18,0]),W:W,una:una,d:function(s,sg){return una&&una[s]?[-.8,0,-.6]:V.uni([sg*.25,0,1]);},codo:function(s,sg){return [sg*.05,.25,-.35];},
    pier:function(s,sg,H){var a=[sg*.11,A[1],A[2]+.02],d=V.uni(V.res(a,H));return [V.mas(H,d,L.mu),V.mas(H,d,PL),V.sum(V.mas(H,d,PL),V.por(V.uni([0,-.97,.22]),.15))];}},'fx',[['suelo',-3,3]],'s',.5);
}
function enAnillas(P){P.mat=[['suelo',-3,3],['anilla',2.1]];P.ag='n';manos(P,P.brz,'n',P.izq,P.fro,P.up);return P;}
/* Dos apoyos que se turnan: avance (-1 a 1, hacia atrás mientras carga) y altura mientras vuela */
function paso1(f){f=f-M.floor(f);return f<.62?[1-2*f/.62,0]:[-1+2*(f-.62)/.38,M.sin((f-.62)/.38*M.PI)];}
function piesSuelo(A){return function(s,sg,H,izq,fro){var L=F.H.L,a=A[s],l=K.V.lar(K.V.res(a.p,H));if(l>.8485)a={p:K.V.mas(H,K.V.uni(K.V.res(a.p,H)),.8485),r:a.r,d:a.d};return [dobla(H,a.p,L.mu,L.es,a.r||K.V.sum(mezc3(H,a.p),K.V.por(fro,.3)),fro,0),a.p,K.V.sum(a.p,K.V.por(K.V.uni(a.d||[sg*.25,-.27,.93]),.15))];};}
function rectas(dir,pi){return function(s,sg,H,izq,fro,up){var V=K.V,L=F.H.L,d=V.uni(V.sum(dir,V.por(izq,sg*(pi||.02))));return [V.mas(H,d,L.mu),V.mas(H,d,L.mu+L.es),V.mas(V.mas(H,d,L.mu+L.es),V.uni(V.sum(V.por(d,.94),V.por(fro,.35))),.15)];};}
/* Interpola dos posturas ya hechas sin deformar los huesos */
function funde(A,B,u){
  var V=K.V,L=F.H.L,P={dat:A.dat,su:0,mat:A.mat,w:0,g:A.g,pa:A.pa};P.pel=V.mez(A.pel,B.pel,u);var e=V.cru(A.up,B.up),an=M.atan2(V.lar(e),V.esc(A.up,B.up)),ax=V.lar(e)>.02?V.uni(e):A.izq;if(an>2.6)ax=A.izq;P.up=an>.02?V.gira(A.up,ax,an*u*(an>2.6&&V.esc(V.cru(A.up,B.up),A.izq)<0?-1:1)):A.up;P.fro=an>2.6?V.gira(A.fro,ax,an*u*(V.esc(V.cru(A.up,B.up),A.izq)<0?-1:1)):V.uni(V.mez(an>.02?V.gira(A.fro,ax,an*u):A.fro,B.fro,u));P.fro=V.uni(V.mas(P.fro,P.up,-V.esc(P.fro,P.up)));P.izq=V.cru(P.up,P.fro);
  var ho=V.mas(P.pel,P.up,L.to);P.nb=V.mas(ho,P.up,.113);P.cup=V.uni(V.mez(A.cup,B.cup,u));P.cab=V.sum(P.nb,V.por(V.uni(V.mez(P.up,P.cup,.75)),.098));P.cfr=V.uni(V.mas(P.fro,P.cup,-V.esc(P.fro,P.cup)));P.brz={};
  function en(Q,v){return [V.esc(v,Q.izq),V.esc(v,Q.up),V.esc(v,Q.fro)];}function di(a,b){var p=en(A,V.uni(V.res(A[b],A[a]))),q=en(B,V.uni(V.res(B[b],B[a]))),m=V.uni(V.mez(p,q,u));return V.sum(V.sum(V.por(P.izq,m[0]),V.por(P.up,m[1])),V.por(P.fro,m[2]));}
  ['L','R'].forEach(function(s){var sg=s==='L'?1:-1;P['sh'+s]=V.mas(ho,P.izq,sg*SH);P['hip'+s]=V.mas(P.pel,P.izq,sg*HI);P['wr'+s]=V.mez(A['wr'+s],B['wr'+s],u);P['el'+s]=dobla(P['sh'+s],P['wr'+s],L.br,L.an,V.sum(P['sh'+s],V.por(di('sh'+s,'el'+s),.28)),V.por(P.fro,-1),0);P['kn'+s]=V.mas(P['hip'+s],di('hip'+s,'kn'+s),L.mu);P['an'+s]=V.mas(P['kn'+s],di('kn'+s,'an'+s),L.es);P['toe'+s]=V.mas(P['an'+s],di('an'+s,'toe'+s),.15);P.brz[s]={d:V.uni(V.mez(A.hdL?A['hd'+s]:A.up,B['hd'+s]||B.up,u)),una:u<.5?A.brz[s].una:B.brz[s].una};P['eb'+s]=V.por(P.izq,-1);});
  P.ag=u<.5?A.ag:B.ag;P.agS=u<.5?A.agS:B.agS;acerca(P,1,0);P.yaw=u<.5?A.yaw:B.yaw;manos(P,P.brz,P.ag,P.izq,P.fro,P.up);return P;
}
/* Cadenas de freestyle: [momento, movimiento, punto de ese movimiento]. Todas comparten barra o anillas */
var CAD={
 mb:{y:2.3,m:[['barra',0,2.3]],l:[[0,'dm:',0],[.14,'inv:',.5],[.30,'bl:tuck',.5],[.44,'bl:',.5],[.56,'inv:',.55],[.68,'fl:',1],[.80,'mu:',.34],[.90,'mu:',.62],[1,'mu:',1]]},
 mv:{y:2.3,m:[['barra',0,2.3]],l:[[0,'dm:',0],[.14,'mu:',.34],[.24,'mu:',.62],[.34,'mu:',1],[.44,'mu:',.62],[.56,'dm:',0],[.72,'fl:',1],[.9,'fl:',1],[1,'dm:',0]]},
 pf:{y:1.9,m:[['anilla',3.1]],l:[[0,'pl:anl',.5],[.10,'pl:anl',.5],[.38,'hs:anl,lib,iso',0],[.52,'hs:anl,lib,iso',0],[.70,'fd:anl',0],[.84,'dm:anl',0],[.96,'fl:anl',1],[1,'fl:anl',1]]},
 mp:{y:1.1,m:[['suelo',-3,3],['anilla',2.9]],l:[[0,'mal:anl',0],[.18,'mal:anl',0],[.46,'pl:anl',.5],[.84,'hs:anl,lib,iso',0],[1,'hs:anl,lib,iso',0]]},
 lp:{y:.55,m:[['suelo',-3,3],['paral',-.4,.4,.55]],l:[[0,'ls:par',1],[.2,'ls:par',1],[.5,'ls:par,tuck',1],[.82,'pl:tuck,par',.5],[1,'pl:tuck,par',.5]]},
 ma:{y:2.2,m:[['anilla',3]],l:[[0,'dm:anl,sup',0],[.34,'dm:anl,sup',1],[.58,'mu:anl',.5],[1,'mu:anl',.66]]},
 md:{y:2.1,m:[['barra',0,2.1]],l:[[0,'dm:',0],[.18,'dm:exp',1],[.34,'mu:',.9],[.46,'vall:',.6],[.60,'vall:',.9],[.74,'mu:',1],[.88,'dm:exp',.8],[1,'dm:',0]]}
};
function cadena(k,t){
  var V=K.V,c=CAD[k],l=c.l,i=0;while(i<l.length-2&&t>l[i+1][0])i++;var a=l[i],b=l[i+1],u=M.max(0,M.min(1,(t-a[0])/(b[0]-a[0]||1)));u=u*u*(3-2*u);
  function q(z){var x=F.parte(z[1]),P=pose(x[0],x[1],z[2]),g=[0,0,0],n=0;['L','R'].forEach(function(s){g=V.sum(g,puno(P,s));n++;});g=V.por(g,1/n);var o={};for(var p in P)o[p]=P[p];var d=[0,c.y-g[1],-g[2]];CUER.concat(['elL','elR','wrL','wrR']).forEach(function(m){o[m]=V.sum(P[m],d);});o.barra=null;return o;}
  var P=funde(q(a),q(b),u);P.mat=c.m;P.fija=false;P.g=.25;P.barra=c.m[0][0]==='barra'?{L:[.25,c.y,0],R:[-.25,c.y,0]}:null;if(P.barra)for(i=0;i<2;i++){['L','R'].forEach(function(s){var r=[s==='L'?.25:-.25,c.y,0];r[0]*=P.izq[0]<0?-1:1;alcanza(P,s,r);});manos(P,P.brz,P.ag,P.izq,P.fro,P.up);}return P;
}
var PROPIA={
 cad:function(t,o){return cadena(Object.keys(o)[0]+'',t);},
 /* plancha maltesa: brazos rectos y abiertos, el cuerpo casi a la altura de las manos */
 mal:function(t,o){var V=K.V,b=o.anl?.85:o.par?.34:.045,z=-.34,w=o.fle&&o.anl?.62-.30*t:.62,d=o.fle?(o.anl?.17+.33*t:.17+.16*t):.17+.006*M.sin(t*6.28),zz=o.fle&&!o.anl?-.20*t:0,hom=[0,b+d,0+zz],up=[0,.02,1],pel=V.mas(hom,V.uni(up),-.5);
   return monta({pel:pel,up:up,fro:[0,-1,0],cup:[0,.25,1],W:{L:[w,b,z],R:[-w,b,z]},d:function(s,sg){return o.par?[sg*.7,-.7,0]:V.uni([sg*.8,0,-.3]);},codo:function(){return [0,.05,0];},pier:rectas([0,-.01,-1],o.str?.55:.02)},'mal',o.anl?[['anilla',2.3]]:o.par?[['suelo',-3,3]]:[['suelo',-3,3]],o.anl?'n':o.par?'l':'s',w);},
 /* victoriana: boca arriba, con las manos a la altura de la cadera */
 vic:function(t,o){var V=K.V,b=o.anl?1.15:1.05,d=o.rem?-.30+.34*t:.045+.006*M.sin(t*6.28),w=o.rem?.56:.572,hom=[0,b+d,0];return monta({pel:[0,b+d,.5],up:[0,.02,-1],fro:[0,1,0],cup:[0,.22,-1],W:{L:[w,b,.40],R:[-w,b,.40]},d:function(s,sg){return [0,-.3,1];},codo:function(s,sg,iz){return V.sum(V.por(iz,sg*.1),[0,o.rem?-.22*(1-t):-.02,-.05]);},pier:rectas([0,.01,1],.02)},'vic',o.anl?[['anilla',2.6]]:[['suelo',-3,3],['paral',-.5,1.1,1.05]],o.anl?'n':'l',w);},
 /* sentadillas a una pierna que cruzan la otra */
 dra:function(t,o){var V=K.V,h=o.haw,pel=V.mez([-.02,.915,0],h?[0,.47,-.24]:[.02,.36,-.17],t),inc=(h?34:28)*t*R,up=[0,M.cos(inc),M.sin(inc)],A={R:{p:[-.06,.07,0],d:[-.18,-.27,.94]}},H=V.sum(pel,[.1,0,0]),kR=dobla(V.sum(pel,[-.1,0,0]),A.R.p,.43,.42,[-.10,.4,.6],[0,0,1],0),P;
   var a1=h?V.mez([.16,.09,-.06],V.sum(kR,[.10,.075,-.01]),M.min(1,t*1.5)):V.mez([.16,.09,-.04],o.pis?[-.34,.30,.52]:[-.60,.13,.30],t),r1=h?V.mez([.16,.5,.1],[.62,.50,.12],M.min(1,t*1.5)):V.mez([.16,.5,.05],[-.05,.20,-.20],t);if(V.lar(V.res(a1,H))>.848)a1=V.mas(H,V.uni(V.res(a1,H)),.848);A.L={p:a1,r:r1,d:h?[.3,.35,.9]:[-.55,.15,.8]};
   return monta({pel:pel,up:up,fro:[0,0,1],W:{L:V.mez([.33,.90,.03],[.16,pel[1]+.52,pel[2]+.78],t),R:V.mez([-.33,.90,.03],[-.16,pel[1]+.52,pel[2]+.78],t)},codo:function(s,sg){return [sg*.06,-.08,-.1];},pier:piesSuelo(A)},'dra',[['suelo',-3,3]],'x',.2);},
 /* zancada cruzada por detrás */
 zcr:function(t){var V=K.V,pel=V.mez([-.02,.86,-.02],[-.03,.47,-.05],t);return monta({pel:pel,up:[0,1,.12*t],fro:[0,0,1],W:{L:[.16,pel[1]+.30,pel[2]+.26],R:[-.16,pel[1]+.30,pel[2]+.26]},codo:function(s,sg){return [sg*.22,-.2,0];},pier:piesSuelo({R:{p:[-.13,.07,.26]},L:{p:[-.33,.125,-.33],r:[-.16,.10,.02],d:[-.05,-.86,.5]}})},'zcr',[['suelo',-3,3]],'x',.2);},
 /* flexiones con giro: abajo, arriba y un brazo al cielo, alternando */
 fxt:function(t){var V=K.V,la=t<.5?1:-1,u=(t*2)%1,b=u<.5?M.pow(M.sin(u*2*M.PI),1):0,f=u>=.5?M.sin((u-.5)*2*M.PI):0,ph=f*82*R*la,h=.594-.36*b+.185*M.sin(M.abs(ph)),A=[0,.13,-1.33],hom=[0,h,0],up=V.uni(V.res(hom,A)),pel=V.mas(hom,up,-.5),fro=V.gira([0,-1,0],up,-ph),W={L:[.26,.045,.02],R:[-.26,.045,.02]},m=la>0?'R':'L',ap=m==='R'?'L':'R',iz=V.cru(up,V.uni(V.mas(fro,up,-V.esc(fro,up)))),sg=m==='L'?1:-1;
   W[ap]=V.mez(W[ap],[(ap==='L'?1:-1)*.10,.045,.02],f);W[m]=V.mez(W[m],V.sum(hom,V.por(iz,sg*.74)),f);var P=monta({pel:pel,up:up,fro:fro,cup:V.sum(up,[0,.18,0]),W:W,d:function(s,g){return s===m&&f>.15?V.por(iz,sg):V.uni([g*.2,0,1]);},codo:function(s,g){return f>.1?[0,0,-.05]:[g*.12,.2,-.3];},pier:function(s,g){var a=[g*.14,.13,A[2]+.02],H=V.mas(pel,iz,g*.1),d=V.uni(V.res(a,H));return [V.mas(H,d,.43),V.mas(H,d,.85),V.sum(V.mas(H,d,.85),V.por(V.uni([-la*f*.6,-.9,.25]),.15))];}},'fx',[['suelo',-3,3]],'s',.3);if(f>.15){P.agS=m==='R'?{L:'s',R:'x'}:{L:'x',R:'s'};manos(P,P.brz,'s',P.izq,P.fro,P.up);P.ag='s';}return P;},
 /* flexión y toque al hombro contrario con cada mano */
 fxq:function(t,o){var V=K.V,L=F.H.L,u=t<.5?M.sin(t*2*M.PI):0,k=t>=.5?M.abs(M.sin((t-.5)*4*M.PI)):0,m=t<.75?'R':'L',ot=m==='R'?'L':'R',P=pose(o.pk?'pk':o.hs?'hs':'fx',o.hs?'iso':'',o.hs?0:u);if(k>.02){var sh=V.mas(V.mas(P['sh'+ot],P.fro,.09),P.up,-.03);P['wr'+m]=V.mez(P['wr'+m],sh,k);P['el'+m]=dobla(P['sh'+m],P['wr'+m],L.br,L.an,V.sum(mezc3(P['sh'+m],P['wr'+m]),V.sum(V.por(P.izq,(m==='L'?1:-1)*.25),V.por(P.fro,.10))),V.por(P.fro,-1),0);P.brz[m].d=V.uni(V.res(P['wr'+m],P['el'+m]));P.agS=m==='R'?{L:P.ag,R:'x'}:{L:'x',R:P.ag};manos(P,P.brz,P.ag,P.izq,P.fro,P.up);}return P;},
 /* caminar: en pino, colgado de la barra o en pica, hacia delante o de lado */
 and:function(t,o){var V=K.V,L=F.H.L;if(o.sue){var u=t<.5?M.sin(t*2*M.PI):0,f=t<.5?0:(t-.5)*2,Q=pose('fx','anc.56',u),d=function(k){return .22*(k<0?0:k>1?1:k*k*(3-2*k));};[['L',0],['R',.45]].forEach(function(z){var e=(f-z[1])/.5,x=d(e)-.22*f,y=e>0&&e<1?.07*M.sin(e*M.PI):0;Q['wr'+z[0]]=V.sum(Q['wr'+z[0]],[x,y,0]);['an','toe','kn'].forEach(function(n){Q[n+z[0]]=V.sum(Q[n+z[0]],[x,y*.8,0]);});});brazos(Q);Q.agS=f>0&&f<.45?{L:'x',R:'s'}:f>.5&&f<.95?{L:'s',R:'x'}:null;manos(Q,Q.brz,Q.ag,Q.izq,Q.fro,Q.up);return Q;}
   var b=o.cue?['dm','',0]:o.pk?['pk','iso',0]:['hs',o.par?'iso':'iso,lib',0],P=pose(b[0],b[1],0),a=paso1(t),c=paso1(t+.5),am=.095,la=o.lat||o.cue;
   [['L',a],['R',c]].forEach(function(z){var s=z[0],q=z[1],d=la?[q[0]*am,0,0]:[0,0,q[0]*am];d[1]=(o.cue?-.05:.075)*q[1];P['wr'+s]=V.sum(P['wr'+s],d);});var sw=(c[1]-a[1])*.055;CUER.forEach(function(n){P[n]=V.sum(P[n],[sw,0,0]);});brazos(P);P.agS=a[1]>.15?{L:'x',R:P.ag}:c[1]>.15?{L:P.ag,R:'x'}:null;P.brz.L.d=P.brz.L.d;manos(P,P.brz,P.ag,P.izq,P.fro,P.up);return P;},
 /* saltos laterales de un pie a otro */
 pat2:function(t){var V=K.V,x=.52*M.cos(t*M.PI),v=M.sin(t*M.PI),la=t<.5?1:-1,c=M.abs(M.cos(t*M.PI)),pel=[x*.9,.62+.20*v-.06*c*c,-.10],A={},ap=la>0?'L':'R',li_=ap==='L'?'R':'L',g=la;
   A[ap]={p:[x+g*.02,.07+.30*M.max(0,v-.35),0],d:[g*.2,-.27,.94]};A[li_]={p:[x*.9+g*(.10-.34*c),.26+.12*v,-.42*c-.05],r:[x*.9-g*.10,.36,.10],d:[0,-.8,.3]};
   return monta({pel:pel,up:[g*.14*c,1,.42*c+.1],fro:[0,0,1],W:{L:[x*.9+.26-.2*(la>0?c:0),pel[1]+.25,.35-.5*(la<0?c:0)],R:[x*.9-.26+.2*(la<0?c:0),pel[1]+.25,.35-.5*(la>0?c:0)]},codo:function(s,sg){return [sg*.2,-.12,-.15];},pier:piesSuelo(A)},'pat2',[['suelo',-3,3]],'x',.2);},
 /* dominada comando: la barra pasa al lado de la cabeza */
 com:function(t){var V=K.V,L=F.H.L,P=pose('dm','',t),d=[.13*t,0,.17*t];CUER.forEach(function(n){P[n]=V.sum(P[n],d);});P.fija=false;P.barra=null;P.mat=[['barraz',2.17]];P.wrL=[.03,2.11,.10];P.wrR=[-.03,2.11,-.04];P.elL=V.sum(P.elL,[.1,0,.1]);P.elR=V.sum(P.elR,[-.1,0,.1]);brazos(P);P.ag='v';P.agS=null;P.barra=null;for(var i=0;i<4;i++){manos(P,P.brz,'v',P.izq,P.fro,P.up);alcanza(P,'L',[0,2.17,.10]);alcanza(P,'R',[0,2.17,-.05]);var f=(V.lar(V.res(P.wrL,P.shL))+V.lar(V.res(P.wrR,P.shR)))/2-.5478;if(i<3&&f<0){var b=f*1.05*suav(1-t/.3);CUER.concat(['elL','elR']).forEach(function(n){P[n]=V.sum(P[n],[0,b,0]);});}}return P;},
 /* aperturas que bajan hacia la cadera con las palmas al frente */
 plc:function(t,o){var V=K.V,H=o.alt?.55:o.ele?.35:.13,sy=H+.52-.46*t,ab=o.alt?.40:.457,P=prona(0,sy,{L:[.25+ab*t,H+.03*t,.02-.22*t],R:[-.25-ab*t,H+.03*t,.02-.22*t]},null,o.ele?.55:0);P.mat=[['suelo',-3,3],['anilla',2.2]].concat(o.ele?[['caja',-1.75,-1.14,.5]]:[]);P.ag='n';manos(P,P.brz,'n',P.izq,P.fro,P.up);return P;},
 /* giro del tronco con las anillas al frente */
 rot:function(t){var V=K.V,a=38*M.sin(t*2*M.PI)*R,A=[0,.07,0],up=V.uni([0,.86,-.5]),pel=V.mas(A,up,.85),fro=V.gira([0,0,1],up,a),hom=V.mas(pel,up,.5),W=V.sum(hom,V.por(V.uni([M.sin(a)*1.05,.12,M.cos(a)]),.53));return monta({pel:pel,up:up,fro:fro,W:{L:V.sum(W,[.07,0,0]),R:V.sum(W,[-.07,0,0])},codo:function(){return [0,-.05,0];},pier:function(s,sg,H){var p=[sg*.13,.07,0],d=V.uni(V.res(p,H));return [V.mas(H,d,.43),V.mas(H,d,.849),V.sum(V.mas(H,d,.849),V.por(V.uni([sg*.15,.55,.8]),.15))];}},'rot',[['suelo',-3,3],['anilla',2.5]],'n',.1);},
 /* elevación lateral con el cuerpo inclinado de lado */
 ela:function(t){var V=K.V,th=(36-20*t)*R,up=[-M.sin(th),M.cos(th),0],A=[0,.07,0],pel=V.mas(A,up,.85),hom=V.mas(pel,up,.5),W=[-1.02,1.34,.03];return monta({una:{L:1},pel:pel,up:up,fro:[0,0,1],W:{R:W,L:V.sum(hom,[.26,-.50,.04])},codo:function(s,sg){return [0,s==='R'?-.03:0,-.06];},pier:function(s,sg,H){var p=[sg*.07,.07,0],d=V.uni(V.res(p,H));return [V.mas(H,d,.43),V.mas(H,d,.849),V.sum(V.mas(H,d,.849),V.por([sg*.1,-.2,.97],.15))];}},'ela',[['suelo',-3,3],['anilla',2.5]],'n',.2);},
 /* giro completo en el aire durante la flexión */
 fxg:function(t){var V=K.V,v=t<.34?0:t>.74?1:(t-.34)/.4,b=t<.34?M.sin(t/.34*M.PI):t>.74?.35*M.sin((t-.74)/.26*M.PI):0,al=.36*M.sin(v*M.PI),a=v*2*M.PI,A=[0,.13+al*.9,-1.33],hom=[0,.594-.35*b+al,0],up=V.uni(V.res(hom,A)),pel=V.mas(hom,up,-.5),fro=V.gira([0,-1,0],up,a),iz=V.cru(up,V.uni(V.mas(fro,up,-V.esc(fro,up)))),en=M.sin(v*M.PI),f0=V.uni(V.mas(fro,up,-V.esc(fro,up)));
   function w(s,sg){return V.mez([sg*.26,.045,.02],V.sum(hom,V.sum(V.por(f0,.24),V.por(iz,sg*.05))),M.min(1,en*1.6));}var P=monta({pel:pel,up:up,fro:fro,cup:V.sum(up,V.por(f0,-.15)),W:{L:w('L',1),R:w('R',-1)},d:function(s,sg){return en>.25?V.uni(V.sum(V.por(iz,-sg*.6),V.por(up,.5))):[sg*.2,0,1];},codo:function(s,sg){return V.sum(V.por(iz,sg*.18),V.sum(V.por(f0,.02),V.por(up,-.25)));},pier:rectas(V.por(up,-1),.03)},'fx',[['suelo',-3,3]],'s',.27);if(en>.25){P.ag='x';manos(P,P.brz,'x',P.izq,P.fro,P.up);}return P;},
 /* saltamontes: abajo, una pierna cruza por debajo y sale al otro lado */
 gra:function(t){var V=K.V,L=F.H.L,P=pose('fx','',t),s='R',H=P.hipR,a=V.mez(P.anR,[.52,.10,-.62],t);var k=V.mez(P.knR,[.16,.16,-.50],t);P.anR=a;if(V.lar(V.res(a,H))>.848)P.anR=V.mas(H,V.uni(V.res(a,H)),.848);P.knR=dobla(H,P.anR,L.mu,L.es,k,[0,-1,0],0);P.toeR=V.mas(P.anR,V.uni(V.mez([0,-.97,.22],[.8,0,.5],t)),.15);return P;},
 fxarr:function(t,o){var x=o.tip?.27*M.cos(t*M.PI):t*.27,h=o.una?.56-.34*t:o.tip?.23:.56-.33*t,w=o.una?.1:.5;if(o.una)x=.02;
   if(o.una)return prona(.03,.56-.33*t,{L:[.06,h+.13,-.40],R:[-.06,.045,.02]},{L:1});if(o.anl)return enAnillas(prona(-x,h+.10,{L:[w,.15,.04],R:[-w,.15,.04]}));return prona(-x,h,{L:[w,.045,.04],R:[-w,.045,.04]});},
 /* giro completo en la barra: el cuerpo da la vuelta de verdad con las manos sueltas */
 gir:function(t,o){var V=K.V,Y=o.mu?1.75:2.15,kl=F.H.clave,k=o.mu?kl([[0,.5,0,0],[.12,.53,0,0],[.34,-.12,0,0],[.44,-.5,1,40],[.56,-.62,1,300],[.66,-.53,0,360],[.84,-.52,0,360],[1,.5,0,360]],t):kl([[0,.515,0,0],[.14,.53,0,0],[.34,.16,0,0],[.44,.03,1,.18*(o.v||360)],[.6,.08,1,.8*(o.v||360)],[.7,.26,0,o.v||360],[.84,.53,0,o.v||360],[1,.515,0,o.v||360]],t);
   var a=k[2]*R,fro=[M.sin(a),0,M.cos(a)],izq=[M.cos(a),0,-M.sin(a)],sy=Y-k[0],zz=-.10*(1-M.abs(k[0])/.55),pel=V.mas([0,sy-F.H.L.to,0],[0,0,1],o.mu&&k[0]<0?.05:-.12+zz*0),gr=k[1],arr=o.mu&&k[0]<-.2,W={};
   ['L','R'].forEach(function(s){var sg=s==='L'?1:-1,dr=k[2]>=180&&(o.v||360)%360!==0?-1:1,b=[sg*dr*.27,Y+(arr?.112:-.053),0],c=V.sum(V.mas([pel[0],sy-.16,pel[2]],izq,sg*.13),V.por(fro,.22));W[s]=V.mez(b,c,gr);});
   return monta({pel:pel,up:[0,1,0],fro:fro,W:W,d:function(s,sg){return gr>.5?V.uni([-izq[0]*sg*.5+fro[0]*.3,.8,-izq[2]*sg*.5+fro[2]*.3]):[0,arr?-.35:1,arr?.9:0];},codo:function(s,sg,iz,fr){return V.sum(V.por(iz,sg*.3),V.sum(V.por(fr,-.25),[0,arr?.05:-.25,0]));},
     pier:function(s,sg,H){var d=V.uni([sg*.02-izq[0]*sg*.03,-1,0]),kn=V.mas(V.mas(H,d,.43),fro,.03),an=V.mas(V.mas(kn,[0,-1,0],.412),fro,-.07-.05*gr);return [kn,an,V.sum(an,V.por(V.uni(V.sum(V.por(fro,.55),[0,-.84,0])),.15))];}},'gir',F.MOV.gir.m(o.mu?'mu':''),gr>.5?'x':'b',.27);},
 aper:function(t,o){var w=.2+.42*t,h=.58-.32*t,H=o.alt?.55:.13;if(o.anl)return enAnillas(prona(0,h+H-.03,{L:[w,H,.02],R:[-w,H,.02]}));return prona(0,h,{L:[w,.045,.02],R:[-w,.045,.02]});}
};
/* De pie, relajado, para el mapa del cuerpo. res = respiración (-1 a 1) */
function parado(res){
  var y=(res||0)*.0035;return monta({pel:[0,.932,0],up:[0,1,0],fro:[0,0,1],W:{L:[.335,.90+y,.035],R:[-.335,.90+y,.035]},d:function(s,sg){return K.V.uni([sg*.08,-1,.10]);},codo:function(s,sg){return [sg*.10,0,-.16];},
    pier:function(s,sg){return [[sg*.118,.502,.022],[sg*.142,.078,-.012],[sg*.182,.032,.128]];}},'parado',[['suelo',-3,3]],'x',.3);
}
var API={funde:funde,suav:suav,CUER:CUER,alcanza:alcanza,monta:monta,parado:parado,puno:puno,usa:usa,pose:pose,deQ:deQ,D:D,PROPIA:PROPIA,op:op,dobla:dobla,manos:manos,SH:SH,HI:HI};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else{raiz.KPPose=API;usa(raiz.KPFigura,raiz.KP3D,raiz.KPFisica);}
})(typeof window!=='undefined'?window:this);
