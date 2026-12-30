/* Kinetic Pro · figuras animadas.
   Un esqueleto de 14 huesos calculado con trigonometría: cada movimiento es una función de t (0 = inicio, 1 = final)
   que coloca manos, pies y tronco; codos y rodillas salen solos. Se dibuja en SVG, sin imágenes ni vídeos. */
(function(raiz){
'use strict';
var R=Math.PI/180,L={cu:.09,ca:.1,to:.5,br:.28,an:.27,ma:.07,mu:.43,es:.42,pi:.15};
function P(p,a,l){return [p[0]+l*Math.cos(a*R),p[1]+l*Math.sin(a*R)];}
function mz(a,b,t){return a+(b-a)*t;}
function mp(a,b,t){return [mz(a[0],b[0],t),mz(a[1],b[1],t)];}
function dist(a,b){return Math.hypot(b[0]-a[0],b[1]-a[1]);}
function angd(a,b){return Math.atan2(b[1]-a[1],b[0]-a[0])/R;}
/* Punto intermedio (codo o rodilla) entre a y b; s=1/-1 elige hacia qué lado dobla */
function ik(a,b,l1,l2,s){var d=Math.max(1e-4,dist(a,b));d=Math.min(d,(l1+l2)*.9995);d=Math.max(d,Math.abs(l1-l2)*1.001+1e-4);
  var c=(l1*l1+d*d-l2*l2)/(2*l1*d),q=Math.acos(Math.max(-1,Math.min(1,c)))/R;return P(a,angd(a,b)+s*q,l1);}
/* Fotogramas clave: [[t,valores...],...] con suavizado */
function clave(K,t){var i=0;while(i<K.length-2&&t>K[i+1][0])i++;var a=K[i],b=K[i+1],u=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0]||1)));u=u*u*(3-2*u);
  return a.slice(1).map(function(v,k){var w=b[k+1];return Array.isArray(v)?v.map(function(z,j){return mz(z,w[j],u);}):mz(v,w,u);});}

/* ---------- De la descripción a los puntos ---------- */
function brazo(h,a){ /* [ángulo brazo, ángulo antebrazo] o {m:[x,y],s} */
  var c,m,g;if(a.m){c=ik(h,a.m,L.br,L.an,a.s||1);m=a.m;if(dist(c,m)>L.an*1.02)m=P(c,angd(c,m),L.an);}else{c=P(h,a[0],L.br);m=P(c,a[1],L.an);}
  g=a.g!=null?a.g:a[2]!=null?a[2]:angd(c,m);return {c:c,m:m,d:P(m,g,L.ma)};}
function pierna(c,a){var r,t,g;if(a.p){r=ik(c,a.p,L.mu,L.es,a.s||1);t=a.p;if(dist(r,t)>L.es*1.02)t=P(r,angd(r,t),L.es);}else{r=P(c,a[0],L.mu);t=P(r,a[1],L.es);}
  g=a.g!=null?a.g:a[2]!=null?a[2]:angd(r,t)+90;return {r:r,t:t,p:P(t,g,L.pi)};}
function arma(o){
  var q={fr:o.fr||1,vista:o.w?1:0},c,h;
  if(o.hom&&!o.cad){h=o.hom;c=P(h,o.t+180,L.to);}else{c=o.cad||[0,0];h=o.hom||P(c,o.t,L.to);}
  var t=angd(c,h),ca=o.c==null?t:o.c;q.cad=c;q.hom=h;q.t=t;q.cue=P(h,ca,L.cu);q.cab=P(q.cue,ca,L.ca);
  if(o.w){ /* de frente: dos hombros y dos caderas */
    var a=o.ah==null?.185:o.ah,k=.095*a/.185;if(o.ah!=null&&o.kh==null)k=.095;q.h2=[P(h,t+90,a),P(h,t-90,a)];q.c2=[P(c,t+90,k),P(c,t-90,k)];
    q.n=brazo(q.h2[1],o.n);q.f=brazo(q.h2[0],o.f||o.n);q.p=pierna(q.c2[1],o.p);q.q=pierna(q.c2[0],o.q||o.p);
  }else{var hb=q.hb=o.hb||h;q.n=brazo(hb,o.n);q.f=brazo(hb,o.f||o.n);q.p=pierna(c,o.p);q.q=pierna(c,o.q||o.p);}
  q.k=o.k;return q;
}
/* Cuerpo colgado o apoyado: el hombro sale de las manos */
function dManos(m,an,br){var c=P(m,an,L.an);return P(c,br,L.br);}

