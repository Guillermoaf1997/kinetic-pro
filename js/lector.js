/* Kinetic Pro 4 · la cámara lee tu combo.
   Haces tu línea delante del móvil, de lado, y aquí se reconoce qué es cada cosa: qué palanca, cuántos segundos, cuántas dominadas. No hay reglas
   escritas a mano para cada figura: se mide tu postura y se compara con la de nuestro atleta en cada elemento del aparato (js/combo3d.js).
   No sabe nada de la pantalla. */
(function(raiz){
'use strict';
var M=Math,nodo=typeof module!=='undefined'&&module.exports,G=180/M.PI,C3,S3,C,K;
function usa(o){C3=o.C3;S3=o.S3;C=o.C;K=o.K;REF={};}

/* ---------- Medir una postura vista de lado ----------
   p = 33 puntos {x, y (hacia abajo), v} con la misma escala en los dos ejes. Todo se mide en troncos, así da igual lo lejos que estés */
function dis(a,b){return M.hypot(a.x-b.x,a.y-b.y);}
function ang(a,b,c){var x=a.x-b.x,y=a.y-b.y,u=c.x-b.x,w=c.y-b.y;return M.acos(M.max(-1,M.min(1,(x*u+y*w)/M.max(1e-6,M.hypot(x,y)*M.hypot(u,w)))))*G;}
function rasgos(p,T0,mir,ba){
  function me(a,b){var i=p[a].v*p[a].v+.02,j=p[b].v*p[b].v+.02,s=i+j;return {x:(p[a].x*i+p[b].x*j)/s,y:(p[a].y*i+p[b].y*j)/s,v:M.max(p[a].v,p[b].v)};}
  function pe(fn,ix){var s=0,w=0;[0,1].forEach(function(z){var q=1;ix.forEach(function(k){q=M.min(q,p[k+z].v);});q=q*q+.01;s+=fn(z)*q;w+=q;});return s/w;}
  var H=me(11,12),Q=me(23,24),T=dis(H,Q),R=me(15,16),N=me(25,26),B=me(27,28),O=me(7,8),z=p[0],E=T0||T,o={T:T,vis:M.min(H.v,Q.v),vm:R.v,vp:M.min(N.v,B.v)};
  o.tr=M.atan2(Q.y-H.y,M.abs(Q.x-H.x))*G;
  /* boca abajo o invertido, los brazos quedan detrás y el modelo se los inventa: si se sabe dónde está la barra, las manos están ahí */
  var bb=ba&&o.tr<38&&H.y-ba.y>.15*E&&dis(ba,R)<1.5*E&&dis(ba,H)<1.9*E;if(bb){R={x:ba.x,y:ba.y,v:.9};o.vm=.9;}o.hv=(H.y-R.y)/E;
  o.ca=pe(function(k){var h=p[23+k],n=p[25+k];return ang({x:h.x+H.x-Q.x,y:h.y+H.y-Q.y},h,n);},[23,25]);
  o.ro=pe(function(k){return ang(p[23+k],p[25+k],p[27+k]);},[23,25,27]);
  o.co=pe(function(k){return ang(p[11+k],p[13+k],p[15+k]);},[11,13,15]);
  if(bb){var dh=M.min(1.1,dis(H,R)/E);o.co=M.max(o.co,M.acos(M.max(-1,M.min(1,(.611-dh*dh)/.611)))*G);} /* y el codo sale de lo lejos que está el hombro */
  o.lp=pe(function(k){return dis(p[23+k],p[25+k])+dis(p[25+k],p[27+k]);},[23,25,27])/M.max(.02,T);
  o.pv=(B.y-R.y)/E; /* pies respecto a las manos: negativo, por encima */
  o.hx=(R.x-H.x)*(Q.x>=H.x?1:-1)/M.max(.02,T); /* tumbado: cuánto van las manos hacia la cadera */
  o.ab=M.min(1,M.min(p[27].v,p[28].v)>.25?dis(p[27],p[28])/M.max(.02,T):0); /* piernas abiertas: los pies se ven separados */
  /* hacia dónde miras cuando estás de pie o colgado: +1 derecha, -1 izquierda */
  o.fr=M.abs(p[11].x-p[12].x)/M.max(.02,T);
  o.mi=z.v>.4?M.max(-1,M.min(1,(z.x-O.x)/(.16*E))):0;
  /* boca arriba (+) o boca abajo (-) con el cuerpo tumbado: la cara, hacia dónde doblan las caderas y por qué lado han salido los pies */
  var s=0,w=.001,y=z.v>.35?M.max(-1,M.min(1,(O.y-z.y)/(.13*E))):0;s+=y*.9;w+=M.abs(y)*.9;
  if(o.ca<150){var k=M.max(-1,M.min(1,(Q.y-N.y)/(.3*E)));s+=k*1.5;w+=M.abs(k)*1.5;}
  if(mir){var d=M.max(-1,M.min(1,(Q.x-H.x)/(.6*E)))*(mir>0?1:-1);s+=d*1.3*M.min(1,M.abs(mir)*1.6);w+=M.abs(d)*1.3*M.min(1,M.abs(mir)*1.6);}
  o.cara=w>.25?s/w:0;return o;
}
/* Nuestro atleta, visto por una cámara: los mismos 33 puntos que da el móvil. cam = {gi: giro en grados, di: distancia, al: altura} o nada (plano) */
function maniqui(P,cam){
  var V=K.V,l=[],lat=P.izq,c=P.cab,f=P.cfr||P.fro,gi=(cam&&cam.gi||0)/G,i;
  function pon(j,q,v){var x=q[2]*M.cos(gi)+q[0]*M.sin(gi),z=q[0]*M.cos(gi)-q[2]*M.sin(gi),y=q[1];if(cam&&cam.di){var d=cam.di-z,e=1/(d*.9);l[j]={x:x*e,y:-(y-cam.al)*e,z:-z*e,v:v==null?.95:v};}else l[j]={x:x,y:-y,z:-z,v:v==null?.95:v};}
  pon(0,V.mas(c,f,.11));for(i=1;i<11;i++)pon(i,V.mas(V.mas(c,f,i<7?.09:.07),lat,(i%2?1:-1)*.03));pon(7,V.mas(c,lat,.075));pon(8,V.mas(c,lat,-.075));
  [['sh',11],['el',13],['wr',15],['hip',23],['kn',25],['an',27],['toe',31]].forEach(function(z){pon(z[1],P[z[0]+'L']);pon(z[1]+1,P[z[0]+'R']);});
  for(i=17;i<23;i++)pon(i,P[i%2?'wrL':'wrR']);pon(29,P.anL);pon(30,P.anR);return l;
}
/* ---------- Posturas de referencia de cada aparato ---------- */
var REF={};
function referencias(ap){
  if(REF[ap])return REF[ap];var E=C3.EL[ap],l=[];
  function mete(k,cod,t,neu){var P=C3.en(ap,cod,t),r=rasgos(maniqui(P));r.k=k;r.neu=neu||0;r.cod=cod;r.fam=neu?'':/^[fkq]\d/.test(k)?k.charAt(0):/^(ls|lt|vs)$/.test(k)?'l':k;l.push(r);}
  Object.keys(E).forEach(function(k){var d=E[k];if(d[2]!=='s'||k==='ml')return;mete(k,d[1],C3.quieto(d[1]));});
  (ap==='b'?[['dm:',0],['dm:',1],['dm:',.5],['mu:',1],['fd:bar',1]]:ap==='a'?[['dm:anl',0],['dm:anl',1],['dm:anl',.5],['fd:anl',0],['fd:anl',1]]:ap==='p'?[['fd:',0],['fd:',1]]:[['fx:',0],['fx:',1]]).forEach(function(z,i){mete('n'+i,z[0],z[1],1);});
  return REF[ap]=l;
}
/* Cuánto se parecen: 1 es «a un paso de tolerancia» */
function parecido(a,b){
  var tum=M.abs(b.tr)<50,s=0;function m(x,t){x/=t;s+=x*x;}
  m(a.tr-b.tr,15);m(a.hv-b.hv,b.fam==='k'?.75:.38);m(a.ca-b.ca,21);if(tum&&M.abs(a.tr)<55)m(a.hx-b.hx,.34);
  if(a.vp>.3)m(a.ro-b.ro,25);
  if(a.vm>.3&&b.fam!=='k')m(M.min(0,a.co-b.co+6),26);
  if(tum&&b.hv>.3&&a.cara*b.cara<0)s+=9*M.min(1,M.abs(a.cara)*1.6);
  return M.sqrt(s);
}
var TOPE=2.35;

/* ---------- El lector ---------- */
function Lector(ap){
  this.ap=ap;this.E=C3.EL[ap];this.ref=referencias(ap);this.lista=[];this.r=null;this.t=0;this.T=0;this.mir=0;this.fre=null;this.sy=null;this.aire=0;this.otra=0;this.fr0=9;this.st=null;this.hmi=9;this.tcu=0;this.dcu=0;this.h=null;this.est='busca';this.dm=0;this.fo=0;this.pi=0;this.fx=0;this.tb=0;this.tu=0;this.trMin=90;this.col=0;this.apo=0;this.vtr=0;this.vca=0;this.n=0;
}
var L=Lector.prototype;
/* El aparato manda en el nombre de los fondos */
L.fondo=function(){return this.ap==='b'?'fb':'fd';};
L.mete=function(k,x){var u=this.lista[this.lista.length-1],e=Object.assign({k:k,v:1,n:this.E[k][0],t:this.t},x||{});this.lista.push(e);if(u)u.ab=0;e.ab=1;return e;};
/* Una repetición más: se suma a lo que llevas o abre elemento nuevo */
L.rep=function(k,ev){if(!this.E[k])return;var fa={fr:'f',ft:'f',pf:'q',hp:'hs'}[k],h0=this.h;
  /* el instante en la postura antes de la primera repetición es parte de la repetición, no un elemento */
  if(fa){if(h0&&h0.x&&h0.fam===fa)this.cierra(ev);var p0=this.lista[this.lista.length-1];if(p0&&!p0.r&&p0.fam===fa&&p0.seg<1.5)this.lista.pop();}
  var u=this.lista[this.lista.length-1],e=u&&u.ab&&u.k===k&&this.E[k][2]!=='u'&&this.t-(u.tr||0)<9000?u:null;if(e)e.v++;else e=this.mete(k,{r:1});e.tr=this.t;this.tu=this.t;this.cierra(ev);ev.push({e:'rep',k:k,n:e.n,v:e.v,una:this.E[k][2]==='u'});};
/* Los segundos que valen: desde que la postura está colocada hasta que se deshace, comparándote contigo */
function firme(b){
  if(b.length<4)return null;function md(i){var l=b.slice(M.floor(b.length*.3),M.ceil(b.length*.9)+1).map(function(x){return x[i];}).sort(function(x,y){return x-y;});return l[l.length>>1];}
  var c=[0,md(1),md(2),md(3),md(4)],to=[0,9,15,20,.17];function bien(x){for(var i=1;i<5;i++)if(M.abs(x[i]-c[i])>to[i])return false;return true;}
  /* el trozo seguido más largo, perdonando parpadeos de un tercio de segundo. Si lo que falta son imágenes (el móvil se atasca) y a la vuelta sigue igual, también cuenta */
  var me=[0,0],a=null,z=0,mal=false;b.forEach(function(x){if(!bien(x)){mal=true;return;}if(a==null||x[0]-z>(mal?330:1000))a=x[0];z=x[0];mal=false;if(z-a>me[1]-me[0])me=[a,z];});return me[1]?me:null;
}
/* Se acaba lo que se estaba aguantando */
L.cierra=function(ev){
  var h=this.h;this.h=null;if(!h||!h.x)return;var w=firme(h.b)||[h.t0,h.tu],s=(w[1]-w[0])/1000,x=h.x,lg=h.b.filter(function(q){return q[5]!=null&&q[0]>=w[0]&&q[0]<=w[1];});x.seg=s;x.t1=h.tu;x.v=M.max(1,M.floor(s+.42));x.k=this.mejor(h);x.n=this.E[x.k][0];x.g=null;x.lim=null;if(lg.length>3){x.g=M.round(lg.reduce(function(a,q){return a+q[5];},0)/lg.length);x.lim=s*lg.filter(function(q){return q[5]<=15;}).length/lg.length;}this.tu=h.tu;this.aguanto=1;if(ev)ev.push({e:'fin',k:x.k,n:x.n,v:x.v,g:x.g,lim:x.lim});
};
L.mejor=function(h){var k=null,m=0,q;for(q in h.tal)if(h.tal[q]>m){m=h.tal[q];k=q;}return k;};
L.pon=function(f){
  var ev=[],t=f.t,dt=this.t?M.min(250,t-this.t):33,dr=this.tv?M.max(dt,M.min(900,t-this.tv)):dt,l=f.l;this.t=t;
  if(!l||M.min(M.max(l[11].v,l[12].v),M.max(l[23].v,l[24].v))<.4){if(t-(this.tv||0)>700&&this.h)this.cierra(ev);if(t-(this.tv||0)>1500)this.est='busca';return this.sal(ev);}
  var ar=f.ar,co=M.cos(f.ro||0),si=M.sin(f.ro||0),p=l.map(function(a){var x=(a.x-.5)*ar,y=a.y-.5;return {x:x*co+y*si,y:y*co-x*si,v:a.v};});
  var q=rasgos(p,this.T,this.mir,this.ba);if(q.T<.02)return this.sal(ev);
  this.T=this.T?this.T+(q.T-this.T)*(q.T>this.T?M.min(1,dt/220):M.min(1,dt/5000)):q.T;
  var a=this.tv&&t-this.tv<700?1-M.exp(-dt/85):1,r=this.r||q,v0=r.tr,c0=r.ca,z={};['tr','hv','ca','ro','co','lp','pv','hx','ab'].forEach(function(k){z[k]=r[k]+(q[k]-r[k])*a;});
  z.cara=r.cara+(q.cara-r.cara)*M.min(1,a*.6);z.vis=q.vis;z.vm=q.vm;z.vp=q.vp;z.T=q.T;this.r=z;this.tv=t;this.n++;if(this.est==='busca')this.est='listo';
  this.vtr+=((z.tr-v0)/dr*1000-this.vtr)*M.min(1,dt/180);this.vca+=((z.ca-c0)/dr*1000-this.vca)*M.min(1,dt/180);
  var by=(p[27].y*p[27].v+p[28].y*p[28].v)/M.max(.01,p[27].v+p[28].v);if(q.vp>.5){if(this.sy==null||by>this.sy)this.sy=by;else this.sy+=(by-this.sy)*M.min(1,dt/60000);this.aire=(this.sy-by)/this.T;}
  if(z.tr>58)this.fre=this.fre==null?q.fr:this.fre+(q.fr-this.fre)*M.min(1,dt/900);
  if(z.tr>58&&q.mi)this.mir+=(q.mi-this.mir)*M.min(1,dt/420);
  this.reps(z,p,dt,ev,q);this.estatico(z,f,dt,ev);
  return this.sal(ev);
};
/* Lo que se mueve: se sigue la altura de los hombros respecto a las manos, medida en troncos (colgado +1,1 · apoyado -1,1) */
L.reps=function(z,p,dt,ev,q){
  var h=z.hv,ap=this.ap,t=this.t,cu=ap==='b'||ap==='a',de=z.tr>38,tum=M.abs(z.tr)<40,E=this.T,R={x:(p[15].x+p[16].x)/2,y:(p[15].y+p[16].y)/2},Q={x:(p[23].x+p[24].x)/2,y:(p[23].y+p[24].y)/2},H={x:(p[11].x+p[12].x)/2,y:(p[11].y+p[12].y)/2};
  if(cu){
    /* la barra está donde agarras cuando cuelgas o te apoyas quieto */
    if((h>.72||h<-.72&&this.aire>.3)&&de&&M.abs(this.vtr)<40&&z.vm>.5){if(!this.ba||dis(this.ba,R)>.9*E)this.ba=R;else this.ba={x:this.ba.x+(R.x-this.ba.x)*M.min(1,dt/600),y:this.ba.y+(R.y-this.ba.y)*M.min(1,dt/600)};}
    /* giro completo del tronco desde el colgado: 0 colgado, 90 boca arriba, 180 invertido, 270 boca abajo */
    if(this.mir&&h>.2){var g=M.atan2((Q.x-H.x)*(this.mir>0?1:-1),Q.y-H.y)*G;if(this.gi==null)this.gi=g;else{while(g-this.gi>180)g-=360;while(g-this.gi<-180)g+=360;this.gi+=(g-this.gi)*M.min(1,dt/70);}this.giM=M.max(this.giM||0,this.gi);}
    if(de&&h>.84&&M.abs(this.vtr)<70){if(this.giM>232&&M.abs(this.gi)<50&&!this.aguanto)this.rep('sc',ev);this.gi=null;this.giM=0;this.aguanto=0;}
    if(h>.5){if(!this.col){this.col=1;this.trMin=90;this.tcol=t;}}else if(h<-.42&&this.col&&t-this.tcol<350)this.col=0; /* un salto de un instante es un punto mal visto, no un muscle-up */if(this.col)this.trMin=M.min(this.trMin,z.tr);
    /* un 360 de perfil: al subir, los hombros se abren de golpe (estás de espaldas y luego de frente) y vuelven a cerrarse. En una dominada, no */
    if(h>.8&&de&&this.otra<2)this.fr0=this.fre==null?9:this.fre;else if(h<.72&&de&&(this.giM||0)<70&&this.fr0<.35&&q.fr>M.max(.56,this.fr0+.28))this.otra++;
    /* y tiene que salir de estar colgado quieto y subir de verdad: volver de un back lever también abre los hombros */
    if(h>.8&&de&&M.abs(this.vtr)<40){if(!this.tcu)this.tcu=t;}else if(this.tcu&&(h<.72||!de)){this.dcu=t-this.tcu;this.tcu=0;}
    this.hmi=M.min(this.hmi,h);
    if(de&&h>.84){if(this.otra>1&&this.dm&&this.hmi<.42&&this.dcu>380)this.rep('g3',ev);else if(this.dm===2)this.rep('dm',ev);this.otra=0;this.hmi=9;this.dm=1;this.trMin=90;}
    else if(de&&h<.48&&h>-.3&&this.dm===1&&(z.co<150||h<.42))this.dm=2;
    else if(!de&&h>.3)this.dm=0;
    if(h<-.42&&z.tr>10&&this.col){ /* ha pasado de debajo a encima */
      this.col=0;this.dm=0;this.fo=0;this.gi=null;this.giM=0;this.rep(this.trMin<-15&&ap==='b'?'po':'mu',ev);this.trMin=90;}
    /* pies a la barra */
    if(h>.6&&z.tr>-25){if(z.pv<.72&&this.tb===1&&z.ca<82&&z.ro>138)this.tb=2;else if(z.pv>1.55){if(this.tb===2&&this.trTb>-30&&(this.giM||0)<80)this.rep('tb',ev);this.tb=1;this.trTb=90;}}else if(z.tr<-30)this.tb=0;if(this.tb===2)this.trTb=M.min(this.trTb,z.tr);
    /* remos en front lever */
    if(tum&&h>.05&&z.cara>0){if(h>.56&&z.co>138){if(this.fr===2)this.rep(z.ca<135?'ft':'fr',ev);this.fr=1;}else if((z.co<108||h<.42)&&this.fr===1){this.fr=2;this.cierra(ev);}}else if(!tum)this.fr=0;
  }else if(tum&&h<-.12&&this.fam==='q'){ /* flexiones en plancha: después de haberla aguantado, sin bajar los pies */
    if(z.pv>-.3&&z.co>140)this.pf=0;else if(z.co>146){if(this.pf===2)this.rep('pf',ev);this.pf=1;}else if(z.co<112&&this.pf===1){this.pf=2;this.cierra(ev);}
  }else this.pf=0;
  if(de&&h<-.3&&ap!=='s'){if(h<-.93&&this.aire>.2){if(this.fo===2)this.rep(this.fondo(),ev);this.fo=1;}else if(h>-.74&&this.fo===1&&z.co<118)this.fo=2;}else if(!de||h>0)this.fo=0;
  if(z.tr<-50&&h<-.3){if(h<-.92){if(this.pi===2)this.rep('hp',ev);this.pi=1;}else if(h>-.66&&this.pi===1){this.pi=2;this.cierra(ev);}}else this.pi=0;
  if(ap==='s'){if(M.abs(z.tr)<46&&h<.15&&z.ca>138&&z.pv>-.72){if(h<-.84&&z.co>118&&z.tr>9){if(this.fx===2)this.rep('fx',ev);this.fx=1;}else if((z.co<106||h>-.56)&&this.fx===1)this.fx=2;}else this.fx=0;}
};
/* Lo que se aguanta */
L.estatico=function(z,f,dt,ev){
  var t=this.t,b=null,d=99,nd=99,i,l=this.ref;for(i=0;i<l.length;i++){var x=parecido(z,l[i]);if(l[i].neu)nd=M.min(nd,x);else if(l[i].k==='cz'&&!(this.aire>.3&&this.ba))continue;else if(x<d){d=x;b=l[i];}}
  /* piernas abiertas o juntas, de lado, casi no se distingue: se ven más cortas y con los pies separados. Se decide con la media de medio segundo, y en la duda, juntas */
  if(M.abs(z.tr)<45&&z.ro>140){var st=(1.7-z.lp)/.26+(z.ab-.1)/.3;this.st=this.st==null?st:this.st+(st-this.st)*M.min(1,dt/450);}else this.st=null;
  if(b&&this.st!=null&&/^[fkq][34]$/.test(b.k)){var kq=b.k.charAt(0)+(this.st>1.65?'3':'4'),bq=l.filter(function(x){return x.k===kq;})[0];if(bq)b=bq;}
  var h=this.h,quieto=M.abs(this.vtr)<(h&&h.x?60:30)&&M.abs(this.vca)<(h&&h.x?95:48);if(b&&(d>(b.k==='ln'?1.5:TOPE)||nd<d+(b.k==='ln'?.5:-.05)))b=null;this.d=d;if(b)this.fam=b.fam;else if(nd<1.4)this.fam='';
  if(b&&(quieto||h&&h.fam===b.fam)){
    if(h&&h.fam!==b.fam){if(h.x&&t-h.tu<380)return;this.cierra(ev);h=null;}
    if(!h){var u=this.lista[this.lista.length-1];h=this.h={fam:b.fam,t0:t,tu:t,tal:{},x:null,j:null,b:[]};
      /* un tropiezo de menos de un segundo no parte la figura en dos */
      if(u&&u.ab&&!u.r&&u.fam===b.fam&&t-u.t1<1000){h.x=u;h.t0=u.t0;h.tal=u.tal;h.j=u.j;h.b=u.b;}}
    h.tal[b.k]=(h.tal[b.k]||0)+dt;h.tu=t;h.b.push([t,z.tr,z.ca,z.ro,z.hv,h.j?h.j.pon(f,true).g:null]);if(h.b.length>2400)h.b.splice(0,600);
    /* entre flexiones de pino también hay un instante quieto: eso no es aguantar */
    var us=this.lista[this.lista.length-1],mi=us&&us.ab&&us.r&&(us.k==='hp'&&b.fam==='hs'||us.k==='pf'&&b.fam==='q'||/^f[rt]$/.test(us.k)&&b.fam==='f')?1900:900;
    if(!h.x&&t-h.t0>=mi){var w=firme(h.b);if(w&&w[1]-w[0]<mi*.7)return;var k=this.mejor(h);h.x=this.mete(k,{fam:h.fam,t0:h.t0});this.tu=t;h.j=this.juez(k);ev.push({e:'el',k:k,n:h.x.n});}
    /* dos pasos de la misma familia seguidos (piernas abiertas y luego juntas): un segundo entero en el nuevo lo separa */
    if(h.x){h.rc=(h.rc||[]).filter(function(q){return t-q[0]<1100;});h.rc.push([t,b.k]);var nv=b.k!==h.x.k&&t-h.rc[0][0]>950&&h.rc.filter(function(q){return q[1]===b.k;}).length>h.rc.length*.86&&(h.tal[h.x.k]||0)>900;
      if(nv){var c0=h.rc[0][0],ba=h.b.filter(function(q){return q[0]>=c0;});h.b=h.b.filter(function(q){return q[0]<c0;});h.tu=c0;delete h.tal[b.k];this.cierra(ev);h=this.h={fam:b.fam,t0:c0,tu:t,tal:{},x:null,j:this.juez(b.k),b:ba};h.tal[b.k]=t-c0;h.x=this.mete(b.k,{fam:b.fam,t0:c0});this.tu=t;ev.push({e:'el',k:b.k,n:h.x.n});}}
    if(h.x){var m=this.mejor(h);if(m!==h.x.k){h.x.k=m;h.x.n=this.E[m][0];h.j=this.juez(m);ev.push({e:'cambia',k:m,n:h.x.n});}h.x.t1=t;h.x.tal=h.tal;h.x.j=h.j;h.x.b=h.b;if(!h.w||t-h.w>300){h.w=t;h.ini=(firme(h.b)||[h.t0])[0];}h.x.seg=(t-h.ini)/1000;h.x.v=M.max(1,M.floor(h.x.seg+.2));this.tu=t;}
  }else if(h&&t-h.tu>420)this.cierra(ev);
};
L.juez=function(k){var i=null;try{i=raiz.KPCaptura?raiz.KPCaptura.ideal(this.E[k][1]):null;}catch(e){}return i&&C&&C.Juez?new C.Juez(i):null;};
/* Lo que se está haciendo ahora mismo y si lleva un rato sin pasar nada */
L.sal=function(ev){var h=this.h,u=this.lista[this.lista.length-1],a=null;if(h&&h.x)a={k:h.x.k,n:h.x.n,seg:h.x.seg,g:h.j&&h.j.g,cod:this.E[h.x.k][1]};else if(u&&u.r&&this.t-u.tr<2600)a={k:u.k,n:u.n,rep:this.E[u.k][2]==='u'?0:u.v,cod:this.E[u.k][1]};
  return {est:this.est,ev:ev,act:a,frente:this.fre>.66&&this.r&&this.r.tr>58,n:this.lista.length,ocio:this.lista.length&&!(h&&h.x)?this.t-this.tu:0,ms:0,p:0};};
/* Lo hecho, ya listo para js/combo3d.js */
L.fin=function(){this.cierra(null);return this.lista.filter(function(x){return x.r||x.seg>=.9;}).slice(0,16).map(function(x){return {k:x.k,v:x.v,n:x.n,seg:x.seg||0,g:x.g==null?null:x.g,lim:x.lim==null?null:x.lim};});};
function texto(ap,l){return C3.texto({ap:ap,el:l.map(function(x){return {k:x.k,v:x.v};})});}

var API={usa:usa,Lector:Lector,rasgos:rasgos,maniqui:maniqui,referencias:referencias,parecido:parecido,texto:texto};
if(nodo)module.exports=API;else{raiz.KPLector=API;if(raiz.KPCombo3D)usa({C3:raiz.KPCombo3D,S3:raiz.KPPose,C:raiz.KPContador,K:raiz.KP3D});}
})(typeof window!=='undefined'?window:this);
