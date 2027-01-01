/* Kinetic Pro · contador de repeticiones.
   Recibe los 33 puntos del cuerpo que da el detector de postura y decide cuándo hay una repetición, cómo de completa
   ha sido y cuándo se ha terminado la serie. No sabe nada de la cámara ni de la pantalla: solo números. */
(function(raiz){
'use strict';
var NAR=0,BOCA=[9,10],HOM=[11,12],COD=[13,14],MUN=[15,16],CAD=[23,24],ROD=[25,26],TOB=[27,28],TAL=[29,30],PUN=[31,32];
var G=180/Math.PI;
function lim(x,a,b){return x<a?a:x>b?b:x;}
function ang2(a,b,c,ar){var ux=(a.x-b.x)*ar,uy=a.y-b.y,vx=(c.x-b.x)*ar,vy=c.y-b.y,n=Math.hypot(ux,uy)*Math.hypot(vx,vy);return n<1e-9?180:Math.acos(lim((ux*vx+uy*vy)/n,-1,1))*G;}
function ang3(a,b,c){var ux=a.x-b.x,uy=a.y-b.y,uz=a.z-b.z,vx=c.x-b.x,vy=c.y-b.y,vz=c.z-b.z,n=Math.hypot(ux,uy,uz)*Math.hypot(vx,vy,vz);return n<1e-9?180:Math.acos(lim((ux*vx+uy*vy+uz*vz)/n,-1,1))*G;}
function vis(l,ix){var m=1;for(var i=0;i<ix.length;i++){var v=l[ix[i]].v;if(v<m)m=v;}return m;}
function med(l,par){return {x:(l[par[0]].x+l[par[1]].x)/2,y:(l[par[0]].y+l[par[1]].y)/2,v:Math.max(l[par[0]].v,l[par[1]].v)};}
/* Filtro One Euro: quita el temblor cuando estás quieto y no retrasa cuando te mueves */
function Euro(fmin,beta){this.f=fmin;this.b=beta;this.x=null;this.dx=0;this.t=0;}
Euro.prototype.v=function(x,t){
  if(this.x===null){this.x=x;this.t=t;return x;}
  var dt=Math.max(1e-3,(t-this.t)/1000);this.t=t;
  var ad=1/(1+1/(2*Math.PI*1.0*dt)),dx=(x-this.x)/dt;this.dx+=ad*(dx-this.dx);
  var fc=this.f+this.b*Math.abs(this.dx),a=1/(1+1/(2*Math.PI*fc*dt));this.x+=a*(x-this.x);return this.x;
};

/* Articulaciones que se pueden medir: puntos, ángulo estirado y ángulo de flexión completa (en imagen y en 3D) */
var ART={
  codo:{p:[HOM,COD,MUN],e2:168,b2:92,e3:152,b3:100},
  rodilla:{p:[CAD,ROD,TOB],e2:174,b2:88,e3:158,b3:96},
  cadera:{p:[HOM,CAD,ROD],e2:172,b2:95,e3:160,b3:98},
  caderaT:{p:[HOM,CAD,TOB],e2:172,b2:95,e3:160,b3:98}
};
/* Orientación del tronco respecto a la horizontal: 0 tumbado, 90 de pie, negativo cabeza abajo */
function tronco(l,ar){var h=med(l,HOM),c=med(l,CAD);return Math.atan2(c.y-h.y,Math.abs(c.x-h.x)*ar)*G;}
function talla(l,ar){var h=med(l,HOM),c=med(l,CAD);return Math.max(.05,Math.hypot((h.x-c.x)*ar,h.y-c.y));}
function munecasArriba(l){var n=0;for(var i=0;i<2;i++)if(l[MUN[i]].v>.4&&l[MUN[i]].y<l[HOM[i]].y)n++;return n;}
/* Tumbado visto de lado, o de frente a la cámara (el tronco se ve muy corto comparado con los hombros) */
function tumbado(l,ar){
  if(munecasArriba(l)>1)return false;
  var t=tronco(l,ar);if(Math.abs(t)<62)return true;
  var hx=(l[HOM[0]].x-l[HOM[1]].x)*ar,hy=l[HOM[0]].y-l[HOM[1]].y,an=Math.hypot(hx,hy);return an>.04&&talla(l,ar)<an*1.15;
}
function linea(l,ar){ /* desvío de la cadera respecto a la línea hombro-tobillo: + cae, - sube (en proporción al tronco) */
  var i=l[TOB[0]].v+l[CAD[0]].v+l[HOM[0]].v>=l[TOB[1]].v+l[CAD[1]].v+l[HOM[1]].v?0:1,a=l[HOM[i]],b=l[TOB[i]],c=l[CAD[i]];
  if(Math.min(a.v,b.v,c.v)<.5)return null;
  var dx=(b.x-a.x)*ar,dy=b.y-a.y,n=Math.hypot(dx,dy);if(n<.05||Math.abs(dx)<n*.6)return null;
  var k=((c.x-a.x)*ar)/dx,yl=a.y+dy*k;return (c.y-yl)/talla(l,ar);
}

/* Perfiles: qué medir en cada tipo de movimiento.
   art: articulación · lado: 'media' (los dos), 'max' (el que más flexiona), 'apoyo' (pierna que sostiene)
   cuenta: 'vuelta' (al volver a estirar) o 'pico' (al llegar arriba) · inv: empieza flexionado y termina estirado
   puerta: comprueba que estás en la posición del ejercicio */
var PERF={
  flexion:{art:'codo',lado:'media',cuenta:'vuelta',puerta:tumbado,linea:1,h:1,ver:'Ponte de lado, a unos 2 m, con el cuerpo entero en la imagen.',
    prof:'Baja un poco más: pecho casi al suelo.',ext:'Estira del todo los brazos arriba.'},
  pared:{art:'codo',lado:'media',cuenta:'vuelta',puerta:function(l,ar){return tronco(l,ar)>30;},ver:'Ponte de lado, con el cuerpo entero en la imagen.',prof:'Acerca más el pecho.',ext:'Estira del todo los brazos.'},
  unbrazo:{art:'codo',lado:'max',cuenta:'vuelta',puerta:tumbado,h:1,ver:'Ponte de lado, a unos 2 m, con el brazo que trabaja hacia la cámara.',prof:'Baja un poco más.',ext:'Estira del todo el brazo.'},
  pica:{art:'codo',lado:'media',cuenta:'vuelta',puerta:function(l){return med(l,HOM).y>med(l,CAD).y+.02;},ver:'Ponte de lado, a unos 2,5 m, con el cuerpo entero en la imagen.',prof:'Baja más: cabeza casi al suelo.',ext:'Estira del todo los brazos.'},
  triceps:{art:'codo',lado:'media',cuenta:'vuelta',puerta:function(l){return munecasArriba(l)<2;},ver:'Ponte de lado, con el cuerpo entero en la imagen.',prof:'Baja más, doblando solo los codos.',ext:'Estira del todo los brazos.'},
  muscleup:{art:'sobre',cuenta:'pico',puerta:function(l){return Math.max(l[MUN[0]].v,l[MUN[1]].v)>.4;},ver:'Ponte de lado o de frente, a unos 3 m: tienen que verse la barra y el cuerpo entero, también arriba.',prof:'Termina con los brazos estirados encima de la barra.',ext:'Vuelve a colgarte con los brazos estirados.'},
  fondo:{art:'codo',lado:'media',cuenta:'vuelta',puerta:function(l,ar){return tronco(l,ar)>35&&munecasArriba(l)===0;},ver:'Ponte de lado o de frente, con hombros, codos y manos a la vista.',prof:'Baja hasta que el hombro llegue al codo.',ext:'Bloquea los codos arriba.'},
  dominada:{art:'codo',lado:'media',cuenta:'pico',puerta:function(l){return munecasArriba(l)>=1;},barbilla:1,ver:'Ponte de frente o de espaldas, con la barra y la cadera en la imagen.',prof:'Más arriba: barbilla por encima de la barra.',ext:'Estira del todo los brazos abajo.'},
  dominada1:{art:'codo',lado:'max',cuenta:'pico',puerta:function(l){return munecasArriba(l)>=1;},barbilla:1,ver:'Ponte de frente, con la barra y la cadera en la imagen.',prof:'Más arriba: barbilla por encima de la barra.',ext:'Estira del todo el brazo abajo.'},
  remo:{art:'codo',lado:'media',cuenta:'pico',h:1,puerta:function(l,ar){return tronco(l,ar)<80;},ver:'Ponte de lado, a unos 2 m, con el cuerpo entero en la imagen.',prof:'Tira más: pecho a la barra.',ext:'Estira del todo los brazos.'},
  curl:{art:'codo',lado:'media',cuenta:'pico',puerta:function(){return true;},ver:'Ponte de lado, con los brazos a la vista.',prof:'Flexiona más los codos.',ext:'Estira del todo los brazos.'},
  prensa:{art:'codo',lado:'alto',cuenta:'pico',inv:1,puerta:function(l,ar){return tronco(l,ar)>40;},ver:'Ponte de frente, con el brazo entero en la imagen.',prof:'Estira del todo el brazo arriba.',ext:'Baja hasta el hombro.'},
  sentadilla:{art:'rodilla',lado:'media',cuenta:'vuelta',puerta:function(l,ar){return tronco(l,ar)>25;},ver:'Ponte de lado o en diagonal, a unos 2,5 m, de pies a cabeza.',prof:'Baja un poco más: muslos paralelos al suelo.',ext:'Estira del todo las piernas arriba.'},
  zancada:{art:'rodilla',lado:'max',cuenta:'vuelta',puerta:function(l,ar){return tronco(l,ar)>25;},ver:'Ponte de lado, a unos 2,5 m, de pies a cabeza.',prof:'Baja un poco más la rodilla de atrás.',ext:'Vuelve arriba del todo.'},
  unapierna:{art:'rodilla',lado:'apoyo',cuenta:'vuelta',puerta:function(l,ar){return tronco(l,ar)>10;},ver:'Ponte de lado, a unos 2,5 m, con la pierna que trabaja hacia la cámara.',prof:'Baja un poco más.',ext:'Estira del todo la pierna.'},
  puente:{h:1,art:'cadera',lado:'min',cuenta:'pico',inv:1,e:[128,165],puerta:function(l,ar){return Math.abs(tronco(l,ar))<60;},ver:'Ponte de lado, a unos 2 m, tumbado y con las rodillas a la vista.',prof:'Sube más la cadera.',ext:'Baja la cadera del todo.'},
  piernas:{art:'caderaT',lado:'media',cuenta:'pico',puerta:function(){return true;},ver:'Ponte de lado, a unos 2,5 m, con el cuerpo entero en la imagen.',prof:'Sube más las piernas.',ext:'Baja las piernas del todo, sin balanceo.'},
  rodillas:{art:'cadera',lado:'media',cuenta:'pico',puerta:function(){return true;},ver:'Ponte de lado, a unos 2,5 m, con el cuerpo entero en la imagen.',prof:'Sube más las rodillas.',ext:'Baja las piernas del todo.'},
  abdominal:{h:1,art:'cadera',lado:'media',cuenta:'pico',rel:1,puerta:function(l,ar){return Math.abs(tronco(l,ar))<75;},ver:'Ponte de lado, a unos 2 m, tumbado.',prof:'Sube un poco más.',ext:'Baja del todo.'},
  bisagra:{art:'cadera',lado:'media',cuenta:'vuelta',puerta:function(){return true;},ver:'Ponte de lado, a unos 2,5 m, de pies a cabeza.',prof:'Lleva más atrás la cadera.',ext:'Ponte recto del todo.'},
  tijera:{art:'brazos',cuenta:'pico',puerta:function(l,ar){return tronco(l,ar)>45;},ver:'Ponte de frente, a unos 2,5 m, de pies a cabeza.',prof:'Sube los brazos del todo.',ext:'Baja los brazos.'},
  burpee:{art:'altura',cuenta:'vuelta',puerta:function(){return true;},ver:'Ponte de lado, a unos 3 m, de pies a cabeza y con sitio para tumbarte.',prof:'Baja hasta el suelo.',ext:'Termina de pie.'}
};

/* ---------- Señal de 0 (inicio) a 1 (recorrido completo) ---------- */
function Senal(perfil){
  this.P=perfil;var A=ART[perfil.art];this.A=A||null;
  this.e2=A?A.e2:0;this.e3=A?A.e3:0;this.fil=[new Euro(1.6,.03),new Euro(1.6,.03),new Euro(1.6,.03),new Euro(1.6,.03)];
  this.ap=-1;this.alto=null;this.min=null;this.max=null;
}
Senal.prototype.lee=function(f){
  var l=f.l,w=f.w,ar=f.ar,t=f.t,P=this.P,A=this.A,i;
  if(P.art==='brazos'){ /* jumping jacks: manos de la cadera a encima de la cabeza */
    var s=0,q=0;for(i=0;i<2;i++){var v=Math.min(l[HOM[i]].v,l[MUN[i]].v,l[CAD[i]].v);if(v<.3)continue;var T=Math.max(.05,l[CAD[i]].y-l[HOM[i]].y);s+=v*lim((l[CAD[i]].y-l[MUN[i]].y)/(T*1.75),0,1.2);q+=v;}
    return q<.4?null:{p:this.fil[0].v(s/q,t),q:q/2,a:0};
  }
  if(P.art==='sobre'){ /* muscle-up: hombro por debajo de la mano (colgado) a por encima (apoyado) */
    var d=0,qq=0;for(i=0;i<2;i++){var vm=Math.min(l[HOM[i]].v,l[MUN[i]].v);if(vm<.3)continue;d+=vm*(l[MUN[i]].y-l[HOM[i]].y);qq+=vm;}
    if(qq<.3)return null;return {p:this.fil[0].v(lim((d/qq/(talla(l,ar)*1.02)+1)/2,0,1.2),t),q:Math.min(1,qq),a:0};
  }
  if(P.art==='altura'){ /* burpee: altura del hombro respecto a la de pie */
    var h=med(l,HOM),pie=Math.max(l[TOB[0]].y,l[TOB[1]].y,l[PUN[0]].y,l[PUN[1]].y),alt=pie-h.y;if(h.v<.4)return null;
    if(this.alto===null||alt>this.alto)this.alto=alt;return {p:this.fil[0].v(lim((this.alto-alt)/(this.alto*.72),0,1.2),t),q:h.v,a:0};
  }
  var L=[];
  for(i=0;i<2;i++){
    var a=A.p[0][i],b=A.p[1][i],c=A.p[2][i],vv=vis(l,[a,b,c]);
    var g2=ang2(l[a],l[b],l[c],ar),g3=w?ang3(w[a],w[b],w[c]):g2;
    L.push({v:vv,g2:this.fil[i*2].v(g2,t),g3:this.fil[i*2+1].v(g3,t)});
  }
  if(P.lado==='apoyo'){ /* la pierna cuyo pie está más abajo; solo se cambia de pierna cuando la actual está estirada */
    var dy=l[TOB[0]].y-l[TOB[1]].y;if(this.ap<0)this.ap=dy>=0?0:1;else if(Math.abs(dy)>talla(l,ar)*.22&&L[this.ap].g2>140)this.ap=dy>0?0:1;
  }
  var self=this,pr=function(o){
    if(P.rel)return {p:null,g:o.g2};
    if(P.inv){var e=P.e||[95,160];return {p:Math.max((o.g2-e[0])/(e[1]-e[0]),(o.g3-e[0])/(e[1]-8-e[0])),g:o.g2};}
    var p2=(self.e2-o.g2)/(self.e2-A.b2),p3=(self.e3-o.g3)/(self.e3-A.b3);return {p:Math.max(p2,p3*.97),g:Math.min(o.g2,o.g3)};
  };
  var usa=[];
  if(P.lado==='apoyo')usa=[L[this.ap]];
  else if(P.lado==='alto')usa=[L[l[MUN[0]].y<=l[MUN[1]].y?0:1]];
  else if(L[0].v>.55&&L[1].v>.55)usa=L;else usa=[L[0].v>=L[1].v?L[0]:L[1]];
  if(usa.length===2&&P.lado==='media'&&Math.abs(L[0].v-L[1].v)>.3)usa=[L[0].v>=L[1].v?L[0]:L[1]];
  var q=0,p=0,g=0,n=0;
  if((P.lado==='max'||P.lado==='min')&&usa.length===2){var x=pr(usa[0]),y=pr(usa[1]);var m=(P.lado==='max')===(x.p>=y.p)?0:1;p=m?y.p:x.p;g=m?y.g:x.g;q=usa[m].v;}
  else{usa.forEach(function(o){var r=pr(o),k=o.v*o.v+.01;p+=k*(r.p===null?0:r.p);g+=k*r.g;n+=k;q=Math.max(q,o.v);});p/=n;g/=n;}
  if(P.rel){ /* recorrido pequeño (crunch): se mide respecto a tu propio máximo y mínimo */
    if(this.max===null){this.max=g;this.min=g-20;}
    this.max=Math.max(g,this.max-(this.max-g)*.002);this.min=Math.min(g,this.min+(g-this.min)*.002,this.max-14);p=(this.max-g)/(this.max-this.min);
  }
  return {p:p,q:q,a:g,g2:usa[0].g2,g3:usa[0].g3};
};
/* Aprende tu «brazo estirado» de verdad, que cambia con la cámara y con cada persona */
Senal.prototype.calibra=function(s){if(!this.A||this.P.inv||this.P.rel||!s)return;var A=this.A;
  this.e2+=.08*(lim(s.g2,A.e2-16,178)-this.e2);this.e3+=.08*(lim(s.g3,A.e3-20,174)-this.e3);};

/* ---------- Contador ---------- */
function Contador(tipo,op){
  op=op||{};this.tipo=tipo;this.P=PERF[tipo];this.s=new Senal(this.P);
  this.pleno=this.P.rel?.6:op.estricto?.95:.78;this.medio=this.P.rel?.45:.42;this.arriba=.28;
  this.est='buscar';this.reps=0;this.medias=0;this.rep=[];this.t0=0;this.tL=0;this.tOk=0;this.tMal=0;this.p=0;
  this.dentro=false;this.pico=0;this.tPico=0;this.tBaja=0;this.contada=false;this.valle=0;this.tUlt=0;this.barb=9;this.malaL=0;this.nL=0;this.tVisto=0;this.sinExt=0;
}
Contador.prototype.pon=function(f){
  var ev=[],P=this.P,t=f.t;
  if(!f.l){if(this.est==='serie'&&t-this.tVisto>2600){this.para(ev,'fuera');this.dentro=false;this.valle=1;}else if(this.est==='listo'&&t-this.tVisto>1500){this.est='buscar';this.tOk=0;}return this.sal(ev,null);}
  var ok=P.puerta(f.l,f.ar),s=this.s.lee(f);
  if(!s||s.q<.35)ok=false;
  if(ok){this.tVisto=t;this.tMal=0;}else if(!this.tMal)this.tMal=t;
  if(s)this.p=s.p;
  if(this.est==='buscar'){
    if(ok&&s&&s.p<.38){if(!this.tOk)this.tOk=t;this.s.calibra(s);if(t-this.tOk>240){this.est='listo';this.aviso=false;this.valle=s.p;this.tL=t;}}else this.tOk=0;
    return this.sal(ev,s);
  }
  if(!ok){
    if(t-this.tMal>(this.est==='serie'?1500:700)){
      if(this.est==='serie'&&(this.reps||this.medias)){this.para(ev,'postura');this.dentro=false;this.valle=1;this.vB=undefined;}
      else{this.est='buscar';this.tOk=0;this.dentro=false;}
    }
    return this.sal(ev,s);
  }
  if(this.est==='listo'&&!this.aviso&&!this.dentro&&t-this.tOk>650){this.aviso=true;ev.push({e:'listo'});}
  if(P.barbilla&&this.dentro){var bb=barbilla(f.l,f.ar);if(bb!==null)this.barb=Math.min(this.barb,bb);}
  if(P.linea&&this.dentro){var li=linea(f.l,f.ar);if(li!==null){this.nL++;this.malaL+=li;}}
  var p=s.p;
  if(!this.dentro){
    if(p<this.valle){this.valle=p;}
    if(p<.2)this.s.calibra(s);
    if(p<=this.arriba+.04)this.tL=t;
    /* empieza una repetición: se separa claramente del punto de reposo */
    if(p>this.medio&&p-this.valle>.3){this.dentro=true;this.pico=p;this.tPico=t;this.tBaja=this.tL||t;this.contada=false;this.barb=9;this.malaL=0;this.nL=0;this.valleIni=this.valle;
      if(this.est==='listo'){this.est='serie';this.t0=this.tBaja;ev.push({e:'empieza'});}
      if(this.pausa){this.pausa=false;ev.push({e:'sigue'});}}
    else if(this.est==='serie'){var esp2=Math.max(7000,this.ritmo()*3.2);if(t-this.tUlt>esp2)this.para(ev,'quieto');}
  }else{
    if(p>this.pico){this.pico=p;this.tPico=t;}
    var full=this.pico>=this.pleno;
    if(P.cuenta==='pico'&&!this.contada&&full&&(p<this.pico-.05||p>=this.pleno+.12||t-this.tPico>250))this.suma(ev,t);
    /* vuelve a estirar (o casi: si vuelve a flexionar sin estirar del todo, también vale pero se avisa) */
    if(p<this.valleB||this.valleB===undefined)this.valleB=p;
    if(p<this.pico-.12&&(this.vB===undefined||p<this.vB)){this.vB=p;this.tvB=t;}
    var fin=p<=this.arriba,corta=this.vB!==undefined&&this.vB<this.pico-.34&&p>this.vB+.13&&this.vB<.62;
    if(fin||corta){
      if(corta&&this.vB>this.arriba+.12)this.sinExt++;
      if(!this.contada){if(full)this.suma(ev,corta?this.tvB:t,corta&&this.vB>this.arriba+.12);else if(this.pico>=this.medio+.05&&t-this.tBaja>350){this.medias++;this.tUlt=t;ev.push({e:'media',p:this.pico});}}
      else if(this.rep.length){var r=this.rep[this.rep.length-1];r.vuelta=Math.round((t-this.tPico));if(P.barbilla&&this.barb<9){r.barb=this.barb<=.07;if(!r.barb)ev.push({e:'bajo'});}if(corta&&this.vB>this.arriba+.12){r.sinExt=1;ev.push({e:'ext'});}}
      this.dentro=false;this.valle=corta?this.vB:p;this.tL=corta?this.tvB:t;this.vB=undefined;
    }else if(t-this.tPico>12000)this.para(ev,'quieto');
  }
  return this.sal(ev,s);
};
/* Cuánto queda la boca por debajo de las manos, en largos de tronco. Con el móvil en el suelo la perspectiva la baja un poco: por eso hay margen */
function barbilla(l,ar){var b=l[MUN[0]].v>=l[MUN[1]].v?0:1,y=l[MUN[b]].y;if(l[MUN[b]].v<.4)return null;if(l[MUN[0]].v>.5&&l[MUN[1]].v>.5)y=(l[MUN[0]].y+l[MUN[1]].y)/2;var T=Math.max(.08,talla(l,ar)),bo=Math.min(l[BOCA[0]].v,l[BOCA[1]].v)>.3?(l[BOCA[0]].y+l[BOCA[1]].y)/2:l[NAR].y+T*.07;return (bo-y)/T;}
Contador.prototype.suma=function(ev,t,sinExt){
  if(this.rep.length&&t-this.rep[this.rep.length-1].t<380){this.contada=true;return;}
  this.contada=true;this.reps++;this.tUlt=t;
  var r={t:t,p:Math.min(1.25,this.pico),baja:Math.max(0,this.tPico-this.tBaja),dur:Math.max(0,t-this.tBaja)};
  if(this.nL>3)r.linea=this.malaL/this.nL;if(sinExt)r.sinExt=1;
  this.rep.push(r);ev.push({e:'rep',n:this.reps,r:r});
  if(sinExt)ev.push({e:'ext'});
};
Contador.prototype.ritmo=function(){var n=this.rep.length;return n<2?2500:(this.rep[n-1].t-this.rep[0].t)/(n-1);};
/* La serie parece terminada: se avisa una vez. Si vuelves a moverte, sigue contando («sigue») */
Contador.prototype.para=function(ev,por){if(this.pausa||!(this.reps||this.medias))return;this.pausa=true;ev.push({e:'pausa',por:por,reps:this.reps});};
Contador.prototype.sal=function(ev,s){return {est:this.est,reps:this.reps,medias:this.medias,p:lim(this.p||0,0,1.2),ev:ev,q:s?s.q:0,a:s?s.a:0};};
Contador.prototype.resumen=function(){
  var R=this.rep,n=R.length,o={reps:this.reps,medias:this.medias,prof:0,ritmo:0,baja:0,sinExt:0,linea:null,tut:0};if(!n)return o;
  var s=0,b=0,li=0,nl=0;R.forEach(function(r){s+=Math.min(1,r.p);b+=r.baja;if(r.sinExt)o.sinExt++;if(r.linea!=null){li+=r.linea;nl++;}});
  o.prof=Math.round(s/n*100);o.baja=Math.round(b/n/100)/10;o.ritmo=Math.round(this.ritmo()/100)/10;if(nl)o.linea=li/nl;o.tut=Math.round((R[n-1].t-this.t0)/1000);
  o.regular=Math.round(100*(1-lim(desv(R.slice(1).map(function(r,i){return r.t-R[i].t;}))*1.2,0,1)));
  return o;
};
function desv(a){if(a.length<2)return 0;var m=a.reduce(function(x,y){return x+y;},0)/a.length;return Math.sqrt(a.reduce(function(x,y){return x+(y-m)*(y-m);},0)/a.length)/(m||1);}

/* ---------- Isométricos: aprende tu postura cuando te quedas quieto y cronometra mientras la mantengas ---------- */
var PUERTAS={
  colgado:function(l){return munecasArriba(l)>=1;},
  plancha:function(l,ar){return Math.abs(tronco(l,ar))<45||tumbado(l,ar);},
  pino:function(l){return med(l,CAD).y<med(l,HOM).y-.03;},
  apoyo:function(l,ar){return tronco(l,ar)>25&&munecasArriba(l)===0;},
  palanca:function(l,ar){return munecasArriba(l)>=1&&Math.abs(tronco(l,ar))<50;},
  libre:function(){return true;}
};
var TOL={palanca:24,colgado:48,pino:38,apoyo:30,plancha:24,libre:26};
function rasgos(f){
  var l=f.l,ar=f.ar,o=[],k=[[HOM,COD,MUN],[COD,HOM,CAD],[HOM,CAD,ROD],[CAD,ROD,TOB]];
  k.forEach(function(j){for(var i=0;i<2;i++)o.push({a:ang2(l[j[0][i]],l[j[1][i]],l[j[2][i]],ar),v:vis(l,[j[0][i],j[1][i],j[2][i]])});});
  o.push({a:tronco(l,ar),v:1});return o;
}
function Aguante(puerta,op){op=op||{};this.g=PUERTAS[puerta]||PUERTAS.libre;this.est='buscar';this.ref=null;this.t0=0;this.tq=0;this.his=[];this.tMal=0;this.seg=0;this.fil=[];this.tol=op.tol||TOL[puerta]||26;this.dif=0;}
Aguante.prototype.pon=function(f){
  var ev=[],t=f.t,i;
  if(!f.l){if(this.est==='serie'){if(!this.tMal)this.tMal=t;if(t-this.tMal>1200)this.fin(ev);}else{this.est='buscar';this.tq=0;}return this.sal(ev,t);}
  var r=rasgos(f);while(this.fil.length<r.length)this.fil.push(new Euro(1.2,.02));for(i=0;i<r.length;i++)r[i].a=this.fil[i].v(r[i].a,t);
  var ok=this.g(f.l,f.ar);
  if(this.est==='buscar'||this.est==='listo'){
    /* quieto = ninguna articulación ha cambiado más de 11 grados en los últimos 0,4 s */
    this.his.push({t:t,r:r.map(function(x){return {a:x.a,v:x.v};})});while(this.his.length>2&&t-this.his[1].t>=400)this.his.shift();
    var mov=0,h0=this.his[0];if(t-h0.t<300)mov=99;else for(i=0;i<r.length;i++)if(r[i].v>.5)mov=Math.max(mov,Math.abs(r[i].a-h0.r[i].a));
    if(ok&&mov<11){if(!this.tq)this.tq=t;if(this.est==='buscar'){this.est='listo';}
      if(t-this.tq>600){this.est='serie';this.ref=r.map(function(x){return {a:x.a,v:x.v};});this.t0=this.tq-400;this.tMal=0;ev.push({e:'empieza'});}}
    else{this.tq=0;this.est='buscar';}
    return this.sal(ev,t);
  }
  if(this.est==='serie'){
    var d=0;for(i=0;i<r.length;i++){if(Math.min(r[i].v,this.ref[i].v)<.45)continue;var x=Math.abs(r[i].a-this.ref[i].a);if(i>=r.length-1)x*=1.3;if(x>d)d=x;}
    this.dif=d/this.tol;
    /* la postura puede bajar un poco con el cansancio: la referencia se adapta muy despacio */
    if(ok&&d<this.tol*.6)for(i=0;i<r.length;i++)this.ref[i].a+=.002*(r[i].a-this.ref[i].a);
    if(!ok||d>this.tol){if(!this.tMal)this.tMal=t;if(t-this.tMal>850)this.fin(ev);}else this.tMal=0;
    var s=Math.floor((t-this.t0)/1000);if(!this.tMal&&s>this.seg){this.seg=s;ev.push({e:'seg',n:s});}
  }
  return this.sal(ev,t);
};
Aguante.prototype.fin=function(ev){if(this.est==='fin')return;this.est='fin';this.seg=Math.max(0,Math.round((this.tMal-this.t0)/1000));ev.push({e:'fin',seg:this.seg});};
Aguante.prototype.sal=function(ev,t){return {est:this.est,seg:this.seg,ms:this.est==='serie'?(this.tMal||t)-this.t0:this.seg*1000,dif:lim(this.dif||0,0,1.2),ev:ev};};

/* ---------- Juez de posturas ----------
   Compara la postura que aguantas con la ideal del ejercicio y dice cuántos grados se aparta lo que peor está: tronco, cadera, rodillas o codos.
   Los cortes son los de la gimnasia olímpica (código FIG 2025-2028): hasta 15 grados, falta leve; hasta 30, media; más de 30, grave.
   id = lo que da KPCaptura.ideal: tr inclinación del tronco, ca, ro y co los ángulos de cada lado, de cara a la cámara (fre) o de lado.
   f.ro = cuánto está torcido el móvil. HOL es lo que bailan los puntos de la cámara con el cuerpo perfecto */
var HOL={tr:3,ca:5,ro:8,co:10};
function Juez(id){this.i=id;this.fil={};this.his=[];this.limpio=0;this.t=0;this.g=null;this.q='';this.s=0;this.sum=0;this.n=0;this.peor=null;this.de=0;this.tCue=0;
  var mn=Math.min;this.recta=Math.max(id.ca[0],id.ca[1])>=150;this.ele=!this.recta&&mn(id.ca[0],id.ca[1])>=70&&mn(id.ro[0],id.ro[1])>=155;}
Juez.prototype.v=function(k,x,t){return (this.fil[k]=this.fil[k]||new Euro(1,.015)).v(x,t);};
/* cuenta = si en este momento corre el reloj de la postura */
Juez.prototype.pon=function(f,cuenta,desde){
  var l=f.l,id=this.i,t=f.t,dt=this.t?Math.min(250,t-this.t):0,du=this.t?Math.min(this.g==null?250:1000,t-this.t):0;this.t=t;this.fuera='';if(!l){this.g=null;return this.sal();}
  var ar=f.ar,co=Math.cos(f.ro||0),si=Math.sin(f.ro||0),p=l.map(function(a){var x=(a.x-.5)*ar,y=a.y-.5;return {x:x*co+y*si,y:y*co-x*si,v:a.v};});
  var z=Math.min(p[HOM[0]].v,p[CAD[0]].v)>=Math.min(p[HOM[1]].v,p[CAD[1]].v)?0:1,h=p[HOM[z]],c=p[CAD[z]],T;if(id.fre){var me=function(q){return {x:(p[q[0]].x+p[q[1]].x)/2,y:(p[q[0]].y+p[q[1]].y)/2,v:Math.max(p[q[0]].v,p[q[1]].v)};};h=me(HOM);c=me(CAD);}T=Math.hypot(h.x-c.x,h.y-c.y);
  if(Math.min(h.v,c.v)<.5||T<.03){this.g=null;return this.sal();}
  /* de frente no se ve si el cuerpo va recto: hombros casi tan anchos como el tronco */
  this.fr=this.fr==null?Math.hypot(p[11].x-p[12].x,p[11].y-p[12].y)/T:this.fr+Math.min(1,dt/900)*(Math.hypot(p[11].x-p[12].x,p[11].y-p[12].y)/T-this.fr);if(!id.fre&&this.fr>.68){this.fuera='lado';this.g=null;return this.sal();}
  var D=[],self=this,A=function(a,b,c){return ang2(p[a],p[b],p[c],1);},tr=this.v('tr',Math.atan2(c.y-h.y,Math.abs(c.x-h.x))*G,t);
  D.push(['tr',tr-id.tr]);
  var lados=[z,1-z].filter(function(i){return Math.min(p[CAD[i]].v,p[ROD[i]].v)>.45;}),pi=function(i){return p[TOB[i]].v>.4;};
  function dos(k,ix,ide,min,f2){ /* con una pierna recogida no se sabe cuál es cuál: se compara ordenando */
    var m=lados.filter(ix).map(function(i){return self.v(k+i,f2(i),t);}).sort(function(a,b){return b-a;}),q=ide.slice().sort(function(a,b){return b-a;}),mx=0;m.forEach(function(x,j){var y=q[m.length===1?0:j];if(y>=min)mx=Math.max(mx,Math.abs(180-x)-Math.abs(180-y));});return mx;}
  if(this.recta){var dc=dos('ca',function(){return true;},id.ca,150,function(i){return A(HOM[i],CAD[i],ROD[i]);}),cu=0;
    if(id.tum&&lados.length){ /* ¿es el tronco el que se inclina o son las piernas las que caen? */
      var ie=Math.max(id.ca[0],id.ca[1])===id.ca[0]?0:1,le=lados.map(function(i){var a=p[pi(i)?TOB[i]:ROD[i]],b=id.fre?c:p[CAD[i]];return {a:A(HOM[i],CAD[i],ROD[i]),x:Math.atan2(a.y-b.y,(a.x-b.x)*(c.x>h.x?1:-1))*G};}).sort(function(a,b){return b.a-a.a;})[0].x-Math.atan2(id.m[ie][1],Math.abs(id.m[ie][0]))*G,dt2=tr-id.tr;
      cu=Math.abs(le)>Math.abs(dt2)?(le>0?3:-3):(dt2>0?1:-1);}
    D.push(['ca',dc,cu]);}
  else if(this.ele&&lados.length){var an=0;lados.forEach(function(i){an+=self.v('ca'+i,A(HOM[i],CAD[i],ROD[i]),t)/lados.length;});D.push(['ca',Math.max(0,an-Math.min(id.ca[0],id.ca[1])),2]);}
  if(Math.max(id.ro[0],id.ro[1])>=155)D.push(['ro',dos('ro',pi,id.ro,155,function(i){return A(CAD[i],ROD[i],TOB[i]);})]);
  if(Math.min(id.co[0],id.co[1])>=158){var b=[z,1-z].filter(function(i){return Math.min(p[COD[i]].v,p[MUN[i]].v)>.5;})[0];if(b!=null)D.push(['co',Math.max(0,Math.abs(180-this.v('co'+b,A(HOM[b],COD[b],MUN[b]),t))-Math.abs(180-id.co[b]))]);}
  var g=0,q='',s=0;D.forEach(function(d){var x=Math.max(0,Math.abs(d[1])-(d[0]==='tr'&&!id.tum?7:HOL[d[0]]));if(x>g){g=x;q=d[0];s=d[2]||(d[1]>0?1:-1);}});
  this.g=g;this.q=q;this.s=s;this.tr=tr;this.z=z;
  if(!cuenta){this.pre=(this.pre||[]).filter(function(x){return t-x[0]<1300;});this.pre.push([t,du,g,q,s]);return this.sal();}
  /* el reloj arranca cuando ya llevas un momento quieto: ese primer segundo se juzga con lo que se ha visto */
  if(this.pre){if(desde&&!this.n)this.pre.forEach(function(x){if(x[0]>desde)self.suma(x[1],x[2],x[3],x[4]);});this.pre=null;}
  this.suma(du,g,q,s); /* si el móvil se atasca un momento y a la vuelta sigues ahí, ese rato también cuenta */
  return this.sal();
};
Juez.prototype.suma=function(du,g,q,s){
  if(!du)return;this.de+=du;if(g<=15)this.limpio+=du;this.sum+=g*du;this.n+=du;if(!this.peor||g>this.peor.g)this.peor={g:Math.round(g),q:q,s:s,t:Math.round(this.de/1000)};
  var j=Math.floor(this.de/500);while(this.his.length<j)this.his.push({g:g,q:q});if(!this.his[j])this.his[j]={g:g,q:q};else if(g>this.his[j].g)this.his[j]={g:g,q:q};
};
Juez.prototype.sal=function(){return {g:this.g,q:this.q,s:this.s,n:nivel(this.g),fuera:this.fuera||''};};
function nivel(g){return g==null?-1:g<5?0:g<=15?1:g<=30?2:3;}
var TJ={tr:'línea',ca:'cadera',ro:'rodillas',co:'codos'};
/* Qué decir: una orden corta */
Juez.prototype.orden=function(){var i=this.i;
  if(this.q==='co')return 'Estira los codos';if(this.q==='ro')return 'Estira las rodillas';if(this.q==='ca'&&this.s===2)return 'Sube las piernas';
  if(Math.abs(i.tr)>50)return i.tr<0?(this.q==='ca'?'Cuerpo recto: aprieta el abdomen':'Más vertical'):'Pecho arriba';
  if(this.q==='ca'&&Math.abs(this.s)===3)return this.s>0?'Sube las piernas':'Baja las piernas';return this.s>0?'Sube la cadera':'Baja la cadera';};
/* limpio: segundos con 15 grados o menos · media: desviación media · his: lo peor de cada medio segundo */
Juez.prototype.resumen=function(){if(this.n<1200)return null;for(var i=0;i<this.his.length;i++)if(!this.his[i])this.his[i]=this.his[i-1]||{g:0,q:''};return {todo:this.de-this.limpio<350?1:0,limpio:Math.round(this.limpio/1000),media:Math.round(this.sum/this.n),peor:this.peor,his:this.his.map(function(h){return [Math.round(h.g),h.q];})};};

var API={Juez:Juez,nivel:nivel,TJ:TJ,Contador:Contador,Aguante:Aguante,PERF:PERF,PUERTAS:PUERTAS,linea:linea,tronco:tronco};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else raiz.KPContador=API;
})(typeof window!=='undefined'?window:this);