/* ---------- Dibujo ---------- */
function N(v){return Math.round(v*1000)/10;}
function XY(p){return N(p[0])+' '+N(-p[1]);}
/* Cápsula con dos grosores distintos (muslo, brazo...) */
function cap(a,b,r1,r2){
  var d=dist(a,b);if(d<=Math.abs(r1-r2)+1e-4){var g=r1>r2?a:b,r=Math.max(r1,r2);return 'M'+XY([g[0]-r,g[1]])+'a'+N(r)+' '+N(r)+' 0 1 0 '+N(2*r)+' 0a'+N(r)+' '+N(r)+' 0 1 0 '+N(-2*r)+' 0z';}
  var t=angd(a,b),k=Math.acos((r1-r2)/d)/R,p1=P(a,t+k,r1),p2=P(b,t+k,r2),p3=P(b,t-k,r2),p4=P(a,t-k,r1);
  return 'M'+XY(p1)+'L'+XY(p2)+'A'+N(r2)+' '+N(r2)+' 0 '+(k>90?1:0)+' 1 '+XY(p3)+'L'+XY(p4)+'A'+N(r1)+' '+N(r1)+' 0 '+(k<90?1:0)+' 1 '+XY(p1)+'z';
}
function poli(v){return 'M'+v.map(XY).join('L')+'z';}
function lado(a,b,u,off){var t=angd(a,b);return P(mp(a,b,u),t-90,off);} /* punto a lo largo de a-b desplazado hacia un lado */
function trozo(a,b,u,v,off,r1,r2){return cap(lado(a,b,u,off),lado(a,b,v,off),r1,r2);}

