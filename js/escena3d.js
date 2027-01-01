/* Kinetic Pro 4 · escena 3D: material (barras, anillas, cajones…), músculos que trabajan, cámara y visor que se gira con el dedo.
   Un solo motor gráfico pinta todas las figuras de la pantalla; cada una es un lienzo normal. */
(function(raiz){
'use strict';
var M=Math,R=M.PI/180,F,K,S3;
function usa(f,k,s){F=f;K=k;S3=s;}
var ACERO=[.46,.46,.48],HIERRO=[.10,.10,.105],MADERA=[.55,.34,.17],CINTA=[.055,.055,.06],CAJA=[.105,.092,.080],ROJO=[.62,.10,.06];
/* ---------- Músculos ---------- */
var MM={hom:{hoa:1,hol:.75},tri:{tri:1},bic:{bic:1},ant:{ant:1},pec:{pec:1,ser:.35},dor:{dor:1,rom:.3},tra:{tra:1,rom:.9},lum:{lum:1},abd:{abd:1,ser:.25},obl:{obl:1,ser:.5},glu:{glu:1},cua:{cua:1},isq:{isq:1},adu:{adu:1},gem:{gem:1},tib:{tib:1}};
function lista(x,p){return (typeof x==='function'?x(p):x)||[];}
function activos(id,par){
  var d=F.MOV[id],a=lista(d.a,par),b=lista(d.b,par),o={},tira=a.concat(b),atras=(tira.indexOf('dor')>=0||tira.indexOf('tra')>=0)&&tira.indexOf('pec')<0&&!/^(hs|pk|wallw|prs|wsl|kb|hf|disl)$/.test(id);
  function pon(l,k){l.forEach(function(m){var x=MM[m]||{};if(m==='hom'&&atras)x={hop:1,hol:.45};for(var n in x)o[n]=M.max(o[n]||0,x[n]*k);});}
  pon(b,.42);pon(a,1);return o;
}
/* La tensión sube donde cuesta más: cerca del final del recorrido */
function pulso(o,t,iso){var r={},k=iso?.9+.1*M.sin(t*M.PI):.62+.38*t;for(var n in o)r[n]=o[n]*k;return r;}
/* ---------- Material ---------- */
function piezas(P,suelo){
  var V=K.V,L=[],g=P.g||.22,ALT=suelo;function cil(a,b,r,c,m,al){L.push({f:'cil',m:K.entre(a,b,r),c:c||ACERO,b:m==null?.9:m,a:al});}
  function cj(c,t,col,al,gi){L.push({f:'caja',m:K.caja(c,t,gi),c:col||CAJA,b:.05,a:al});}
  function pt(x,y,z){return P.w?[x,y,z||0]:[z||0,y,x];}
  function disco(c,ej,r,gr,col){ej=V.uni(ej);cil(V.mas(c,ej,-gr/2),V.mas(c,ej,gr/2),r,col||HIERRO,.35);cil(V.mas(c,ej,-gr/2-.004),V.mas(c,ej,gr/2+.004),r*.30,ACERO,.9);}
  function aro(c,r,ej,x,col){L.push({f:'aro',m:K.aroM(c,r,ej,x),c:col||MADERA,b:.25});}
  var ho=mezc(P.hipL,P.hipR,.5);
  P.mat.forEach(function(e){var k=e[0],i,x;
    if(k==='barra'){var a=P.barra?P.barra[P.brz.L.una?'R':'L']:null,b=P.barra?P.barra.R:null,z=a?(a[2]+b[2])/2:e[1],y=a?(a[1]+b[1])/2:e[2],w=M.max(.78,g+.42);
      cil([-w,y,z],[w,y,z],.0155);[-w,w].forEach(function(q){cil([q,ALT,z],[q,y+.05,z],.026,HIERRO,.4);cil([q,ALT,z-.32],[q,ALT,z+.32],.022,HIERRO,.4);});}
    else if(k==='barraf'){var ym=P.barra?(P.barra.L[1]+P.barra.R[1])/2:e[3],zm=P.barra?(P.barra.L[2]+P.barra.R[2])/2:0;cil([e[1],ym,zm],[e[2],ym,zm],.0155);[e[1],e[2]].forEach(function(q){cil([q,ALT,zm],[q,ym+.05,zm],.026,HIERRO,.4);cil([q,ALT,zm-.32],[q,ALT,zm+.32],.022,HIERRO,.4);});}
    else if(k==='paral'){['L','R'].forEach(function(s){var c=P.barra?P.barra[s]:[s==='L'?g:-g,e[3],0],xx=c[0],yy=c[1],z1=e[1],z2=e[2];cil([xx,yy,z1],[xx,yy,z2],.019);[z1+.1,z2-.1].forEach(function(q){cil([xx,ALT,q],[xx,yy,q],.019,HIERRO,.4);if(yy-ALT<.7)cil([xx-.11,ALT+.015,q],[xx+.11,ALT+.015,q],.016,HIERRO,.4);});});}
    else if(k==='pared')cj(P.w?[e[1],e[2]/2,0]:[0,e[2]/2,e[1]+(e[1]>(P.pel[2])?.03:-.03)],P.w?[.05,e[2],1.6]:[1.7,e[2],.05],[.12,.115,.11],.55);
    else if(k==='caja')cj(pt((e[1]+e[2])/2,e[3]/2),P.w?[e[2]-e[1],e[3],.6]:[M.max(.56,g*2+.24),e[3],e[2]-e[1]],CAJA);
    else if(k==='anilla')['L','R'].forEach(function(s){if(P.brz&&P.brz[s].una)return;var c=S3.puno(P,s),sg=s==='L'?1:-1,ab=P['wr'+s][1]>c[1]+.02,ou=ab?.055:0,lat=V.por(P.izq,sg),ce=V.mas(V.sum(c,[0,.108,0]),lat,ou),hl=P['hl'+s],ej=V.cru([0,1,0],hl);if(V.lar(ej)<.2)ej=[0,0,1];
        aro(ce,.108,ej,[0,1,.01]);var tp=[ce[0]+lat[0]*ou*.6,e[1]+.25,ce[2]+lat[2]*ou*.6];cil(V.sum(ce,[0,.108,0]),tp,.0085,CINTA,.1);});
    else if(k==='aropie')['L','R'].forEach(function(s){var c=P['an'+s],q=V.sum(c,[0,.07,0]);aro(q,.12,[1,0,.001],[0,1,.01],CINTA);cil(V.sum(q,[0,.12,0]),[c[0],e[1]+1,c[2]],.0085,CINTA,.1);});
    else if(k==='rueda'){var m=mezc(P.wrL,P.wrR,.5),r0=.095,cc=[m[0],r0,m[2]];disco(cc,[1,0,0],r0,.05,[.07,.07,.075]);cil([cc[0]-.17,r0,cc[2]],[cc[0]+.17,r0,cc[2]],.014,ROJO,.2);}
    else if(k==='cuerda'){var za=(S3.puno(P,'L')[2]+S3.puno(P,'R')[2])/2;cil([0,ALT,za],[0,e[2]+.6,za],.019,[.50,.40,.27],.05);}
    else if(k==='pesa'){var s=e[1]==='f'?'L':'R',h=P.brz&&P.brz.L.una?S3.puno(P,s):mezc(S3.puno(P,'L'),S3.puno(P,'R'),.5),an=(e[2]==null?-90:e[2])*R,di=P.w?[M.cos(an),M.sin(an),0]:[0,M.sin(an),M.cos(an)],gob=e[2]===90,bo=gob?V.mas(h,[0,1,0],.035):V.mas(h,di,.13);L.push({f:'bola',m:esf(bo,.088),c:[.085,.085,.09],b:.5});aro(V.mas(h,di,.045),.05,[0,M.cos(an),-M.sin(an)],[1,0,0],[.2,.2,.21]);}
    else if(k==='disco'){var mm=mezc(S3.puno(P,'L'),S3.puno(P,'R'),.5);cil([mm[0]-.95,mm[1],mm[2]],[mm[0]+.95,mm[1],mm[2]],.0145);[-1,1].forEach(function(q){disco([mm[0]+q*.74,mm[1],mm[2]],[1,0,0],.215,.045,HIERRO);disco([mm[0]+q*.80,mm[1],mm[2]],[1,0,0],.17,.035,ROJO);});}
    else if(k==='lastre'){var f=V.mas(ho,P.fro,.115),ba=V.sum(f,[0,-.34,0]),aa=V.mas(f,P.izq,.10),bb=V.mas(f,P.izq,-.10);cil(aa,V.sum(ba,[0,.10,0]),.005,ACERO);cil(bb,V.sum(ba,[0,.10,0]),.005,ACERO);disco(ba,P.fro[1]*P.fro[1]<.6?[P.fro[0],0,P.fro[2]]:[0,0,1],.155,.04,ROJO);}
    else if(k==='pelota')L.push({f:'bola',m:esf(pt(e[1],e[2]),.115),c:[.42,.15,.08],b:.1});
    else if(k==='esterilla'&&0)cj([0,ALT+.008,(e[1]+e[2])/2],[e[4]-e[3]+.1,.016,e[2]-e[1]],[.13,.125,.13]);
    else if(k==='poste'&&P.ag==='q'){var qa=S3.puno(P,'L'),qb=S3.puno(P,'R'),qx=(qa[0]+qb[0])/2,qz=(qa[2]+qb[2])/2;cil([qx,ALT,qz],[qx,e[2]+.25,qz],.021,ACERO,.9);}
    else if(k==='poste')cil(pt(e[1],ALT),pt(e[1],e[2]+.25),.024,ACERO,.9);
    else if(k==='palo'){var c1=S3.puno(P,'L'),c2=S3.puno(P,'R'),du=V.uni(V.res(c2,c1));cil(V.mas(c1,du,-.16),V.mas(c2,du,.16),.014,MADERA,.15);}
  });
  return L;
}
/* Moño para la atleta */
function pelo(P,sx){if(!sx)return [];var V=K.V,c=V.mas(V.mas(P.cab,P.cup,.104),P.cfr,-.106);return [{f:'bola',m:esf(c,.037),c:[.040,.034,.030],b:0},{f:'bola',m:esf(V.mas(V.mas(P.cab,P.cup,.094),P.cfr,-.082),.030),c:[.040,.034,.030],b:0}];}
function mezc(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];}
function esf(c,r){return new Float32Array([r,0,0,0,0,r,0,0,0,0,r,0,c[0],c[1],c[2],1]);}
/* ---------- Encuadre ---------- */
var CUA={},PUN=['pel','nb','cab','shL','shR','elL','elR','wrL','wrR','hipL','hipR','knL','knR','anL','anR','toeL','toeR'];
/* Mira todo el recorrido y saca: suelo, centro, puntos extremos y desde dónde se ve mejor */
function cuadro(id,par){
  var k=id+'|'+par;if(CUA[k])return CUA[k];var l=[],mn=9,i,c=S3.D[id]||{},V=K.V;
  for(i=0;i<=8;i++){var P=S3.pose(id,par,i/8);PUN.forEach(function(n){var q=P[n];if(!q)return;l.push([q[0],q[1],q[2],n==='cab'?.16:/^(pel|hip|sh)/.test(n)?.13:.07]);if(q[1]<mn)mn=q[1];});if(i===0)var P0=P;}
  var su=P0.mat.some(function(e){return e[0]==='suelo'||e[0]==='esterilla';})?0:M.min(0,mn-.16);
  P0.mat.forEach(function(e){if(e[0]==='barra'&&P0.barra){l.push([.5,P0.barra.L[1],P0.barra.L[2],.05],[-.5,P0.barra.L[1],P0.barra.L[2],.05]);}if(e[0]==='paral'&&P0.barra)l.push([P0.g,P0.barra.L[1],e[1]+.15,.02],[-P0.g,P0.barra.L[1],e[2]-.15,.02]);if(e[0]==='caja')l.push(P0.w?[(e[1]+e[2])/2,0,0,.02]:[0,0,(e[1]+e[2])/2,.02]);if(e[0]==='anilla')['L','R'].forEach(function(s){var q=P0['wr'+s];l.push([q[0],q[1]+.3,q[2],.02]);});});
  var az=c.cam!=null?c.cam:P0.w?(c.fro&&c.fro[1]<0?180:22):-52;
  return CUA[k]={su:su,l:l,az:az,el:c.el==null?(P0.w?8:11):c.el,w:P0.w};
}
/* Cámara que encaja todos los puntos en un marco con esa proporción */
function camara(q,az,el,asp,zoom,fov){
  var V=K.V,a=az*R,e=el*R,d=[M.sin(a)*M.cos(e),M.sin(e),M.cos(a)*M.cos(e)],f=V.por(d,-1),s=V.uni(V.cru(f,[0,1,0])),u=V.cru(s,f),x0=9,x1=-9,y0=9,y1=-9,z1=-9;
  q.l.forEach(function(p){var x=V.esc(p,s),y=V.esc(p,u),z=V.esc(p,d),r=p[3];if(x-r<x0)x0=x-r;if(x+r>x1)x1=x+r;if(y-r<y0)y0=y-r;if(y+r>y1)y1=y+r;if(z>z1)z1=z;});
  fov=fov||.44;var cz=0;q.l.forEach(function(p){cz+=V.esc(p,d);});cz/=q.l.length;
  var h=M.max(y1-y0,(x1-x0)/asp)*1.06,di=h/2/M.tan(fov/2)+(z1-cz)*.55;di/=zoom||1;
  var c=V.sum(V.sum(V.por(s,(x0+x1)/2),V.por(u,(y0+y1)/2)),V.por(d,cz));return {o:V.mas(c,d,di),c:c,fov:fov,d:di};
}
/* Escena completa de un movimiento en un instante */
function escena(cod,t,o){
  o=o||{};var x=F.parte(cod),id=x[0],par=x[1],d=F.MOV[id],P=S3.pose(id,par,t),q=cuadro(id,par),act=o.sin?{}:pulso(activos(id,par),t,d.iso);
  var cam=camara(q,(o.az==null?q.az:o.az),(o.el==null?q.el:o.el),o.asp||1,o.zoom||1),c=cam.c;
  return {cuerpos:[{P:P,sexo:o.sexo||0,act:act}],piezas:piezas(P,q.su).concat(pelo(P,o.sexo)),cam:cam,cen:[c[0],M.max(q.su+.6,c[1]-.1),c[2]],ysuelo:q.su,rsuelo:M.max(1.9,cam.d*.62),radio:1.9,P:P,q:q};
}
/* El cuerpo de pie, para pintar encima lo trabajado. o = {act, col, az, el, asp, sexo, res, oscuro} */
function cuerpo(o){
  var P=S3.parado(o.res),az=(o.az||0)*R,el=(o.el==null?4:o.el)*R,h=o.alto||1.92,fov=.34,asp=o.asp||1,an=.98,di=M.max(h,an/asp)/2/M.tan(fov/2)/(o.zoom||1),c=[0,o.cy==null?.905:o.cy,0],d=[M.sin(az)*M.cos(el),M.sin(el),M.cos(az)*M.cos(el)];
  return {cuerpos:[{P:P,sexo:o.sexo||0,act:o.act||{},col:o.col,con:0,brillo:o.brillo==null?.55:o.brillo,piel:o.oscuro?[.235,.215,.195]:null}],piezas:pelo(P,o.sexo),cam:{o:K.V.mas(c,d,di),c:c,fov:fov},cen:[0,.9,0],ysuelo:0,rsuelo:o.rsuelo||1.25,P:P,suelo:o.suelo};
}
var API={cuerpo:cuerpo,usa:usa,escena:escena,cuadro:cuadro,camara:camara,piezas:piezas,pelo:pelo,activos:activos,pulso:pulso,mezc:mezc};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else{raiz.KPEscena=API;usa(raiz.KPFigura,raiz.KP3D,raiz.KPPose);}
})(typeof window!=='undefined'?window:this);
