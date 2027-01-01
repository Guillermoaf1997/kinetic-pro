/* Kinetic Pro 4 · combos en 3D, el motor.
   Un combo es una lista de elementos en un aparato. Aquí se enlazan: por dónde pasa el cuerpo entre uno y otro, cuánto dura cada parte y cuánta
   fuerza pide cada instante. No sabe nada de la pantalla.
   Texto de un combo: aparato.elemento+valor.elemento+valor…  («b.mu.f45.k43.dm2») · es lo que se guarda y lo que viaja en el enlace */
(function(raiz){
'use strict';
var M=Math,K3,S3,X,F,V;
function usa(o){F=o.F;K3=o.K3;S3=o.S3;X=o.X;V=K3.V;}
/* y = altura del agarre · mat = lo que se dibuja */
var AP={
  b:{n:'Barra',y:2.3,mat:[['barra',0,2.3]]},
  a:{n:'Anillas',y:2.36,mat:[['suelo',-3,3],['anilla',3.5]]},
  p:{n:'Paralelas',y:1.1,mat:[['suelo',-3,3],['paral',-.85,.85,1.1]]},
  s:{n:'Suelo',y:null,mat:[['suelo',-3,3]]}
};
/* Estados: c colgado · f horizontal boca arriba · i invertido colgado · k horizontal boca abajo, colgado · a apoyado con brazos rectos ·
   l en L · p plancha con los pies en el suelo · h plancha sin pies · v pino · x cruz.
   [nombre, código 3D, tipo (n repeticiones, s segundos, u una vez), empieza, acaba, valor de salida, dificultad, grupo] */
var EL={
 b:{dm:['Dominadas','dm:','n','c','c',3,5.5,'Tirón'],dx:['Dominada explosiva','dm:exp','n','c','c',1,8,'Tirón'],mu:['Muscle-up','mu:','u','c','a',1,8,'Tirón'],po:['Pullover','pul:','u','c','a',1,6,'Tirón'],fb:['Fondos en barra','fd:bar','n','a','a',3,7,'Empuje'],
  tb:['Pies a la barra','cg:ttb','n','c','c',2,6,'Core'],lc:['L colgado','cg:rec','s','c','c',4,4,'Core'],lm:['Limpiaparabrisas','lim:','n','c','c',2,6.5,'Core'],iv:['Invertido','inv:','s','i','i',3,4,'Core'],sc:['Skin the cat','stc:','u','c','c',1,5.5,'Core'],
  f1:['Front lever recogido','fl:tuck','s','f','f',5,5,'Front lever'],f2:['Front lever recogido avanzado','fl:adv','s','f','f',5,6.5,'Front lever'],f3:['Front lever con piernas abiertas','fl:str','s','f','f',4,7.5,'Front lever'],f4:['Front lever','fl:','s','f','f',3,9,'Front lever'],fs:['Elevaciones a front lever','fl:sub','n','c','c',2,9,'Front lever'],ft:['Remos en front lever recogido','fl:rem,tuck','n','f','f',3,7,'Front lever'],fr:['Dominadas en front lever','fl:rem','n','f','f',2,9.8,'Front lever'],
  k1:['Back lever recogido','bl:tuck','s','k','k',5,4.5,'Back lever'],k2:['Back lever recogido avanzado','bl:adv','s','k','k',5,6,'Back lever'],k3:['Back lever con piernas abiertas','bl:str','s','k','k',4,7,'Back lever'],k4:['Back lever','bl:','s','k','k',3,8,'Back lever'],
  ba:['Balanceo','bal:','n','c','c',2,2,'Freestyle'],g3:['Giro de 360','gir:','u','c','c',1,7,'Freestyle'],g7:['Giro de 720','gir:v720','u','c','c',1,9.8,'Freestyle']},
 a:{dm:['Dominadas','dm:anl','n','c','c',3,6,'Tirón'],mu:['Muscle-up','mu:anl','u','c','a',1,8,'Tirón'],fd:['Fondos','fd:anl','n','a','a',3,7,'Empuje'],hp:['Flexiones de pino','hs:anl,lib','n','v','v',1,9.3,'Empuje'],
  ls:['L-sit','ls:anl','s','l','l',4,6.5,'Core'],lt:['L-sit recogido','ls:anl,tuck','s','l','l',5,5,'Core'],sc:['Skin the cat','stc:anl','u','c','c',1,6,'Core'],iv:['Invertido','inv:anl','s','i','i',3,4,'Core'],
  f1:['Front lever recogido','fl:tuck,anl','s','f','f',5,5,'Front lever'],f2:['Front lever recogido avanzado','fl:adv,anl','s','f','f',5,6.5,'Front lever'],f3:['Front lever con piernas abiertas','fl:str,anl','s','f','f',4,7.5,'Front lever'],f4:['Front lever','fl:anl','s','f','f',3,8.5,'Front lever'],
  k1:['Back lever recogido','bl:tuck,anl','s','k','k',5,5,'Back lever'],k2:['Back lever recogido avanzado','bl:adv,anl','s','k','k',5,6.5,'Back lever'],k3:['Back lever con piernas abiertas','bl:str,anl','s','k','k',4,7.5,'Back lever'],k4:['Back lever','bl:anl','s','k','k',3,8.5,'Back lever'],
  q1:['Plancha recogida','pl:tuck,anl','s','h','h',4,7,'Plancha'],q3:['Plancha con piernas abiertas','pl:str,anl','s','h','h',3,9.3,'Plancha'],q4:['Plancha completa','pl:anl','s','h','h',3,9.8,'Plancha'],ml:['Maltesa','mal:anl','s','h','h',2,9.8,'Plancha'],
  hs:['Pino','hs:anl,lib,iso','s','v','v',4,9,'Equilibrio'],cz:['Cristo','cruz:','s','x','x',2,9.6,'Cristo']},
 p:{fd:['Fondos','fd:','n','a','a',3,6.5,'Empuje'],hp:['Flexiones de pino','hs:par','n','v','v',2,8.5,'Empuje'],pf:['Flexiones en plancha','pl:par,fle','n','h','h',1,9.8,'Plancha'],
  lt:['L-sit recogido','ls:par,tuck','s','l','l',5,4,'Core'],ls:['L-sit','ls:par','s','l','l',4,5.5,'Core'],vs:['V-sit','ls:par,v65','s','l','l',3,8.5,'Core'],
  q1:['Plancha recogida','pl:tuck,par','s','h','h',5,5,'Plancha'],q2:['Plancha recogida avanzada','pl:adv,par','s','h','h',4,7,'Plancha'],q3:['Plancha con piernas abiertas','pl:str,par','s','h','h',3,8.5,'Plancha'],q4:['Plancha completa','pl:par','s','h','h',3,9.5,'Plancha'],
  hs:['Pino','hs:par,iso,lib','s','v','v',5,6,'Equilibrio']},
 s:{fx:['Flexiones','fx:','n','p','p',5,4,'Empuje'],ln:['Plancha inclinada','lean:','s','p','p',5,4,'Empuje'],hp:['Flexiones de pino','hs:lib','n','v','v',2,8.5,'Empuje'],pf:['Flexiones en plancha','pl:fle','n','h','h',1,9.8,'Plancha'],
  lt:['L-sit recogido','ls:tuck','s','l','l',5,5,'Core'],ls:['L-sit','ls:','s','l','l',4,6,'Core'],
  cr:['Cuervo','crow:','s','h','h',4,3,'Equilibrio'],hs:['Pino','hs:iso,lib','s','v','v',5,6,'Equilibrio'],pr:['Press a pino','prs:','u','h','v',1,9,'Equilibrio'],
  q1:['Plancha recogida','pl:tuck','s','h','h',5,5,'Plancha'],q2:['Plancha recogida avanzada','pl:adv','s','h','h',4,7,'Plancha'],q3:['Plancha con piernas abiertas','pl:str','s','h','h',3,8.5,'Plancha'],q4:['Plancha completa','pl:','s','h','h',3,9.5,'Plancha']}
};
var TREP={dm:1.9,dx:1.7,fb:1.8,fd:1.8,tb:2.1,lm:2.4,fs:2.8,ft:1.8,fr:2.1,ba:1.9,hp:2.4,pf:2.3,fx:1.6},TUNA={mu:1.9,po:2.4,sc:4.2,g3:1.9,g7:2,pr:2.6},GIRO={c:0,f:90,i:180,k:270,a:0,l:0,x:0,p:73,h:90,v:180},COLGADO={c:1,f:1,i:1,k:1};

/* ---------- Texto ---------- */
function lee(t){ /* «b.mu.f45» → {ap:'b', el:[{k:'mu',v:1},{k:'f4',v:5}]} o null. Lo que no se reconoce se ignora */
  var l=String(t||'').toLowerCase().split('.'),ap=l.shift(),o={ap:ap,el:[]};if(!AP[ap])return null;
  l.slice(0,MAX).forEach(function(x){var k=x.slice(0,2),n=parseInt(x.slice(2),10),d=Object.prototype.hasOwnProperty.call(EL[ap],k)?EL[ap][k]:null;if(!d)return;o.el.push({k:k,v:tope(d,n>0?n:d[5])});});
  return o.el.length?o:null;
}
function tope(d,v){return d[2]==='u'?1:M.max(1,M.min(d[2]==='s'?30:20,v));}
function texto(o){return o.ap+'.'+o.el.map(function(e){return e.k+(EL[o.ap][e.k][2]==='u'?'':e.v);}).join('.');}
var MAX=16;
function dato(o,e){var d=EL[o.ap][e.k];return {n:d[0],c:d[1],t:d[2],d:d[6],g:d[7]};}
function valor(o,e){var t=EL[o.ap][e.k][2];return t==='u'?'':t==='s'?e.v+' s':'× '+e.v;}

/* ---------- Posturas ancladas al aparato ---------- */
var PTS=['elL','elR','wrL','wrR'],DIR=['up','fro','izq','cup','cfr','pup','cdir','hdL','hdR','hlL','hlR','hpL','hpR','ebL','ebR'];
function media(a,b){return [(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];}
function copia(P,f,g){var o={};for(var k in P)o[k]=P[k];S3.CUER.concat(PTS).forEach(function(k){o[k]=f(P[k]);});if(g){DIR.forEach(function(k){if(P[k])o[k]=g(P[k]);});o.brz={L:{una:P.brz.L.una,d:g(P.brz.L.d)},R:{una:P.brz.R.una,d:g(P.brz.R.d)}};}return o;}
var OFF={};
/* Lleva la figura de un ejercicio a este aparato: el agarre siempre en el mismo sitio. El back lever se gira para que las manos no se crucen */
function en(ap,cod,t,sx){
  var x=F.parte(cod),id=x[0],P=S3.pose(id,x[1],t,sx),A=AP[ap],k=ap+cod,d=OFF[k];
  if(!d){var P0=t===0?P:S3.pose(id,x[1],0,sx),g=media(S3.puno(P0,'L'),S3.puno(P0,'R'));d=[0,A.y==null?0:A.y-g[1],-g[2]];
    /* el pino de las paralelas sale del de suelo: al cerrar la mano la muñeca sube, y el cuerpo con ella, o los codos se doblarían */
    if(ap==='p'&&id==='hs')for(var it=0;it<3;it++){var Q=pon(copia(P0,function(p){return V.sum(p,d);}),ap);d=[0,media(Q.wrL,Q.wrR)[1]-media(P0.wrL,P0.wrR)[1],d[2]];}
    OFF[k]=d;}
  var da=id==='bl';P=copia(P,function(p){p=V.sum(p,d);return da?[-p[0],p[1],-p[2]]:p;},da?function(v){return [-v[0],v[1],-v[2]];}:null);
  return pon(P,ap,id==='gir');
}
/* Manos fijas en la barra o en las paralelas, a la misma anchura siempre */
function pon(P,ap,suelto){
  var A=AP[ap];P.mat=A.mat;P.fija=false;P.pa={};P.g=.25;P.barra=null;P.agS=P.agS||null;
  if(ap==='b'||ap==='p'){P.ag=ap==='p'?'l':P.ag==='l'||P.ag==='s'||P.ag==='n'?'b':P.ag;var z=ap==='p'?media(S3.puno(P,'L'),S3.puno(P,'R'))[2]:0,w=P.izq[0]<0?-1:1;P.barra={L:[.25,A.y,0],R:[-.25,A.y,0]};
    if(!suelto)for(var i=0;i<2;i++){['L','R'].forEach(function(s){S3.alcanza(P,s,[(s==='L'?.25:-.25)*w,A.y,z]);});S3.manos(P,P.brz,P.ag,P.izq,P.fro,P.up);}}
  return P;
}
function suave(u){u=M.max(0,M.min(1,u));return u*u*(3-2*u);}
function ciclo(u){return u<.42?suave(u/.42):u<.5?1:1-suave((u-.5)/.5);}
function quieto(cod){return F.MOV[F.parte(cod)[0]].iso||/^(ls|hs)/.test(cod)?.5:1;}

/* ---------- Enlaces ----------
   Del colgado al back lever se pasa por el invertido; encima de la barra se sube con un muscle-up; de la L a la plancha, recogiendo las piernas */
var CAT=[[90,0],[150,.3],[250,.55],[300,.8],[388,1]];
function gato(g){g+=90;for(var i=0;i<CAT.length-1;i++)if(g<=CAT[i+1][0])return CAT[i][1]+(CAT[i+1][1]-CAT[i][1])*(g-CAT[i][0])/(CAT[i+1][0]-CAT[i][0]);return 1;}
function cods(ap){var r=ap==='a'?',anl':'';return {stc:'stc:'+(r?'anl':''),mu:'mu:'+(r?'anl':''),lt:ap==='p'?'ls:par,tuck':ap==='a'?'ls:anl,tuck':'ls:tuck',pt:ap==='p'?'pl:tuck,par':ap==='a'?'pl:tuck,anl':'pl:tuck'};}
/* a y b = [código, t, estado]. Devuelve tramos {d, a, b} (mezcla) o {d, c, t0, t1} (recorre un movimiento) */
function enlace(ap,a,b){
  var l=[],c=cods(ap),A=a[2],B=b[2],ga=GIRO[A],gb=GIRO[B],ca=COLGADO[A],cb=COLGADO[B],ult=a;
  function mezcla(z,d){if(z[0]===ult[0]&&M.abs(z[1]-ult[1])<.02){ult=z;return;}l.push({d:d,a:ult,b:z});ult=z;}
  function corre(cod,t0,t1,d){l.push({d:d,c:cod,t0:t0,t1:t1});ult=[cod,t1];}
  if((ap==='b'||ap==='a')&&(ca||cb)){
    if(ca&&cb){var g=M.abs(ga-gb);if(g<=100)mezcla(b,.55+g/90*.55);else{var t0=gato(ga),t1=gato(gb);mezcla([c.stc,t0],.4);corre(c.stc,t0,t1,.6+g/180*1.3);mezcla(b,.55);}return l;}
    if(ca){ /* hay que subir */
      if(A==='f'){mezcla([c.mu,.34],.75);corre(c.mu,.34,1,1.25);}else{if(A!=='c'){var t2=gato(ga);mezcla([c.stc,t2],.4);corre(c.stc,t2,0,.6+ga/180*1.3);}mezcla([c.mu,0],.25);corre(c.mu,0,1,1.8);}
      mezcla(b,.5);l.sube=1;return l;}
    /* hay que bajar */
    if(A!=='a')mezcla([c.mu,1],.6);else mezcla([c.mu,1],.3);
    if(B==='f'){corre(c.mu,1,.34,1.2);mezcla(b,.8);}else{corre(c.mu,1,0,1.7);if(B==='c')mezcla(b,.25);else{var t3=gato(gb);mezcla([c.stc,0],.2);corre(c.stc,0,t3,.6+gb/180*1.3);mezcla(b,.55);}}
    return l;
  }
  var gr=M.abs(ga-gb),L=/[lax]/;
  if(L.test(A)!==L.test(B)&&(/[lx]/.test(A+B)||/v/.test(A+B))){ /* entre la L y la plancha o el pino: piernas recogidas */
    var ida=L.test(A),pasos=ida?[[c.lt,.5],[c.pt,.5]]:[[c.pt,.5],[c.lt,.5]];if(A==='a'||B==='a')pasos=[[c.pt,.5]];pasos.forEach(function(z,i){mezcla(z,i===0?.6:.8);});mezcla(b,B==='v'?1.1:.7);return l;}
  mezcla(b,.5+gr/90*.6);return l;
}

/* ---------- Montar el combo entero ---------- */
function monta(o){
  var ap=o.ap,S=[],t=0,el=[],ce=ap==='b'?['dm:',0,'c']:ap==='a'?['dm:anl',0,'c']:ap==='p'?['fd:',0,'a']:['fx:',0,'p'],ant=ce;
  /* se sale de colgado, de apoyo o de plancha, y ahí se acaba */
  S.push({t:0,d:.7,i:0,e:1,q0:ce});t=.7;
  o.el.forEach(function(e,i){
    var d=EL[ap][e.k],cod=d[1],q=quieto(cod),ini=[cod,d[2]==='s'?q:0,d[3]];
    if(ant)enlace(ap,ant,ini).forEach(function(z){z.t=t;z.i=i;z.e=1;t+=z.d;S.push(z);});
    var x={i:i,k:e.k,t0:t};
    if(d[2]==='s')S.push({t:t,d:e.v,i:i,s:cod,q:q});
    else if(d[2]==='n')S.push({t:t,d:e.v*(TREP[e.k]||1.9),i:i,r:cod,n:e.v});
    else S.push(e.k==='sc'?{t:t,d:TUNA.sc,i:i,v:cod}:{t:t,d:TUNA[e.k]||2,i:i,c:cod,t0:0,t1:1});
    t+=S[S.length-1].d;x.t1=t;el.push(x);ant=[cod,d[2]==='s'?q:d[2]==='n'||e.k==='sc'?0:1,d[4]];
  });
  if(el.length){var u=el.length-1;enlace(ap,ant,ce).forEach(function(z){z.t=t;z.i=u;z.e=2;t+=z.d;S.push(z);});S.push({t:t,d:.8,i:u,e:2,q0:ce});t+=.8;}
  return {o:o,S:S,T:t,el:el};
}
function tramo(c,t){var l=c.S,i=0;while(i<l.length-1&&t>=l[i+1].t)i++;return l[i];}
function pose(c,t,sx){
  t=M.max(0,M.min(c.T,t));var z=tramo(c,t),u=z.d?(t-z.t)/z.d:0,ap=c.o.ap,P;
  if(z.q0)P=en(ap,z.q0[0],0,sx);
  else if(z.s)P=en(ap,z.s,z.q===1?1-.02*(1-M.cos((t-z.t)*1.9)):.5+.35*M.sin((t-z.t)*1.9),sx);
  else if(z.r)P=en(ap,z.r,ciclo((u*z.n)%1),sx);
  else if(z.v)P=en(ap,z.v,u<.5?suave(u*2):suave(2-u*2),sx);
  else if(z.c)P=en(ap,z.c,z.t0+(z.t1-z.t0)*suave(u),sx);
  else{z._a=z._a||{};var k=sx||0,q=z._a[k]||(z._a[k]=[en(ap,z.a[0],z.a[1],sx),en(ap,z.b[0],z.b[1],sx)]);P=pon(S3.funde(q[0],q[1],suave(u)),ap);}
  P.su=P.su||0;return ap==='b'?P:pisa(P);
}
/* Nada atraviesa el suelo: si un pie queda por debajo, se recoge la pierna */
function pisa(P){
  ['L','R'].forEach(function(s){var H=P['hip'+s],A=P['an'+s],T=P['toe'+s],N=P['kn'+s],td=V.res(T,A),mi=.072;if(A[1]>=mi&&N[1]>=.06&&T[1]>=.018)return;
    var B=[A[0],M.max(mi,A[1]),A[2]];if(N[1]<.06||A[1]<mi){N=S3.dobla(H,B,.43,.42,[N[0],M.max(.12,N[1]+.1),N[2]],P.fro,0);if(N[1]<.06)N=[N[0],.06,N[2]];}
    var l=V.lar(V.res(B,N));if(l>.43)B=V.mas(N,V.uni(V.res(B,N)),.42);P['kn'+s]=N;P['an'+s]=B;if(B[1]+td[1]<.018){var dy=M.max(-.149,.018-B[1]),h=[td[0],0,td[2]];if(V.lar(h)<.04)h=[P.fro[0],0,P.fro[2]];if(V.lar(h)<.04)h=[P.up[0],0,P.up[2]];h=V.por(V.uni(h),M.sqrt(.0225-dy*dy));td=[h[0],dy,h[2]];}P['toe'+s]=V.sum(B,td);});
  return P;
}
/* Por dónde va el centro del cuerpo, suavizado: la cámara lo acompaña */
function centros(c){
  var n=M.max(4,M.ceil(c.T*10)),l=[],i,k;for(i=0;i<=n;i++){var P=pose(c,c.T*i/n),a=[9,9,9],b=[-9,-9,-9];['pel','cab','wrL','wrR','anL','anR','knL','knR'].forEach(function(m){for(var j=0;j<3;j++){a[j]=M.min(a[j],P[m][j]);b[j]=M.max(b[j],P[m][j]);}});l.push(media(a,b));}
  for(k=0;k<3;k++)l=l.map(function(p,q){var s=[0,0,0],m=0;for(var j=-5;j<=5;j++){var z=l[M.max(0,M.min(n,q+j))];s=V.sum(s,z);m++;}return V.por(s,1/m);});
  c.cen=l;return l;
}
function centro(c,t){var l=c.cen||centros(c),x=M.max(0,M.min(1,t/c.T))*(l.length-1),i=M.floor(x),j=M.min(l.length-1,i+1);return V.mez(l[i],l[j],x-i);}
/* Lo que hay que hacer entre dos elementos cuando no se pasa directo del uno al otro */
function paso(o,i){
  var A=i?EL[o.ap][o.el[i-1].k][4]:null,B=EL[o.ap][o.el[i].k][3],ap=o.ap;if(ap==='b'||ap==='a'){
    if(!i)return B==='c'||B==='f'?'':COLGADO[B]?'Sube las piernas y pasa al invertido':'Sube con un muscle-up';
    if(COLGADO[A]&&!COLGADO[B])return 'Sube con un muscle-up';if(!COLGADO[A]&&COLGADO[B])return B==='c'?'Baja frenando a colgado':'Baja frenando';
    if(COLGADO[A]&&COLGADO[B]&&M.abs(GIRO[A]-GIRO[B])>100)return B==='c'?'Vuelve por el invertido':'Recoge y pasa por el invertido';return '';}
  if(!i)return '';if(/[lx]/.test(A)!==/[lx]/.test(B)&&/[hvplx]/.test(A)&&/[hvplx]/.test(B)&&A!==B)return 'Recoge las piernas y pasa entre los brazos';return '';
}
/* Qué elemento se está haciendo: el índice y si es un enlace */
function donde(c,t){var z=tramo(c,M.max(0,M.min(c.T,t)));return {i:z.i,e:z.e||0,rep:z.r?M.min(z.n,M.floor((t-z.t)/z.d*z.n)+1):0,s:z.s?M.floor(t-z.t):0};}
/* Fuerza de cada instante, ocho veces por segundo: [segundo, hombro, codo, tronco (N·m), 't' si tira (colgado) o 'e' si empuja (apoyado)] */
function fuerza(c,cu){
  var l=[],n=M.max(8,M.round(c.T*8)),i,mx={v:0,t:0};for(i=0;i<=n;i++){var t=c.T*i/n,r;try{r=X.resumen(X.calcula(pose(c,t,cu.sx),cu));}catch(e){r=null;}l.push([t,r?r.hombro:0,r?r.codo:0,r?r.core:0,COLGADO[EL[c.o.ap][c.o.el[tramo(c,t).i].k][3]]?'t':'e']);}
  /* un pico suelto de un fotograma no es un pico: media de tres */
  l=l.map(function(x,k){var a=l[M.max(0,k-1)],b=l[M.min(n,k+1)];return [x[0],(a[1]+x[1]*2+b[1])/4,(a[2]+x[2]*2+b[2])/4,(a[3]+x[3]*2+b[3])/4,x[4]];});
  l.forEach(function(x){if(x[1]>mx.v){mx.v=x[1];mx.t=x[0];}});return {l:l,mx:mx,tira:l.some(function(x){return x[4]==='t'&&x[1]>30;}),empuja:l.some(function(x){return x[4]==='e'&&x[1]>30;})};
}
/* Hasta dónde llegarías hoy: cada instante gasta una parte de lo que aguantas a esa fuerza y, cuando se ha gastado todo, sueltas. Tirar y empujar se
   cansan por separado. fu = {t, e}: tu máximo por hombro tirando y empujando; lo que no se sabe no cuenta */
function aguante(f,fu){
  var g={t:0,e:0},i;for(i=1;i<f.l.length;i++){var x=f.l[i],mx=fu[x[4]];if(!mx)continue;var dt=x[0]-f.l[i-1][0],p=x[1]/mx;if(p>1.06)return x[0];if(p>.15)g[x[4]]+=dt/(p<.4?79*M.pow(.4/p,1.83):M.max(.3,X.aguanta(p)));if(g[x[4]]>=1)return x[0];}return null;
}
/* Dificultad del conjunto: manda lo más duro, y pesa llevarlo encadenado */
function dureza(o){var l=o.el.map(function(e){return EL[o.ap][e.k][6];}).sort(function(a,b){return b-a;});if(!l.length)return 0;var s=l[0]+l.slice(1).reduce(function(a,x,i){return a+x*.06/M.sqrt(i+1);},0);return M.min(10,M.round(s*10)/10);}
/* Lo que se ve: todos los puntos por los que pasa el cuerpo */
function puntos(c){
  var l=[],i,n=M.min(60,M.round(c.T*2)+6),mn=9;for(i=0;i<=n;i++){var P=pose(c,c.T*i/n);S3.CUER.concat(PTS).forEach(function(m){var p=P[m];l.push([p[0],p[1],p[2],m==='cab'?.16:/^(pel|sh|hip)/.test(m)?.13:.07]);if(p[1]<mn)mn=p[1];});}
  var A=AP[c.o.ap];if(c.o.ap==='b')l.push([.5,A.y,0,.05],[-.5,A.y,0,.05]);if(c.o.ap==='p')l.push([.25,A.y,.6,.02],[-.25,A.y,-.6,.02]);
  return {su:c.o.ap==='b'?M.min(0,mn-.16):0,l:l,az:-52,el:9,w:0};
}
/* Para empezar sin una pantalla en blanco: [nombre, texto] */
var HECHOS=[['Primeros enlaces','b.dm3.lc4.tb2.sc'],['Subo, bajo y aguanto','b.mu.fb3.f15.dm2'],['Las dos palancas','b.f43.k43.dm2'],['Final de campeonato','b.g3.mu.fb2.f44.fr2.k44'],
  ['L, plancha y pino','p.ls4.q13.hs4.fd3'],['Plancha de principio a fin','p.q33.q43.pf1.hs4.ls3'],['Suelo para empezar','s.fx5.cr4.hs3'],['Press y equilibrio','s.ls4.q33.hs4.hp2'],['Anillas clásicas','a.mu.ls3.hs3.cz2.k43']];
var API={usa:usa,AP:AP,EL:EL,MAX:MAX,en:en,quieto:quieto,lee:lee,texto:texto,dato:dato,valor:valor,tope:tope,monta:monta,pose:pose,donde:donde,fuerza:fuerza,aguante:aguante,dureza:dureza,puntos:puntos,centro:centro,paso:paso,HECHOS:HECHOS};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else{raiz.KPCombo3D=API;usa({F:raiz.KPFigura,K3:raiz.KP3D,S3:raiz.KPPose,X:raiz.KPFisica});}
})(typeof window!=='undefined'?window:this);