/* Partes del cuerpo: [clave, función que da el trazo]. Orden de pintado: de atrás a delante */
function trazos(q){
  var o={};
  function br(b,h){return cap(h,b.c,.052,.041)+cap(b.c,b.m,.04,.026)+cap(b.m,b.d,.027,.022);}
  function pi(p,c){return cap(c,p.r,.082,.056)+cap(p.r,p.t,.054,.033)+cap(p.t,p.p,.032,.022);}
  if(q.vista){
    o.lejos='';o.tronco=cap(q.h2[0],q.h2[1],.07,.07)+poli([P(q.h2[0],q.t+90,.03),P(q.h2[1],q.t-90,.03),P(mp(q.c2[1],q.h2[1],.3),q.t-90,.055),P(q.c2[1],q.t-90,.05),P(q.c2[0],q.t+90,.05),P(mp(q.c2[0],q.h2[0],.3),q.t+90,.055)])+cap(q.c2[0],q.c2[1],.085,.085)+cap(q.hom,q.cue,.05,.045);
    o.cabeza=cap(P(q.cab,q.t,-.025),P(q.cab,q.t,.03),.078,.088);
    o.cerca=br(q.n,q.h2[1])+br(q.f,q.h2[0])+pi(q.p,q.c2[1])+pi(q.q,q.c2[0]);
  }else{
    o.lejos=br(q.f,q.hb||q.hom)+pi(q.q,q.cad);
    var pe=lado(q.cad,q.hom,.72,q.fr*.028),ab=lado(q.cad,q.hom,.3,q.fr*.008);
    o.tronco=cap(q.cad,ab,.088,.082)+cap(ab,pe,.082,.106)+cap(pe,q.hom,.106,.072)+cap(q.hom,q.cue,.05,.044);
    var c1=P(q.cab,angd(q.hom,q.cab),-.02),c2=P(q.cab,angd(q.hom,q.cab),.035);o.cabeza=cap(c1,c2,.076,.09)+cap(P(q.cab,angd(q.hom,q.cab)-90*q.fr,.045),P(q.cab,angd(q.hom,q.cab)-90*q.fr,.062),.045,.03);
    o.pierna=pi(q.p,q.cad);o.brazo=br(q.n,q.hb||q.hom);
  }
  return o;
}
/* Músculos que se encienden. En la vista de lado, fr dice hacia dónde mira el pecho */
function musc(q,k){
  var f=q.fr,d='';
  function mb(b,h,u,v,s,r1,r2){return trozo(h,b.c,u,v,s,r1,r2);}
  if(q.vista){
    var A=[[q.n,q.h2[1],q.p,q.c2[1],1],[q.f,q.h2[0],q.q,q.c2[0],-1]];
    A.forEach(function(x){var b=x[0],h=x[1],p=x[2],c=x[3],s=x[4];
      if(k==='hom')d+=cap(h,P(h,angd(h,b.c),.05),.05,.042);
      if(k==='tri'||k==='bic')d+=trozo(h,b.c,.3,.85,0,.03,.026);
      if(k==='ant')d+=trozo(b.c,b.m,.08,.5,0,.03,.022);
      if(k==='pec')d+=cap(mp(q.hom,h,.42),mp(P(q.hom,q.t,-.09),P(h,q.t,-.09),.5),.055,.05);
      if(k==='dor')d+=cap(P(mp(q.hom,h,.75),q.t,-.1),P(mp(q.cad,c,.7),q.t,.17),.05,.03);
      if(k==='obl')d+=cap(P(mp(q.cad,c,1.05),q.t,.05),P(mp(q.cad,c,1.15),q.t,.2),.028,.03);
      if(k==='cua')d+=trozo(c,p.r,.15,.85,0,.052,.036);
      if(k==='glu')d+=cap(c,P(c,q.t,-.03),.07,.07);
      if(k==='isq')d+=trozo(c,p.r,.3,.85,0,.044,.034);
      if(k==='adu')d+=trozo(c,p.r,.1,.6,-s*.03,.036,.026);
      if(k==='gem')d+=trozo(p.r,p.t,.1,.5,0,.04,.03);});
    if(k==='abd')d+=cap(P(q.cad,q.t,.07),P(q.hom,q.t,-.17),.05,.055);
    if(k==='tra')d+=cap(P(q.hom,q.t,-.05),P(q.hom,q.t,.03),.06,.04);
    if(k==='lum')d+=cap(P(q.cad,q.t,.03),P(q.cad,q.t,.15),.05,.045);
    return d;
  }
  var h=q.hom,c=q.cad,n=q.n,p=q.p;
  /* el lado «de delante» del brazo es el del bíceps: depende de hacia dónde dobla el codo */
  var bi=Math.sin((angd(n.c,n.m)-angd(h,n.c))*R)>=0?-1:1;if(Math.abs(Math.sin((angd(n.c,n.m)-angd(h,n.c))*R))<.06)bi=f*(Math.cos((angd(h,n.c)-q.t)*R)>0?-1:-1);
  var ro=Math.sin((angd(p.r,p.t)-angd(c,p.r))*R)>=0?1:-1;if(Math.abs(Math.sin((angd(p.r,p.t)-angd(c,p.r))*R))<.06)ro=f*-1;
  if(k==='hom')d=cap(h,P(h,angd(h,n.c),.055),.058,.046);
  if(k==='tri')d=trozo(h,n.c,.22,.88,-bi*.02,.03,.024);
  if(k==='bic')d=trozo(h,n.c,.3,.88,bi*.02,.03,.025);
  if(k==='ant')d=trozo(n.c,n.m,.06,.55,0,.032,.022);
  if(k==='pec')d=trozo(c,h,.62,.88,f*.07,.05,.045);
  if(k==='dor')d=trozo(c,h,.42,.82,-f*.055,.036,.048);
  if(k==='tra')d=trozo(c,h,.82,1.04,-f*.035,.04,.036);
  if(k==='lum')d=trozo(c,h,.08,.36,-f*.05,.034,.03);
  if(k==='abd')d=trozo(c,h,.12,.56,f*.055,.034,.04);
  if(k==='obl')d=trozo(c,h,.18,.5,f*.005,.034,.036);
  if(k==='glu')d=cap(lado(c,h,.03,-f*.035),lado(c,h,-.1,-f*.035),.06,.055);
  if(k==='cua')d=trozo(c,p.r,.12,.88,ro*.03,.044,.032);
  if(k==='isq')d=trozo(c,p.r,.22,.88,-ro*.03,.04,.03);
  if(k==='adu')d=trozo(c,p.r,.1,.55,0,.04,.034);
  if(k==='gem')d=trozo(p.r,p.t,.06,.55,-ro*.018,.034,.024);
  if(k==='tib')d=trozo(p.r,p.t,.1,.65,ro*.016,.024,.018);
  return d;
}
/* Material: lista de piezas que no se mueven (o que siguen a las manos) */
function mat(e,q){
  var t=e[0],s='';function ln(a,b,w,cl){return '<line x1="'+N(a[0])+'" y1="'+N(-a[1])+'" x2="'+N(b[0])+'" y2="'+N(-b[1])+'" stroke-width="'+w+'"'+(cl?' class="'+cl+'"':'')+'/>';}
  if(t==='suelo')s=ln([e[1],-.012],[e[2],-.012],2.4);
  if(t==='barra')s='<circle cx="'+N(e[1])+'" cy="'+N(-e[2])+'" r="3.2" class="fx-hierro"/>';
  if(t==='barraf')s=ln([e[1],e[3]],[e[2],e[3]],5)+ln([e[1],e[3]],[e[1],e[4]||0],4)+ln([e[2],e[3]],[e[2],e[4]||0],4);
  if(t==='paral')s=ln([e[1],e[3]],[e[2],e[3]],5)+ln([e[1]+.08,e[3]],[e[1]+.08,0],4)+ln([e[2]-.08,e[3]],[e[2]-.08,0],4);
  if(t==='pared')s=ln([e[1],0],[e[1],e[2]],4);
  if(t==='caja')s='<rect x="'+N(e[1])+'" y="'+N(-e[3])+'" width="'+N(e[2]-e[1])+'" height="'+N(e[3])+'" rx="3" class="fx-caja"/>';
  if(t==='anilla'){var m=q.n.m,y=e[1];s=ln([m[0]+(e[2]||0),y],[m[0],m[1]+.055],1.6)+'<circle cx="'+N(m[0])+'" cy="'+N(-m[1])+'" r="5.2" class="fx-aro"/>';if(q.vista||e[3]){m=q.f.m;s+=ln([m[0]-(e[2]||0),y],[m[0],m[1]+.055],1.6)+'<circle cx="'+N(m[0])+'" cy="'+N(-m[1])+'" r="5.2" class="fx-aro"/>';}}
  if(t==='aropie'){var z=q.p.t;s=ln([z[0],e[1]],[z[0],z[1]+.03],1.6)+'<circle cx="'+N(z[0])+'" cy="'+N(-z[1])+'" r="4.6" class="fx-aro"/>';}
  if(t==='rueda'){var w=q.n.m;s='<circle cx="'+N(w[0])+'" cy="'+N(-w[1]+.02)+'" r="8" class="fx-aro"/>';}
  if(t==='cuerda')s=ln([e[1],e[2]],[e[1],0],3.6);
  if(t==='pesa'){var g=e[1]==='f'?q.f.d:q.n.d,a=e[2]!=null?e[2]:-90,b=P(g,a,.1);s='<circle cx="'+N(b[0])+'" cy="'+N(-b[1])+'" r="8" class="fx-pesa"/>'+ln(g,P(g,a,.04),4);}
  if(t==='disco'){var di=q.n.d;s='<circle cx="'+N(di[0])+'" cy="'+N(-di[1])+'" r="20" class="fx-disco"/><circle cx="'+N(di[0])+'" cy="'+N(-di[1])+'" r="4" class="fx-hierro"/>';}
  if(t==='lastre'){var ci=[q.cad[0]+(q.vista?0:.075),q.cad[1]+.02],pl=P(ci,-90,.36);s=ln(ci,pl,1.8)+'<circle cx="'+N(pl[0])+'" cy="'+N(-pl[1])+'" r="12" class="fx-disco"/><circle cx="'+N(pl[0])+'" cy="'+N(-pl[1])+'" r="2.6" class="fx-hierro"/>';} /* disco colgado del cinturón */
  if(t==='pelota')s='<circle cx="'+N(e[1])+'" cy="'+N(-e[2])+'" r="11.5" class="fx-caja"/>';
  if(t==='esterilla')s='<rect x="'+N(e[1])+'" y="'+N(-e[4])+'" width="'+N(e[2]-e[1])+'" height="'+N(e[4]-e[3])+'" rx="5" class="fx-caja"/>';
  if(t==='poste')s=ln([e[1],0],[e[1],e[2]],4);
  if(t==='palo')s=ln(q.n.d,P(q.n.d,40,.05),5)+ln(q.n.d,P(q.n.d,220,.05),5);
  return s;
}

