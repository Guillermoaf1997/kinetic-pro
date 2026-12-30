/* Kinetic Pro 3 · motor del entrenador.
   Convierte un programa (data/evoluciones.js) en la sesión de hoy con números de verdad, y después de cada entreno
   decide si subes, repites o bajas. Todo sale de tus marcas y de cómo te han ido las últimas sesiones.
   Aquí no hay pantallas: solo cálculos y frases. K es el puente con js/app.js. */
(function(raiz){
'use strict';
var K=null,E=raiz.KPEvo,X=E.X,DIA=864e5,PROG={};
E.PROGS.forEach(function(p){PROG[p.id]=p;});
function lim(x,a,b){return x<a?a:x>b?b:x;}
function copia(o){return JSON.parse(JSON.stringify(o));}
function lista(a){return a.length<2?(a[0]||''):a.slice(0,-1).join(', ')+' y '+a[a.length-1];}
function pl(n,a,b){return n+' '+(n===1?a:b);}
function una(n,a,b){return n===1?a:n+' '+b;}
function f1(n){return (Math.round(n*100)/100).toString().replace('.',',');}
function suma(a){return a.reduce(function(x,y){return x+y;},0);}
function prog(id){return PROG[id]||null;}
function modo(id){return E.MODOS.filter(function(m){return m.id===id;})[0];}
function ent(){return K.S.state.ent||(K.S.state.ent={});}
function perfil(){return ent().perfil||{};}
function material(){var e=K.S.state.equip;return e&&e.length?e:['Suelo','Barra','Paralelas','Banco'];}
function lunes(t){var d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d.getTime();}
function dia0(t){var d=new Date(t);d.setHours(0,0,0,0);return d.getTime();}
var DS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
function cuando(t){var n=Math.round((dia0(Date.now())-dia0(t))/DIA);return n<=0?'hoy':n===1?'ayer':n<7?'el '+DS[new Date(t).getDay()]:n<14?'hace una semana':n<45?'hace '+Math.round(n/7)+' semanas':'hace '+Math.round(n/30)+' meses';}
function Cap(s){return s.charAt(0).toUpperCase()+s.slice(1);}
function sec(slug){return K.exMeasure(slug)==='seconds';}

/* ===== Lo que eres capaz de hacer hoy ===== */
function sexo(){var p=perfil();return p.sexo||(K.S.state.aj&&K.S.state.aj.cuerpo==='f'?'m':'h');}
function peso(){var b=K.S.state.body||[],u=null;b.forEach(function(x){if(!u||x.t>u.t)u=x;});return u?u.kg:perfil().kg||(sexo()==='m'?62:75);}
/* En la sentadilla con barra solo cuentan los discos; en lo demás, el cuerpo también es carga */
function conCuerpo(slug){return slug!==X.SQB;}
/* Los kilos, con signo si se suman a tu cuerpo y sin él si son una barra o una pesa */
function kgs(slug,v){return (v>0&&slug!==X.SQB&&!/^kb-/.test(slug||'')?'+':'')+f1(v)+'\u00a0kg';}
var memo={k:null,t:null};
function tabla(){
  var W=K.S.workouts,u=0,i;for(i=0;i<W.length;i++)if((W[i].u||0)>u)u=W[i].u;
  var ab=K.S.open?K.S.open.sets.length:0,k=[W.length,u,peso(),ab,dia0(Date.now()),JSON.stringify(perfil().real||0)].join('|');if(memo.k===k)return memo.t;
  var t={},bw=peso(),ah=Date.now(),real=perfil().real||{};
  function mete(w){
    if(w.act)return;var d=(ah-(w.startedAt||ah))/DIA,f=d<=21?1:Math.max(.75,1-(d-21)*.003);
    (w.sets||[]).forEach(function(s){
      var v=s.seconds||s.reps||0;if(!v||s.parc||real[s.slug]&&(w.startedAt||0)<real[s.slug])return;var L=s.load||0,r=t[s.slug]||(t[s.slug]={v:0,mejor:0,rec:0,t:0,T:0,Tt:0,ult:0}),fallo=w.test||s.feel==='x',facil=s.feel==='f';
      if((w.startedAt||0)>r.ult)r.ult=w.startedAt;if(L<0)return;
      if(v>r.mejor)r.mejor=v;if(d<=120&&v>r.rec)r.rec=v;
      if(s.seconds){var e=(v+(facil?v*.25:0))*f;if(e>r.v){r.v=e;r.t=w.startedAt;}return;}
      var rir=fallo?0:facil?Math.max(3,v*.2):Math.max(1,v*.08),con=conCuerpo(s.slug),re=v+(fallo?0:facil?3:1),tot=(con?bw:0)+L,T=re<=1?tot:tot*(1+Math.min(15,re)/30);
      if((L>0||re<=15)&&tot>0){T*=d<=35?1:Math.max(.9,1-(d-35)*.001);if(T>r.T){r.T=T;r.Tt=w.startedAt;}}
      var x=(L>0&&con?Math.min(60,Math.max(v,30*(T/bw-1))):v+rir)*f;if(x>r.v){r.v=x;r.t=w.startedAt;}
    });
    /* Las habilidades se apuntan de una en una: cuenta cuántas limpias salieron ese día */
    (w.items||[]).forEach(function(it,ix){
      if(it.b!=='rec'||!it.k||!it.k.hab||it.k.fa&&it.k.fi<it.k.fu)return;var n=(w.sets||[]).filter(function(s){return s.ix===ix&&(s.reps||0)>0;}).length,r=t[it.slug];if(!n||!r)return;
      if(n>r.mejor)r.mejor=n;if(d<=120&&n>r.rec)r.rec=n;if(n*f>r.v){r.v=n*f;r.t=w.startedAt;}});
  }
  W.forEach(mete);if(K.S.open)mete({startedAt:ah,sets:K.S.open.sets,items:K.S.open.items,test:K.S.open.test});
  memo={k:k,t:t};return t;
}
function dato(slug){return tabla()[slug]||null;}
/* Marca que vale hoy: la mejor de los últimos cuatro meses o, si es más vieja, un poco menos */
function vale(slug){var d=dato(slug);if(!d)return 0;return Math.max(d.rec,Math.floor(d.v),Math.floor(d.mejor*.75));}
function fuerza(slug){var d=dato(slug);if(!d||!d.T)return null;return {T:d.T,kg:conCuerpo(slug)?d.T-peso():d.T,t:d.Tt};}
/* Lo que cabe esperar en una variante a partir del básico, cuando aún no la has probado: [básico, a, b] = a × marca + b */
var DER={
 'dominadas-en-barra-baja-con-pies-apoyados':[X.REM,1,0],'dominadas-negativas-bajada-controlada':[X.REM,.5,-1],'dominadas-supinas-chin-ups':[X.DOM,1.1,1],'dominadas-tempo-3-1-1':[X.DOM,.6,0],'dominadas-con-pausa-arriba-y-a-mitad-de-recorrido':[X.DOM,.5,0],
 'dominadas-arqueras-archer-pull-ups':[X.DOM,.5,-3],'dominadas-maquina-de-escribir-typewriter-pull-ups':[X.DOM,.45,-5],'dominadas-a-una-mano-asistidas-con-toalla-banda':[X.DOM,.4,-4.5],'dominadas-asistidas-con-banda-elastica':[X.REM,.6,0],
 'dominadas-al-pecho-chest-to-bar':[X.DOM,.5,-1],'dominadas-explosivas-al-esternon':[X.DOM,.45,-2],'dominadas-explosivas-a-la-cintura':[X.DOM,.4,-3],'dominadas-explosivas-al-abdomen-waist-to-bar':[X.DOM,.4,-4.5],
 'fondos-en-banco-silla':[X.FLE,1,2],'fondos-asistidos-con-gomas':[X.FLE,.5,-1],'fondos-negativos-en-paralelas':[X.FLE,.35,-1],'fondos-en-paralelas-tempo-3-0-1':[X.FON,.6,0],'fondos-profundos-en-paralelas':[X.FON,.65,0],'fondos-giratorios-o-coreanos-korean-dips':[X.FON,.4,-1],'fondos-rusos-russian-dips-en-paralelas':[X.FON,.35,-3],
 'fondos-en-barra-recta':[X.FON,.7,0],'fondos-en-barra-recta-con-pausa-abajo':[X.FON,.5,0],'fondos-explosivos-en-barra-recta-con-toque-de-pecho':[X.FON,.4,-3],
 'flexiones-inclinadas-en-banco':[X.FLE,1.6,4],'flexiones-inclinadas-bajas-manos-a-altura-de-tobillo':[X.FLE,1.2,2],'flexiones-declinadas-estandar':[X.FLE,.8,0],'flexiones-diamante-en-suelo':[X.FLE,.55,0],'flexiones-arqueadas-archer-push-ups':[X.FLE,.35,-4],'flexiones-a-una-mano-inclinadas-altura-de-cadera':[X.FLE,.3,-4],
 'flexiones-a-una-mano-inclinadas-altura-de-rodilla':[X.FLE,.25,-5],'flexiones-a-una-mano-asistidas':[X.FLE,.22,-5],'flexiones-a-una-mano':[X.FLE,.15,-5.5],
 'flexiones-en-v-pike-push-ups':[X.FLE,.45,0],'flexiones-en-v-con-pies-elevados':[X.FLE,.35,0],'flexiones-en-pica-con-pies-elevados-altura-cadera':[X.FLE,.3,-1],'flexiones-de-pino-excentricas-en-pared':[X.FLE,.2,-1],'flexiones-de-pino-asistidas-en-pared-wall-hspu':[X.FLE,.2,-3.5],
 'flexiones-pseudo-planche-inclinacion-anterior-leve':[X.FLE,.45,-1],'flexiones-pseudo-planche':[X.FLE,.35,-3],'flexiones-planche-lean-declinadas-contra-pared':[X.FLE,.25,-4],
 'sentadilla-bulgara':[X.SEN,.35,0],'sentadilla-asistida-a-una-pierna':[X.SEN,.25,0],'sentadilla-pistol-excentrica-bajada-4-segundos':[X.SEN,.12,-1],'sentadilla-pistola-pistol-squat':[X.SEN,.1,-2.5],'zancadas-estaticas-split-squats':[X.SEN,.5,0],'sentadilla-shrimp-asistida-sujetando-soporte':[X.SEN,.2,0],'sentadilla-shrimp-sentadilla-camaron-nivel-1-2':[X.SEN,.12,-1],
 'elevacion-de-pelvis-en-suelo-glute-bridge':[X.SEN,.8,2],'peso-muerto-rumano-a-una-pierna-single-leg-rdl':[X.SEN,.35,0],'curl-femoral-nordico-asistido-con-banda':[X.SEN,.12,0],
 'elevaciones-alternas-de-rodillas-colgado':[X.DOM,1.5,4],'elevaciones-de-rodillas-colgado-agarre-neutro':[X.DOM,1.2,2],'elevacion-de-piernas-estiradas-colgado-en-barra':[X.DOM,.7,-1],'toques-de-pies-a-la-barra-toes-to-bar':[X.DOM,.6,-2],
 'retracciones-escapulares-dinamicas-en-tuck-front-lever':[X.DOM,.5,-1],'elevaciones-dinamicas-desde-cuelgue-a-tuck-front-lever':[X.DOM,.45,-2],'remos-en-tuck-front-lever-en-barra':[X.DOM,.45,-3.5],
 'flexiones-en-pared':[X.FLE,3,10],'flexiones-con-rodillas-apoyadas':[X.FLE,1.7,5],'fondos-en-paralelas-con-lastre-10kg-a-20kg':[X.FON,.5,-3],'dominadas-con-lastre-10kg-a-20kg':[X.DOM,.5,-2],
 'remo-en-pared-marroquin':[X.REM,2.5,5],'remo-australiano-con-barra-alta':[X.REM,1.3,2],'remo-australiano-elevado-en-banco':[X.REM,.8,0],'remo-australiano-a-una-mano':[X.REM,.3,-1],'flexiones-en-v-profundas-en-paralelas-o-bloques':[X.FLE,.25,-1],
 'sentadillas-profundas':[X.SEN,.9,0],'skater-squats-sentadilla-del-patinador':[X.SEN,.18,0],'zancadas-lunges-alternas-traseras':[X.SEN,.6,2],'sentadilla-cosaca-cossack-squats':[X.SEN,.3,0],'subidas-a-banco-cajon-step-ups':[X.SEN,.5,0],'sentadilla-bulgara-con-salto':[X.SEN,.2,0],
 'curl-nordico-asistido-excentrico-nordic-hamstring-curl':[X.SEN,.1,0],'hip-thrust-a-una-pierna-con-pausa-arriba':[X.SEN,.35,0],'elevacion-tibial-contra-pared':[X.SEN,1,0],'elevacion-de-gemelos-a-dos-una-pierna':[X.SEN,.6,5],'salto-a-cajon-alto-box-jumps':[X.SEN,.2,0],'sentadilla-con-salto-squat-jumps':[X.SEN,.35,0],'elevacion-de-talones-unilateral-en-suelo':[X.SEN,.5,0],
 'plancha-frontal-sobre-antebrazos':[X.HOL,1.5,10],'rueda-abdominal-asistida-con-rodillas':[X.HOL,.25,2],'rueda-abdominal-desde-rodillas-completa':[X.HOL,.2,-1],'dragon-flag-negativo-bajada-controlada':[X.HOL,.12,-2],'rueda-abdominal-de-pie-completa-standing-ab-wheel':[X.HOL,.08,-3],
 'crunch-abdominal-en-suelo':[X.HOL,.6,10],'elevacion-de-piernas-en-suelo-lying-leg-raises':[X.HOL,.4,5],'limpiaparabrisas-en-suelo':[X.HOL,.35,3],'isometria-de-compresion-abdominal-sentado':[X.HOL,.4,0],'hollow-body-rock-bamboleo-en-hollow':[X.HOL,.4,2],'plancha-lateral':[X.HOL,.8,10],
 'elevacion-de-rodillas-en-paralelas-colgado':[X.DOM,1.2,4],'limpiaparabrisas-colgado-en-barra-windshield-wipers':[X.DOM,.4,-3],
 'remo-australiano-supino-enfocado-en-biceps':[X.REM,.9,0],'curl-de-biceps-con-cuerpo-inclinado-en-barra-baja':[X.REM,.55,0],'curl-de-biceps-en-anillas-pies-apoyados':[X.REM,.5,0],'curl-de-biceps-colgado-en-anillas':[X.DOM,.4,-2],
 'extension-de-triceps-en-pared':[X.FLE,.8,4],'extension-de-triceps-en-barra-baja':[X.FLE,.45,0],'flexiones-esfinge-extension-de-triceps-en-suelo':[X.FLE,.35,0],'remo-escapular-en-anillas':[X.REM,1,2],'retracciones-escapulares-en-barra':[X.REM,.7,1],'facepulls-y-pajaros-con-peso-corporal-en-anillas':[X.REM,.6,0],
 'flexiones-con-apoyo-de-rodillas-en-anillas':[X.FLE,.7,0],'flexiones-arqueadas-en-anillas':[X.FLE,.25,-3],'flexiones-pseudo-planche-en-anillas':[X.FLE,.2,-4],'fondos-en-anillas-con-rotacion-externa-al-final':[X.FON,.35,-2],'fondos-bulgaros-en-anillas':[X.FON,.3,-4],'extension-de-ab-wheel-en-anillas':[X.HOL,.2,0],
 'lean-planche-inclinacion-de-plancha':[X.FLE,.5,0],'tuck-front-lever':[X.DOM,.6,-1],'tuck-back-lever':[X.DOM,.7,0],
 'flexiones-en-anillas':[X.FLE,.5,0],'fondos-en-anillas':[X.FON,.45,-1.5],'remo-australiano-en-anillas':[X.REM,.9,0],'remo-en-anillas-con-pies-elevados':[X.REM,.7,0],'dominadas-en-anillas-neutras-giratorias':[X.DOM,.8,0]
};
function est(slug){var d=dato(slug);if(d&&d.v>0)return d.v;var x=DER[slug];if(x){var b=dato(x[0]),v=b&&b.v>0?b.v:valeI(x[0]);if(v>0)return Math.max(0,x[1]*v+x[2])*.92;}return 0;}
/* Si te sale lo difícil, lo fácil se da por hecho aunque no lo hayas apuntado: [ejercicio que lo demuestra, marca, a cuánto equivale] */
var IMPL={};(function(){function i(a,b,n,v){(IMPL[a]=IMPL[a]||[]).push([b,n,v]);}
 i(X.REM,X.DOM,3,12);i(X.COL,X.DOM,3,30);i(X.COL,X.REM,12,20);i(X.FLE,X.FON,5,15);i(X.FLE,X.FON,12,25);i(X.SEN,X.BUL,8,30);i(X.SEN,X.PIS,1,40);i(X.BUL,X.PIS,1,12);i('elevacion-de-pelvis-en-suelo-glute-bridge',X.BUL,8,25);i('elevacion-de-pelvis-en-suelo-glute-bridge',X.SEN,25,20);
 i('plancha-frontal-sobre-antebrazos',X.HOL,20,45);i('plancha-lateral',X.HOL,40,45);i(X.SUP,X.FON,8,25);i(X.SUP,X.FON,12,35);i(X.SUP,X.LSI,10,45);i(X.HOL,X.LSI,10,30);i(X.HOL,'tuck-front-lever',10,30);i(X.HOL,X.EPC,10,30);i(X.PPA,X.PIN,8,30);i(X.PIK,X.HPI,2,10);i(X.PIK,X.FLE,25,8);i('isometria-de-compresion-abdominal-sentado',X.LSI,15,20);
 i(X.DOM,X.MUE,1,10);i(X.FON,X.MUE,1,15);i('sentadilla-profunda-mantenida',X.PIS,1,45);i('sentadilla-profunda-mantenida',X.SEN,20,45);
})();
function valeI(slug){var v=vale(slug);(IMPL[slug]||[]).forEach(function(x){if(vale(x[0])>=x[1]&&x[2]>v)v=x[2];});return v;}

/* ===== Requisitos y metas ===== */
function marca(q){
  var k=q[0],o={q:q,v:0,m:q[1],ok:false,p:0,s:''},c,r,L,i;
  if(k==='kg'){
    r=fuerza(q[1]);var n=q[3]||1,bw=peso(),a=0;if(r){a=n>1?r.T/(1+n/30):r.T;a=(conCuerpo(q[1])?a-bw:a)/bw*100;}
    o.v=Math.max(0,Math.round(a));o.m=q[2];o.s=K.spoken(q[1])+(n>1?' × '+n:'')+' con '+(conCuerpo(q[1])?'+':'')+f1(red(q[2]/100*bw,1.25))+' kg ('+q[2]+' % de tu peso)';o.u='%';o.slug=q[1];o.p=r&&conCuerpo(q[1])?lim((100+a)/(100+q[2]),0,1):lim(a/q[2],0,1);o.kg=q[2]/100*bw;
  }else if(k==='var'){
    L=E.LAD[q[1]];o.m=q[3];o.slug=L[q[2]];for(i=L.length-1;i>=0;i--){c=valeI(L[i]);if(c>0)break;}
    if(i>q[2])o.v=q[3];else if(i===q[2])o.v=Math.min(c,q[3]);o.nivel=i;o.p=i>q[2]?1:lim((Math.max(0,i)+(i===q[2]?Math.min(1,c/q[3]):i>=0?.5:0))/(q[2]+1),0,1);o.s=K.spoken(L[q[2]])+': '+q[3]+' s';o.u=' s';
  }else if(k==='rut'){r=ent()['rec:'+q[1]+'-'+(sexo()==='m'?'f':'m')];o.v=r?1:0;o.m=1;o.p=o.v;o.s='Terminar la rutina de la Calisthenics Cup';o.u='';}
  else if(k==='meet'){r=ent()['rec:meet'];o.v=r?1:0;o.m=1;o.p=o.v;o.s='Hacer un total de competición';o.u='';}
  else if(k==='combo'){r=ent()['rec:combo'];o.v=r?1:0;o.m=1;o.p=o.v;o.s='Rutina de tres dinámicos y dos estáticos, grabada';o.u='';}
  else{o.v=Math.min(9999,valeI(k));o.slug=k;o.p=lim(o.v/q[1],0,1);o.u=sec(k)?' s':'';o.s=K.spoken(k)+': '+(sec(k)?q[1]+' s':q[1]===1?'la primera':q[1]);}
  o.ok=o.v>=o.m;if(!o.ok&&!o.v&&BLANDO.indexOf(o.slug)>=0&&!dato(o.slug))o.sd=1;return o;
}
/* Posturas y básicos que casi nadie ha medido: si no hay dato no cierran la puerta, se miden el primer día */
var BLANDO=[X.COL,X.HOL,X.SUP,X.PIK,X.BUL,X.PPA,'plancha-frontal-sobre-antebrazos','plancha-lateral','elevacion-de-pelvis-en-suelo-glute-bridge','sentadilla-profunda-mantenida','balanceo-controlado-en-barra-kipping-swing-basico','isometria-de-compresion-abdominal-sentado'];
function requisitos(id){return prog(id).entra.map(marca);}
function metas(id){return prog(id).sale.map(marca);}
function hechoDe(id){var e=ent();return Object.keys(e).filter(function(k){return k.indexOf('hist:'+id+':')===0&&e[k].ok;}).length>0;}
function estado(id){
  var e=ent(),p=prog(id),o={id:id,p:0};if(e.plan&&e.plan.id===id){o.e='curso';o.p=avance(e.plan);return o;}if(e.plan&&e.plan.sec&&e.plan.sec.id===id){o.e='sec';o.p=0;return o;}
  var s=metas(id);o.m=suma(s.map(function(x){return x.p;}))/s.length;if(hechoDe(id)||s.every(function(x){return x.ok;})){o.e='hecho';o.p=1;return o;}
  var r=requisitos(id);if(r.every(function(x){return x.ok||x.sd;})){o.e='listo';o.p=o.m;return o;}
  o.p=r.length?suma(r.map(function(x){return x.p;}))/r.length:1;o.e=o.p>=.62?'cerca':'lejos';return o;
}
/* Qué programa te lleva a cumplir un requisito que te falta */
var CUBRE={'plancha-lateral':'base-core','plancha-frontal-sobre-antebrazos':'base-core','elevacion-de-pelvis-en-suelo-glute-bridge':'base-pierna','flexiones-en-v-pike-push-ups':'base-cuerpo','toques-de-pies-a-la-barra-toes-to-bar':'base-core','balanceo-controlado-en-barra-kipping-swing-basico':'fre-base','sentadilla-bulgara':'base-cuerpo','sentadillas-libres-de-peso-corporal':'base-cero','sentadilla-profunda-mantenida':'mov-diaria','hollow-body-hold-posicion-de-barco':'base-core','elevacion-de-piernas-estiradas-colgado-en-barra':'base-core','hold-de-handstand-contra-la-pared-cara-a-la-pared':'equ-pino'};
function quien(q){
  var c=null,mj=1e9;E.PROGS.forEach(function(p){p.sale.forEach(function(s){
    if(s[0]!==q[0])return;var d;
    if(q[0]==='kg'){if(s[1]!==q[1])return;d=(1+s[2]/100)*(1+(s[3]>1?s[3]/30:0))-(1+q[2]/100)*(1+(q[3]>1?q[3]/30:0));if(d<-.02)return;}
    else if(q[0]==='var'){if(s[1]!==q[1]||s[2]<q[2])return;d=s[2]-q[2];}
    else{if(s[1]<q[1])return;d=s[1]-q[1];}
    if(d<mj){mj=d;c=p;}});});
  return c||prog(CUBRE[q[0]])||null;
}
function ruta(id,vis){
  vis=vis||{};if(vis[id])return [];vis[id]=1;var o=[];
  requisitos(id).forEach(function(r){if(r.ok||r.sd)return;var c=quien(r.q);if(!c||c.id===id)return;ruta(c.id,vis).forEach(function(x){if(o.indexOf(x)<0)o.push(x);});});
  o.push(id);return o;
}
/* Cuánto suele crecer una marca en unas semanas: al principio se gana rápido; cerca del techo, despacio */
function techo(s){return sec(s)?120:s===X.FLE?90:s===X.FON?50:s===X.DOM?30:40;}
function crece(s,v,sem){var d=(K.EXMAP[s]||{}).difficulty||0,se=sec(s),tp=techo(s),mi=se?8:s===X.FLE?4:s===X.FON?3:d>=7?1:2;return Math.max(mi,v*(se?.4-.25*Math.min(1,v/tp):.28-.18*Math.min(1,v/tp)))*sem/4;}
/* % de tu peso que sube el máximo cada semana: al empezar con el lastre se nota mucho; cerca del techo, casi nada */
function ritmoKg(s,v){return s===X.SQB?(v<100?2.2:v<130?1.3:.8):s===X.FON?(v<30?1.8:v<60?1.3:v<90?.9:.5):(s===X.MUE?.4:1)*(v<15?1.2:v<30?1:v<50?.75:v<80?.5:.3);}
function max1(s,v,n){var f=n>1?1+n/30:1;return conCuerpo(s)?((1+v/100)*f-1)*100:v*f;} /* n repeticiones con un v %: a cuánto equivale el máximo */
/* Semanas que te quedan de un programa: si ya tienes parte de la marca, se acorta */
function semanas(id){
  var p=prog(id),m=metas(id),q=1;
  if(!p.sale.length)return p.sem;var fal=m.map(function(x){if(x.ok)return 0;var e=p.entra.filter(function(y){return y[0]===x.q[0]&&y[0]!=='kg'&&y[0]!=='var';})[0],a=e?e[1]:0;if(x.q[0]==='var')return Math.max(.5,(x.q[2]-Math.max(0,x.nivel||0))+(x.nivel===x.q[2]?.5:0));return lim((x.m-Math.max(a,x.v))/Math.max(1,x.m-a),0,1);});
  q=Math.max.apply(null,fal.concat([.25]));var s=p.sem*q*(p.vu||p.vv||1);
  m.forEach(function(x){ /* los kilos no se compran con semanas: lo que falta, al ritmo al que suele subir cada levantamiento */
    if(x.ok||x.q[0]!=='kg')return;var k=x.q[1],fin=max1(k,x.m,x.q[3]),v=x.v?max1(k,x.v,x.q[3]):k===X.SQB?60:0,t=0;if(conCuerpo(k))v=Math.max(v,Math.min(15,vale(k))/.3);
    p.entra.forEach(function(y){if(y[0]==='kg'&&y[1]===k)v=Math.max(v,max1(k,y[2],y[3]));else if(y[0]===k)v=Math.max(v,Math.min(15,y[1])/.3);});
    while(v<fin&&t<90){v+=ritmoKg(k,v);t++;}s=Math.max(s,t);});
  if(/^res-(\d|flex|fondos)/.test(p.id))m.forEach(function(x){if(x.ok||!K.EXMAP[x.q[0]])return;var v=Math.max(x.v||0,(p.entra.filter(function(y){return y[0]===x.q[0];})[0]||[0,0])[1]),n=0;while(v<x.m-.5&&n<60){v+=crece(x.q[0],v,2)*Math.max(.25,1-1.3*Math.max(0,v/techo(x.q[0])-.42));n+=2;}s=Math.max(s,Math.min(n,p.sem*3));}); /* las marcas largas piden más de una vuelta, y cada vuelta da un poco menos */
  return Math.max(4,Math.round(s));
}

/* ===== Qué programa te toca ===== */
function recomienda(mo,meta){
  var o={ruta:[],por:[]};
  if(meta){
    var r=ruta(meta).filter(function(x){var e=estado(x).e;return e!=='hecho'||x===meta;});o.ruta=r;o.id=r[0]||meta;
    if(o.id!==meta){var f=requisitos(meta).filter(function(x){return !x.ok&&!x.sd;})[0];if(f)o.por.push('Para «'+prog(meta).n+'» te falta: '+f.s.charAt(0).toLowerCase()+f.s.slice(1)+'. Ahora vas por '+f.v+(f.u||'')+'. Empezamos por ahí y enlazamos.');}
    else o.por.push('Cumples lo que pide: puedes empezar ya.');
    return o;
  }
  var l=E.PROGS.filter(function(p){return p.mo===mo;}).map(function(p){return {p:p,e:estado(p.id)};}),li=l.filter(function(x){return x.e.e==='listo'&&!/^mov-|vuelta|blindaje|^base-20/.test(x.p.id);}).sort(function(a,b){return b.p.pos[0]-a.p.pos[0]||a.e.p-b.e.p;});
  if(mo==='base'&&perfil().min&&perfil().min<=25){o.id='base-20';o.por.push('Con '+perfil().min+' minutos por sesión, es lo que más rinde: parejas de ejercicios y cero paradas largas.');}
  else if(li.length){o.id=li[0].p.id;o.por.push(li[0].p.pos[0]<=1?'Empezamos por la base: de aquí sale todo lo demás.':'De '+modo(mo).n.toLowerCase()+', es lo más avanzado que ya puedes empezar con tus marcas.');}
  else{var c=l.filter(function(x){return x.e.e!=='hecho';}).sort(function(a,b){return a.p.pos[0]-b.p.pos[0]||b.e.p-a.e.p;})[0]||l[0];var q=recomienda(null,c.p.id);o=q;}
  o.ruta=o.ruta.length?o.ruta:[o.id];return o;
}
function secundarios(id){ /* lo que acompaña sin pisar */
  var p=prog(id),m={base:['equ-pino','est-lsit','base-core','mov-diaria'],resis:['equ-pino','base-pierna','base-core','mov-diaria'],lastre:['equ-pino','base-core','mov-diaria','base-blindaje'],estat:['base-pierna','equ-pino','mov-diaria','base-blindaje'],equil:['base-pierna','res-3-8','res-8-15','mov-pancake'],free:['base-pierna','base-core','mov-diaria']}[p.mo];
  return m.filter(function(x){return x!==id&&estado(x).e!=='hecho'&&requisitos(x).every(function(r){return r.ok||r.p>=.8;});}).slice(0,3);
}
function ajustaDias(p,n){var k=Object.keys(p.dias).map(Number).sort(function(a,b){return a-b;}),r=k[0];k.forEach(function(x){if(x<=n)r=x;});return r;}
function nuevo(id,n){
  var p=prog(id),pl0={id:id,ini:Date.now(),dias:ajustaDias(p,n||3),sem:1,ses:0,lun:lunes(Date.now()),h:{},it:{},lv:{},rm:{},rk:{},tests:[],n:0,antes:{}};
  p.sale.concat(p.entra).forEach(function(q){var m=marca(q);if(m.slug)pl0.antes[q[0]==='kg'||q[0]==='var'?q.slice(0,3).join(':'):q[0]]=m.v;});return pl0;
}
function letras(plan,w){var p=prog(plan.id),d=p.dias[plan.dias]||p.dias[Object.keys(p.dias)[0]],i=info(plan,w||plan.sem);return Array.isArray(d)?d[Math.min(i.b,d.length-1)]:d;}
function info(plan,w){
  var p=prog(plan.id),s=w||plan.sem,b=0,a=0;while(b<p.bl.length-1&&s>a+p.bl[b][1]){a+=p.bl[b][1];b++;}
  var L=p.bl[b][1],q=s-a,ul=q===L;return {b:b,n:p.bl[b][0],q:q,L:L,des:ul&&p.sem>4&&!/^mov-/.test(p.id)||p.id==='str-pico'&&ul,test:ul,fin:s>=p.sem,nb:p.bl.length};
}
function avance(plan){var p=prog(plan.id),t=0,h=0,w;for(w=1;w<=p.sem;w++){var n=letras(plan,w).length;t+=n;h+=w<plan.sem?n:w===plan.sem?plan.ses:0;}return lim(h/t,0,1);}

/* ===== Elegir variante ===== */
function red(x,p){return Math.round(x/p)*p;}
var UMB={'plancha-lateral':45,'lean-planche-inclinacion-de-plancha':25};UMB[X.SUP]=30;
function umbral(s){return UMB[s]||15;}
function tiene(slug,eq){var e=K.EXMAP[slug];return !!e&&!e.hidden&&eq.indexOf(e.equipment||'Suelo')>=0;}
/* Escalera de fuerza: la variante más difícil en la que ya llegas al mínimo del rango */
function variante(plan,lad,r0,eq){
  var L=E.LAD[lad].filter(function(s){return tiene(s,eq);});if(!L.length)return null;
  var g=plan.lv[lad];if(g&&L.indexOf(g)>=0)return g;
  var s=L[0],hay=false;L.forEach(function(x){var v=est(x);if(v>0)hay=true;if(v>=(r0<2?1:r0*1.25+.5))s=x;});
  if(!hay){L.forEach(function(x){if(K.EXMAP[x].difficulty<=2.5)s=x;});}
  plan.lv[lad]=s;return s;
}
function estatica(plan,lad){var L=E.LAD[lad],g=plan.lv[lad],i;if(g&&L.indexOf(g)>=0)return g;i=0;while(i<L.length-1&&valeI(L[i])>=umbral(L[i]))i++;L.forEach(function(s,j){if(vale(s)>=5&&j>i)i=j;});plan.lv[lad]=L[i];return L[i];}
function siguiente(lad,s,eq){var L=E.LAD[lad]||K.LADDERS[lad]||[],i=L.indexOf(s);for(i++;i>0&&i<L.length;i++)if(!eq||tiene(L[i],eq))return L[i];return null;}
function anterior(lad,s,eq){var L=E.LAD[lad]||K.LADDERS[lad]||[],i=L.indexOf(s);for(i--;i>=0;i--)if(!eq||tiene(L[i],eq))return L[i];return null;}
/* Por qué escalera empieza cada accesorio: cambia en cada bloque y, dentro de uno, dos sesiones no repiten la misma si hay otra */
var TURNO={};
function turno(p,b,letra,i){
  var o=TURNO[p.id+':'+b],u={};
  if(!o){
    o=TURNO[p.id+':'+b]={};var l=[];Object.keys(p.ses).forEach(function(q){p.ses[q][1].forEach(function(x,j){if(x[0]==='acc'&&!(x[2]&&x[2].b&&x[2].b.indexOf(b)<0))l.push([q+j,x[1]]);});});
    l.forEach(function(x){if(x[1].length<2)u[x[1][0]]=1;}); /* las que no tienen alternativa eligen primero */
    l.forEach(function(x){var L=x[1],n=0;if(L.length<2)return;while(n<L.length&&u[L[(b+n)%L.length]])n++;if(n>=L.length)n=0;o[x[0]]=b+n;u[L[(b+n)%L.length]]=1;});
  }
  return o[letra+i]==null?b:o[letra+i];
}
/* Accesorio a tu nivel */
function accesorio(plan,key,lads,b,eq,r0,usados){
  var reserva=null;
  var st=plan.it[key],g=st&&st.sl;if(g&&tiene(g,eq)&&usados.indexOf(g)<0)return {s:g,l:st.lad};
  for(var i=0;i<lads.length;i++){var l=lads[(b+i)%lads.length],L=(K.LADDERS[l]||[]).filter(function(s){return tiene(s,eq);});if(!L.length)continue;
    var s=null,hay=false;L.forEach(function(x){var v=est(x);if(v>0){hay=true;if(v>=r0*.85)s=x;}});
    if(!s){if(hay)s=L[0];else{var q=raiz.KPCoach.elige(K,K.LADDERS[l],eq,raiz.KPCoach.indice(K));s=q?q.s:L[0];}}
    var av=-1;Object.keys(plan.it).forEach(function(z){var y=plan.it[z];if(y.lad===l&&y.sl)av=Math.max(av,L.indexOf(y.sl));});if(av>L.indexOf(s))s=L[av]; /* si ya llegaste más lejos en esta escalera, se sigue desde ahí */
    if(usados.indexOf(s)>=0){var o=L.filter(function(x){return usados.indexOf(x)<0;});if(!o.length)continue;var di=K.EXMAP[s].difficulty;s=o.sort(function(x,y){return Math.abs(K.EXMAP[x].difficulty-di)-Math.abs(K.EXMAP[y].difficulty-di);})[0];}
    if(sec(s)&&!sec1(lads)){reserva=reserva||{s:s,l:l};continue;} /* un trabajo de repeticiones no se cambia por un aguante si hay otra cosa */
    return {s:s,l:l};}
  return reserva;
}
/* Mismo tipo de trabajo con el material que hay. Para los básicos, en orden de preferencia */
var CAMBIO={};CAMBIO[X.FON]=['fondos-en-anillas','flexiones-diamante-en-suelo','fondos-en-banco-silla','flexiones-con-rodillas-apoyadas'];CAMBIO[X.DOM]=['dominadas-en-anillas-neutras-giratorias','dominadas-en-barra-baja-con-pies-apoyados','remo-australiano-en-anillas','remo-en-pared-marroquin'];CAMBIO[X.REM]=['remo-australiano-en-anillas','remo-en-pared-marroquin'];CAMBIO[X.MUE]=['muscle-up-en-anillas'];
function sustituto(slug,eq){var e=K.EXMAP[slug];if(!e)return null;if(tiene(slug,eq))return slug;
  if(slug===X.SQB){var q=null;(K.LADDERS.squat||[]).forEach(function(x){if(tiene(x,eq)&&est(x)>=5)q=x;});if(q)return q;} /* sin barra olímpica, la pierna más dura que ya te sale */
  var l=(CAMBIO[slug]||[]).filter(function(x){return tiene(x,eq);});if(l.length)return l.filter(function(x){return est(x)>=4;})[0]||l[l.length-1];
  var c=K.EX.filter(function(x){return !x.hidden&&x.reviewed&&x.category===e.category&&x.measure===e.measure&&eq.indexOf(x.equipment||'Suelo')>=0&&x.difficulty<=e.difficulty+.5&&raiz.KPVistas.hayFig(x.slug);}).sort(function(a,b){return (b.fam===e.fam)-(a.fam===e.fam)||Math.abs(a.difficulty-e.difficulty)-Math.abs(b.difficulty-e.difficulty);})[0];return c?c.slug:null;}

/* ===== Zonas que se cargan (0 nada, 1 algo, 2 mucho) ===== */
var ZON={hombro:'el hombro',codo:'el codo',muneca:'la muñeca',rodilla:'la rodilla',espalda:'la espalda'};
function zonas(slug){
  var e=K.EXMAP[slug]||{},c=e.category,s=slug,z={hombro:0,codo:0,muneca:0,rodilla:0,espalda:0};function m(k,v){if(v>z[k])z[k]=v;}
  if(c==='empuje'){m('hombro',1);m('codo',1);if(/fondos/.test(s))m('hombro',2);else if(!/anillas|barra|paralelas|pared/.test(s))m('muneca',1);if(/triceps|headbang|tiger|esfinge|una-mano/.test(s))m('codo',2);if(/planche/.test(s)){m('muneca',2);m('codo',2);m('hombro',2);}}
  if(c==='tiron'){m('codo',1);m('hombro',1);if(/curl|supin|chin|commando|una-mano|un-brazo|pelican|lastre|muscle-up|explosiv/.test(s))m('codo',2);if(/muscle-up|trasnuca|front-lever/.test(s))m('hombro',2);if(/remo|retracc|facepull/.test(s)){z.hombro=Math.min(z.hombro,1);}}
  if(c==='hombros'){m('hombro',2);m('muneca',/anillas|barra|pared-wall-slides|aperturas|rotaciones|face/.test(s)?0:2);m('codo',1);if(/escapular|wall-slides|face|rotaciones|aperturas/.test(s))z.hombro=1;}
  if(c==='estaticos'){m('hombro',2);m('codo',1);if(/planche|crow|frog/.test(s)){m('muneca',2);m('codo',2);}if(/colgado$|support/.test(s))z.hombro=1;if(/back-lever/.test(s))m('codo',2);}
  if(c==='freestyle'){m('hombro',2);m('codo',1);m('muneca',1);}
  if(c==='piernas'){m('rodilla',1);if(/pistol|shrimp|salto|sissy|dragon|barra|matrix|pogo/.test(s))m('rodilla',2);if(/pelvis|hip-thrust|rumano|gemelos|talones|tibial|buenos|cadera/.test(s))z.rodilla=0;if(/barra|rumano|buenos|jefferson/.test(s))m('espalda',s.indexOf('trasera-con-barra')>0?2:1);}
  if(c==='core'){m('espalda',1);if(/puente|wheel|rueda|dragon|bandera/.test(s))m('espalda',2);if(/bandera|skin|anillas/.test(s))m('hombro',2);if(/plancha|escaladores/.test(s))m('muneca',0);if(/l-sit|v-sit|manna/.test(s))m('codo',1);}
  if(c==='kettlebell')m('espalda',2);if(c==='movilidad'&&/munecas/.test(s))m('muneca',1);if(/puente/.test(s)){m('espalda',2);m('muneca',2);m('hombro',1);}if(/burpee|mountain/.test(s))m('muneca',1);
  return z;
}

/* ===== De la pieza al ejercicio con números ===== */
function llena(n,v){var t=[];for(var i=0;i<n;i++)t.push(v);return t;}
/* Reparte pasos pequeños: con 2 pasos y 3 series, suben las dos primeras */
function reparte(n,v,e,p){var t=[];for(var i=0;i<n;i++)t.push(v+(p||1)*Math.floor((e+n-1-i)/n));return t;}
function resumen(t,u){var ig=t.every(function(x){return x===t[0];});return ig?t.length+' × '+t[0]+(u||''):t.join(' · ')+(u||'');}
function rmDe(plan,slug){ /* máximo con el que trabaja el plan: se fija y solo cambia con un test o si te has quedado muy corto */
  if(plan.rm[slug])return plan.rm[slug];var v=est(slug);if(v<=0&&sec(slug))v=valeI(slug);if(v<=0)return 0;v=Math.max(1,Math.floor(v));plan.rm[slug]=v;return v;
}
function rkDe(plan,slug){
  if(plan.rk[slug])return plan.rk[slug];var f=fuerza(slug),bw=peso(),T=f?f.T:0;
  if(!T&&conCuerpo(slug)){var v=est(slug);if(v>0)T=bw*(1+Math.min(30,v)/30);}
  if(!T)T=slug===X.SQB?bw*(sexo()==='m'?.6:.85):bw;plan.rk[slug]=T;return T;
}
/* Salto de kilos: el disco que más se acerca al 1,5 % de lo que mueves en total. Con barra, uno a cada lado */
function pasoKg(s,T){return s===X.SQB||T*.015>=1.9?2.5:1.25;}
function base(slug,n,d,t,o){var it={slug:slug,sets:n,rest:d,prest:d,pload:0,target:t};if(sec(slug))it.seconds=t[0];else{it.repsMin=Math.min.apply(null,t);it.repsMax=Math.max.apply(null,t);}for(var k in o||{})it[k]=o[k];return it;}

function pieza(c,b,i){
  var q=b[0],w=b[1],o=b[2]||{},plan=c.plan,inf=c.inf,bl=inf.b,key=bl+c.letra+i,st=plan.it[key]||{},e=st.e||0,des=inf.des&&!c.sinDes,eq=c.eq,k={q:q,key:key,i:i,rol:o.rol||(o.s||/^(acc|dob|agu|mov)$/.test(q)?'s':'p')},it,r,n,t,RM,s,prev;
  if(o.b&&o.b.indexOf(bl)<0)return null;if(o.x)k.x=o.x;if(o.s)k.rol='s';if(des)k.neu=1;if(o.ss)k.ss=o.ss;
  if(st.u)k.u=st.u;
  if(!st.u&&bl>0&&!des){var pv=plan.it[(bl-1)+c.letra+i];if(pv&&pv.u0)k.ant=pv.u0;if(pv&&pv.kgu)k.antkg=pv.kgu;}
  if(q==='vol'||q==='lar'||q==='den'){
    s=tiene(w,eq)?w:sustituto(w,eq);if(!s)return null;if(s!==w){if(tiene(w,material())){k.sus=w;k.neu=1;}else k.en=w;}RM=rmDe(plan,s);if(!RM){RM=K.exLimits(s).start;k.cal=1;}k.rm=RM;if(plan.re&&plan.re[s])k.re=1;
    if(q==='vol'){
      r=Math.max(1,Math.round(RM*((o.p||.5)+.04*bl)));if(RM<=3)r=Math.max(1,Math.round(RM*.6));if(r>=RM&&RM>1)r=RM-1;var n0=o.n||6;if(k.ant&&!e)while(e<3&&(n0+e)*r<k.ant*1.1)e++;k.e0=e;n=n0+e;if(e>3){var cv=1+Math.floor((e-4)/3);n=n0+1+(e-4)%3;r=Math.max(r+cv,Math.round(r*(1+.1*cv)));} /* primero más series; luego, alguna menos con más repeticiones */
      if(des)n=Math.ceil(n0*.5);it=base(s,n,o.d||90,llena(n,r));
    }else if(q==='lar'){r=Math.max(1,Math.round(RM*((o.p||.75)+.03*bl)));n=des?Math.max(1,(o.n||3)-1):(o.n||3);if(k.ant&&!e)while(e<4&&n*r+e<k.ant*1.06)e++;k.e0=e;it=base(s,n,o.d||150,des?llena(n,Math.max(1,Math.round(r*.8))):reparte(n,r,e));}
    else{r=Math.max(1,Math.round(RM*((o.p||.33)+.03*bl)));var m=o.m||10,fx=o.fx||c.min<=30,md=Math.ceil(m/2);if(k.ant&&!e)while(e<4&&(fx?m*r+e*md:(m+e)*r)<k.ant*1.08)e++;k.e0=e;
      if(fx){k.fx=1;n=des?Math.ceil(m*.6):m;it=base(s,n,0,des?llena(n,r):reparte(n,r,e*md),{b:'emom'});} /* con el tiempo justo suben las repeticiones, no los minutos */
      else{n=m+e;if(e>3){var cd=1+Math.floor((e-4)/3);n=m+(e-4)%3;r=Math.max(r+cd,Math.round(r*(1+.1*cd)));}if(des)n=Math.ceil(m*.6);it=base(s,n,0,llena(n,r),{b:'emom'});}}
  }
  else if(q==='kg'){
    if(!tiene(w,eq)){s=sustituto(w,eq);if(!s)return null;return pieza(c,['dob',s,{n:3,r:[5,8],d:120,rol:k.rol}],i);}
    var T=rkDe(plan,w),bw=peso(),con=conCuerpo(w),p0=o.p[Math.min(bl,o.p.length-1)],pp=p0-(des?.08:0),pa=pasoKg(w,T),L=red(T*pp-(con?bw:0),1.25);r=o.r[Math.min(bl,o.r.length-1)];n=des?2:o.n;
    var vel=r<=2&&p0<=.72;if(vel)L=Math.max(0,L);L+=des?0:e*pa;k.T=Math.round(T*10)/10;k.pct=Math.round(pp*100);k.pk=pa;t=llena(n,r);
    if(con&&L<1.25&&!vel){ /* tu cuerpo ya pesa más de lo que tocaría: se trabaja sin disco, con las repeticiones que dejan el mismo margen */
      var Rm=30*(T/bw-1),RIR=30*(1/pp-1)-r;r=Math.max(1,Math.min(r,Math.floor(Rm/2)),Math.round(Rm-Math.max(1,RIR)));L=0;k.sin=1;t=des?llena(n,r):reparte(n,r,e*Math.max(1,Math.round(n*r*.12)));}
    it=base(w,n,o.d||180,t);it.pload=Math.max(0,L);k.kg=it.pload;if(vel&&!k.x)k.x='Rápidas y perfectas: aquí cuenta la velocidad, no acabar cansado.';
  }
  else if(q==='sos'){
    s=estatica(plan,w);if(!tiene(s,eq))return null;if(!plan.rm[s]&&!dato(s))k.cal=1;var MX=rmDe(plan,s)||6;MX=Math.max(3,Math.min(MX,umbral(s)*1.6));k.pp=(o.p||.6)+.03*bl;var sg=lim(Math.round(MX*k.pp),2,umbral(s));n=o.n||5;var m2=Math.ceil(n/2);
    if(k.ant&&!e&&!k.cal)while(e<6&&suma(reparte(n,sg,e*m2))<k.ant*1.08)e++;k.e0=e;if(des)n=Math.ceil(n*.6);it=base(s,n,o.d||120,des?llena(n,sg):reparte(n,sg,e*m2));k.lad=w;k.rm=MX;
  }
  else if(q==='sig'){
    var ac=estatica(plan,w);s=siguiente(w,ac,eq);if(!s||des)return null;if(Math.max(vale(ac),plan.rm[ac]||0)<Math.min(8,umbral(ac)*.55)&&!vale(s))return null;var vs=Math.floor(vale(s));t=lim(vs?vs+1:Math.round((plan.rm[ac]||vale(ac)||8)*.3),2,8);it=base(s,o.n||2,o.d||120,llena(o.n||2,t));k.lad=w;k.de=ac;
  }
  else if(q==='int'){
    s=w;var pg=bl>0&&plan.it[(bl-1)+c.letra+i],g=st.g||Math.max(meta(vale(s)),pg&&pg.g||0);var mt=0;c.p.sale.forEach(function(x){if(x[0]===s)mt=x[1];});k.tp=mt?METAS.filter(function(x){return x>=mt*1.3;})[0]||90:90;g=Math.min(g,k.tp);n=Math.min(o.n||12,g>=60?4:g>=45?5:g>=30?7:g>=20?9:99);if(des)n=Math.ceil(n*.6);it=base(s,n,30,llena(n,g),{b:'int'});k.g=g;if(o.pared&&vale(s)<3)k.pared=o.pared;
  }
  else if(q==='rec'){
    if(w==='@barr'){s=variante(plan,'barr',1,eq);k.lad='barr';k.hab=1;if(!s)return null;}else if(w==='@combo'){s=X.MUE;k.combo=1;}else s=w;if(!tiene(s,eq))return null;
    n=des?Math.ceil((o.n||8)*.6):(o.n||8);it=base(s,n,o.d||60,llena(n,1),{b:'rec'});
    if(o.fa){k.hab=1;k.ne=o.ne;var pf=bl>0&&plan.it[(bl-1)+c.letra+i];k.fa=o.fa;k.fi=Math.min(o.fa.length-1,st.fi!=null?st.fi:pf&&pf.fi||0);k.fu=o.fu||0;if(o.fr)k.r=o.fr[k.fi]||1;k.x=o.fa[k.fi]+'.'+(o.x?' '+o.x:'');}
  }
  else if(q==='rut'){r=rutinaPara(plan,e);it=base(r.e[0][0],r.e.length,0,r.e.map(function(x){return x[1];}),{b:'rut',rut:r.id});}
  else if(q==='mov'){
    var l=w.map(function(x){return tiene(x,eq)?x:null;}).filter(Boolean);if(!l.length)return null;
    return l.map(function(x,j){var kk=copia(k),kj=key+'.'+j,sj=plan.it[kj]||{},aj0=bl>0&&plan.it[(bl-1)+c.letra+i+'.'+j]||{},ej=Math.min(6,sj.e!=null?sj.e:aj0.e||0),se=sec(x);kk.key=kj;kk.e0=ej;if(sj.u)kk.u=sj.u;else if(bl>0&&!des){var pj=deAntes(plan,bl,x,'mov',c.letra+i+'.'+j);if(pj){kk.pa=pj;kk.nb=bl+1;}}
      return j2(base(x,o.n||1,10,llena(o.n||1,se?(o.s||40)+(des?0:ej*5):10+(des?0:ej*2))),kk);});
  }
  else { /* acc, dob, agu, fue, din: doble progresión dentro de un rango */
    var R=o.r||[8,12],lad=null;
    if(q==='acc'){r=accesorio(plan,key,w,turno(c.p,bl,c.letra,i),eq,sec1(w)?10:R[0],c.usados);if(!r)return null;s=r.s;lad=r.l;}
    else if(q==='fue'||q==='din'){s=variante(plan,w,R[0],eq);lad=w;if(!s)return null;}
    else{s=tiene(w,eq)?w:sustituto(w,eq);if(!s)return null;}
    if(c.usados.indexOf(s)>=0&&q==='fue'&&k.rol!=='p'){s=anterior(w,s,eq);if(!s||c.usados.indexOf(s)>=0)return null;}
    var se2=sec(s),d=o.d||90;n=o.n||3;prev=st.sl===s&&st.t?st:null;
    if(se2){var s0=o.s||15,ca=vale(s);R=[s0,Math.max(s0*2,45)];t=prev?ajusta(prev.t,n,R):llena(n,ca?lim(Math.max(Math.round(ca*.6/5)*5||s0,r5(previo(plan,s)*.92)),Math.min(s0,Math.max(5,Math.floor(ca*.8))),R[1]):s0);if(!ca&&!prev)k.cal=1;}
    else{var es=est(s);t=prev?ajusta(prev.t,n,R):llena(n,es?lim(Math.max(Math.floor(es*.62),Math.round(previo(plan,s)*.92)),Math.min(R[0],Math.max(1,Math.floor(es*.8))),R[1]):R[0]);if(!es&&!prev)k.cal=1;}
    if(des){n=Math.max(1,Math.ceil(n*.5));t=t.slice(0,n);}
    it=base(s,n,d,t);it.pload=st.sl===s&&st.kg||0;if(!se2){it.repsMin=R[0];it.repsMax=R[1];}k.R=R;k.lad=lad;
  }
  if(!it)return null;if(!st.u&&bl>0&&!des){k.pa=deAntes(plan,bl,it.slug,q,c.letra+i);if(k.pa)k.nb=bl+1;else delete k.pa;}return j2(it,k);
}
/* Lo último que cerraste de ese ejercicio, con el mismo tipo de trabajo, en un bloque anterior */
function fam(q){return /^(acc|dob|agu|fue|din)$/.test(q)?'a':q;}
function deAntes(plan,bl,s,q,pos){
  var m=null,mj=-1;Object.keys(plan.it).forEach(function(k){var u=plan.it[k].u,b=parseInt(k,10);if(!u||u.sl!==s||!(b<bl)||!(fam(u.q)===fam(q)||q==='lar'&&u.q==='vol'))return;var v=b*10+(k===b+pos?5:0)+(fam(u.q)===fam(q)?2:0)+(m&&u.t>m.t?1:0);if(v>mj){mj=v;m=u;}});
  return m?{d:m.d,v:m.v,n:m.n,kg:m.kg,t:m.t,g:m.g}:null;
}
/* Por dónde ibas con ese ejercicio en otra sesión o en el bloque anterior: se retoma cerca, no desde cero */
function r5(v){return v>=20?Math.round(v/5)*5:Math.floor(v);}
function previo(plan,s){var m=0;Object.keys(plan.it).forEach(function(k){var x=plan.it[k];if(x.sl===s&&x.t&&x.t.length&&!x.kg)m=Math.max(m,Math.min.apply(null,x.t));});return m;}
function j2(it,k){it.k=k;if(k.ss)it.ss=k.ss;return it;}
function sec1(lads){var L=K.LADDERS[lads[0]]||[];return L.length&&sec(L[0]);}
function ajusta(t,n,R){t=t.slice(0,n);while(t.length<n)t.push(t.length?t[t.length-1]:R[0]);return t;}
var METAS=[3,5,8,10,15,20,30,45,60,90];
function meta(v){if(!v)return 3;var g=3;METAS.forEach(function(x){if(x<=v*.75)g=x;});return g;}
function rutinaPara(plan,e){
  var R=E.RUTINAS.filter(function(r){return r.id.slice(-2)===(sexo()==='m'?'-f':'-m')||!/-(f|m)$/.test(r.id);}),D=valeI(X.DOM),F=valeI(X.FON),M=vale(X.MUE),L=valeI(X.FLE),eq=material();
  var ok=R.filter(function(r){var mx={};r.e.forEach(function(x){mx[x[0]]=Math.max(mx[x[0]]||0,x[1]);});return r.e.every(function(x){return tiene(x[0],eq)||x[0]==='kb-sentadilla-goblet';})&&(!mx[X.DOM]||D>=mx[X.DOM]*.6)&&(!mx[X.FON]||F>=mx[X.FON]*.6)&&(!mx[X.FLE]||L>=mx[X.FLE]*.7)&&(!mx[X.MUE]||M>=Math.max(1,mx[X.MUE]*.5));});
  if(!ok.length)ok=[R[0]];ok=ok.slice(-3);return ok[(plan.n||0)%ok.length];
}
function rutina(id){return E.RUTINAS.filter(function(r){return r.id===id;})[0]||(ent()['rut:'+id]||null);}

/* ===== Explicaciones: qué hiciste, qué toca y por qué ===== */
function porMin(it){var a=Math.min.apply(null,it.target),b=Math.max.apply(null,it.target);return a===b?''+a:a+'-'+b;}
function objetivo(it){
  var k=it.k||{},se=sec(it.slug),u=se?' s':'';
  if(it.b==='emom')return porMin(it)+' cada minuto × '+it.sets+' min';if(it.b==='int')return pl(it.sets,'intento','intentos')+' de '+it.target[0]+' s';if(it.b==='rec')return pl(it.sets,'intento','intentos');
  if(it.b==='rut'){var r=rutina(it.rut);return r?suma(r.e.map(function(x){return x[1];}))+' reps contrarreloj':'Rutina contrarreloj';}
  if(it.b==='max')return se?'Aguante máximo':'Una serie al máximo';if(it.b==='meet')return '3 intentos';
  return resumen(it.target,u)+(it.pload?' con '+kgs(it.slug,it.pload):'');
}
function marcaTag(it){
  var k=it.k,u=k.u;if(k.test)return ['test','TEST'];if(k.rel||k.sus)return ['igual','HOY'];if(k.neu)return ['des','SUAVE'];if(it.b==='rut')return ent()['rec:'+it.rut]?['igual','CONTRA TI']:['nuevo','NUEVO'];if(!u)return k.pa?['igual','BLOQUE '+k.nb]:['nuevo','NUEVO'];
  var a=u.v,h=volumenDe(it);if(k.cor&&h<a&&it.target[0]>=a/Math.max(1,u.n)-1)return ['igual','MÁS CORTO'];if(u.sl&&u.sl!==it.slug)return ['sube','VARIANTE'];if((it.pload||0)>(u.kg||0)+.01)return ['sube','+'+f1(it.pload-(u.kg||0))+' KG'];if((it.pload||0)<(u.kg||0)-.01)return ['baja','−'+f1((u.kg||0)-(it.pload||0))+' KG'];
  if(it.b==='rec'&&k.fa&&k.fi>(u.fi||0))return ['sube','PASO '+(k.fi+1)];if(it.b==='int')return it.k.g>(u.g||0)?['sube','+'+(it.k.g-u.g)+' S']:['igual','REPITE'];
  if(h>a)return ['sube',it.sets>u.n?'+'+(it.sets-u.n)+(it.b==='emom'?' MIN':it.sets-u.n===1?' SERIE':' SERIES'):'+'+(h-a)+(sec(it.slug)?' S':h-a===1?' REP':' REPS')];if(h<a)return ['baja','AJUSTE'];return ['igual','REPITE'];
}
function volumenDe(it){return suma(it.target);}
/* Primera vez en este bloque, pero ya venías haciéndolo: qué cambia respecto al anterior */
function deBloque(it,p){
  var k=it.k,a=p.v/Math.max(1,p.n),h=volumenDe(it)/it.sets,se=sec(it.slug)?'segundos':'repeticiones',z='El bloque pasado cerraste '+p.d+'. ';
  if(k.q==='kg')return z+(it.pload>(p.kg||0)+.01?'Ahora, más peso'+(h<a?' y menos repeticiones.':'.'):h>a?'Ahora, más repeticiones por serie.':'Arrancamos con margen para volver a subir.');
  if(it.b==='int')return 'El bloque pasado acertaste '+p.d+'. '+(k.g>(p.g||0)?'Subimos a '+k.g+' s.':'Seguimos en '+k.g+' s y subimos con seis de cada diez.');
  if(it.b==='rec')return 'El bloque pasado te salieron '+p.d+' limpias. '+(k.fa?'Hoy: '+minus(k.fa[k.fi])+'.':'Seguimos desde ahí.');
  if(it.b==='emom')return z+(h>a?'Ahora, más repeticiones cada minuto.':k.fx?'Retomas cerca y vuelves a subir.':'Mismo reloj, y a por más minutos.');
  if(fam(k.q)==='a')return z+(volumenDe(it)>p.v?'Sigues subiendo desde ahí.':volumenDe(it)===p.v?'Retomas justo ahí y vuelves a subir.':'Retomas cerca y vuelves a subir.');
  return z+(h>=a+.95?'Ahora, '+(it.sets<p.n?'menos series y ':'')+'más '+se+' en cada una.':k.ant&&volumenDe(it)>k.ant?'Arrancas más arriba que la otra vez y vuelves a subir.':'Vuelves a subir desde aquí.');
}
/* Para qué sirve cada trabajo de apoyo */
var APO={squat:'Una pierna cada vez: fuerza de verdad sin barra y sin cargar la espalda.',lunge:'La pierna en otro ángulo: glúteo y equilibrio.',ham:'Isquios: lo que frena la pierna y casi nadie entrena en calistenia.',glute:'Glúteo: el motor de la cadera.',calf:'Gemelo y tibial: tobillos para saltar y correr.',
  push:'Empuje horizontal: pecho y tríceps para compensar tanto tirón.',dips:'Empuje hacia abajo con todo tu peso: tríceps y pecho.',vpush:'Hombro por encima de la cabeza: el camino del pino.',pull:'Tirón vertical: espalda y brazos.',row:'Remo: espalda media y hombros atrás.',rpull:'Tirón en anillas: el agarre gira solo y busca su sitio.',rpush:'Empuje en anillas: más inestable, más pecho.',rdip:'Apoyo en anillas: hombros que no tiemblan.',
  curl:'Bíceps y codo: tendones listos para tirar más.',tri:'Tríceps directo: el último tramo de cada empuje.',abhang:'Abdomen colgado: menos balanceo en cada dominada.',abext:'Que la espalda no se arquee: el hollow, en movimiento.',abfloor:'Abdomen en el suelo, fácil de ajustar a tu nivel.',lateral:'Costados: giros, banderas y una cintura firme.',scap:'Escápulas: la base de cada tirón y cada empuje.',rcore:'Tronco en anillas: el mismo hollow, sin suelo.',planche:'Hombros por delante de las manos: adaptación para la plancha.'};
function mxTxt(k){return (k.re?'Calculo que tu máximo ronda ':'Tu máximo es ')+k.rm;}
function porque(it,inf){
  var k=it.k,u=k.u,q=k.q,nom={vol:'series cortas y rápidas, a la mitad de tu máximo',lar:'pocas series, pero largas',den:'mismas repeticiones, reloj en marcha'}[q];
  if(k.test)return k.x||'Hoy medimos. Descansa bien antes y para cuando la técnica se rompa.';
  if(k.rel)return 'Hoy toca esto otro. No cuenta para el plan, pero sí para ti.';
  if(k.sus)return 'Sin el material de siempre, esto trabaja lo mismo. No cuenta para subir ni bajar.';
  if(k.neu&&it.b==='rut')return 'Semana de descarga: a ritmo de paseo, sin pelearte con el reloj.';
  if(k.neu)return 'Semana de descarga: menos series, misma calidad. Aquí es donde asimilas lo anterior.';
  if(k.pared)return 'Empieza pegado a la pared y despega los pies. Frena con los dedos, no con la espalda.';
  if(q==='rut'){var rr=ent()['rec:'+it.rut];return rr?'Tu marca es '+K.clock(rr.t)+'. Hoy corres contra ella.':'Contrarreloj. Esta marca será tu fantasma la próxima vez.';}
  if(!u){
    if(k.pa)return deBloque(it,k.pa);
    if(k.en)return 'No tienes '+((K.EXMAP[k.en]||{}).equipment||'ese material').toLowerCase()+': esto hace su trabajo, y sube igual.';
    if(k.cal)return 'Primera vez: hoy me sirve para medirte. Si te sobra, márcalo como fácil y ajusto.';
    if(q==='vol')return mxTxt(k)+'. Trabajas '+nom+', sin llegar al fallo.';if(q==='lar')return mxTxt(k)+'. Hoy '+nom+': aguantar cuando empieza a quemar.';if(q==='den')return 'Con un máximo de '+k.rm+', '+it.target[0]+' por minuto parece poco. Espera al minuto ocho.';
    if(q==='kg')return k.x?k.x:k.sin?'Con tu fuerza de hoy, tu propio peso ya es el '+k.pct+' % del máximo. El disco llega pronto.':'Es el '+k.pct+' % de tu máximo'+(conCuerpo(it.slug)?' total (cuerpo más lastre).':'. Baja con control y sube con ganas.');
    if(q==='sos')return 'Al 60 % de lo que aguantas, para sumar segundos limpios sin quemar el tendón.';if(q==='sig')return 'Pocos segundos en la variante que viene: el puente entre una y otra.';if(q==='int')return 'Se cuentan aciertos, no series. Con seis de cada diez, subimos el tiempo.';if(q==='rec')return k.x||'Calidad: cuenta solo si sale limpio.';
    if(q==='fue'||q==='din')return 'Es la variante en la que te quedas justo en el rango. Cuando la domines, pasas a la siguiente.';if(q==='mov')return 'Sin prisa y respirando. Diez minutos por zona a la semana ya dan toda la mejora.';
    return k.rol==='p'?'Empezamos con margen para poder subir cada semana.':APO[k.lad]||'Trabajo de apoyo, a tu nivel.';
  }
  var c=Cap(cuando(u.t)),a=u.d;
  if(u.sl&&u.sl!==it.slug)return 'Dominaste '+minus(K.spoken(u.sl))+'. Hoy estrenas variante'+(it.b==='rec'?'. Sin prisa y con la colchoneta puesta.':', con menos '+(sec(it.slug)?'segundos':'repeticiones')+' y la misma calma.');
  if(q==='kg'){if(it.pload>(u.kg||0)+.01)return c+' cumpliste con '+(u.kg?kgs(it.slug,u.kg):'tu peso')+'. Suben los discos.';if(volumenDe(it)>u.v)return c+' cerraste '+a+'. Hoy, '+una(volumenDe(it)-u.v,'una repetición más','repeticiones más')+'.';if(it.pload<(u.kg||0)-.01)return 'Dos días por debajo: quitamos peso y volvemos a subir con técnica.';return u.ok?c+' cumpliste con '+(u.kg?kgs(it.slug,u.kg):'tu peso')+'. Una más así y suben.':c+' faltó un poco. Mismo peso, mejor ejecución.';}
  if((it.pload||0)>(u.kg||0)+.01)return c+' cerraste '+a+'. Tope del rango: ahora con '+kgs(it.slug,it.pload)+' y alguna repetición menos.';if((it.pload||0)<(u.kg||0)-.01)return 'Quitamos peso y volvemos a subir con técnica.';
  if(q==='int')return k.g>(u.g||0)?c+' acertaste '+u.a+' de '+u.n+'. Subimos a '+k.g+' s.':c+': '+u.a+' de '+u.n+' aciertos. Con seis de cada diez, subimos.';
  if(q==='rec')return k.fa&&k.fi>(u.fi||0)?'Paso superado. Hoy: '+minus(k.fa[k.fi])+'.':c+': '+u.a+' de '+u.n+' limpias. '+(u.a/u.n>=.8?(k.fa&&k.fi>=k.fa.length-1?'Último paso: que salga solo.':(k.ne||2)-(u.ok||0)>1?'Vas bien: '+((k.ne||2)-(u.ok||0))+' días más así y subimos.':'Otra así y damos el siguiente paso.'):'Buscamos ocho de cada diez.');
  var h=volumenDe(it);if(h>u.v)return c+' cerraste '+a+'. Hoy, '+(it.sets>u.n?(it.b==='emom'?una(it.sets-u.n,'un minuto más','minutos más'):una(it.sets-u.n,'una serie más','series más')):'un poco más')+'.';
  if(h<u.v&&k.cor)return 'Hoy va más corto: menos series, con las mismas repeticiones. Cuenta igual para subir.';
  if(h<u.v)return u.ok?(it.sets<u.n?'Cambia el reparto: menos series, más '+(sec(it.slug)?'segundos':'repeticiones')+' en cada una.':'Afino los números con lo que hiciste el otro día.'):'Dos días por debajo del objetivo: bajamos un escalón para volver a subir.';
  return u.ok?c+' cerraste '+a+'. Confírmalo y subimos.':c+' te quedaste a '+una(u.f,sec(it.slug)?'un segundo':'una repetición',sec(it.slug)?'segundos':'repeticiones')+'. Repetimos y lo cerramos.';
}
/* Cómo se llama lo que toca: una combinación no es solo su primer ejercicio */
function nom(it){if(it.b==='rut'){var r=rutina(it.rut);if(r)return r.n;}return it.k&&it.k.combo?'Tu combinación':K.spoken(it.slug);}
function minus(s){return /^[A-ZÁÉÍÓÚ]{2}/.test(s)?s:s.charAt(0).toLowerCase()+s.slice(1);}

/* ===== Tiempo ===== */
function segundos(it){
  var n=it.sets,se=sec(it.slug),d=it.prest!=null?it.prest:it.rest;if(it.b==='emom')return n*60+20;if(it.b==='int')return n*(Math.min(20,it.target[0])*.7+14+18);if(it.b==='rec')return n*(12+Math.min(d,60)*.8);if(it.b==='rut'){var r=rutina(it.rut);return r?suma(r.e.map(function(x){return x[1]*2.6+9;}))+120:900;}
  if(it.b==='meet')return 3*200;if(it.b==='max')return 40+d;
  var t=suma(it.target.map(function(v){return se?v+6:Math.min(75,v*3.2+4);}));return t+(n-1)*d+(it.ss?Math.min(d,30):Math.min(d,75));
}
function minutos(items,cal){return Math.round((suma(items.map(function(it){return segundos(it)+(it.ss?8:25);}))+(cal===false?0:240))/60);}

/* ===== La sesión ===== */
var NOENE={2:0};
function ajustes(){var h=ent().hoy,hoy=K.dateKey(Date.now());return h&&h.f===hoy?h:{f:hoy};}
function sesion(plan,letra,w,aj){
  aj=aj||{};var p=prog(plan.id),inf=info(plan,w),S=p.ses[letra],eq=aj.eq||material(),dol=Object.assign({},perfil().dolor||{},aj.dolor||{}),av=[],items=[],usados=[],P2=copia({id:plan.id,it:plan.it,lv:plan.lv,rm:plan.rm,rk:plan.rk,re:plan.re,n:plan.n,sem:plan.sem});
  var c={plan:P2,p:p,inf:inf,letra:letra,eq:eq,usados:usados,min:aj.min||perfil().min||p.min||45},ult=letras(plan,w),esTest=inf.test&&aj.test!==false&&(aj.pos!=null?aj.pos:ult.lastIndexOf(letra))===ult.length-1;
  function mete(x){if(!x)return;(Array.isArray(x)?x:[x]).forEach(function(it){if(!it.b&&usados.indexOf(it.slug)>=0)return;items.push(it);usados.push(it.slug);});}
  var tt=esTest?tests(c,p,inf):[];if(esTest&&!tt.length){esTest=false;av.push('Hoy tocaba test, pero con este material no se puede medir. Seguimos con tu última marca.');}
  if(esTest){tt.forEach(mete);var ct={};tt.forEach(function(x){ct[(K.EXMAP[x.slug]||{}).category]=1;});S[1].forEach(function(b,i){if(items.length>=5||!/^(acc|agu|mov)$/.test(b[0]))return;var x=pieza(c,b,i);(Array.isArray(x)?x:[x]).forEach(function(y){if(y&&(b[0]==='mov'||!ct[(K.EXMAP[y.slug]||{}).category]))mete(y);});});}
  else S[1].forEach(function(b,i){mete(pieza(c,b,i));});
  /* programa secundario: una o dos piezas suyas */
  if(plan.sec&&!esTest&&prog(plan.sec.id)&&aj.ene!==1){
    var q=prog(plan.sec.id),pq={id:plan.sec.id,it:plan.sec.it||{},lv:plan.sec.lv||{},rm:plan.sec.rm||{},rk:{},n:plan.sec.n||0,sem:plan.sem,dias:plan.sec.dias||ajustaDias(q,3)},lq=letras(pq,1),l2=lq[(plan.sec.n||0)%lq.length],i2=info(pq,Math.min(q.sem,1+Math.floor((plan.sec.n||0)/Math.max(1,plan.dias)))),c2={plan:copia(pq),p:q,inf:{b:i2.b,des:inf.des},letra:l2,eq:eq,usados:usados,min:c.min},ex=[],hab=q.mo==='equil'||q.mo==='estat';
    q.ses[l2][1].slice(0,3).forEach(function(b,i){if(ex.length>=2)return;var x=pieza(c2,b,i);if(!x)return;(Array.isArray(x)?x:[x]).slice(0,3).forEach(function(it){if(usados.indexOf(it.slug)>=0&&!it.b)return;it.k.sec=1;if(!it.b&&it.sets>3){it.sets=3;it.target=it.target.slice(0,3);it.k.cor=1;}if(it.b==='int'&&it.sets>8){it.sets=8;it.target=it.target.slice(0,8);}ex.push(it);usados.push(it.slug);});});
    if(ex.length){items=hab?ex.concat(items):items.concat(ex);av.push('De «'+q.n+'», tu segundo programa: '+lista(ex.map(function(x){return minus(K.spoken(x.slug));}))+'.');}
  }
  (aj.no||[]).forEach(function(z){items.forEach(function(it){if(it.slug!==z)return;var a=parecido(it,c);if(!a){it.k.fuera=1;av.push('Hoy sin '+minus(K.spoken(z))+'.');return;}av.push('Cambio '+minus(K.spoken(z))+' por '+minus(K.spoken(a.slug))+'.');delete it.b;delete it.rut;for(var k in a)it[k]=a[k];it.k.rel=1;it.k.neu=1;});});
  dolor(items,dol,av,c);var n0=items.length;items=items.filter(function(x){return !x.k.fuera;});if(items.length<3&&(items.length<n0||aj.eq)&&(!esTest||!items.some(function(x){return x.k.test;})))relevo(items,dol,av,c,S[1].length);
  if(!esTest)deportes(items,av);
  energia(items,aj.ene,av);
  var min=aj.min||perfil().min||p.min||45,todo=copia(items);encaja(items,min,av,p,esTest||p.min?null:function(){
    var l=['scap','calf','lateral','abfloor','curl','tri','glute','lunge'],i0=inf.b*3+letra.charCodeAt(0)*2;for(var i=0;i<l.length;i++){var x=l[(i0+i)%l.length],cat=(K.LADDERS[x]||[])[0];if(!cat||items.some(function(it){return (K.LADDERS[x]||[]).indexOf(it.slug)>=0;}))continue;var y=pieza(c,['acc',[x],{n:3,r:[8,15],d:60}],'x'+x);if(y&&!items.some(function(it){return it.slug===y.slug;})){usados.push(y.slug);return y;}}return null;});
  items=items.filter(function(x){return !x.k.fuera;});parejas(items);
  items.forEach(function(it){it.k.o=objetivo(it);it.k.tag=marcaTag(it);it.k.pq=porque(it,inf);delete it.k.i;});
  return {letra:letra,titulo:esTest?'Día de test':S[0],items:items,min:minutos(items),av:av,inf:inf,test:esTest,completa:todo.length,lv:P2.lv,rm:P2.rm,rk:P2.rk,slv:typeof c2!=='undefined'?c2.plan.lv:null,srm:typeof c2!=='undefined'?c2.plan.rm:null,cal:calienta(items)};
}
/* Marcas que se miden: al acabar un bloque, la principal; al acabar el programa, todas las de salida */
function tests(c,p,inf){
  var l=[],qs=inf.fin?p.sale:p.sale.filter(function(q){return (q[0]==='kg'?q[1]:q[0]==='var'?'x':q[0])===p.foco||q[0]==='var';}).slice(0,1),hechos={},kg=qs.filter(function(q){return q[0]==='kg';});
  if(!qs.length)qs=p.sale.slice(0,1);
  if(p.id==='str-pico')kg=[['kg',X.DOM,0,1],['kg',X.FON,0,1]];
  if(!inf.fin&&p.kg)kg=p.sale.filter(function(q){return q[0]==='kg';}).slice(0,1);
  kg.forEach(function(q){if(hechos[q[1]]||!tiene(q[1],c.eq))return;hechos[q[1]]=1;var T=rkDe(c.plan,q[1]),bw=peso(),L=red(T*.92-(conCuerpo(q[1])?bw:0),1.25);var it=base(q[1],3,180,[1,1,1],{b:'meet'});it.pload=Math.max(0,L);l.push(j2(it,{q:'test',test:1,key:'t'+q[1],rol:'p',T:T,x:'Tres intentos, como en competición: uno seguro, uno bueno y uno de récord.'}));});
  qs.forEach(function(q){
    if(q[0]==='kg'||q[0]==='meet')return;var s=q[0]==='var'?estatica(c.plan,q[1]):q[0];
    if(q[0]==='rut'){var r=E.RUTINAS.filter(function(x){return x.id===(sexo()==='m'?'cup-f':'cup-m');})[0];l.push(j2(base(r.e[0][0],r.e.length,0,r.e.map(function(x){return x[1];}),{b:'rut',rut:r.id}),{q:'rut',test:1,key:'trut',rol:'p',x:'La rutina entera. Parte las series cuando haga falta, pero no pares el reloj.'}));return;}
    if(q[0]==='combo'){l.push(j2(base(X.MUE,3,180,[1,1,1],{b:'rec'}),{q:'rec',test:1,combo:1,key:'tcombo',rol:'p',x:'Tu rutina completa, tres pases. Grábate.'}));return;}
    if(!K.EXMAP[s]||hechos[s]||!tiene(s,c.eq))return;hechos[s]=1;var v=Math.floor(vale(s));
    if(s===X.PIN)l.push(j2(base(s,10,30,llena(10,Math.max(5,v)),{b:'int'}),{q:'int',test:1,g:Math.max(5,v),key:'tpin',rol:'p',x:'Diez intentos frescos. Vale el mejor.'}));
    else if(pasosDe(p,s)||E.LAD.barr.indexOf(s)>0){var ph=pasosDe(p,s),fi=0;if(ph)Object.keys(c.plan.it).forEach(function(z){var y=c.plan.it[z];if(y.fi>fi&&y.u&&y.u.sl===s)fi=y.fi;});l.push(j2(base(s,10,60,llena(10,1),{b:'rec'}),{q:'rec',test:1,hab:1,key:'t'+s,rol:'p',fa:ph?ph.fa:undefined,fi:ph?fi:undefined,fu:ph?ph.fu||0:undefined,x:(ph?ph.fa[fi]+'. ':'')+'Diez intentos con descanso. Cuentan los limpios.'}));}
    else l.push(j2(base(s,sec(s)?2:1,150,llena(sec(s)?2:1,Math.max(1,v?v+(sec(s)?0:1):q[0]==='var'?5:q[1])),{b:'max'}),{q:'test',test:1,key:'t'+s,rol:'p',lad:q[0]==='var'?q[1]:undefined,x:sec(s)?'Dos aguantes a tope, con descanso largo entre medias.':'Una sola serie, hasta que la siguiente ya no salga limpia.'}));
  });
  return l;
}
/* Los pasos de una habilidad, si el programa la enseña por partes */
function pasosDe(p,s){var o=null;Object.keys(p.ses).forEach(function(l){p.ses[l][1].forEach(function(b){if(b[0]==='rec'&&b[1]===s&&b[2]&&b[2].fa&&!b[2].fr)o=b[2];});});return o;}
function dolor(items,dol,av,c){
  Object.keys(dol).forEach(function(z){var n=dol[z];if(!n||!ZON[z])return;var q=[],m=[];
    items.forEach(function(it){var g=zonas(it.slug)[z];if(!g)return;
      if(n>=2||g===2){var alt=n===1?cambio(it,z,c):null;if(alt){m.push(minus(K.spoken(it.slug))+' por '+minus(K.spoken(alt.slug)));for(var k in alt)it[k]=alt[k];it.k.neu=1;}else if(n>=2){it.k.fuera=1;q.push(minus(K.spoken(it.slug)));}else{it.sets=Math.max(1,Math.ceil(it.sets*.6));it.target=it.target.slice(0,it.sets);it.k.neu=1;m.push('menos series de '+minus(K.spoken(it.slug)));}}
      else if(it.sets>2){it.sets--;it.target=it.target.slice(0,it.sets);it.k.neu=1;}});
    if(q.length)av.push('Por '+ZON[z]+' he quitado '+lista(q)+'.');if(m.length)av.push('Para cuidar '+ZON[z]+': '+lista(m)+'.');});
}
/* Si el material o una molestia dejan la sesión coja, se rellena con lo que sí se puede hacer hoy */
function relevo(items,dol,av,c,n){
  var N=Math.min(4,Math.max(3,n)),l=['squat','ham','push','row','lunge','abfloor','glute','lateral','calf'],q=[],libre=function(s){var z=zonas(s);return Object.keys(dol).every(function(k){return !dol[k]||z[k]<(dol[k]>=2?1:2);});};
  l.forEach(function(x){if(items.length>=N)return;var L=(K.LADDERS[x]||[]).filter(function(s){return tiene(s,c.eq)&&libre(s)&&c.usados.indexOf(s)<0;}),s=null;L.forEach(function(y){if(est(y)>=9)s=y;});s=s||L[0];if(!s)return;var es=est(s),se=sec(s),v=se?(es?lim(Math.round(es*.6),10,45):20):es?lim(Math.floor(es*.6),4,12):8,it=base(s,3,75,llena(3,v));c.usados.push(s);items.push(j2(it,{q:'dob',key:'x'+x,rol:'s',neu:1,rel:1}));q.push(minus(K.spoken(s)));});
  if(q.length)av.push('Para no perder el día: '+lista(q)+'.');
}
function parecido(it,c){
  var e=K.EXMAP[it.slug]||{},r=K.EX.filter(function(x){return !x.hidden&&x.reviewed&&x.category===e.category&&x.measure===e.measure&&x.slug!==it.slug&&c.eq.indexOf(x.equipment||'Suelo')>=0&&c.usados.indexOf(x.slug)<0&&x.difficulty<=e.difficulty+.3&&x.difficulty>=e.difficulty-2.5&&raiz.KPVistas.hayFig(x.slug);}).sort(function(a,b){return (est(b.slug)>0)-(est(a.slug)>0)||(b.fam===e.fam)-(a.fam===e.fam)||b.difficulty-a.difficulty;})[0];if(!r)return null;
  c.usados.push(r.slug);var es=est(r.slug),se=sec(r.slug),v=es?Math.max(1,Math.floor(es*.62)):se?20:Math.max(5,K.exLimits(r.slug).start),n=Math.min(4,Math.max(3,it.b?3:it.sets)),o=base(r.slug,n,Math.max(60,it.rest||60),llena(n,Math.min(v,se?45:12)));o.pload=0;return o;
}
function cambio(it,z,c){ /* algo parecido que cargue menos esa zona */
  if(it.b)return null;var e=K.EXMAP[it.slug],r=K.EX.filter(function(x){return !x.hidden&&x.reviewed&&x.category===e.category&&x.measure===e.measure&&x.slug!==it.slug&&c.eq.indexOf(x.equipment||'Suelo')>=0&&c.usados.indexOf(x.slug)<0&&zonas(x.slug)[z]<zonas(it.slug)[z]&&x.difficulty<=e.difficulty+.2&&x.difficulty>=e.difficulty-3.2&&raiz.KPVistas.hayFig(x.slug);}).sort(function(a,b){return b.difficulty-a.difficulty;})[0];if(!r)return null;
  c.usados.push(r.slug);var es=est(r.slug),se=sec(r.slug),v=es?Math.max(1,Math.floor(es*.6)):se?20:Math.max(5,K.exLimits(r.slug).start),n=Math.min(3,it.sets),o=base(r.slug,n,Math.max(60,it.rest),llena(n,Math.min(v,se?45:12)));delete o.k;o.pload=0;return o;
}
function quita1(it){if(it.b||it.k.test||it.k.neu||it.sets<3)return false;it.sets--;it.target=it.target.slice(0,it.sets);it.k.cor=1;return true;}
function deportes(items,av){
  var B=raiz.KPCuerpo,W=K.S.workouts,D=B&&B.DEPORTE;if(!D)return;var act=W.filter(function(w){return w.act&&D[w.act]&&Date.now()-w.endedAt<36*36e5&&Date.now()>=w.startedAt;})[0],q=[],r;
  if(act){var ca=B.carga(act);r=B.recupera(W);items.forEach(function(it){var m=B.de(it.slug),k=Object.keys(m).filter(function(x){return m[x]>=1&&(ca[x]||0)>=1.5;});if(!k.length)return;var p=suma(k.map(function(x){return r[x]?r[x].pct:1;}))/k.length;if(p<.6&&quita1(it))q.push(minus(K.spoken(it.slug)));});if(q.length)av.push('Vienes de '+D[act.act].n.toLowerCase()+' ('+cuando(act.startedAt)+'): una serie menos de '+lista(q)+'.');}
  var sm=(K.S.state.aj||{}).sem||{},man=sm[(new Date().getDay()+1)%7];q=[];
  if(man&&D[man]){var c=B.carga({act:man,startedAt:0,endedAt:36e5,int:2}),pi=(c.cua||0)+(c.isq||0)+(c.gem||0);if(pi>=3)items.forEach(function(it){if((K.EXMAP[it.slug]||{}).category==='piernas'&&it.k.rol!=='p'&&quita1(it))q.push(minus(K.spoken(it.slug)));});if(q.length)av.push('Mañana tienes '+D[man].n.toLowerCase()+': aflojo la pierna ('+lista(q)+').');}
}
function energia(items,e,av){
  if(e===1){items.forEach(function(it){if(it.b==='rut'){it.k.neu=1;return;}var n=it.k.rol==='p'?Math.max(2,Math.ceil(it.sets*.65)):Math.max(1,it.sets-1);if(n<it.sets){it.sets=n;it.target=it.target.slice(0,n);}it.k.neu=1;if(it.k.q==='sig')it.k.fuera=1;});av.push('Día flojo: menos series y nada al límite. Hoy cuenta venir, no batir marcas.');}
  if(e===3){var p=items.filter(function(it){return it.k.rol==='p'&&!it.b&&!it.k.test;})[0];if(p){p.sets++;p.target=p.target.concat([p.target[p.target.length-1]]);p.k.ext=1;av.push('Vienes a tope: una serie más de '+minus(K.spoken(p.slug))+'. Solo una.');}}
}
function encaja(items,min,av,p,ext){
  var v,q=0,cor=false,viv=function(){return items.filter(function(x){return !x.k.fuera;});},t=function(){return minutos(viv());},t0=t();if(p.min===10)return;
  if(t()>min*1.1){viv().forEach(function(it){if(it.k.rol!=='p'&&!it.b&&!it.ss&&it.rest>60){it.rest=it.prest=60;cor=true;}});}
  for(v=0;v<40&&t()>min*1.08;v++){
    var s=viv().filter(function(x){return x.k.rol!=='p'&&!x.b;}),m=s.filter(function(x){return x.sets>2;}).pop();
    if(m){m.sets--;m.target=m.target.slice(0,m.sets);m.k.cor=1;cor=true;continue;}
    if(s.length>1||s.length&&viv().length>2){s[s.length-1].k.fuera=1;q++;continue;}
    var g=viv().filter(function(x){return x.sets>(x.b==='emom'?6:3)&&x.b!=='rut'&&!x.k.test;}).pop();if(g){g.sets--;g.target=g.target.slice(0,g.sets);g.k.cor=1;cor=true;continue;}
    if(viv().length>1&&min<25){viv().pop().k.fuera=1;q++;continue;}break;
  }
  if(ext&&!viv().some(function(x){return x.k.neu;})){
    for(v=0;v<12&&t()<min*.86;v++){var a=viv().filter(function(x){return x.k.rol!=='p'&&!x.b&&x.k.q!=='mov'&&x.k.q!=='sig'&&x.sets<4;})[0];if(!a)break;a.sets++;a.target=a.target.concat([a.target[a.target.length-1]]);}
    for(v=0;v<2&&t()<min*.76;v++){var y=ext(v);if(!y)break;items.push(y);}
  }
  if(q||cor&&t0>min*1.25)av.push('Ajustado a '+min+' minutos: se queda lo principal'+(q?' y '+(q===1?'salta un ejercicio de apoyo':'saltan '+q+' ejercicios de apoyo'):'')+'.');
}
function parejas(items){var v={};items.forEach(function(it){if(it.ss)(v[it.ss]=v[it.ss]||[]).push(it);});Object.keys(v).forEach(function(k){if(v[k].length<2){v[k].forEach(function(it){delete it.ss;if(it.rest<45)it.rest=it.prest=45;});return;}var n=Math.min.apply(null,v[k].map(function(x){return x.sets;}));v[k].forEach(function(it){it.sets=n;it.target=it.target.slice(0,n);});});}
function calienta(items){
  var g={},o=[],vis={};items.slice(0,4).forEach(function(it){var c=(K.EXMAP[it.slug]||{}).category;if(c==='tiron'||c==='freestyle'||c==='estaticos'&&!/planche|support/.test(it.slug))g.tiron=1;if(c==='empuje')g.empuje=1;if(c==='hombros'||/planche|handstand|pino/.test(it.slug))g.mano=1;if(c==='piernas')g.pierna=1;if(c==='core'&&!g.tiron&&!g.empuje)g.core=1;});
  var eq=material(),l=['mano','tiron','empuje','pierna','core'].filter(function(k){return g[k];}),N=l.length>2?2:l.length>1?3:4;E.CAL.todo.slice(0,1).concat.apply(E.CAL.todo.slice(0,1),l.map(function(k){return E.CAL[k].slice(0,N);})).forEach(function(x){if(vis[x[0]]||!tiene(x[0],eq))return;vis[x[0]]=1;o.push(x);});return o.slice(0,7);
}

/* ===== Hoy ===== */
function planActivo(){var p=ent().plan;return p&&prog(p.id)?p:null;}
/* Al abrir la app: si ha cambiado la semana y ya habías hecho más de la mitad, se pasa a la siguiente. Si no, sigues donde estabas */
function pulso(){
  var plan=planActivo();if(!plan||K.S.open)return null;var L=lunes(Date.now());if(L<=plan.lun)return null;var l=letras(plan),sin=Math.round((L-plan.lun)/(7*DIA));
  if(plan.ses>0&&plan.ses/l.length>=.6&&plan.ses<l.length&&(perfil().dias||[1,2,3,4,5,6,0]).length>=plan.dias)return cierraSemana(plan,'salto');
  var u=plan.ult||plan.ini,dias=(Date.now()-u)/DIA;plan.lun=L;
  if(dias>=12&&!plan.vuelta){plan.vuelta=1;Object.keys(plan.it).forEach(function(k){var s=plan.it[k];if(s.e)s.e=Math.max(0,s.e-2);if(s.t)s.t=s.t.map(function(x){return Math.max(1,Math.round(x*.85));});s.ok=0;s.ko=0;});K.saveState();return {tipo:'vuelta',dias:Math.round(dias)};}
  K.saveState();return sin?{tipo:'sigue',faltan:l.length-plan.ses}:null;
}
/* La primera sesión de la semana que aún no has hecho: se pueden hacer en otro orden */
function pendiente(plan){var l=letras(plan),h=(plan.h[plan.sem]||[]).slice(),i,j;for(i=0;i<l.length;i++){j=h.indexOf(l[i]);if(j<0)return {letra:l[i],pos:i};h.splice(j,1);}return {letra:l[l.length-1],pos:l.length-1};}
function toca(plan){ /* qué sesión va ahora y si hoy es día de entreno */
  var l=letras(plan),pe=pendiente(plan),d=perfil().dias||[],h=new Date().getDay(),hecha=K.S.workouts.some(function(w){return w.ent&&K.dateKey(w.startedAt)===K.dateKey(Date.now());});
  var L=lunes(Date.now()),nh=K.S.workouts.filter(function(w){return w.ent&&w.ent.id===plan.id&&w.startedAt>=L;}).length,lleno=nh>=plan.dias,prox=null,k,desde=lleno?8-(h||7):hecha?1:0;for(k=desde;k<desde+8;k++){var x=(h+k)%7;if(!d.length||d.indexOf(x)>=0){prox=k;break;}}
  var sem=plan.ses>=l.length;return {letra:pe.letra,pos:pe.pos,de:l.length,hoy:!hecha&&!lleno&&(!d.length||d.indexOf(h)>=0),hecha:hecha,en:prox,completa:sem,lleno:lleno,nh:nh};
}
function deHoy(extra){var plan=planActivo();if(!plan)return null;var t=toca(plan),a=ajustes(),l=a.letra&&letras(plan).indexOf(a.letra)>=0?a.letra:t.letra;var s=sesion(plan,l,plan.sem,Object.assign({pos:a.letra?null:t.pos},a,extra||{}));s.toca=t;return s;}

/* ===== Después del entreno: subir, repetir o bajar ===== */
function evalua(o,w){
  var plan=planActivo(),res=[];if(!plan||!o.ent||o.ent.id!==plan.id)return res;var hizo=0;
  if(o.ent.lv)Object.keys(o.ent.lv).forEach(function(k){if(!plan.lv[k])plan.lv[k]=o.ent.lv[k];});if(o.ent.rm)Object.keys(o.ent.rm).forEach(function(k){if(!plan.rm[k])plan.rm[k]=o.ent.rm[k];});if(o.ent.rk)Object.keys(o.ent.rk).forEach(function(k){if(!plan.rk[k])plan.rk[k]=o.ent.rk[k];});
  if(plan.sec){plan.sec.it=plan.sec.it||{};plan.sec.lv=plan.sec.lv||{};plan.sec.rm=plan.sec.rm||{};if(o.ent.slv)Object.keys(o.ent.slv).forEach(function(k){if(!plan.sec.lv[k])plan.sec.lv[k]=o.ent.slv[k];});if(o.ent.srm)Object.keys(o.ent.srm).forEach(function(k){if(!plan.sec.rm[k])plan.sec.rm[k]=o.ent.srm[k];});}
  o.items.forEach(function(it,ix){if(!it.k)return;var ss=o.sets.filter(function(s){return s.ix===ix;}),f=(o.fallos||{})[ix]||0;if(!ss.length&&!f)return;hizo++;
    var P=it.k.sec?plan.sec:plan;if(!P)return;var r=juzga(P,it,ss,f,o);if(r){r.slug=r.slug||it.slug;r.k3=1;r.sec=it.k.sec;res.push(r);}});
  if(hizo){
    plan.n=(plan.n||0)+1;plan.ult=Date.now();delete plan.vuelta;if(plan.sec)plan.sec.n=(plan.sec.n||0)+1;var wk=plan.h[plan.sem]=plan.h[plan.sem]||[];wk.push(o.ent.letra);plan.ses++;w.ent={id:plan.id,sem:plan.sem,letra:o.ent.letra,test:o.ent.test?1:undefined,neu:o.ent.ene===1?1:undefined};
    if(plan.ses>=letras(plan).length)w.ent.cierra=1;
  }
  return res;
}
/* Lo que se guarda de cada ejercicio en el historial: solo lo que hará falta después, no los textos ni los cálculos */
function poda(items){return items.map(function(it){if(!it.k)return it;var n={};['q','rol','o','sec','neu','test','lad','combo','hab','fi','fu'].forEach(function(x){if(it.k[x]!==undefined&&it.k[x]!=='')n[x]=it.k[x];});if(it.k.fa)n.fa=1;return Object.assign({},it,{k:n});});}
function juzga(P,it,ss,fallos,o){
  var k=it.k,q=k.q,st=P.it[k.key]||(P.it[k.key]={}),se=sec(it.slug),u=se?' s':'',val=ss.map(function(s){return se?(s.seconds||0):(s.reps||0);}),tg=it.target.slice(0,it.sets),feel=ss.map(function(s){return s.feel||'j';}),facil=feel.length>0&&feel.every(function(x){return x==='f';}),nx=feel.filter(function(x){return x==='x';}).length,r={kind:'same',txt:''};
  if(it.cam){r.txt='Lo dejaste a medias para cambiar de ejercicio: no cuenta ni para subir ni para bajar.';return r;}
  if(k.test)return juzgaTest(P,it,ss,val,fallos,r);
  if(it.b==='rut')return null; /* lo cuenta la propia carrera */
  if(it.b==='int'||it.b==='rec'){
    var N=ss.length+fallos,g=k.g||1,ac=it.b==='int'?val.filter(function(v){return v>=g;}).length:ss.length,mj=val.length?Math.max.apply(null,val):0;if(!N)return null;if(!k.neu||!st.u)st.u={t:Date.now(),n:N,a:ac,g:g,v:N,d:ac+' de '+N,sl:it.slug,q:q,fi:k.fi};
    var bien=ac/N>=(it.b==='int'?.6:.8)&&N>=Math.min(5,it.sets);if(k.neu){r.txt=ac+' de '+N+' aciertos.';return r;}
    if(bien){st.ok=(st.ok||0)+1;}else st.ok=0;
    if(it.b==='int'){var sg=METAS.filter(function(x){return x>g;})[0];r.txt=ac+' de '+N+' aciertos de '+g+' s. El mejor, '+mj+' s.';if(st.ok>=2&&sg&&g<(k.tp||90)){st.g=sg;st.ok=0;r.kind='up';r.txt+=' Dos días seguidos por encima de seis de cada diez: la próxima, '+sg+' s.';}else if(bien){st.g=g;r.txt+=g>=(k.tp||90)?' Ya pasas la meta: ahora, que salga siempre.':' Una más así y subimos.';}else{st.g=g;if(ac/N<.2&&g>3){st.g=METAS.filter(function(x){return x<g;}).pop();r.kind='down';r.txt+=' Muy justo: bajamos a '+st.g+' s para acertar más.';}}}
    else{r.txt=ac+' de '+N+' limpias.';if(k.fa)st.fi=k.fi;st.u.ok=st.ok;if(st.ok>=(k.ne||2)&&k.fa&&k.fi<k.fa.length-1){st.fi=k.fi+1;st.ok=0;r.kind='up';r.txt+=' Siguiente paso: '+minus(k.fa[st.fi])+'.';}else if(st.ok>=2&&k.lad){var nv=siguiente(k.lad,it.slug,material());if(nv){P.lv[k.lad]=nv;st.ok=0;r.kind='master';r.evo=1;r.txt+=' Dominado: la próxima, '+minus(K.spoken(nv))+'.';}}else if(bien){var qf=(k.ne||2)-st.ok;r.txt+=k.fa&&k.fi>=k.fa.length-1?' Último paso: a repetirlo hasta que salga solo.':qf>1?' Faltan '+qf+' días así para el siguiente paso.':' Una más así y damos el siguiente paso.';}else r.txt+=' Buscamos ocho de cada diez.';}
    return r;
  }
  var falta=0,tot=suma(tg),h=0;tg.forEach(function(x,i){var v=val[i]||0;h+=Math.min(v,x);if(v<x)falta+=x-v;});var ok=falta===0&&val.length>=tg.length,casi=h>=tot*.9,fz=it.pload||0,real=ss.length?Math.max.apply(null,ss.map(function(s){return s.load||0;})):0,goma=ss.some(function(s){return (s.load||0)<0;});
  if(k.e0&&!st.e&&!k.neu)st.e=k.e0;if(!st.u0&&!k.neu)st.u0=tot;
  if(!k.neu||!st.u)st.u={t:Date.now(),n:tg.length,v:tot,d:resumen(tg,u)+(fz?' con '+kgs(it.slug,fz):''),ok:ok&&!goma,f:falta,kg:real,sl:it.slug,q:k.q};
  if(!k.cal&&!goma&&P.rm&&P.rm[it.slug]&&/^(vol|lar|den|sos)$/.test(q)&&val.length&&Math.max.apply(null,val)>P.rm[it.slug]){var ant=P.rm[it.slug],nm=Math.max.apply(null,val)+(nx?0:q==='sos'?Math.max(1,Math.round(ant*.15)):1);P.rm[it.slug]=nm;if(P.re)delete P.re[it.slug];st.e=Math.max(0,(st.e||0)-1);r.kind='test';r.txt=(q==='sos'?'Un aguante de '+Math.max.apply(null,val)+' s':'Una serie de '+Math.max.apply(null,val))+', más que el máximo con el que trabajaba ('+ant+'). Recalculo desde '+nm+'.';return r;}
  if(k.cal&&q==='sos'&&val.length&&P.rm){var ms=Math.max.apply(null,val);P.rm[it.slug]=Math.max(2,Math.round(nx?ms:ms/(k.pp||.6)*(facil?1.35:1)));if(ok&&!nx)st.e=1;st.lad=k.lad;r.txt='Ya te tengo medido: calculo que aguantas unos '+P.rm[it.slug]+' s a tope.';r.kind='test';return r;}
  if(k.cal&&val.length&&!goma&&P.rm&&(q==='vol'||q==='lar'||q==='den')){var mm=ok&&!nx?(facil?Math.round(k.rm*1.35)+1:k.rm):Math.max(Math.max.apply(null,val)+(nx?0:1),nx?1:Math.round(k.rm*h/tot));P.rm[it.slug]=mm=Math.max(1,mm);if(ok&&!nx&&!facil)st.e=(k.e0||0)+1;r.txt='Ya te tengo medido: calculo que tu máximo ronda '+mm+'.';r.kind='test';return r;}
  if(k.neu){r.txt=ok?'Hecho. Hoy no tocaba subir nada.':'Suficiente por hoy.';return r;}
  if(goma&&q!=='dob'){r.txt='Con goma no cuenta para subir. La próxima, igual y con menos ayuda.';return r;}
  if(q==='mov'){if(ok)st.ok=(st.ok||0)+1;if(st.ok>=2){st.ok=0;st.e=Math.min(6,(st.e||0)+1);}return null;}
  if(q==='vol'||q==='lar'||q==='den'||q==='sos'||q==='sig'){
    if(q==='sig'||q==='sos'){var nx2=k.lad&&siguiente(k.lad,P.lv[k.lad]||it.slug,material()),L=E.LAD[k.lad]||[];
      if(q==='sig'){var mj2=val.length?Math.max.apply(null,val):0;if(mj2>=5)st.ok=(st.ok||0)+1;else st.ok=0;if(st.ok>=2||mj2>=8){P.lv[k.lad]=it.slug;st.ok=0;cero(P,k.lad);r.kind='master';r.evo=1;r.txt='Aguantas '+mj2+' s: tu variante de trabajo pasa a ser '+minus(K.spoken(it.slug))+'.';return r;}r.txt='Tu mejor intento: '+mj2+' s. '+(mj2>=5?'Otro día así y cambias de variante.':'Con 5 s limpios dos días seguidos, cambias de variante.');return r;}
      st.lad=k.lad;if(ok&&nx2&&!nx&&Math.min.apply(null,val)>=Math.round(umbral(it.slug)*.66)){P.lv[k.lad]=nx2;cero(P,k.lad);r.kind='master';r.evo=1;r.txt='Todas las series de '+Math.min.apply(null,val)+' s o más: dominado. La próxima, '+minus(K.spoken(nx2))+'.';return r;}}
    if(ok){st.ko=0;var ps=facil?2:1;st.e=(st.e||0)+ps;r.kind='up';r.txt='Objetivo cumplido'+(facil?' y te sobró':'')+'. La próxima, '+paso(q,it,ps)+'.';if(nx>=Math.ceil(ss.length/2)){st.e-=ps;r.kind='same';r.txt='Cumplido, pero medio entreno al fallo. Repetimos para hacerlo tuyo.';}}
    else if(casi)r.txt='Te quedaste a '+una(falta,se?'un segundo':'una repetición',se?'segundos':'repeticiones')+'. La próxima lo cerramos.';
    else{st.ko=(st.ko||0)+1;if(st.ko>=2){st.ko=0;if((st.e||0)>0)st.e=Math.max(0,st.e-2);else if(P.rm&&P.rm[it.slug])P.rm[it.slug]=Math.max(1,Math.floor(P.rm[it.slug]*.9));r.kind='down';r.txt='Dos días por debajo. Bajamos un escalón y volvemos a subir.';}else r.txt='Hoy no salió ('+h+' de '+tot+u+'). Se repite tal cual: un mal día no decide nada.';}
    return r;
  }
  if(q==='kg'){
    /* Un disco pequeño sube con un día limpio; si el salto es grande para lo que mueves, hacen falta dos */
    var pa=k.pk||2.5,mas=real-fz,gr=pa>(k.T||999)*(it.slug===X.SQB?.036:.021),ps2=facil&&!gr?2:1;if(ok&&mas>=pa-.01&&!k.sin){st.e=(st.e||0)+Math.round(mas/pa);st.ok=0;r.kind='up';r.txt='Le pusiste más de lo previsto y salió. Me lo quedo: seguimos desde '+kgs(it.slug,real)+'.';return r;}
    if(ok){st.ko=0;
      if(nx>=Math.ceil(ss.length/2)&&!facil){st.ok=0;r.txt='Cumplido, pero al límite. '+(k.sin?'Lo repetimos':'Mismo peso')+' una vez más.';}
      else{st.ok=(st.ok||0)+1;if(!gr||facil||st.ok>=2){st.ok=0;st.e=(st.e||0)+ps2;r.kind='up';r.txt=(facil?'Te sobró.':gr?'Dos días cumplidos.':'Cumplido.')+(k.sin?' La próxima, '+(suma(tg)*.12<1.5?'una repetición más.':'un par de repeticiones más.'):' La próxima, '+kgs(it.slug,fz+pa*ps2)+'.');}else r.txt='Cumplido con '+kgs(it.slug,fz)+'. Una más así y suben los discos.';}}
    else if(casi)r.txt='Faltó un poco. Mismo peso la próxima.';
    else{st.ok=0;st.ko=(st.ko||0)+1;if(st.ko>=2){st.ko=0;st.e=(st.e||0)-2;r.kind='down';r.txt='Dos días por debajo: quitamos '+f1(pa*2)+' kg y afinamos.';}else r.txt='Hoy pesaba. Mismo peso la próxima, sin prisa entre series.';}
    return r;
  }
  /* doble progresión: acc, dob, agu, fue, din */
  var R=k.R||[tg[0],tg[0]],sp=se?(tg[0]<20?2:5):1,t=tg.slice(),eq=material(),tope=tg.every(function(x){return x>=R[1];}),nt=k.neu?null:st;while(t.length<val.length)t.push(t[t.length-1]);
  if(st.sl!==it.slug){st.sl=it.slug;st.ok=0;st.ko=0;st.kg=0;}st.lad=k.lad||undefined;
  if(goma)ok=false;
  if(ok&&real>(st.kg||0)&&!k.sin)st.kg=real;
  if(ok){st.ko=0;
    if(tope){st.ok=(st.ok||0)+1;if(st.ok>=2||facil){var s2=k.lad?siguiente(k.lad,it.slug,eq):null;st.ok=0;
        if(s2){if(k.q==='acc'){st.sl=s2;}else P.lv[k.lad]=s2;t=llena(t.length,sec(s2)?10:R[0]);if(k.q==='acc'){var ev=est(s2);if(ev&&!sec(s2))t=llena(t.length,lim(Math.floor(ev*.62),Math.min(R[0],Math.max(1,Math.floor(ev*.8))),R[1]));}else st.sl=null;st.kg=0;r.kind='master';r.evo=1;r.txt='Dominado: '+resumen(tg,u)+'. La próxima pasas a '+minus(K.spoken(s2))+'.';}
        else if(!se&&puedeKg(it.slug)){st.kg=(st.kg||0)+2.5;var r7=Math.max(R[0],Math.round(R[1]*.7));t=llena(t.length,r7);r.kind='up';r.txt='Tope del rango. La próxima, '+kgs(it.slug,st.kg)+' y '+una(r7,'una repetición','repeticiones')+' por serie.';}
        else{t=t.map(function(x){return x+sp;});r.kind='up';r.txt='Tope superado. La próxima, '+resumen(t,u)+'.';}}
      else r.txt='Tope del rango. Repítelo una vez y cambias de variante.';}
    else{var ns=facil?t.length:nx?1:Math.ceil(t.length/2),j;for(j=0;j<ns;j++){var lo=Math.min.apply(null,t),ix=t.indexOf(lo);if(lo<R[1])t[ix]=Math.min(R[1],lo+sp);}r.kind='up';r.txt='Cumplido. La próxima, '+resumen(t,u)+'.';}}
  else if(casi)r.txt='Casi: faltaron '+falta+(se?' s':'')+'. Se repite.';
  else{st.ok=0;st.ko=(st.ko||0)+1;if(st.ko>=2){st.ko=0;var ba=k.lad&&t.every(function(x){return x<=R[0];})?anterior(k.lad,it.slug,eq):null;if(ba){if(k.q==='acc')st.sl=ba;else{P.lv[k.lad]=ba;st.sl=null;}t=llena(t.length,Math.round((R[0]+R[1])/2));r.kind='down';r.txt='Pasamos a '+minus(K.spoken(ba))+' para hacerlo bien y volver.';}else{t=t.map(function(x){return Math.max(se?5:1,Math.round(x*.85));});r.kind='down';r.txt='Dos días por debajo: '+resumen(t,u)+' y a remontar.';}}else r.txt='No llegaste ('+val.join(' · ')+u+'). Se repite.';}
  st.t=t;return r;
}
function paso(q,it,ps){return q==='vol'?(it.sets+ps>it.sets&&ps===1?'una serie más':'dos series más'):q==='den'?(it.k&&it.k.fx?'una repetición más en '+(ps===1?'la mitad de los minutos':'cada minuto'):ps===1?'un minuto más':'dos minutos más'):q==='sos'?(ps===1?'un segundo más en la mitad de las series':'un segundo más en cada serie'):(ps===1?'una repetición más en la primera serie':'una más en dos series');}
/* Variante nueva: los pasos ganados con la anterior ya no cuentan */
function cero(P,lad){Object.keys(P.it).forEach(function(z){if(P.it[z].lad===lad){P.it[z].e=0;P.it[z].ko=0;delete P.it[z].u0;}});}
function puedeKg(s){var c=(K.EXMAP[s]||{}).category;return c==='empuje'||c==='tiron'||c==='piernas';}
function juzgaTest(P,it,ss,val,fallos,r){
  var s=it.slug,se=sec(s),k=it.k,v=val.length?Math.max.apply(null,val):0;r.kind='test';
  if(it.b==='rec'){if(k.combo){r.txt=ss.length?'Rutina hecha. Queda registrada.':'Otra vez será.';if(ss.length)ent()['rec:combo']={t:Date.now()};return r;}r.txt='Test: '+ss.length+' limpias de '+(ss.length+fallos)+'.';P.tests=P.tests||[];P.tests.push({t:Date.now(),s:s,v:ss.length,sem:P.sem});return r;}
  if(it.b==='rut')return null;
  if(it.b==='meet'){var b=0,bw=peso();ss.forEach(function(x){if((x.reps||0)>0&&(x.load||0)>=b)b=x.load||0;});if(!ss.length){r.txt='Tres nulos. Pasa: la próxima, abre más bajo.';return r;}var T=(conCuerpo(s)?bw:0)+b,a=P.rk[s]||0;P.rk[s]=T;limpia(P);P.tests.push({t:Date.now(),s:s,kg:b,sem:P.sem});r.txt='Máximo: '+kgs(s,b)+(conCuerpo(s)?' ('+Math.round(b/bw*100)+' % de tu peso)':'')+'. '+(a?'Tu fuerza total pasa de '+f1(red(a,.5))+' a '+f1(T)+' kg. ':'')+'Los pesos se recalculan desde aquí.';return r;}
  var ant=P.rm[s]||0;if(v){P.rm[s]=v;if(P.re)delete P.re[s];P.tests=P.tests||[];P.tests.push({t:Date.now(),s:s,v:v,sem:P.sem});limpia(P);}
  var sg=se&&k.lad&&v>=umbral(s)?siguiente(k.lad,s,material()):null;if(sg){P.lv[k.lad]=sg;r.kind='master';r.evo=1;r.txt='Test: '+v+' s. Variante dominada: el próximo bloque lo trabajas en '+minus(K.spoken(sg))+'.';return r;}
  r.txt='Test: '+v+(se?' s':'')+'. '+(ant&&v>ant?'Trabajabas con '+ant+': todo sube desde aquí.':ant&&v<ant?'Trabajabas con '+ant+'. Ajusto el siguiente bloque para que cunda.':'Con esto calculo el siguiente bloque.');return r;
}
/* Tras un test se recalcula: los pasos ganados ya están dentro de la marca nueva */
function limpia(P){Object.keys(P.it).forEach(function(k){if(P.it[k].e){P.it[k].e=0;P.it[k].ok=0;P.it[k].ko=0;}});}

/* Al acabar un bloque, lo que no se ha medido en el test se estima: los kilos, por lo que has levantado; las repeticiones, un poco más si lo cerraste todo */
function estima(P,b){
  var me={};(P.tests||[]).forEach(function(t){if(t.sem===P.sem)me[t.s]=1;});
  Object.keys(P.rk).forEach(function(s){if(me[s])return;var f=fuerza(s);if(f&&f.T>P.rk[s])P.rk[s]=Math.min(f.T,P.rk[s]*1.06);});
  Object.keys(P.rm).forEach(function(s){if(me[s])return;var n=0,m=0;Object.keys(P.it).forEach(function(k){var u=P.it[k].u;if(parseInt(k,10)!==b||!u||u.sl!==s||!/^(vol|lar|den)$/.test(u.q))return;n++;if(u.ok&&(P.it[k].e||0)>0)m++;});if(n&&m===n){P.rm[s]+=Math.max(1,Math.round(P.rm[s]*.06));(P.re=P.re||{})[s]=1;}});
}

/* ===== Cierre de semana: una conclusión y un solo cambio ===== */
function cierraSemana(plan,por){
  var p=prog(plan.id),sem=plan.sem,l=letras(plan),hechas=(plan.h[sem]||[]).length,W=K.S.workouts.filter(function(w){return w.ent&&w.ent.id===plan.id&&w.ent.sem===sem&&w.startedAt>=plan.ini-DIA;}),x=0,n=0,cum=0,tot=0,esf=[];
  W.forEach(function(w){if(w.effort)esf.push(w.effort);(w.sets||[]).forEach(function(s){n++;if(s.feel==='x')x++;});(w.items||[]).forEach(function(it,ix){if(!it.target||!it.k)return;var ss=(w.sets||[]).filter(function(s){return s.ix===ix;});it.target.forEach(function(t,i){tot++;var v=ss[i]?(ss[i].seconds||ss[i].reps||0):0;if(v>=t)cum++;});});});
  var inf=info(plan,sem),r={t:Date.now(),sem:sem,n:hechas,de:l.length,series:n,cum:tot?Math.round(cum/tot*100):0,fallo:n?Math.round(x/n*100):0,esf:esf.length?Math.round(suma(esf)/esf.length*10)/10:0,por:por||''},ant=ent()['rev:'+plan.ini+':'+(sem-1)];
  /* reglas, de más a menos urgente; solo se aplica una */
  if(inf.des){r.c='desc';r.x='Descarga hecha. Entras fresco en lo que viene.';}
  else if(hechas/l.length<.7&&ant&&ant.n/ant.de<.7&&plan.dias>Math.min.apply(null,Object.keys(p.dias).map(Number))){var nd=ajustaDias(p,plan.dias-1);r.c='dias';r.x='Dos semanas sin completar. Prefiero '+nd+' días hechos que '+plan.dias+' a medias: a partir de ahora, '+nd+'.';r.antes=plan.dias;plan.dias=nd;}
  else if(r.fallo>45||r.esf>=9){r.c='afloja';r.x='Mucho fallo esta semana ('+r.fallo+' % de las series). La próxima quito una serie a lo principal: se progresa igual y recuperas mejor.';mueve(plan,-1);}
  else if(tot>8&&r.cum>=97&&r.esf&&r.esf<=6){r.c='sube';r.x='Todo cumplido y con esfuerzo '+f1(r.esf)+' de 10. Te sobra: subo un escalón en lo principal.';mueve(plan,1);}
  else if(tot>8&&r.cum<70){r.c='repite';r.x='Cumpliste el '+r.cum+' % de lo previsto. No subo nada: la semana que viene consolidamos.';}
  else{r.c='sigue';r.x=r.cum>=90?['Semana redonda. El plan sigue como está: no toques lo que funciona.','Todo en su sitio. La semana que viene, un poco más.','Cumplido casi al completo. Así se construye esto.','Otra semana sólida. Las subidas de cada ejercicio ya van solas.'][sem%4]:['Buena semana. Seguimos el plan.','Bien. Lo que faltó se repite tal cual, sin compensar.','Semana de trabajo. No todas brillan, todas suman.'][sem%3];}
  if(inf.test&&!inf.fin)estima(plan,inf.b);ent()['rev:'+plan.ini+':'+sem]=r;plan.ses=0;plan.sem++;plan.lun=Math.max(lunes(Date.now()),plan.lun);if(por!=='salto'&&plan.lun===lunes(Date.now())&&new Date().getDay()!==1)plan.lun=lunes(Date.now());
  r.tipo='semana';r.w=sem;
  if(plan.sem>p.sem){r.tipo='fin';termina(plan,r);}
  K.saveState();return r;
}
function mueve(plan,d){var inf=info(plan,plan.sem+1),p=prog(plan.id);letras(plan,Math.min(p.sem,plan.sem+1)).split('').forEach(function(l){p.ses[l][1].forEach(function(b,i){var o=b[2]||{};if(!/^(vol|lar|den|sos)$/.test(b[0])||o.s)return;var k=inf.b+l+i,s=plan.it[k];if(!s){if(d<0)return;s=plan.it[k]={};}s.e=Math.max(0,(s.e||0)+d);});});}
function termina(plan,r){
  var p=prog(plan.id),m=metas(plan.id),ok=m.every(function(x){return x.ok;}),despues={};p.sale.concat(p.entra).forEach(function(q){var x=marca(q);if(x.slug)despues[q[0]==='kg'||q[0]==='var'?q.slice(0,3).join(':'):q[0]]=x.v;});
  ent()['hist:'+plan.id+':'+plan.ini]={id:plan.id,ini:plan.ini,fin:Date.now(),n:plan.n,ok:ok?1:0,antes:plan.antes,despues:despues};
  r.ok=ok;r.id=plan.id;r.antes2=plan.antes;r.despues=despues;r.sig=siguientes(plan.id,ok);ent().plan=null;ent().fin={id:plan.id,t:Date.now(),ok:ok?1:0,ini:plan.ini,sec:plan.sec?plan.sec.id:null,dias:plan.dias};
}
/* Qué se abre al terminar: los programas que piden lo que acabas de conseguir */
function siguientes(id,ok){
  var p=prog(id),o=[];if(!ok)return [id];
  E.PROGS.forEach(function(q){if(q.id===id)return;if(q.entra.some(function(a){return p.sale.some(function(s){return s[0]===a[0]&&(a[0]!=='kg'&&a[0]!=='var'||s[1]===a[1]);});})){var e=estado(q.id).e;if(e==='listo'||e==='cerca')o.push({id:q.id,e:e==='listo'?0:1,m:q.mo===p.mo?0:1,t:q.pos[0]});}});
  return o.sort(function(a,b){return a.e-b.e||a.m-b.m||b.t-a.t;}).map(function(x){return x.id;}).slice(0,4);
}

/* ===== El plan entero, con números =====
   Ejecuta el mismo motor semana a semana sobre una copia, suponiendo que cumples cada objetivo. No toca nada de verdad */
function esperado(plan,it){
  var p=prog(plan.id),s=it.slug,quedan=Math.max(1,p.bl.length-info(plan).b),q;
  if(it.b==='meet'){q=p.sale.filter(function(x){return x[0]==='kg'&&x[1]===s;})[0];var T=plan.rk[s]||it.k.T||peso(),bw=conCuerpo(s)?peso():0,g=q?(conCuerpo(s)?1+q[2]/100:q[2]/100)*peso()*(q[3]>1?1+q[3]/30:1):T*1.05;return Math.max(0,red(T+lim((g-T)/quedan,T*.01,T*.04)-bw,1.25));}
  if(sec(s)&&it.k.lad){var tr=0,r0=plan.rm[s]||Math.floor(vale(s))||4;Object.keys(plan.it).forEach(function(k){var u=plan.it[k].u;if(u&&u.sl===s&&u.q==='sos')tr=Math.max(tr,u.v/u.n);});return Math.round(Math.max(r0*1.12,tr/.65));}
  q=p.sale.filter(function(x){return x[0]===s;})[0];var rm=plan.rm[s]||Math.floor(vale(s))||it.target[0]||1,m=q?q[1]:rm*1.25;return Math.round(rm+lim((m-rm)/quedan,1,crece(s,rm,p.bl[Math.min(p.bl.length-1,info(plan).b)][1])));
}
function simula(plan,tope){
  var K0=K,e=copia(ent()),out=[],g=0,t0=Date.now(),vis={};e.plan=copia(plan);delete e.hoy;
  K=Object.assign({},K0,{S:{state:Object.assign({},K0.S.state,{ent:e}),workouts:K0.S.workouts.slice(),open:null,ui:{}},saveState:function(){}});memo={k:null,t:null};
  try{
    while(e.plan&&g++<(tope||300)){
      var P=e.plan,pe=pendiente(P),s=sesion(P,pe.letra,P.sem,{pos:pe.pos}),x={sem:P.sem,pos:pe.pos,letra:s.letra,titulo:s.titulo,min:s.min,test:s.test,des:s.inf.des,b:s.inf.b,items:s.items};out.push(x);
      var o={items:s.items,sets:[],fallos:{},ent:{id:P.id,letra:s.letra,lv:s.lv,rm:s.rm,rk:s.rk,slv:s.slv,srm:s.srm,test:s.test}};
      s.items.forEach(function(it,ix){var ky=it.k.key,fl=it.b==='int'&&(vis[ky]=(vis[ky]||0)+1)%3===0,se=sec(it.slug),mx=it.b==='max'?esperado(P,it):0,kg=it.b==='meet'?esperado(P,it):0;if(mx)it.k.prev=mx;if(it.b==='meet')it.k.prev=kg;
        if(it.b==='rut'){e['rec:'+it.rut]={t:900,at:t0};rutina(it.rut).e.forEach(function(y,i){o.sets.push({ix:ix,slug:y[0],n:i+1,load:y[2]||0,at:t0,feel:'j',reps:y[1]});});return;}
        if(it.b==='meet'&&s.test)e['rec:meet']=e['rec:meet']||{t:t0};
        for(var i=0;i<it.sets;i++){if(it.b==='int'&&fl&&i%2||(it.b==='int'||it.b==='rec')&&i%5===4){o.fallos[ix]=(o.fallos[ix]||0)+1;continue;}var z={ix:ix,slug:it.slug,n:i+1,load:it.b==='meet'?kg:it.pload||0,at:t0,feel:mx?'x':'j'},v=mx||it.target[Math.min(i,it.target.length-1)];if(se)z.seconds=v;else z.reps=it.b==='rec'&&it.k.r||v;if(it.k.fa&&it.k.fi<it.k.fu)z.parc=1;o.sets.push(z);}});
      var w={id:'sim'+g,startedAt:t0,endedAt:t0,effort:7,items:o.items,sets:o.sets,u:t0+g};evalua(o,w);K.S.workouts.unshift(w);
      if(w.ent&&w.ent.cierra){var r=cierraSemana(e.plan);if(r.tipo==='fin'){out.fin=r;break;}}
      else if(!w.ent)break;
    }
  }finally{K=K0;memo={k:null,t:null};}
  return out;
}
/* Cuánto trabajo principal hay en una sesión, en la unidad que mejor cuenta el progreso de cada programa */
function medida(p){return p.mo==='lastre'?'kg':/^mov/.test(p.id)?'min':p.mo==='base'?'dif':p.mo==='free'?'int':sec(p.foco)?(p.mo==='equil'?'pin':'seg'):'rep';}
var UNI={dif:'repeticiones por semana, según su dificultad',rep:'repeticiones por semana en lo principal',kg:'kilos en la serie más pesada',seg:'segundos de aguante por semana, contando lo que cuesta cada variante',pin:'segundos por intento',int:'intentos por semana, contando la dificultad de cada paso',min:'minutos por semana'};
function cargaDe(p,items){
  var m=medida(p),v=0;
  items.forEach(function(it){var k=it.k||{},se=sec(it.slug),t=suma(it.target);if(k.sec||it.b==='max'&&m!=='kg')return;
    if(m==='kg'){if((k.q==='kg'||it.b==='meet')&&it.slug===p.foco)v=Math.max(v,it.b==='meet'&&k.prev!=null?k.prev:it.pload||0);}
    else if(m==='rep'){if(it.b==='rut')v+=t;else if(it.b!=='int'&&!se&&(it.slug===p.foco||k.rol==='p'))v+=t;}
    else if(m==='seg'){if(se&&it.b!=='int'&&(k.q==='sos'||k.q==='sig'||k.rol==='p'))v+=t*Math.pow(2.2,Math.max(0,(E.LAD[k.lad]||[]).indexOf(it.slug)));} /* pasar de variante cuesta algo más del doble: con la mitad de segundos, el trabajo es el mismo */
    else if(m==='pin'){if(it.b==='int')v=Math.max(v,it.target[0]);}
    else if(m==='int'){if(it.b)v+=it.sets*(1+.3*Math.max(k.fi||0,k.lad==='barr'?E.LAD.barr.indexOf(it.slug):0));}
    else if(m==='min')v+=t/60;
    else v+=(se?t/3:t)*((K.EXMAP[it.slug]||{}).difficulty||4)/5;});
  return v;
}
function curva(plan,sim){
  var p=prog(plan.id),m=medida(p),o={u:UNI[m],w:[]},max=m==='kg'||m==='pin';(sim||simula(plan)).forEach(function(x){var c=o.w[x.sem-1]||(o.w[x.sem-1]={sem:x.sem,v:0,des:x.des,b:x.b,test:false}),v=cargaDe(p,x.items);c.v=max?Math.max(c.v,v):c.v+v;if(x.test)c.test=true;});
  return o;
}
/* Lo que has subido de verdad en los ejercicios principales de este plan */
function subido(plan){
  var m={};K.S.workouts.slice().sort(function(a,b){return a.startedAt-b.startedAt;}).forEach(function(w){if(!w.ent||w.ent.id!==plan.id||w.startedAt<plan.ini-DIA)return;
    (w.items||[]).forEach(function(it,ix){var k=it.k;if(!k||k.rol!=='p'||k.neu||k.test||it.b==='rut'||k.sec)return;var ss=(w.sets||[]).filter(function(x){return x.ix===ix;});if(!ss.length)return;
      var y=k.q+':'+(k.lad||it.slug),z=m[y]||(m[y]={q:k.q,l:[]}),v=suma(ss.map(function(x){return x.seconds||x.reps||0;})),kg=Math.max.apply(null,ss.map(function(x){return x.load||0;}));z.l.push({t:w.startedAt,s:it.slug,v:v,kg:kg,n:ss.length,o:k.o});});});
  return Object.keys(m).map(function(y){return m[y];}).filter(function(z){return z.l.length>1;});
}

/* ===== Previsión ===== */
function proyecta(plan){
  var p=prog(plan.id),q=p.sale[0],m=marca(q),k=q[0]==='kg'||q[0]==='var'?q.slice(0,3).join(':'):q[0],a=plan.antes[k]||0,fin=plan.ini+p.sem*7*DIA,o={m:m,ini:a,meta:m.m,fin:fin,pts:[]},s=m.slug;
  if(q[0]!=='kg'&&q[0]!=='var'&&s){var d={};K.S.workouts.forEach(function(w){if(w.startedAt<plan.ini-60*DIA)return;(w.sets||[]).forEach(function(x){if(x.slug!==s||x.parc||(x.load||0)<0)return;var v=x.seconds||x.reps||0,y=dia0(w.startedAt);if(y>=dia0(plan.ini)&&v>(d[y]||0))d[y]=v;});});var mx=a;Object.keys(d).map(Number).sort(function(x,y){return x-y;}).forEach(function(y){if(d[y]>=mx||(plan.tests||[]).some(function(z){return z.s===s&&dia0(z.t)===y;})){mx=Math.max(mx,d[y]);o.pts.push({t:y,v:d[y]});}});
    var pr=raiz.KPCoach.predice(K,s,m.m);if(pr.e==='fecha')o.pred=pr;if(m.ok)o.hecho=1;}
  var semr=p.sem-plan.sem+1;if(!o.pred&&!m.ok)o.est=Date.now()+Math.max(1,semr)*7*DIA;return o;
}
/* Comparación con quien compite (estudio de 2024) */
function referencia(slug){
  var i={};i[X.DOM]=1;i[X.FON]=2;i[X.SQB]=3;i[X.MUE]=4;if(!i[slug])return null;var R=E.REF[sexo()],bw=peso(),r=R.filter(function(x){return bw<=x[0];})[0];if(!r||!r[i[slug]])return null;var f=fuerza(slug),v=f?Math.max(0,Math.round(f.kg/bw*100)):0;return {v:v,ref:r[i[slug]],kg:red(r[i[slug]]/100*bw,2.5),cat:r[0]===999?'más de '+R[R.length-2][0]+' kg':'hasta '+r[0]+' kg'};
}

raiz.KPMotor={inicia:function(k){K=k;memo.k=null;},_k:function(){return K;},E:E,X:X,prog:prog,modo:modo,ent:ent,perfil:perfil,material:material,peso:peso,sexo:sexo,dato:dato,vale:vale,valeI:valeI,fuerza:fuerza,est:est,marca:marca,requisitos:requisitos,metas:metas,estado:estado,ruta:ruta,semanas:semanas,recomienda:recomienda,secundarios:secundarios,ajustaDias:ajustaDias,
 nuevo:nuevo,letras:letras,pendiente:pendiente,info:info,avance:avance,sesion:sesion,ajustes:ajustes,pulso:pulso,toca:toca,deHoy:deHoy,planActivo:planActivo,evalua:evalua,poda:poda,cierraSemana:cierraSemana,siguientes:siguientes,proyecta:proyecta,referencia:referencia,objetivo:objetivo,minutos:minutos,zonas:zonas,ZON:ZON,rutina:rutina,cuando:cuando,lista:lista,lunes:lunes,dia0:dia0,DS:DS,Cap:Cap,minus:minus,red:red,pl:pl,f1:f1,conCuerpo:conCuerpo,simula:simula,curva:curva,mueve:mueve,medida:medida,UNI:UNI,subido:subido,cargaDe:cargaDe,resumen:resumen,tiene:tiene,quien:quien,suma:suma,pasoKg:pasoKg,kgs:kgs,nom:nom,porMin:porMin,siguiente:siguiente};
})(typeof window!=='undefined'?window:globalThis);
