/* Kinetic Pro · movimientos que se animan (ver js/figura.js).
   Cada uno: f(t, opciones) coloca el cuerpo, m = material, a = músculos principales, b = secundarios.
   Medidas en metros. El cuerpo de lado mira a la derecha salvo que se diga otra cosa. */
(function(raiz){
'use strict';
var F=typeof module!=='undefined'&&module.exports?require('../js/figura.js'):raiz.KPFigura,H=F.H,P=H.P,ik=H.ik,mz=H.mz,mp=H.mp,clave=H.clave,L=H.L,dM=H.dManos,ang=H.angd,D=F.define;
var PL=L.mu+L.es,BZ=.549;
function op(p){var o={};(p||'').split(',').forEach(function(x){var m=x.match(/^([a-zA-Z]+)([\d.]*)$/);if(m)o[m[1]]=m[2]===''?1:+m[2];});return o;}
function sen(t){return Math.sin(t*2*Math.PI);}
var SUE=['suelo',-3,3];

/* ===== Empuje ===== */
/* Flexión: el cuerpo gira como una tabla sobre los pies; los brazos parten verticales (o perpendiculares si está inclinada) */
function flexXY(o){var hm=(o.inc||0)+(o.def?.13:0)+(o.anl?.1:0)+(o.pel?.22:0),hp=o.dec||0,M=[0,hm+.045],DD=o.rod?L.mu+L.to:PL+L.to,py=o.rod?.06+hp:.13+hp,k=Math.min(1,(o.inc||0)/.8),le=(o.pp?Math.asin(o.pp/BZ):0)*180/Math.PI,a=15,f=90,i;
  for(i=0;i<40;i++){f=90+k*a-le;a+=.5*(Math.asin(Math.max(-1,Math.min(1,(M[1]+BZ*Math.sin(f*Math.PI/180)-py)/DD)))*180/Math.PI-a);}
  var S=P(M,f,BZ),A=[S[0]-DD*Math.cos(a*Math.PI/180),py],l=H.dist(A,M);return {M:M,A:A,DD:DD,a0:a,a1:ang(A,M)+Math.asin((o.def?.03:.125)/l)*180/Math.PI};}
D('fx',{f:function(t,p){var o=op(p),g=flexXY(o),u=t,up=0,rod=o.rod;if(o.exp){u=Math.max(0,(t-.22)/.78);up=Math.max(0,1-t/.22);}if(o.iso)u=.8+.03*t;if(o.dia)u*=.86;if(o.anc>.7)u*=.94;
    var a=mz(g.a0,g.a1,u)+up*8.4/g.DD,S=P(g.A,a,g.DD),C=P(g.A,a,rod?L.mu:PL),m=[g.M[0],g.M[1]+up*.14];
    var r={cad:C,hom:S,c:a+10,n:{m:m,s:-1,g:o.anl?-90:0},p:rod?[a+180,165,175]:[a+180,a+180,-76]};
    if(o.una)r.f=[a+186,a+158];if(o.toq)r.f=[-60,60];if(o.pie)r.q=[a+166,a+166,a+190];
    if(o.esc){r.cad=P(g.A,g.a0-1.6*t,PL);r.hom=[S[0],S[1]];u=0;var S0=P(g.A,g.a0,g.DD);r.hb=S0;r.hom=[S0[0]-.01,S0[1]-.055*t];r.p=[ang(r.cad,g.A),ang(r.cad,g.A),-76];}
    if(o.spi)r.q=[mz(a+180,328,u),mz(a+180,212,u),-60];
    return r;},
  m:function(p){var o=op(p),m=[SUE];if(o.bar)m.push(['barra',0,o.inc+.02]);else if(o.pel)m.push(['pelota',0,.115]);else if(o.inc&&!o.anl)m.push(['caja',-.1,.42,o.inc]);if(o.dec)m.push(['caja',-1.75,-1.14,o.dec]);if(o.anl)m.push(['anilla',.95+(o.inc||0)]);if(o.def)m.push(['caja',-.1,.1,.13]);return m;},a:['pec','tri'],b:['hom','abd']});
/* Vista desde arriba: el pecho se desplaza hacia una mano */
D('fxarr',{f:function(t,p){var o=op(p),x=o.tip?.3*Math.cos(t*Math.PI):t*.3,w=o.una?.0:.56,b=.05;
    return {w:1,cad:[-.5,-x*.55],hom:[0,-x],t:0,c:0,n:{m:[b,-w],s:1},f:{m:[b,w],s:-1},p:[-174,-177,180],q:[174,177,180]};},
  m:[['esterilla',-1.5,.42,-.36,.36]],a:['pec','tri'],b:['hom'],v:1,r:[.4,.08,.4,.12]});
D('fxp',{f:function(t){var A=[-1.08,.13],a=mz(67.2,51,t),S=P(A,a,PL+L.to);return {cad:P(A,a,PL),hom:S,c:a+6,n:{m:[-.02,1.24],s:-1,g:86},p:{p:A,s:1,g:-70}};},m:[SUE,['pared',.03,2]],a:['pec','tri'],b:['hom']});
D('oru',{f:function(t){var A=[0,.13],M=[mz(.5,1.26,t),.045],S=P(M,mz(118,90,t),BZ-.005),C=ik(A,S,PL,L.to,1);return {cad:C,hom:S,c:ang(C,S)+6,n:{m:M,s:-1,g:0},p:{p:A,s:1,g:-76}};},m:[SUE],a:['abd','hom'],b:['pec','tri','isq'],T:3600});
D('cob',{f:function(t){var S=mp([.49,.17],[.4,.44],t),C=[0,.1];return {cad:C,hom:S,c:ang(C,S)+14,n:{m:[.42,.045],s:-1,g:0},p:[181,181,182]};},m:[SUE],a:['tri'],b:['pec','lum']});
D('perro',{f:function(t){var A=[0,.13],M=[1.24,.045],S=mp([1.24,.592],[.9,.47],t),C=ik(A,S,PL,L.to,1);return {cad:C,hom:S,c:ang(C,S)+4,n:{m:M,s:-1,g:0},p:{p:A,s:1,g:-76}};},m:[SUE],a:['hom'],b:['isq','dor','abd'],T:3200});
D('prs',{f:function(t,p){var o=op(p),M=[0,.045],S=mp([o.pla?.2:.13,.555],[0,.594],t),b=mz(o.pla?180:132,90,t),C=P(S,b,L.to),g=mz(o.pla?180:o.tuck?250:256,90,t),k=o.tuck?Math.sin(t*Math.PI)*.0+ (1-t):0;return {cad:C,hom:S,c:mz(o.pla?8:-60,-90,t),n:{m:M,s:-1,g:0},p:o.tuck?[mz(300,90,t),mz(196,90,t),mz(200,90,t)]:[g,g,g+mz(30,0,t)]};},m:[SUE],a:['hom','abd'],b:['tra','tri'],T:4200});
D('cruz',{f:function(t,p){var o=op(p),Y=1.55,i=o.inv;return {w:1,hom:[0,Y+(i?.04:-.04)],t:i?-90:90,c:i?-90:90,n:{m:i?[-.7,Y]:[.7,Y],s:i?1:1,g:i?180:0},f:{m:i?[.7,Y]:[-.7,Y],s:i?-1:-1,g:i?0:180},p:i?[89,89,89]:[-89,-90,-86],q:i?[91,91,91]:[-91,-90,-94]};},m:[['anilla',2.6]],a:['pec','dor'],b:['hom','bic','ant'],iso:1});
D('wsl',{f:function(t){return {w:1,cad:[0,.92],hom:[0,1.42],t:90,c:90,n:[mz(-35,62,t),mz(80,88,t)],f:[mz(215,118,t),mz(100,92,t)],p:[-88,-89,-80],q:[-92,-91,-100]};},m:[SUE],a:['tra','hom'],b:['dor'],T:3400});
D('hef',{f:function(t,p){var M=[0,1.5],S=t<.5?mp([.37,1.5-.40],[.30,1.5-.02],t*2):mp([.30,1.5-.02],[.14,1.5+.27],t*2-1);return {hom:S,t:mz(54,76,t),n:{m:M,s:-1,g:0},p:[mz(-104,-100,t),mz(-112,-118,t),-140]};},m:function(p){return op(p).anl?[['anilla',2.3]]:[['barra',0,1.5]];},a:['bic','hom'],b:['ant','dor']});
D('aper',{f:function(t){var w=mz(.16,.62,t);return {w:1,cad:[-.5,0],hom:[0,0],t:0,c:0,n:{m:[mz(.43,.14,t),-w],s:-1},f:{m:[mz(.43,.14,t),w],s:1},p:[-178,-179,180],q:[178,179,180]};},m:[['esterilla',-1.5,.42,-.36,.36]],a:['pec'],b:['hom','bic'],v:1});
D('pk',{f:function(t,p){var o=op(p),hp=o.dec||0,h=(o.def?.14:0)+(o.inc||0)+(o.anl?.13:0),A=[0,.13+hp],M=[hp>.5?.78:1.1,.045+h],S0=[M[0]+BZ*Math.cos(118*Math.PI/180),M[1]+BZ*Math.sin(118*Math.PI/180)],S1=[M[0]-.1,M[1]+(o.def?.16:.25)],S=mp(S0,S1,o.iso?0:t);
    var hb=null;if(o.esc){S=mp(S0,S1,0);hb=S;S=[S[0]-.02*t,S[1]-.065*t];}
    var C=ik(A,S,PL,L.to,1);return {cad:C,hom:S,hb:hb,c:ang(C,S)+4,n:{m:M,s:-1,g:0},p:{p:A,s:1,g:-78}};},
  m:function(p){var o=op(p),m=[SUE];if(o.dec)m.push(['caja',-.42,.16,o.dec]);if(o.def)m.push(['caja',.98,1.22,.14]);if(o.inc)m.push(['caja',1,1.4,o.inc]);if(o.anl)m.push(['anilla',1.9]);return m;},a:['hom','tri'],b:['tra','pec']});
D('hs',{f:function(t,p){var o=op(p),h=o.def?.16:o.anl?.5:0,M=[0,.045+h],d=o.esp?-1:1,u=o.iso?.02*t:t,S=mp([0,M[1]+BZ],[.085,M[1]+(o.def?.14:.29)],u),w=o.lib?0:4*d,C=P(S,90+w*.3+(o.iso?0:4*u),L.to),g=90+w+(o.iso?0:3*u);
    if(o.esc)S=mp([0,M[1]+BZ-.05],[0,M[1]+BZ],t),C=P(S,90+w*.3,L.to);
    var r={cad:C,hom:S,fr:1,c:mz(-90,-78,u),n:{m:M,s:-1,g:o.anl?-90:0},p:[g,g,g+(o.lib?0:o.esp?-50:40)]};if(o.una){r.f=[-90+75,-90+75];r.hom=[.02,S[1]];}
    if(o.str||o.una&&o.lib){r.p=[72,72,72];r.q=[108,108,108];}
    return r;},
  m:function(p){var o=op(p),m=[SUE];if(!o.lib&&!o.anl)m.push(['pared',o.esp?.17:-.17,1.95]);if(o.def)m.push(['caja',-.12,.12,.16]);if(o.anl)m.push(['anilla',2.3,.3]);return m;},a:['hom','tri'],b:['tra','abd']});
/* Del pino a apoyar los antebrazos y volver */
D('tig',{f:function(t,p){var o=op(p),M=[0,.045],S=clave([[0,[0,M[1]+BZ]],[.55,[-.06,.42]],[1,[-.235,.33]]],t)[0],w=o.lib?0:-4;return {cad:P(S,90+w*.3,L.to),hom:S,fr:1,c:-76,n:{m:M,s:-1,g:0},p:[90+w,90+w,o.lib?90:40]};},m:function(p){return op(p).lib?[SUE]:[SUE,['pared',.17,1.95]];},a:['tri','hom'],b:['tra','abd'],T:3800});
/* Del pino a la plancha con los brazos a 90 grados, y arriba otra vez */
D('nov',{f:function(t){var M=[0,.045],S=clave([[0,[0,M[1]+BZ]],[.5,[.12,.47]],[1,[.20,.30]]],t)[0],g=clave([[0,90],[.5,128],[1,181]],t)[0];return {cad:P(S,g,L.to),hom:S,fr:1,c:mz(-84,14,t),n:{m:M,s:-1,g:0},p:[g,g,g]};},m:[SUE],a:['hom','tri'],b:['pec','abd'],T:4400});
/* Dominada cabeza abajo entre las anillas */
D('dmi',{f:function(t){var Y=1.62,S=mp([0,Y-.545],[-.05,Y-.17],t);return {cad:P(S,90,L.to),hom:S,fr:1,c:-88,n:{m:[0,Y],s:1,g:90},p:[90,90,90]};},m:[['anilla',2.9]],a:['dor','bic'],b:['tra','hom']});
/* Curl con las anillas por detrás del cuerpo */
D('bay',{f:function(t){var A=[0,.13],a=mz(64,67,t),S=P(A,a,PL+L.to);return {cad:P(A,a,PL),hom:S,c:a+6,n:[mz(212,226,t),mz(206,52,t)],p:{p:A,s:1,g:-70}};},m:[SUE,['anilla',2.5]],a:['bic'],b:['ant','hom']});
/* Lanzarse de una barra a la otra */
D('lac',{f:function(t,p){var X2=2.35,Y=2.15,k=clave([[0,-64,100,126,118],[.16,-112,92,70,40],[.34,-58,138,160,150]],Math.min(t,.34)),r;
    if(t<.34){var S=P([0,Y],k[0]===undefined?-90:k[0],BZ);r={hom:S,t:k[1],n:{m:[0,Y],s:-1,g:60},p:[k[2]-180,k[3]-180-20,-60]};return r;}
    var S0=P([0,Y],-58,BZ),S1=P([X2,Y],-118,BZ);if(t<.64){var v=(t-.34)/.3,H=[mz(S0[0],S1[0],v),mz(S0[1],S1[1],v)+.5*v*(1-v)];return {hom:H,t:mz(138,64,v),n:{m:[H[0]+mz(-.28,.26,v),H[1]+mz(.44,.48,v)],s:-1,g:mz(70,60,v)},p:[mz(-20,-118,v),mz(-50,-140,v),-90]};}
    var u=(t-.64)/.36,b=-90-28*Math.cos(u*Math.PI*1.1)*(1-.45*u),S2=P([X2,Y],b,BZ);return {hom:S2,t:b+180-4,n:{m:[X2,Y],s:-1,g:60},p:[mz(-118,-80,u),mz(-140,-88,u),-50]};},
  m:[['barra',0,2.19],['barra',2.35,2.19]],a:['dor','ant'],b:['hom','abd'],lin:1,T:3600,v:.5});
/* Soltarse de la barra fija, dar la vuelta en el aire y volver a cogerla */
D('gie',{f:function(t){var Y=2.5,v,S;if(t<.34){v=t/.34;var b=mz(-138,-8,v*v*(3-2*v));return {hom:P([0,Y],b,BZ),t:b+180-10*Math.sin(v*Math.PI),n:{m:[0,Y],s:-1,g:60},p:[b+18*Math.sin(v*Math.PI*1.3),b+10,b+60]};}
    if(t<.70){v=(t-.34)/.36;S=[mz(.545,.46,v)+.12*Math.sin(v*Math.PI),mz(Y-.08,Y-.30,v)+1.15*v*(1-v)*2];var g=mz(172,172+330,v),e=Math.sin(v*Math.PI);return {hom:S,t:g,c:g-20*e,n:[mz(g,g+20,v),mz(g,g+10,v)],p:[g-180+110*e,g-180-60*e,g-120]};}
    v=(t-.70)/.30;var b2=-34-70*v*(2-v)*.9;return {hom:P([0,Y],b2,BZ),t:b2+180-6*(1-v),n:{m:[0,Y],s:-1,g:60},p:[b2-14*(1-v),b2-30*(1-v),b2+30]};},m:[['barra',0,2.54]],a:['dor','abd'],b:['hom','lum','ant'],lin:1,T:3800,v:.5});
/* Extensión de cadera tumbado en el banco */
D('hex',{f:function(t){return {cad:[.02,.52],hom:[-.48,.52],fr:-1,c:182,n:[-80,-100],p:[mz(-20,5,t),mz(-50,5,t),mz(-10,50,t)],q:[-20,-50,-6]};},m:[SUE,['caja',-.72,.02,.42]],a:['glu'],b:['isq','lum']});
/* Rodilla al codo contrario, de pie */
D('cdp',{f:function(t){return {cad:[0,.915],t:mz(90,74,t),c:mz(90,60,t),n:[mz(150,-30,t),mz(20,95,t)],f:[mz(150,160,t),mz(20,30,t)],p:[-89,-91,0],q:[mz(-92,24,t),mz(-94,-84,t),mz(-20,-10,t)]};},m:[SUE],a:['obl','abd'],b:['cua'],T:2000});
/* Levantada turca */
D('tgu',{f:function(t){var k=clave([[0,[0,.1],178,[-.5,1.16],[-.28,.06],[.42,.07],[.84,.09]],[.16,[0,.1],140,[-.38,.98],[-.42,.05],[.42,.07],[.84,.09]],[.30,[0,.1],112,[-.2,1.10],[-.5,.05],[.42,.07],[.84,.09]],[.44,[-.02,.42],122,[-.3,1.42],[-.5,.05],[.42,.07],[.78,.1]],[.60,[.02,.47],96,[-.03,1.52],[-.44,.05],[.42,.07],[-.4,.13]],[.74,[.02,.48],90,[.02,1.53],[-.1,.45],[.42,.07],[-.4,.13]],[.90,[.30,.90],90,[.3,1.95],[.24,.85],[.42,.07],[.1,.13]],[1,[.36,.915],90,[.36,1.965],[.3,.86],[.42,.07],[.33,.07]]],t);
    return {cad:k[0],t:k[1],c:k[1],n:{m:k[2],s:1,g:90},f:{m:k[3],s:1,g:t<.7?0:-90},p:{p:k[4],s:1,g:0},q:{p:k[5],s:1,g:t>.5&&t<.86?-66:t<.5?70:0}};},m:[SUE,['pesa','n',0]],a:['hom','abd'],b:['glu','obl','cua'],T:9000,v:.6});
D('wallw',{f:function(t){var hx=mz(1.12,.24,t),S=[hx,.595],DD=PL+L.to,fy=S[1]+Math.sqrt(DD*DD-(hx-.05)*(hx-.05)),A=[.05,fy],a=ang(A,S);return {cad:P(A,a,PL),hom:S,n:{m:[hx,.045],s:-1,g:0},p:{p:A,s:1,g:180}};},m:[SUE,['pared',0,2]],a:['hom'],b:['tri','abd','tra'],T:4200});
D('fd',{f:function(t,p){var o=op(p),H1=1.12,M=[0,H1],u=o.neg?t:t,S=mp([.03,H1+.547],[o.bar?.13:.15,H1+(o.prof?.1:.19)],o.iso?.03*t:u),tt=mz(87,o.rec?80:66,o.iso?0:u),g=tt+184,r={hom:S,t:tt,n:{m:M,s:-1,g:o.anl?-90:-20},p:[g,g-62,g-20]};
    if(o.L)r={hom:S,t:mz(92,84,u),n:r.n,p:[2,2,60]};if(o.tuck)r={hom:S,t:mz(30,12,u),n:r.n,p:[-40,190,200]};if(o.rod)r.p=[mz(g,10,1-u),mz(g-62,-95,1-u),-40];
    if(o.kor)r={hom:mp([-.04,H1+.547],[.2,H1-.12],u),t:mz(96,58,u),n:{m:[-.06,H1],s:-1,g:180},p:[mz(-86,-30,u),mz(-86,-30,u),mz(0,40,u)]};
    if(o.rus){var c=mp([.02,H1+.27],[-.27,H1+.02],u);r={hom:mp([.03,H1+.547],[-.1,H1+.24],u),t:mz(86,60,u),n:[ang(mp([.03,H1+.547],[-.1,H1+.24],u),c),ang(c,M)],p:[g,g-62,g-20]};}
    return r;},
  m:function(p){var o=op(p);return (o.bar||o.kor?[SUE,['barra',o.kor?-.06:0,1.11]]:o.anl?[SUE,['anilla',2.1]]:[SUE,['paral',-.5,.6,1.1]]).concat(o.las?[['lastre']]:[]);},a:['tri','pec'],b:['hom']});
D('fdb',{f:function(t,p){var o=op(p),S=mp([.05,.965],[.09,.69],t),f=o.rod?[.56,.07]:[.92,.07];return {hom:S,t:mz(89,84,t),n:{m:[-.03,.42],s:-1,g:0},p:{p:f,s:1,g:o.rod?0:68}};},m:[SUE,['caja',-.55,.03,.4]],a:['tri'],b:['hom','pec']});
D('pl',{f:function(t,p){var o=op(p),b=o.fle&&o.adv?.36:o.par||o.fle&&o.tuck?.2:o.anl?.5:0,M=[0,.045+b],u=o.fle?t:0,z=o.fle?0:(t-.5)*.012,S=mp([.2,M[1]+.51],[.24,M[1]+.2],u);S[1]+=z;var tt=o.tuck?-6:o.adv?-2:0,r={hom:S,t:tt,c:8,n:{m:M,s:-1,g:o.anl?-90:o.par?0:190}};
    r.p=o.tuck?[-32,186,190]:o.adv?[-95,180,180]:[180,180,182];r.q=r.p;if(o.str){r.p=[171,171,171];r.q=[189,189,189];}
    return r;},
  m:function(p){var o=op(p);return [SUE].concat(o.par||o.fle&&(o.tuck||o.adv)?[['paral',-.35,.35,o.fle&&o.adv?.36:.2]]:o.anl?[['anilla',1.6]]:[]);},a:['hom','pec'],b:['abd','bic','tra']});
D('lean',{f:function(t){return F.MOV.fx.f(0,'pp'+(.1+.13*t).toFixed(3));},m:[SUE],a:['hom'],b:['pec','abd'],iso:0});
D('crow',{f:function(t,p){var o=op(p),M=[0,.045],S=[.2+.01*t,.42],C=[-.22,.56+.012*t];return {cad:C,hom:S,c:12,n:{m:M,s:-1,g:0},p:[o.rana?-14:-20,196,200]};},m:[SUE],a:['hom','ant'],b:['abd'],iso:1});
D('tr',{f:function(t,p){var o=op(p),Hb=o.h||.95,A=[0,.13],DD=PL+L.to,M=[0,Hb];if(o.sue){A=[0,.13];Hb=.045;}
    var y0=Hb+(o.sue?.545:.42),x0=Math.sqrt(DD*DD-(y0-.13)*(y0-.13));M=[x0+(o.sue?0:.35),Hb];var y1=Hb-(o.sue?-.3:.02),y=mz(y0,y1,t),S=[Math.sqrt(DD*DD-(y-.13)*(y-.13)),y],a=ang(A,S);
    if(o.sue)S=mp([x0,y0],[x0-.1,.32],t),a=ang(A,S);
    return {cad:P(A,a,PL),hom:S,c:a-12,n:{m:M,s:o.sue?-1:1,g:-30},p:{p:A,s:1,g:-76}};},
  m:function(p){var o=op(p),h=o.h||.95,y=h+.42,x=Math.sqrt(1.35*1.35-(y-.13)*(y-.13))+.35;return o.sue?[SUE]:o.anl?[SUE,['anilla',2.1]]:o.par?[SUE,['pared',x+.05,2]]:[SUE,['barra',x,h]];},a:['tri'],b:['abd']});
D('hin',{f:function(t){var A=[0,.13],M=[1.32,.045],k=clave([[0,[.95,.5]],[.4,[1.12,.24]],[.7,[1.36,.3]],[1,[1.4,.59]]],t)[0],S=k,s=t<.45?1:-1;
    var C=t<.5?ik(A,S,PL,L.to,1):P(A,mz(ang(A,S)+6,12,(t-.5)*2),PL);if(t>=.5){var z=mp(ik(A,S,PL,L.to,1),[.8,.13],Math.min(1,(t-.5)*2.4));C=z;}
    return {cad:C,hom:S,c:t>.7?70:ang(C,S),n:{m:M,s:-1,g:0},p:{p:A,s:1,g:-76}};},m:[SUE],a:['pec','hom','tri'],b:['dor','lum'],T:3600});
D('mun',{f:function(t){return {cad:[-.36+.10*t,.5],hom:[-.02+.20*t,.575],c:10,n:{m:[.06,.045],s:-1,g:0},p:{p:[-.34,.06],s:1,g:180}};},m:[SUE],a:['ant'],b:[],v:1,T:3400});

/* ===== Tirón ===== */
D('dm',{f:function(t,p){var o=op(p),M=[0,2.15],u=o.iso?1-.02*t:o.esc?t*.12:t,S=mp([-.02,2.15-BZ],o.exp?[-.2,2.15+.06]:o.pch?[-.2,2.09]:[-.17,1.98],u),tt=mz(90,o.exp?104:97,u);
    if(o.esc){S=mp([0,2.15-BZ],[-.05,2.15-BZ+.06],t);tt=mz(90,99,t);}
    if(o.hea){S=mp([-.14,2.0],[-.46,1.88],t);tt=mz(96,112,t);}
    var r={hom:S,t:tt,c:tt+(o.sup?0:-2),n:{m:M,s:-1,g:o.anl?90:40},p:[mz(-92,-84,u),mz(-104,-122,u),-150]};
    if(o.una)r.f=[-104,-62];if(o.L){r.p=[2,2,70];}if(o.asi){r.p={p:[.08,.6],s:1,g:0};}if(o.V)r.p=[52,52,90];
    if(o.rod)r.p=[mz(-90,10,u),mz(-95,-80,u),-30];return r;},
  m:function(p){var o=op(p),m=o.anl?[['anilla',2.55]]:[['barra',0,2.19]];if(o.asi)m.push(SUE,['caja',-.1,.4,.5]);if(o.las)m.push(['lastre']);return m;},a:['dor','bic'],b:['tra','ant']});
/* De espaldas, con las dos manos separadas */
D('dmf',{f:function(t,p){var o=op(p),w=o.anc||.3,x=0,u=t,Y=2.15;if(o.arq){w=.58;x=.3*t;}if(o.tip){w=.5;x=.19*Math.cos(t*Math.PI);u=1;}if(o.vue){var g=t*2*Math.PI;w=.5;x=.26*Math.sin(g);u=.5-.5*Math.cos(g);}
    var S=[x,mz(Y-.515,Y-(o.arq||o.tip?.16:.13),u)];if(o.iso)S[1]=Y-.13;
    return {w:1,hom:S,t:90,c:90,n:{m:[w,Y],s:-1,g:90},f:{m:[-w,Y],s:1,g:90},p:[-88,-92,-85],q:[-92,-88,-95]};},
  m:function(p){return [['barraf',-.85,.85,2.18,1.2]].concat(op(p).las?[['lastre']]:[]);},a:['dor','bic'],b:['tra','ant']});
/* Remo: arriba la barra llega al pecho (hombro algo más allá de la barra) y el codo queda por detrás */
function remoXY(o){var Hb=o.h||.95,e=.07+(o.ele||0),DD=PL+L.to,A=[0,e],a1=Math.asin(Math.min(.985,(Hb-(o.cur?.2:.17)-e)/DD))*180/Math.PI,S=P(A,a1,DD),mx=S[0]+(o.cur?.03:-.13),M=[mx,Hb],a0=a1;
  while(a0>a1-60&&H.dist(P(A,a0,DD),M)<BZ-.004)a0-=.25;return {Hb:Hb,e:e,DD:DD,mx:mx,a0:a0,a1:a1};}
D('rm',{f:function(t,p){var o=op(p),g=remoXY(o),A=[0,g.e],a=mz(g.a0,g.a1,t),S=P(A,a,g.DD),M=[g.mx,g.Hb],r;
    if(o.rod){A=[.34,.07];S=mp([1.2,g.Hb-BZ+.03],[1.16,g.Hb-.17],t);r={cad:P(S,mz(178,181,t),L.to),hom:S,p:{p:A,s:-1,g:0}};M=[1.04,g.Hb];}
    else r={cad:P(A,a,PL),hom:S,p:{p:A,s:1,g:a+86}};
    r.fr=-1;r.c=(o.rod?0:a)+8;r.n={m:M,s:o.cur?-1:1,g:90};if(o.una)r.f=[a+190,a+175];if(o.esc){a=g.a0+2.4*t;r.hom=P(A,a,g.DD);r.cad=P(A,a,PL);r.p={p:A,s:1,g:a+86};}return r;},
  m:function(p){var o=op(p),g=remoXY(o),m=[SUE,o.anl?['anilla',Math.max(1.7,g.Hb+.7)]:['barra',o.rod?1.04:g.mx,g.Hb+.035]];if(o.ele)m.push(['caja',-.35,.14,o.ele]);return m;},a:['dor','bic'],b:['tra','hom','ant']});
/* Brazos rectos que se abren: aperturas posteriores, face pulls, Y */
D('fp',{f:function(t,p){var o=op(p),Hb=o.h||1.35,A=[0,.07],DD=PL+L.to,M=[0,0],a=mz(o.a||42,(o.a||42)+16,t),S=P(A,a,DD),s0=P(A,o.a||42,DD),R1=[s0[0]+.1,2.5];
    var g=mz(ang(s0,[s0[0]+.12,3]),o.y?150:t,0),k=mz(78,o.y?a+8:120,t);var n=o.fac?[mz(78,a+62,t),mz(78,40,t)]:[k,k];return {cad:P(A,a,PL),hom:S,fr:-1,c:a+4,n:n,p:{p:A,s:1,g:a+86}};},
  m:[SUE,['anilla',2.5]],a:['hom','tra'],b:['dor']});
D('cur',{f:function(t,p){return F.MOV.rm.f(t,(p?p+',':'')+'cur');},m:function(p){return F.MOV.rm.m(p);},a:['bic'],b:['ant','dor']});
D('mu',{f:function(t,p){var o=op(p),M=[0,1.75],k=clave([[0,-90,-90,88,-92,-100],[.34,-78,-205,101,-78,-98],[.54,-140,-300,72,-62,-92],[.74,-190,-325,62,-84,-108],[1,-268,-270,86,-92,-97]],t),S=dM(M,k[0],k[1]),c=P(M,k[0],L.an);
    if(o.L){k[3]=2;k[4]=2;}
    return {hom:S,t:k[2],n:[ang(S,c),ang(c,M),0],p:[k[3],k[4],k[4]+50]};},
  m:function(p){return op(p).anl?[['anilla',2.5]]:[['barra',0,1.735]];},a:['dor','pec','tri'],b:['bic','hom','abd'],T:4200,r:[.42,.14,.34,.1],v:.62});
D('fl',{f:function(t,p){var o=op(p),M=[0,1.7],z=o.rem?t:0,g=o.sub?t:1,br=mz(-90,-113,g),S=P(M,br,BZ),tt=mz(90,180,g);if(o.rem)S=mp(S,[-.2,1.7-.24],z);if(o.ice){var k=t;S=mp(P(M,-113,BZ),[-.2,1.7-.13],k<.5?k*2:2-k*2);tt=mz(180,97,k<.5?k*2:2-k*2);g=1;}
    if(!o.rem&&!o.sub&&!o.ice)S[1]+=(t-.5)*.014;
    var r={hom:S,t:tt,c:tt+(g>.6?-6:0),n:{m:M,s:(o.rem||o.ice)?1:-1,g:60}},d=tt-180;
    var T=o.tuck?[134+d,-24+d]:o.adv?[88+d,-4+d]:[d,d];if(o.sub){T=[mz(-90,T[0],g),mz(-92,T[1],g)];}r.p=[T[0],T[1],T[1]+(o.tuck||o.adv?20:4)];
    if(o.uni){r.q=[134+d,-24+d,0];r.p=[d,d,d];}if(o.str){r.p=[T[0]-9,T[1]-9,T[1]-9];r.q=[T[0]+9,T[1]+9,T[1]+9];}if(o.una)r.f=[-6,-6];return r;},
  m:function(p){return op(p).anl?[['anilla',2.3]]:[['barra',0,1.735]];},a:['dor','abd'],b:['hom','lum','bic'],v:1});
D('bl',{f:function(t,p){var o=op(p),M=[0,1.7],S=[-.3,1.7-.46+(t-.5)*.012],r={hom:S,t:180,fr:-1,c:186,n:{m:M,s:1,g:60}};var T=o.tuck?[-134,24]:o.adv?[-88,4]:[0,0];r.p=[T[0],T[1],T[1]+4];if(o.str){r.p=[-9,-9,-9];r.q=[9,9,9];}return r;},
  m:function(p){return op(p).anl?[['anilla',2.3]]:[['barra',0,1.735]];},a:['pec','hom','bic'],b:['dor','lum'],iso:1});
D('stc',{f:function(t,p){var M=[0,1.6],k=clave([[0,-90,90,-90,-92],[.3,-96,150,60,-40],[.55,-100,250,-100,150],[.8,-140,300,-60,-40],[1,-128,388,-70,-60]],t),S=P(M,k[0],BZ);return {hom:S,t:k[1],c:k[1]-4,n:{m:M,s:1,g:60},p:[k[2],k[3],k[3]+30]};},m:function(p){return op(p).anl?[['anilla',2.2]]:[['barra',0,1.635]];},a:['dor','abd'],b:['hom','pec','bic'],T:4600,v:.42});
D('cu',{f:function(t,p){var o=op(p),u=t,yN=2.1,yF=1.78,S=[-.2,mz(1.5,1.72,u)];return {hom:S,t:96,c:94,n:{m:[0,yN],s:-1,g:90},f:{m:[0,yF],s:-1,g:90},p:o.pie?{p:[.03,mz(.75,1.0,u)],s:1,g:-20}:[-84,-92,-60]};},m:[['cuerda',.02,2.55]],a:['dor','bic','ant'],b:['tra','abd'],r:[.45,.05,.4,.1]});
D('cg',{f:function(t,p){var o=op(p),M=[0,2.15],inc=o.ttb?t*16:o.rec?t*5:t*2,S=[-.03-.05*t*(o.ttb?1:0),2.15-BZ+(o.ttb?.03*t:0)],T=90+inc*1.4,r={hom:S,t:T,c:T-4,n:{m:M,s:-1,g:40}};
    if(o.ret)r.t=mz(91,99,t);r.p=o.ret?[mz(-93,-72,t),mz(-95,-82,t),-60]:o.iso?[-91+t*2,-93+t*2,-60]:o.fle?[0,0]:o.ttb?[mz(-90,76,t),mz(-90,76,t),mz(-60,84,t)]:o.rec?[mz(-90,2,t),mz(-90,2,t),mz(-60,70,t)]:[mz(-90,20,t),mz(-93,-86,t),-20];if(o.alt)r.q=[-92,-94,-60];if(o.tij){r.p=[4+14*sen(t/2),4+14*sen(t/2),60];r.q=[4-14*sen(t/2),4-14*sen(t/2),60];}return r;},
  m:function(p){return op(p).anl?[['anilla',2.55]]:[['barra',0,2.19]];},a:['abd'],b:['obl','cua','ant']});
D('col',{f:function(t){return F.MOV.cg.f(t,'iso');},m:function(p){return op(p).anl?[['anilla',2.55]]:[['barra',0,2.19]];},a:['ant'],b:['dor','hom'],iso:1});
D('bal',{f:function(t){var g=-90+20*sen(t),M=[0,2.15],S=P(M,g,BZ),k=20*Math.sin(t*2*Math.PI);return {hom:S,t:g+180-k*.5,n:{m:M,s:-1,g:40},p:[g+k*.9,g+k*.8,g+60]};},m:[['barra',0,2.19]],a:['dor','abd'],b:['hom'],lin:1,T:2200,v:.25});
D('pul',{f:function(t){var M=[0,1.5],k=clave([[0,-90,88,-90,-92],[.4,-100,140,40,20],[.7,-160,260,160,200],[1,-268,90,-90,-92]],t),S=P(M,k[0],t>.45&&t<.98?.38+.17*Math.max(0,(t-.7)/.3):BZ);return {hom:S,t:k[1],n:{m:M,s:t>.5?-1:1,g:0},p:[k[2],k[3],k[3]]};},m:[['barra',0,1.535]],a:['dor','abd'],b:['bic','tri'],T:4200,v:.45});

/* Del cuelgue al invertido con el cuerpo recto */
D('inv',{f:function(t){var M=[0,1.6],b=-90-23*Math.sin(t*Math.PI),S=P(M,b,BZ),g=mz(90,268,t);return {hom:S,t:g,c:g-4,n:{m:M,s:1,g:60},p:[g-180,g-180,g-176]};},m:[['barra',0,1.635]],a:['dor','abd'],b:['hom','lum','tri'],T:4200,v:.55});
/* Giro en la barra, de frente: el cuerpo se estrecha al girar. mu = por encima de la barra */
D('gir',{f:function(t,p){var o=op(p),Y=o.mu?1.75:2.15,k=o.mu?clave([[0,.5,0,0],[.12,.53,0,0],[.34,-.12,0,0],[.44,-.5,1,40],[.56,-.62,1,300],[.66,-.53,0,360],[.84,-.52,0,360],[1,.5,0,360]],t):clave([[0,.515,0,0],[.14,.53,0,0],[.34,.16,0,0],[.44,.03,1,.18*(o.v||360)],[.6,.08,1,.8*(o.v||360)],[.7,.26,0,o.v||360],[.84,.53,0,o.v||360],[1,.515,0,o.v||360]],t);
    var c=Math.max(.16,Math.abs(Math.cos(k[2]*Math.PI/180))),S=[0,Y-k[0]],r=k[1],ar=o.mu&&k[0]<-.2,m=mp([.27,Y],[.13*c,S[1]-(ar?.2:-.2)],r),n=mp([-.27,Y],[-.13*c,S[1]-(ar?.2:-.2)],r);
    return {w:1,ah:.185*c,kh:1,hom:S,t:90,c:90,n:{m:m,s:ar?1:-1,g:ar?-90:90},f:{m:n,s:ar?-1:1,g:ar?-90:90},p:[-90+2*c,-92-12*r,-88],q:[-90-2*c,-88-12*r,-92]};},
  m:function(p){return op(p).mu?[['barraf',-.85,.85,1.78,.55]]:[['barraf',-.85,.85,2.18,1.0]];},a:['dor','abd'],b:['bic','hom','ant'],lin:1,T:2600,v:.5});
/* Del apoyo, caer hacia atrás por debajo de la barra y salir volando al frente */
D('sald',{f:function(t){var M=[0,1.55],q=.76,k=clave([[0,88,87,-92,-92],[.2,118,100,-52,-66],[.4,190,158,52,64],[.58,262,196,46,52],[.76,318,212,16,14],[.88,0,150,-26,-34],[1,0,86,-92,-93]],t),S,v=Math.max(0,(t-q)/(1-q)),A=P(M,318,BZ);
    if(t<=q)S=P(M,k[0],BZ-.004);else S=[mz(A[0],1.62,v),mz(A[1],1.405,v)+.42*v*(1-v)];
    return {hom:S,t:k[1],n:t<=q?{m:M,s:t<.3?-1:1,g:0}:[mz(150,-62,v),mz(140,-40,v)],p:[k[2],k[3],k[3]+(v>.6?88:20)]};},m:[SUE,['barra',0,1.535]],a:['abd','hom'],b:['dor','tri'],lin:1,T:3400,v:.62});
/* Piernas por encima de la barra, desde el apoyo */
D('vall',{f:function(t){var M=[0,1.4],k=clave([[0,.03,1.947,87,-92,-92],[.35,-.2,1.9,58,20,-70],[.62,-.24,1.86,66,30,16],[1,-.1,1.92,84,4,-4]],t),S=[k[0],k[1]];return {hom:S,t:k[2],n:{m:M,s:-1,g:0},p:[k[3],k[4],k[4]+60]};},m:[['barra',0,1.385]],a:['abd','tri'],b:['hom','cua'],T:3600,v:.6});

/* ===== Core ===== */
D('ls',{f:function(t,p){var o=op(p),h=o.par?(o.sub||o.osc||o.tra?1.05:.55):o.anl?.8:.05,M=[0,h+.03],g=o.g||0,u=(o.sub?t:1),S=[0,M[1]+BZ-.005],tt=mz(91,o.v?mz(100,112,Math.min(1,(o.v||0)/70)):92,u),le=o.v||g,z=o.sub||o.pul?0:(t-.5)*2;if(o.man){S=[.16,M[1]+.5];tt=mz(136,140,t);le=112;}
    var a=mz(o.par||o.anl?-88:-20,le,u)+z+(o.pul?t*12:0),r;if(o.tra){a=mz(0,68,t);tt=mz(92,112,t);}r={hom:S,t:tt,c:tt-6,n:{m:M,s:-1,g:o.par||o.anl?-20:200},p:o.tuck?[mz(-88,30,u),mz(-92,-110,u),-40]:[a,a,a+(o.man?0:50)]};if(o.alt)r.q=[-88,-92,-40];if(o.pen){r.p=[2,2,50];}return r;},
  m:function(p){var o=op(p);return [SUE].concat(o.par?[['paral',-.45,.45,o.sub||o.osc||o.tra?1.05:.55]]:o.anl?[['anilla',1.8]]:[]);},a:['abd','cua'],b:['tri','hom'],v:1});
D('pla',{f:function(t,p){var o=op(p),A=[0,.13],DD=PL+L.to,y=.045+L.br+.02,a=Math.asin((y-.13)/DD)*180/Math.PI,S=P(A,a,DD),C=P(A,a,PL),z=.006*Math.sin(t*Math.PI*2);S=[S[0],S[1]+z];if(o.saw){var d=mz(-.02,-.16,t);S[0]+=d;C[0]+=d;A[0]+=d;}
    var e=[P([0,.13],a,DD)[0],.05];return {cad:[C[0],C[1]+z],hom:S,c:a+8,n:[ang(S,e),0,0],p:{p:A,s:1,g:-76}};},m:[SUE],a:['abd'],b:['hom','glu','cua'],iso:1});
D('plaa',{f:function(t,p){var o=op(p);return F.MOV.fx.f(0,o.toq&&t>.5?'toq':'');},m:[SUE],a:['abd','hom'],b:['tri','glu'],iso:1,T:2000});
D('pll',{f:function(t){var a=17+t*1.2,A=[0,.1],C=P(A,a,PL),S=P(C,a,L.to);return {w:1,ah:.17,cad:C,hom:S,n:[-90,0,0],f:[92,92],p:[a+180,a+180,a+225],q:[a+180,a+180,a+225],c:a};},m:[SUE],a:['obl'],b:['abd','hom'],iso:1});
D('cr',{f:function(t,p){var o=op(p),C=[0,.1],tt=mz(176,o.sit?98:150,t),S=P(C,tt,L.to),r={cad:C,hom:S,c:tt-12*t-6,n:[tt-50,tt+60],p:{p:[.5,.07],s:1,g:0}};if(o.vup){r.p=[mz(4,62,t),mz(4,62,t),mz(20,80,t)];r.t=0;tt=mz(178,122,t);r.hom=P(C,tt,L.to);r.c=tt;r.n=[mz(176,62,t),mz(176,62,t)];}return r;},m:[SUE],a:['abd'],b:['obl']});
D('el',{f:function(t,p){var C=[0,.1],g=mz(4,86,t);return {cad:C,t:179,c:176,n:[2,0,0],p:[g,g,g+50]};},m:[SUE],a:['abd'],b:['cua']});
D('hb',{f:function(t,p){var o=op(p),g=o.roc?9*sen(t):(t-.5)*2,C=[0,.1+(o.roc?Math.abs(g)*.002:0)];return {cad:C,t:160+g,c:150+g,n:[163+g,165+g],p:[13+g,13+g,30+g]};},m:[SUE],a:['abd'],b:['cua','obl'],iso:1});
D('sup',{f:function(t){var g=t*3;return {cad:[0,.1],t:166-g,fr:-1,c:158-g,n:[163-g,160-g],p:[11+g,12+g,14]};},m:[SUE],a:['lum','glu'],b:['tra','isq'],iso:1});
D('ru',{f:function(t,p){var o=op(p),A=o.pie?[0,.13]:[0,.06],l=o.pie?PL:L.mu,M=[mz(o.pie?.62:.42,o.pie?1.74:1.36,t),.1],S=P(M,mz(o.pie?112:104,168,t),BZ),C=ik(A,S,l,L.to,1);
    return {cad:C,hom:S,c:ang(C,S)+4,n:{m:M,s:-1,g:0},p:o.pie?{p:A,s:1,g:-76}:[ang(C,A),180,182]};},m:[SUE,['rueda']],a:['abd'],b:['dor','hom','obl']});
D('fal',{f:function(t,p){var o=op(p),A=[0,.13],a=mz(o.a||50,(o.a||50)-17,t),S=P(A,a,PL+L.to),g=mz(a-86,a-16,t);return {cad:P(A,a,PL),hom:S,c:a+4,n:[g,g],p:{p:A,s:1,g:-76}};},m:[SUE,['anilla',2.2]],a:['abd'],b:['dor','hom']});
D('ktr',{f:function(t,p){var o=op(p),M=[1.3,.045],S=[1.3,.59],A=[mz(0,o.pik?.42:.52,t),.32],C;if(o.pik)C=ik(A,S,PL,L.to,1);else C=mp([.82,.5],[.86,.62],t);
    return {cad:C,hom:S,c:6,n:{m:M,s:-1,g:0},p:o.pik?{p:A,s:1,g:-90}:{p:A,s:1,g:-90}};},m:[SUE,['aropie',1.5]],a:['abd'],b:['hom','cua']});
D('df',{f:function(t,p){var o=op(p),S=[-.42,.52],g=mz(66,o.neg?8:6,t),C=P(S,g,L.to),r={cad:C,hom:S,c:184,n:{m:[-.905,.47],s:-1,g:-60},p:[g,g,g+20]};if(o.una)r.q=[g+70,g-40,g];return r;},m:[SUE,['caja',-.95,.12,.42]],a:['abd'],b:['dor','glu','obl'],v:.75});
D('hf',{f:function(t,p){var o=op(p),k=o.sub?t:1,g=mz(-46,0,k)+(o.sub?0:(t-.5)*1.6),S=[.5,1.12],r={w:1,ah:.17,hom:S,t:180+g,c:180+g,n:{m:[0,1.66],s:-1,g:180},f:{m:[0,.66],s:1,g:180}};var d=g;r.p=o.tuck?[d+58,d-70,d-60]:o.str?[d+20,d+20,d+20]:[d+2,d+2,d+2];r.q=o.tuck?[d+48,d-78,d-60]:o.str?[d-20,d-20,d-20]:[d-2,d-2,d-2];return r;},
  m:[['poste',0,2.05]],a:['obl','dor'],b:['hom','abd','tri'],iso:0,v:1});
D('lim',{f:function(t,p){var o=op(p),Y=2.15,g=90+66*Math.cos(t*Math.PI);if(o.sue)return {w:1,hom:[0,0],t:90,c:90,n:[0,2],f:[180,178],p:[g-4,g-4,g],q:[g+4,g+4,g],k:1};
    return {w:1,hom:[0,Y-.515],t:90,c:90,n:{m:[.26,Y],s:-1,g:90},f:{m:[-.26,Y],s:1,g:90},p:o.rod?[g-7,g-158,g-158]:[g-4,g-4,g],q:o.rod?[g+7,g-202,g-202]:[g+4,g+4,g]};},m:function(p){return op(p).sue?[]:[['barraf',-.8,.8,2.18,1.2]];},a:['obl','abd'],b:['dor'],r:[.45,.05,.45,.05],v:.25});
D('mc',{f:function(t,p){var A=.5-.5*Math.cos(t*2*Math.PI),b=F.MOV.fx.f(0,''),C=b.cad;function l(u){return [mz(202,-38,u),mz(202,-160,u),-80];}b.p=l(A);b.q=l(1-A);b.cad=[C[0],C[1]+.05];return b;},m:[SUE],a:['abd','cua'],b:['hom'],lin:1,T:900,v:.5});
D('ab90',{f:function(t){return {cad:[0,.1],t:mz(100,78,t),c:mz(96,70,t),n:[mz(-20,-10,t),mz(0,-5,t)],p:[mz(4,26,t),mz(4,26,t),60]};},m:[SUE],a:['abd','cua'],b:[]});
D('pte',{f:function(t){var C=[0,.62+t*.02],S=[-.42,.52],M=[-.6,.05];return {cad:C,hom:S,fr:1,c:-120,n:{m:M,s:1,g:180},p:{p:[.42,.07],s:1,g:0}};},m:[SUE],a:['lum','glu'],b:['hom','cua'],iso:1});
D('giro',{f:function(t){var g=t*34*Math.sin(1);return {w:1,cad:[0,.92],hom:[0,1.42],t:90+18*Math.sin(t*Math.PI*2),c:90+10*Math.sin(t*Math.PI*2),n:[-60,60],f:[240,120],p:[-86,-89,-80],q:[-94,-91,-100]};},m:[SUE],a:['obl'],b:['lum'],lin:1,T:2600,v:.25});

/* ===== Piernas ===== */
function sent(t,o){var A=[0,.07],h=mp([-.01,.915],o.hon?[-.22,.3]:[-.3,.45],t),tt=mz(89,o.hon?62:60,t);return {cad:h,t:tt,c:tt+mz(0,14,t),n:o.olim?[tt-198,tt+8,tt]:o.pes?[-62,60,80]:o.cad?[tt+150,tt-60]:[mz(-88,4,t),mz(-84,8,t)],p:{p:A,s:1,g:0}};}
D('sq',{f:function(t,p){var o=op(p);if(o.par){var z=t*.004;return {cad:[-.43,.5+z],t:90,n:[-80,-78],p:{p:[0,.07],s:1,g:0}};}
    if(o.sal){var v=Math.max(0,1-t/.3),u=Math.max(0,(t-.3)/.7),q=sent(u,o);if(v>0){var e=v*.26;return {cad:[0,.92+e],t:89,n:[mz(-86,-110,v),mz(-80,-105,v)],p:[-89,-91,-60-15*v]};}return q;}
    if(o.pul){return sent(.6+t*.4,o);}return sent(t,o);},
  m:function(p){var o=op(p),m=[SUE];if(o.par)m.push(['pared',-.55,1.4]);if(o.caj)m.push(['caja',-.68,-.2,.36]);if(o.pes)m.push(['pesa','n',90]);if(o.olim)m.push(['disco']);return m;},a:['cua','glu'],b:['isq','lum','adu']});
D('sumo',{f:function(t,p){var o=op(p),w=o.cer?.09:.4,e=0;if(o.sal){e=.26*Math.max(0,1-t/.28);t=Math.max(0,(t-.28)/.72);}var C=[0,mz(o.cer?.915:.84,.46,t)+e];if(e>0)return {w:1,cad:C,t:90,c:90,n:[-70,110],f:[250,70],p:{p:[w*.8,.07+e],s:1,g:-70},q:{p:[-w*.8,.07+e],s:-1,g:250}};return {w:1,cad:C,t:90,c:90,n:[-70,110],f:[250,70],p:{p:[w,.07],s:1,g:o.cer?-70:-30},q:{p:[-w,.07],s:-1,g:o.cer?-110:210}};},m:[SUE],a:['cua','adu','glu'],b:['gem']});
D('cos',{f:function(t,p){var o=op(p),x=t*.42,C=[-x,mz(.8,.36,t)];return {w:1,cad:C,t:90+t*6,c:90,n:[-70,110],f:[250,70],p:{p:[.52,.07],s:1,g:mz(-30,60,t)},q:{p:[-.52,.07],s:-1,g:210}};},m:[SUE],a:['adu','cua','glu'],b:['isq'],v:1});
D('zn',{f:function(t,p){var o=op(p),bul=o.bul,F1=[.36,.07+(o.def?.12:0)],B=bul?[-.62,.5]:[-.44,.15],C=mp([bul?.06:-.03,(bul?.86:.84)+(o.def?.1:0)],[bul?.02:-.04,.47],t),e=0;
    if(o.sal){var v=Math.max(0,1-t/.3);t=Math.max(0,(t-.3)/.7);C=mp([-.03,.84],[-.04,.47],t);if(v>0){e=v*.2;return {cad:[C[0],C[1]+e],t:88,n:[-60,40],f:[-120,-40],p:{p:[.3,.07+e],s:1,g:-20},q:bul?{p:B,s:1,g:200}:{p:[-.4,.15+e],s:1,g:-70}};}}
    return {cad:C,t:mz(90,bul?78:86,t),n:o.pes?[-62,60,80]:[-70,96],p:{p:F1,s:1,g:0},q:{p:B,s:1,g:bul?205:-66}};},
  m:function(p){var o=op(p),m=[SUE];if(o.bul)m.push(['caja',-1.05,-.5,.42]);if(o.def)m.push(['caja',.16,.62,.12]);if(o.pes)m.push(['pesa','n',90]);return m;},a:['cua','glu'],b:['isq','adu']});
D('pt',{f:function(t,p){var o=op(p),d=o.def?.35:0,A=[0,.07+d],C=mp([0,.915+d],[o.caj?-.34:-.22,(o.caj?.46:.3)+d],t),tt=mz(89,58,t),r={cad:C,t:tt,c:tt+14*t,n:[mz(-86,2,t),mz(-80,4,t)],p:{p:A,s:1,g:0},q:[mz(-88,-2,t),mz(-92,0,t),mz(0,70,t)]};
    if(o.shr){r.cad=mp([0,.915],[-.12,.42],t);r.t=mz(88,56,t);r.q=[mz(-94,-118,t),mz(-200,-196,t),180];}if(o.asi){r.n={m:[.52,1.05],s:-1,g:90};}return r;},
  m:function(p){var o=op(p),m=[SUE];if(o.caj)m.push(['caja',-.7,-.24,.36]);if(o.def)m.push(['caja',-.3,.24,.35]);if(o.asi)m.push(['poste',.57,1.7]);return m;},a:['cua','glu'],b:['isq','gem']});
D('ss',{f:function(t,p){var o=op(p),A=[0,.15],K=P(A,mz(89,o.hon?18:30,t),L.es),b=mz(90,o.hon?128:118,t),C=P(K,b,L.mu);return {cad:C,t:b-2,c:b-8,n:o.asi?{m:[.62,1.05],s:-1,g:90}:[b-150,b-60],p:[b+180,ang(K,A),-62]};},m:function(p){return op(p).asi?[SUE,['poste',.66,1.7]]:[SUE];},a:['cua'],b:['abd']});
D('nr',{f:function(t){var K=[0,.06],b=mz(90,138,t),C=P(K,b,L.mu);return {cad:C,t:b,n:[b-150,b-60],p:[b+180,180,182]};},m:[SUE],a:['cua'],b:['abd']});
D('nc',{f:function(t,p){var o=op(p),K=[0,.06],b=mz(90,o.med?48:12,t),C=P(K,b,L.mu);return {cad:C,t:b,c:b+6,n:[mz(-60,-50,t),mz(60,20,t)],p:[b+180,180,182]};},m:[SUE,['caja',-.52,-.34,.18]],a:['isq'],b:['glu','lum','gem']});
D('fc',{f:function(t,p){var o=op(p),S=[-.48,.09],F1=[mz(.84,.34,t),.09],C=P(S,mz(14,32,t),L.to),r={cad:C,hom:S,c:176,n:[0,0],p:{p:F1,s:1,g:80}};if(o.una)r.q=[mz(18,36,t),mz(18,36,t),90];return r;},m:function(p){return op(p).anl?[SUE,['aropie',1.5]]:[SUE];},a:['isq','glu'],b:['gem','lum']});
D('ge',{f:function(t,p){var o=op(p),h=o.esc?.14:0,y=.07+h+mz(o.esc?-.05:0,.085,t),A=[0,y],g=-mz(o.esc?-20:0,34,t),r={cad:[A[0]+(o.sen?-.36:-.005),o.sen?.52:A[1]+PL*.9995],t:90,n:[-86,-84],p:{p:A,s:1,g:g}};if(o.una)r.q=[-92,-170,-120];if(o.sol)r.cad=[-.14,y+.8];if(o.tib){var q=mz(0,34,t);r.cad=[-.16,.905];r.p={p:[0,.07],s:1,g:q};r.t=92;}return r;},
  m:function(p){var o=op(p),m=[SUE];if(o.esc)m.push(['caja',.05,.5,.14]);if(o.tib)m.push(['pared',-.32,1.6]);return m;},a:function(p){return op(p).tib?['tib']:['gem'];},b:[]});
D('pg',{f:function(t,p){var o=op(p),b=o.ban?.42:0,S=[-.5,.09+b],C=mp([-.03,.1+(b?.08:0)],[-.02,b?.47:.36],t),r={cad:C,hom:S,c:b?mz(150,176,t):178,n:b?[200,186]:[2,0],p:{p:[.42,.07],s:1,g:0}};if(o.una)r.q=[mz(26,-3,t),mz(20,-3,t),60];return r;},m:function(p){return op(p).ban?[SUE,['caja',-.98,-.44,.4]]:[SUE];},a:['glu'],b:['isq','lum']});
D('bd',{f:function(t,p){var o=op(p),A=[0,.07],C=mp([0,.915],[-.2,.84],t),tt=mz(89,o.una?6:16,t),r={cad:C,t:tt,c:tt+4,n:o.pes?[-90,-90]:o.una?[-90,-90]:[tt+150,tt-40],p:{p:A,s:1,g:0}};if(o.una)r.q=[mz(268,tt+180,t),mz(268,tt+180,t),mz(340,tt+210,t)];return r;},m:function(p){return op(p).pes?[SUE,['pesa','n',-90]]:[SUE];},a:['isq','glu'],b:['lum']});
D('sub',{f:function(t,p){var o=op(p),h=o.h||.42,A=[.36,.07+h],C=mp([-.02,.9],[.36,.9+h],t),r={cad:C,t:mz(78,88,t),n:[mz(-60,-86,t),mz(20,-80,t)],p:{p:A,s:1,g:0},q:{p:mp([-.18,.12],[.3,h+.2],t),s:1,g:mz(-60,-30,t)}};return r;},m:function(p){var o=op(p);return [SUE,['caja',.2,.8,o.h||.42]];},a:['cua','glu'],b:['isq','gem']});
D('scj',{f:function(t,p){var o=op(p),h=o.h||.5,k=clave([[0,[-.1,.915],89,[0,.07]],[.25,[-.35,.55],58,[0,.07]],[.55,[.35,1.15],80,[.35,.72]],[.78,[.42,h+.55],62,[.62,h+.07]],[1,[.6,h+.915],89,[.62,h+.07]]],t);return {cad:k[0],t:k[1],n:[mz(-130,-20,Math.max(0,Math.min(1,(t-.24)/.2))),mz(-120,-10,Math.max(0,Math.min(1,(t-.24)/.2)))],p:{p:k[2],s:1,g:0},q:o.una?[k[1]-140,k[1]-230,180]:null};},m:function(p){return [SUE,['caja',.38,1.0,op(p).h||.5]];},a:['cua','glu','gem'],b:['isq'],T:3200,r:[.55,.18,.02,.25],v:.5});
D('sh',{f:function(t,p){var k=clave([[0,[-.7,.915],88,[-.7,.07]],[.25,[-1.0,.58],56,[-.7,.07]],[.55,[0,1.0],70,[-.25,.4]],[.8,[.5,.6],62,[.75,.07]],[1,[.75,.915],89,[.75,.07]]],t);return {cad:k[0],t:k[1],n:t<.45?[mz(-130,20,Math.max(0,(t-.22)/.23)),mz(-120,20,Math.max(0,(t-.22)/.23))]:[mz(20,-86,Math.max(0,(t-.7)/.3)),mz(20,-84,Math.max(0,(t-.7)/.3))],p:{p:k[2],s:1,g:0}};},m:[SUE],a:['cua','glu','gem'],b:['isq'],T:3000,r:[.6,.15,.02,.23],v:.55});
D('pog',{f:function(t,p){var o=op(p),e=Math.abs(Math.sin(t*Math.PI))*.16,r={cad:[0,.915+e],t:90,n:[-70,-10],p:[-89,-91,-40-40*Math.min(1,e*8)]};if(o.una)r.q=[-70,-150,-160];return r;},m:[SUE],a:['gem'],b:['cua'],lin:1,T:700,v:.5});
D('tj',{f:function(t){var e=Math.sin(Math.min(1,t/.7)*Math.PI),u=t<.7?e:0,s=t>.7?Math.sin((t-.7)/.3*Math.PI)*.3:0;return {cad:[-.1*s,.915+u*.34-s*.5],t:90-s*50,n:[mz(-86,0,u),mz(-80,0,u)],p:u>0?[mz(-89,14,u),mz(-91,-80,u),-20]:{p:[0,.07],s:1,g:0}};},m:[SUE],a:['cua','glu','abd'],b:['gem'],lin:1,T:1500,v:.35});
D('pato',{f:function(t){var a=Math.sin(t*2*Math.PI);return {cad:[-.1,.36],t:72,n:[-40,40],p:{p:[.16+.16*a,.07+.05*Math.max(0,a)],s:1,g:0},q:{p:[.02-.16*a,.09+.05*Math.max(0,-a)],s:1,g:-20}};},m:[SUE],a:['cua','glu'],b:['adu','gem'],lin:1,T:1600});
D('pat',{f:function(t,p){var o=op(p);if(o.lat)return {w:1,cad:[0,.92],hom:[0,1.42],t:90,n:[-60,60],f:[240,120],p:[mz(-88,-48,t),mz(-90,-48,t),mz(-80,-40,t)],q:[-91,-90,-100]};return {cad:[0,.915],t:mz(89,78,t),n:[-40,30],p:[-89,-91,0],q:[mz(-92,-134,t),mz(-92,-134,t),mz(-20,-60,t)]};},m:[SUE],a:['glu'],b:['isq']});

/* ===== Los que no caben en un plano: se ven de verdad en 3D (js/pose3d.js); aquí, su versión plana más parecida ===== */
function como(id,a,x){var b=F.MOV[a[0]],o={f:function(t,p){return b.f(t,a[1]);},m:typeof b.m==='function'?function(){return b.m(a[1]);}:b.m,a:typeof b.a==='function'?b.a(a[1]):b.a,b:typeof b.b==='function'?b.b(a[1]):b.b};for(var k in x)o[k]=x[k];D(id,o);}
como('mal',['pl','']);como('vic',['fl',''],{a:['dor','bic'],b:['abd','tri','lum']});como('dra',['pt','']);como('zcr',['zn','']);como('fxt',['fx',''],{a:['pec','tri'],b:['obl','hom'],lin:1,T:6800,v:.38});como('fxq',['fx',''],{a:['pec','tri','hom'],b:['abd'],lin:1,T:4800,v:.62});
como('and',['hs','iso,lib'],{lin:1,T:1500,a:function(p){return /cue/.test(p)?['dor','ant']:['hom'];},b:function(p){return /cue/.test(p)?['bic','abd']:['tri','abd','tra'];}});como('pat2',['zn','sal'],{a:['glu','cua'],b:['adu','gem'],r:[.42,.08,.42,.08],T:1800,v:0});como('com',['dm','']);como('plc',['fxarr',''],{a:['bic','pec'],b:['hom']});
como('rot',['fp',''],{a:['obl'],b:['dor','tra'],lin:1,T:3600,v:.25});como('ela',['fp','a52'],{a:['hom'],b:['tra','obl']});como('fxg',['fx','exp'],{lin:1,T:3200,v:.52});como('gra',['fx','spi'],{b:['hom','obl','abd']});
como('cad',['mu',''],{a:['dor','abd'],b:['pec','hom','tri','bic'],lin:1,T:11000,v:.68});

/* ===== Cardio, movilidad y kettlebell ===== */
D('bur',{f:function(t){var k=clave([[0,[0,.915],89,[.05,.95],[0,.07]],[.16,[-.18,.38],40,[.36,.05],[0,.07]],[.32,[-.24,.42],14,[.36,.05],[-1.05,.13]],[.46,[-.28,.175],5,[.36,.05],[-1.08,.13]],[.6,[-.24,.42],14,[.36,.05],[-1.05,.13]],[.74,[-.18,.38],40,[.36,.05],[0,.07]],[.88,[0,1.12],89,[.06,2.05],[0,.28]],[1,[0,.915],89,[.05,.95],[0,.07]]],t);return {cad:k[0],t:k[1],n:{m:k[2],s:-1,g:t>.78&&t<.95?90:0},p:{p:k[3],s:1,g:t>.25&&t<.66?-76:t>.8&&t<.95?-60:0}};},m:[SUE],a:['pec','cua','abd'],b:['hom','tri','glu'],lin:1,T:3600,v:.3});
D('jj',{f:function(t){var u=.5-.5*Math.cos(t*2*Math.PI),e=Math.abs(Math.sin(t*2*Math.PI))*.05;return {w:1,cad:[0,mz(.92,.86,u)+e],hom:[0,mz(1.42,1.36,u)+e],t:90,c:90,n:[mz(-78,62,u),mz(-80,80,u)],f:[mz(258,118,u),mz(260,100,u)],p:{p:[mz(.1,.38,u),.07+e],s:1,g:-50},q:{p:[mz(-.1,-.38,u),.07+e],s:-1,g:230}};},m:[SUE],a:['hom','gem'],b:['cua','adu'],lin:1,T:1100,v:.5});
D('ska',{f:function(t,p){var o=op(p),A=.5-.5*Math.cos(t*2*Math.PI),e=Math.abs(Math.sin(t*2*Math.PI))*.05,k=o.spr?74:88;function l(u){return [mz(-96,o.spr?14:6,u),mz(o.spr?-150:-94,o.spr?-100:-92,u),mz(-50,-20,u)];}return {cad:[0,.9+e],t:k,n:[mz(-130,-40,1-A),mz(-40,50,1-A)],f:[mz(-130,-40,A),mz(-40,50,A)],p:l(A),q:l(1-A)};},m:[SUE],a:['cua','gem'],b:['abd','glu'],lin:1,T:800,v:.5});
D('epi',{f:function(t){var tt=mz(92,34,t);return {cad:[0,.1],t:tt,c:tt-6,n:[mz(0,2,t),mz(0,0,t)],p:[2,1,86]};},m:[SUE],a:['isq'],b:['lum','gem'],v:1,T:5000});
D('pan',{f:function(t){return {w:1,cad:[0,.1],hom:[0,mz(.6,.34,t)],t:90,c:90,n:[mz(-50,-10,t),-20],f:[mz(230,190,t),200],p:[6,4,60],q:[174,176,120]};},m:[SUE],a:['adu'],b:['isq'],v:1,T:5000});
D('flx',{f:function(t){return {cad:mp([-.05,.52],[.06,.46],t),t:90,n:[-60,20],p:{p:[.42,.07],s:1,g:0},q:[mz(-112,-128,t),180,182]};},m:[SUE],a:['cua'],b:['glu'],T:5000,iso:1});
D('pro',{f:function(t){return sent(1,{hon:1});},m:[SUE],a:['adu'],b:['cua','gem'],iso:1});
D('disl',{f:function(t){var g=mz(-62,252,t);return {cad:[0,.915],t:90,c:90,n:[g,g,g],p:[-89,-91,0]};},m:[SUE,['palo']],a:['hom','pec'],b:['tra'],T:5200,v:.42});
D('epec',{f:function(t){return {w:1,cad:[-.04*t,.92],hom:[-.02-.06*t,1.42],t:93+3*t,c:92,n:{m:[.42,1.66],s:-1,g:90},f:[250,265],p:[-84,-88,-60],q:[-96,-92,-100]};},m:[SUE,['poste',.47,2]],a:['pec'],b:['bic','hom'],T:5000,iso:1});
D('ehom',{f:function(t){var A=[0,.07],S=mp([.56,1.06],[.56,.86],t),C=mp([.03,.98],[.02,.965],t);return {cad:C,hom:S,c:ang(C,S)-6,n:{m:[1.08,.98],s:1,g:0},p:{p:A,s:1,g:0}};},m:[SUE,['barra',1.1,.95]],a:['hom','dor'],b:['tra','pec'],T:5000});
D('etor',{f:function(t){var C=[-.02,.49],S=mp([.45,.62],[.46,.49],t);return {cad:C,hom:S,c:ang(C,S)-8,n:[ang(S,[.72,.47]),mz(120,142,t)],p:[-88,180,182]};},m:[SUE,['caja',.58,1.12,.42]],a:['tra','dor'],b:['tri','hom'],T:5000});
D('gat',{f:function(t){return {cad:[-.36,.52+.03*t],hom:[.12,.58-.03*t],c:mz(24,-30,t),n:{m:[.14,.045],s:-1,g:0},p:[-88,180,182]};},m:[SUE],a:['lum'],b:['abd'],T:4000});
D('oso',{f:function(t,p){var o=op(p),u=o.pre?t:0;return {cad:[-.4,mz(.56,.62,u)],hom:o.esc?[.1,mz(.59,.535,t)]:mp([.1,.59],[.12,.3],u),c:mz(8,-20,u),n:{m:[.12,.045],s:-1,g:0},p:[-72,190,-76]};},m:[SUE],a:['hom'],b:['abd','tri']});
D('kb',{f:function(t,p){var o=op(p),q;
    if(o.sw){var h=sent(0,{}),u=t;return {cad:mp([-.24,.8],[0,.915],u),t:mz(26,90,u),c:mz(34,90,u),n:[mz(-128,-2,u),mz(-130,0,u)],p:{p:[0,.07],s:1,g:0}};}
    if(o.pre)return {cad:[0,.915],t:90,n:[mz(-40,88,t),mz(82,90,t)],f:[-94,-90],p:{p:[0,.07],s:1,g:0}};
    if(o.thr){q=t<.5?sent(1-t*2,{pes:1}):{cad:[0,.915],t:90,p:{p:[0,.07],s:1,g:0}};if(t>=.5){var v=(t-.5)*2;q.n=[mz(-40,88,v),mz(82,90,v)];}else q.n=[-40,82];return q;}
    if(o.sna){var k=clave([[0,[-.24,.78],24,-120,-122],[.4,[0,.915],88,-10,20],[.7,[-.05,.88],88,60,80],[1,[0,.915],90,88,90]],t);return {cad:k[0],t:k[1],n:[k[2],k[3]],f:[-100,-90],p:{p:[0,.07],s:1,g:0}};}
    if(o.cln){var c=clave([[0,[-.24,.78],24,-120,-122],[.5,[0,.915],86,-60,20],[1,[0,.915],90,-46,80]],t);return {cad:c[0],t:c[1],n:[c[2],c[3]],f:[-100,-90],p:{p:[0,.07],s:1,g:0}};}
    if(o.row)return {cad:[-.2,.8],t:22,c:26,n:[mz(-90,-168,t),mz(-90,-92,t)],f:[-60,-62],p:{p:[.1,.07],s:1,g:0},q:{p:[-.42,.1],s:1,g:-20}};
    if(o.cur)return {cad:[0,.915],t:90,n:[-88,mz(-86,62,t)],p:{p:[0,.07],s:1,g:0}};
    if(o.flo)return {cad:[0,.1],hom:[-.5,.1],c:178,n:[mz(-4,88,t),mz(88,90,t)],f:[2,0],p:{p:[.42,.07],s:1,g:0}};
    return {cad:mp([0,.915],[-.2,.84],t),t:mz(89,20,t),n:[-90,-90],p:{p:[0,.07],s:1,g:0}};},
  m:function(p){var o=op(p);return [SUE,['pesa','n',o.sw?0:-90]];},a:function(p){var o=op(p);return o.pre||o.thr?['hom','tri']:o.cur?['bic']:o.row?['dor']:o.flo?['pec','tri']:['glu','isq'];},b:function(p){var o=op(p);return o.pre?['tra']:o.thr?['cua','glu']:o.cur?['ant']:o.row?['bic','tra']:o.flo?['hom']:o.sna||o.cln?['hom','tra']:['lum','ant'];},v:1});

if(typeof module!=='undefined'&&module.exports)module.exports=F;
})(typeof window!=='undefined'?window:this);