/* ---------- API ---------- */
var MOV={},CACHE={};
function define(id,d){MOV[id]=d;}
function ciclo(d,ms){ /* devuelve t para un instante; baja y sube con pausas naturales */
  var T=d.T||2600,u=(ms%T)/T;if(d.lin)return u;if(d.iso)return .5-.5*Math.cos(u*2*Math.PI);
  var b=d.r||[.38,.08,.38,.16];if(u<b[0]){u/=b[0];return u*u*(3-2*u);}u-=b[0];if(u<b[1])return 1;u-=b[1];if(u<b[2]){u=1-u/b[2];return u*u*(3-2*u);}return 0;
}
function caja(id,par){ /* encuadre fijo que contiene todo el movimiento */
  var k=id+'|'+par;if(CACHE[k])return CACHE[k];var d=MOV[id],x0=9,x1=-9,y0=9,y1=-9;
  function m(p,r){if(p[0]-r<x0)x0=p[0]-r;if(p[0]+r>x1)x1=p[0]+r;if(p[1]-r<y0)y0=p[1]-r;if(p[1]+r>y1)y1=p[1]+r;}
  for(var i=0;i<=12;i++){var q=arma(d.f(i/12,par));m(q.cab,.13);m(q.cad,.12);[q.n,q.f].forEach(function(b){m(b.c,.05);m(b.d,.05);});[q.p,q.q].forEach(function(b){m(b.r,.07);m(b.p,.05);m(b.t,.05);});}
  (typeof d.m==='function'?d.m(par):d.m||[]).forEach(function(e){if(e[0]==='suelo')y0=Math.min(y0,-.05);if(e[0]==='barra')m([e[1],e[2]],.08);if(e[0]==='barraf'||e[0]==='paral')m([x0,e[3]],.06);if(e[0]==='caja')m([Math.max(x0,e[1]),e[3]],.02);if(e[0]==='esterilla'){m([e[1],e[3]],.03);m([e[2],e[4]],.03);}});
  return CACHE[k]={x0:x0-.04,x1:x1+.04,y0:y0-.03,y1:y1+.04};
}
var DEL={pesa:1,barra:1,lastre:1}; /* lo que va por delante del cuerpo */
function capas(id,par,t){
  var d=MOV[id],q=arma(d.f(t,par)),o=trazos(q),s='';
  var M=(typeof d.m==='function'?d.m(par):d.m||[]);
  s+='<g class="fx-mat">'+M.map(function(e){return DEL[e[0]]?'':mat(e,q);}).join('')+'</g>';
  if(o.lejos)s+='<path class="fx-lejos" d="'+o.lejos+'"/>';
  s+='<path class="fx-cuerpo" d="'+o.tronco+o.cabeza+'"/>';
  var A=(typeof d.a==='function'?d.a(par):d.a)||[],B=(typeof d.b==='function'?d.b(par):d.b)||[],tr={pec:1,dor:1,tra:1,lum:1,abd:1,obl:1},pt='',st='';
  function pinta(l,c){return l.map(function(k){return musc(q,k);}).join('')&&'<path class="'+c+'" d="'+l.map(function(k){return musc(q,k);}).join('')+'"/>'||'';}
  if(q.vista){s+='<path class="fx-cuerpo" d="'+o.cerca+'"/>'+pinta(B,'fx-m2')+pinta(A,'fx-m1');}
  else{
    s+=pinta(B.filter(function(k){return tr[k];}),'fx-m2')+pinta(A.filter(function(k){return tr[k];}),'fx-m1');
    s+='<path class="fx-borde" d="'+o.pierna+'"/><path class="fx-cuerpo" d="'+o.pierna+'"/>'+pinta(B.filter(function(k){return /glu|cua|isq|adu|gem|tib/.test(k);}),'fx-m2')+pinta(A.filter(function(k){return /glu|cua|isq|adu|gem|tib/.test(k);}),'fx-m1');
    s+='<path class="fx-borde" d="'+o.brazo+'"/><path class="fx-cuerpo" d="'+o.brazo+'"/>'+pinta(B.filter(function(k){return /hom|tri|bic|ant/.test(k);}),'fx-m2')+pinta(A.filter(function(k){return /hom|tri|bic|ant/.test(k);}),'fx-m1');
  }
  s+=M.map(function(e){return DEL[e[0]]?'<g class="fx-mat">'+mat(e,q)+'</g>':'';}).join('');
  return s;
}
function parte(c){var i=c.indexOf(':');return i<0?[c,'']:[c.slice(0,i),c.slice(i+1)];}
function existe(c){return !!c&&!!MOV[parte(c)[0]];}
function vb(c,asp){var x=parte(c),b=caja(x[0],x[1]),w=b.x1-b.x0,h=b.y1-b.y0,mx=.0;
  if(asp){if(w/h<asp){var e=h*asp-w;b={x0:b.x0-e/2,x1:b.x1+e/2,y0:b.y0,y1:b.y1};}else{var g=w/asp-h;b={x0:b.x0,x1:b.x1,y0:b.y0-g*.25,y1:b.y1+g*.75};}}
  return N(b.x0)+' '+N(-b.y1)+' '+N(b.x1-b.x0)+' '+N(b.y1-b.y0);}
