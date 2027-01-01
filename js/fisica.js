/* Kinetic Pro 4 · física de cada postura.
   Masas y centros de cada parte del cuerpo de De Leva (1996). Estática: cuánto peso lleva cada apoyo y cuántos newton·metro
   tiene que hacer cada articulación para que el cuerpo no se caiga. Con el peso, la altura y el lastre de quien entrena. */
(function(raiz){
'use strict';
var M=Math,K,G=9.81,ALT=1.78;
function usa(k){K=k;}
/* fracción de la masa y posición del centro desde el extremo de arriba; [hombre, mujer] */
var SG={cab:[.0694,.0668],tro:[.4346,.4257],br:[.0271,.0255],an:[.0162,.0138],ma:[.0061,.0056],mu:[.1416,.1478],es:[.0433,.0481],pi:[.0137,.0129]},
    CG={tro:[.4486,.4151],br:[.5772,.5754],an:[.4574,.4559],mu:[.4095,.3612],es:[.4459,.4416],pi:[.4415,.4014]};
function li(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];}
/* Trozos del cuerpo: [parte, masa (fracción), centro, lado] */
function trozos(P,sx){
  sx=sx||0;var V=K.V,l=[['cab',SG.cab[sx],V.mas(P.cab,P.cup,.055),''],['tro',SG.tro[sx],li(P.nb,P.pel,CG.tro[sx]),'']];
  ['L','R'].forEach(function(s){l.push(['br',SG.br[sx],li(P['sh'+s],P['el'+s],CG.br[sx]),s],['an',SG.an[sx],li(P['el'+s],P['wr'+s],CG.an[sx]),s],['ma',SG.ma[sx],V.mas(P['wr'+s],P['hd'+s],.07),s],
    ['mu',SG.mu[sx],li(P['hip'+s],P['kn'+s],CG.mu[sx]),s],['es',SG.es[sx],li(P['kn'+s],P['an'+s],CG.es[sx]),s],['pi',SG.pi[sx],li(P['an'+s],P['toe'+s],CG.pi[sx]),s]);});
  return l;
}
function centro(P,sx,las){var t=trozos(P,sx),m=0,c=[0,0,0];t.forEach(function(x){m+=x[1];for(var k=0;k<3;k++)c[k]+=x[1]*x[2][k];});if(las){var z=cinto(P);m+=las;for(var j=0;j<3;j++)c[j]+=las*z[j];}return [c[0]/m,c[1]/m,c[2]/m];}
function cinto(P){var V=K.V;return V.mas(li(P.hipL,P.hipR,.5),P.fro,.115);}
/* Dónde se apoya: manos en barra, suelo o anillas; codos; rodillas; pies; cadera; espalda */
function apoyos(P){
  var l=[],su=0,cj=P.mat.filter(function(e){return e[0]==='caja';}),hay=P.mat.some(function(e){return e[0]==='suelo'||e[0]==='esterilla';}),col=P.mat.some(function(e){return /^(barra|barraf|paral|anilla|cuerda|poste)$/.test(e[0]);}),V=K.V;
  function toca(p,h){if(hay&&p[1]<su+h)return true;return cj.some(function(c){var a=P.w?p[0]:p[2];return a>c[1]-.08&&a<c[2]+.08&&M.abs(p[1]-c[3])<h;});}
  ['L','R'].forEach(function(s){
    var una=P.brz&&P.brz[s]&&P.brz[s].una,pn=V.mas(P['wr'+s],P['hd'+s],.05);
    if(!una){if(P.ag&&P.ag!=='x'&&P.ag!=='a'&&P.ag!=='b2'&&!P.mat.some(function(e){return e[0]==='pesa'||e[0]==='disco';})&&(col||toca(P['wr'+s],.09)||P.ag==='p'||P.ag==='r'))l.push({q:'mano',s:s,p:pn});else if(toca(P['el'+s],.085)&&P['el'+s][1]<P['sh'+s][1]-.1)l.push({q:'codo',s:s,p:P['el'+s]});}
    if(toca(P['kn'+s],.115)&&P['kn'+s][1]<P['hip'+s][1]-.05)l.push({q:'rodilla',s:s,p:P['kn'+s]});
    else if(toca(P['toe'+s],.075)||toca(P['an'+s],.085))l.push({q:'pie',s:s,p:P['toe'+s][1]<P['an'+s][1]-.09?P['toe'+s]:li(P['an'+s],P['toe'+s],.45)});
  });
  if(toca(P.pel,.145))l.push({q:'cadera',s:'',p:[P.pel[0],P.pel[1]-.1,P.pel[2]]});
  var ho=li(P.shL,P.shR,.5);if(toca(ho,.15))l.push({q:'espalda',s:'',p:[ho[0],ho[1]-.09,ho[2]]});
  return l;
}
function bajo(P,ap,c){
  if(P.w||!ap.length||ap.some(function(a){return a.q!=='pie';}))return ap;var mn=9,mx=-9;ap.forEach(function(a){mn=M.min(mn,a.p[2]);mx=M.max(mx,a.p[2]);});if(mx-mn>.12)return ap;
  ap.forEach(function(a){var A=P['an'+a.s][2],T=P['toe'+a.s][2],lo=M.min(A,T)-.06,hi=M.max(A,T)+.04;if(P['toe'+a.s][1]<P['an'+a.s][1]-.10)return;a.p=[a.p[0],a.p[1],M.max(lo,M.min(hi,c[2]))];});return ap;
}
/* Reparto del peso entre los apoyos (kg en cada uno) para que no vuelque */
function reparte(P,ap,c,kg){
  if(!ap.length)return ap;var e=P.w?0:2,mn=1e9,mx=-1e9;ap.forEach(function(a){mn=M.min(mn,a.p[e]);mx=M.max(mx,a.p[e]);});
  if(mx-mn<.12){var n=ap.length,d=P.w?0:0,li_=ap.filter(function(a){return a.p[0]>.02;}),ld=ap.filter(function(a){return a.p[0]<-.02;});ap.forEach(function(a){a.kg=kg/n;});
    if(li_.length&&ld.length&&li_.length+ld.length===n){var xi=0,xd=0;li_.forEach(function(a){xi+=a.p[0]/li_.length;});ld.forEach(function(a){xd+=a.p[0]/ld.length;});var fi=M.max(0,M.min(1,(c[0]-xd)/(xi-xd)));li_.forEach(function(a){a.kg=kg*fi/li_.length;});ld.forEach(function(a){a.kg=kg*(1-fi)/ld.length;});}
    return ap;}
  var me=(mn+mx)/2,A=ap.filter(function(a){return a.p[e]<me;}),B=ap.filter(function(a){return a.p[e]>=me;}),za=0,zb=0;A.forEach(function(a){za+=a.p[e]/A.length;});B.forEach(function(a){zb+=a.p[e]/B.length;});
  var fb=M.max(0,M.min(1,(c[e]-za)/(zb-za)));A.forEach(function(a){a.kg=kg*(1-fb)/A.length;});B.forEach(function(a){a.kg=kg*fb/B.length;});return ap;
}
/* o = {kg, cm, las, sx}. Devuelve centro de masas, apoyos con sus kilos y el par de cada articulación en N·m */
function fuerzas(P,ap,c,tot){
  ap.forEach(function(a){a.F=[0,a.kg,0];});
  if(P.ag==='q'&&ap.length===2){var a=ap[0].p[1]>ap[1].p[1]?ap[0]:ap[1],b=a===ap[0]?ap[1]:ap[0],xm=(a.p[0]+b.p[0])/2,H=tot*(c[0]-xm)/(a.p[1]-b.p[1]);a.kg=b.kg=tot/2;a.F=[-H,tot/2,0];b.F=[H,tot/2,0];}
  return ap;
}
function calcula(P,o){
  o=o||{};var V=K.V,kg=o.kg||70,sx=o.sx||0,es=(o.cm||(sx?166:178))/100/ALT,las=o.las||0,fl=las/kg,T=trozos(P,sx),c=centro(P,sx,fl),tot=kg+las,ap=reparte(P,bajo(P,apoyos(P),c),c,tot),J={};fuerzas(P,ap,c,tot);
  function par(j,ls,ca){var t=[0,0,0];ls.forEach(function(x){var r=V.res(x[2],j);t=V.sum(t,V.cru(r,[0,-x[1]*kg*G,0]));});ca.forEach(function(a){t=V.sum(t,V.cru(V.res(a.p,j),V.por(a.F,G)));});return V.por(t,es);}
  ['L','R'].forEach(function(s){
    function d(n){return T.filter(function(x){return x[3]===s&&n.indexOf(x[0])>=0;});}function q(n){return ap.filter(function(a){return a.s===s&&n.indexOf(a.q)>=0;});}
    J['hombro'+s]=par(P['sh'+s],d(['br','an','ma']),q(['mano','codo']));J['codo'+s]=par(P['el'+s],d(['an','ma']),q(['mano']));J['muneca'+s]=par(P['wr'+s],d(['ma']),q(['mano']));
    J['cadera'+s]=par(P['hip'+s],d(['mu','es','pi']),q(['rodilla','pie']));J['rodilla'+s]=par(P['kn'+s],d(['es','pi']),q(['pie']));J['tobillo'+s]=par(P['an'+s],d(['pi']),q(['pie']));});
  /* zona lumbar: todo lo que queda de la cintura hacia las piernas */
  var cin=li(P.pel,P.nb,.18),aj=T.filter(function(x){return /^(mu|es|pi)$/.test(x[0]);});aj.push(['tro',SG.tro[sx]*.26,li(P.pel,P.nb,.02),'']);if(las)aj.push(['las',fl,cinto(P),'']);
  J.core=par(cin,aj,ap.filter(function(a){return /^(rodilla|pie|cadera)$/.test(a.q);}));
  var N={};for(var k in J)N[k]=V.lar(J[k]);return {c:c,ap:ap,v:J,n:N,kg:kg,tot:tot,es:es};
}
/* Lo que más pide: el par mayor de cada articulación, con los dos lados juntos */
function resumen(r){var o={};['hombro','codo','cadera','rodilla','tobillo'].forEach(function(j){o[j]=M.max(r.n[j+'L'],r.n[j+'R']);});o.core=r.n.core;return o;}
/* ---------- Cuánto se aguanta una postura ----------
   Cuanto más cerca de tu máximo, menos segundos. f = parte de tu fuerza que pide (1 = toda). Dos curvas publicadas y la más corta de las dos:
   la del hombro de Frey Law y Avin (Ergonomics, 2010; 194 estudios), que manda hasta el 80 %, y la de Rohmert (1960), que manda cerca del máximo.
   Por encima del 100 % quedan un par de segundos hasta que no sale. */
function aguanta(f){if(f<=.4)f=.4;return f>=1?M.max(0,6*(1.06-f)/.06):M.min(14.86*M.pow(f,-1.83),60*(-1.5+2.1/f-.6/(f*f)+.1/(f*f*f)));}
/* Al revés: si has aguantado s segundos, qué parte de tu fuerza era */
function parteDe(s){var a=.4,b=1.06,i,m;for(i=0;i<26;i++){m=(a+b)/2;if(aguanta(m)>s)a=m;else b=m;}return (a+b)/2;}
var API={usa:usa,centro:centro,trozos:trozos,apoyos:apoyos,calcula:calcula,resumen:resumen,cinto:cinto,aguanta:aguanta,parteDe:parteDe,G:G};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else{raiz.KPFisica=API;usa(raiz.KP3D);}
})(typeof window!=='undefined'?window:this);