/* Imagen fija para las listas */
function mini(c,t){if(!existe(c))return '';var x=parte(c),d=MOV[x[0]];return '<svg class="fx fx-mini" viewBox="'+vb(c,1)+'" aria-hidden="true">'+capas(x[0],x[1],t==null?(d.v==null?.85:d.v):t)+'</svg>';}
function html(c,asp){if(!existe(c))return '';var x=parte(c);return '<svg class="fx" data-fx="'+c+'" viewBox="'+vb(c,asp||1.5)+'" role="img" aria-label="Animación del movimiento">'+capas(x[0],x[1],0)+'</svg>';}
/* Bucle: anima solo las figuras que están a la vista */
var vivas=[],raf=0,quieto=false;
try{quieto=raiz.matchMedia&&raiz.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){}
function anima(cont){
  if(typeof document==='undefined')return;
  (cont||document).querySelectorAll('svg[data-fx]').forEach(function(s){if(s._fx)return;s._fx=1;var x=parte(s.getAttribute('data-fx'));if(quieto){s.innerHTML=capas(x[0],x[1],.9);return;}vivas.push({s:s,id:x[0],par:x[1],t0:performance.now()});});
  if(vivas.length&&!raf)raf=requestAnimationFrame(paso);
}
var ult=0;
function paso(ts){
  raf=0;if(ts-ult>30){ult=ts;
    vivas=vivas.filter(function(v){return v.s.isConnected;});
    vivas.forEach(function(v){var b=v.s.getBoundingClientRect();if(b.bottom<0||b.top>innerHeight)return;v.s.innerHTML=capas(v.id,v.par,ciclo(MOV[v.id],ts-v.t0));});}
  if(vivas.length)raf=requestAnimationFrame(paso);
}
var API={define:define,MOV:MOV,arma:arma,ciclo:ciclo,html:html,mini:mini,anima:anima,existe:existe,capas:capas,vb:vb,parte:parte,H:{P:P,ik:ik,mz:mz,mp:mp,clave:clave,L:L,dManos:dManos,angd:angd,dist:dist}};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else raiz.KPFigura=API;
})(typeof window!=='undefined'?window:this);
