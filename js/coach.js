/* Kinetic Pro · coach: nivel global, predicciones, avisos y el entreno del día.
   Todo se calcula en tu móvil con tus propios entrenos. K es el puente con js/app.js. */
(function(raiz){
'use strict';
var DIA=864e5,C=function(){return raiz.KPCuerpo;};
function lim(x,a,b){return x<a?a:x>b?b:x;}
function media(a){return a.length?a.reduce(function(x,y){return x+y;},0)/a.length:0;}
function mediana(a){if(!a.length)return 0;var b=a.slice().sort(function(x,y){return x-y;}),m=b.length>>1;return b.length%2?b[m]:(b[m-1]+b[m])/2;}

/* ===== Índice Kinetic: de 0 a 1000 =====
   Cada marca se convierte en un nivel de dificultad equivalente (dominar un ejercicio de nivel 6 = 6,0) */
var EJES=[['Empuje',['empuje','hombros']],['Tirón',['tiron','freestyle']],['Core',['core']],['Piernas',['piernas']],['Estáticos',['estaticos']]];
var RANGOS=[[0,'Novato'],[120,'Aprendiz'],[250,'Constante'],[370,'Hierro'],[490,'Acero'],[610,'Forjado'],[730,'Titán'],[860,'Leyenda']];
function nivel(K,slug,b){var e=K.EXMAP[slug];if(!e||!(b>0))return 0;var m=K.exLimits(slug).mastery,r=b/m;return Math.max(.2,e.difficulty-1+Math.pow(Math.min(1,r),.6)+Math.min(.3,Math.max(0,r-1)*.2));}
function marcas(K,hasta,desde){ /* mejor serie sin goma por ejercicio en un periodo */
  var o={};K.S.workouts.forEach(function(w){if(w.startedAt>hasta||(desde&&w.startedAt<desde))return;(w.sets||[]).forEach(function(s){if((s.load||0)<0||s.parc)return;var v=s.seconds||s.reps||0;if(v>(o[s.slug]||0))o[s.slug]=v;});});return o;
}
function indice(K,hasta){
  hasta=hasta||Date.now();var rec=marcas(K,hasta,hasta-200*DIA),tot=marcas(K,hasta),ej=EJES.map(function(x){return {n:x[0],l:[]};});
  Object.keys(tot).forEach(function(s){var e=K.EXMAP[s];if(!e)return;var v=Math.max(nivel(K,s,rec[s]||0),nivel(K,s,tot[s])*.9);
    EJES.forEach(function(x,i){if(x[1].indexOf(e.category)>=0)ej[i].l.push({s:s,v:v});});});
  ej.forEach(function(x){x.l.sort(function(a,b){return b.v-a.v;});var a=x.l[0]?x.l[0].v:0,b=Math.max(x.l[1]?x.l[1].v:0,a-1.5,0),c=Math.max(x.l[2]?x.l[2].v:0,a-2,0);x.v=a?lim(.6*a+.25*b+.15*c,0,10):0;x.mejor=x.l[0]?x.l[0].s:null;delete x.l;});
  var t=Math.round(media(ej.map(function(x){return x.v;}))*100),i=0;while(i<RANGOS.length-1&&t>=RANGOS[i+1][0])i++;
  return {total:t,ejes:ej,rango:RANGOS[i][1],n:i,sig:RANGOS[i+1]||null,desde:RANGOS[i][0]};
}
var memo={k:'',v:null};
function historia(K,sem){ /* índice al final de cada una de las últimas semanas */
  var ult=K.S.workouts[0],k=(ult?ult.id+(ult.u||0):'')+K.S.workouts.length+sem;if(memo.k===k)return memo.v;var o=[],t=Date.now(),pri=K.S.workouts.length?K.S.workouts[K.S.workouts.length-1].startedAt:t;
  for(var i=sem;i>=0;i--){var h=t-i*7*DIA;if(h<pri)continue;o.push(indice(K,h).total);}
  memo={k:k,v:o};return o;
}

/* ===== Predicción: ¿cuándo llegarás a una marca? =====
   Pendiente de Theil-Sen (mediana de todas las pendientes entre pares): un día malo no la estropea */
function serieDe(K,slug,dias){
  var m={},t0=Date.now()-(dias||150)*DIA;K.S.workouts.forEach(function(w){if(w.startedAt<t0)return;(w.sets||[]).forEach(function(s){if(s.slug!==slug||s.parc||(s.load||0)<0)return;var v=s.seconds||s.reps||0,d=Math.floor(w.startedAt/DIA);if(v>(m[d]||0))m[d]=v;});});
  return Object.keys(m).map(function(d){return {t:+d,v:m[d]};}).sort(function(a,b){return a.t-b.t;});
}
function predice(K,slug,meta){
  var p=serieDe(K,slug,150),n=p.length,hoy=Date.now()/DIA;
  if(n<4||p[n-1].t-p[0].t<14)return {e:'faltan',n:n};
  if(p[n-1].v>=meta)return {e:'hecho'};
  var rec=p.filter(function(x){return x.t>=p[n-1].t-75;});if(rec.length<4)rec=p.slice(-6);
  var s=[];for(var i=0;i<rec.length;i++)for(var j=i+1;j<rec.length;j++)if(rec[j].t-rec[i].t>=2)s.push((rec[j].v-rec[i].v)/(rec[j].t-rec[i].t));
  if(s.length<3)return {e:'faltan',n:n};
  var pen=mediana(s),base=mediana(rec.map(function(x){return x.v-pen*x.t;})),aho=Math.max(base+pen*hoy,p[n-1].v*.92);
  if(hoy-p[n-1].t>28)return {e:'parado'};
  if(pen<=.004*Math.max(1,meta/10))return {e:'plano',pen:pen};
  var d=(meta-aho)/pen;if(d>270)return {e:'lejos',pen:pen};d=Math.max(3,d);
  s.sort(function(a,b){return a-b;});var alta=Math.max(pen*1.1,s[Math.floor(s.length*.75)]),d1=Math.max(2,(meta-aho)/alta);
  return {e:'fecha',dias:d,t:Date.now()+d*DIA,de:Date.now()+Math.min(d1,d*.8)*DIA,a:Date.now()+d*1.35*DIA,pen:pen,porMes:pen*30};
}

/* ===== Avisos ===== */
function avisos(K){
  var o=[],S=K.S,ws=S.workouts.filter(function(w){return !w.level;}),t=Date.now(),v=C().volumen(ws,28),G=C().GRUPO,g={};
  Object.keys(G).forEach(function(k){g[k]=media(G[k].map(function(m){return v[m]||0;}));});
  var n28=ws.filter(function(w){return w.startedAt>t-28*DIA&&!w.act;});
  if(n28.length>=6){
    var a=g.Empuje,b=g['Tirón'];
    if(a>b*1.7&&a>10)o.push({i:'⚖',t:'Mucho empuje, poco tirón',x:'En 4 semanas llevas '+Math.round(a)+' series de empuje por músculo y '+Math.round(b)+' de tirón. Añade remos o dominadas para cuidar los hombros.'});
    else if(b>a*1.7&&b>10)o.push({i:'⚖',t:'Mucho tirón, poco empuje',x:'En 4 semanas llevas '+Math.round(b)+' series de tirón por músculo y '+Math.round(a)+' de empuje. Mete flexiones o fondos.'});
    if(g.Piernas<Math.max(a,b)*.3&&Math.max(a,b)>12)o.push({i:'⚖',t:'Te estás dejando las piernas',x:'Apenas '+Math.round(g.Piernas)+' series de pierna por músculo en 4 semanas. Con dos ejercicios por semana basta para equilibrar.'});
  }
  /* estancado: cinco sesiones sin mejorar la mejor serie */
  Object.keys(S.state.prog).forEach(function(sl){var p=serieDe(K,sl,70);if(p.length<6||!K.EXMAP[sl])return;var u=p.slice(-4),a=p.slice(0,-4),mu=Math.max.apply(null,u.map(function(x){return x.v;})),ma=Math.max.apply(null,a.map(function(x){return x.v;}));
    if(mu<=ma&&t/DIA-p[p.length-1].t<16){var sec=K.exMeasure(sl)==='seconds';o.push({i:'⏸',t:K.exName(sl)+': '+u.length+' sesiones sin subir',x:sec?'Prueba dos semanas con más series y menos segundos (al 70 % de tu marca), o con una versión un punto más fácil.':mu>=8?'Llevas tiempo en '+mu+'. Añade 2,5 kg de lastre con menos repeticiones, o cambia dos semanas a una variante.':'Prueba dos semanas de negativas lentas o con goma ligera y más repeticiones; luego vuelve a medirte.',sl:sl});}});
  /* carga: última semana frente a la media de las cuatro anteriores */
  function ser(d0,d1){return ws.filter(function(w){return w.startedAt>t-d0*DIA&&w.startedAt<=t-d1*DIA;}).reduce(function(s,w){return s+(w.act?6:(w.sets||[]).length);},0);}
  var s1=ser(7,0),s4=ser(35,7)/4;
  if(s4>=12&&s1>s4*1.6)o.push({i:'▲',t:'Subida brusca de carga',x:'Esta semana llevas '+s1+' series frente a una media de '+Math.round(s4)+'. Si notas articulaciones cargadas, haz la próxima sesión suave.'});
  var du=ws.filter(function(w){return w.effort&&w.startedAt>t-35*DIA;}),dur=du.filter(function(w){return w.effort>=8;});
  if(du.length>=10&&dur.length/du.length>.65)o.push({i:'▼',t:'Te toca una semana suave',x:'Dos de cada tres entrenos del último mes han sido de esfuerzo 8 o más. Haz una semana con la mitad de series: volverás más fuerte.'});
  /* mejor franja del día */
  var fr={m:[],t:[]};ws.forEach(function(w){if(w.act||w.test||!(w.items||[]).length||w.mode)return;var c=0,n=0;w.items.forEach(function(it,ix){if(!it.target)return;(w.sets||[]).filter(function(s){return s.ix===ix;}).slice(0,it.target.length).forEach(function(s,k){n++;if((s.seconds||s.reps||0)>=it.target[k])c++;});});if(n>=6)fr[new Date(w.startedAt).getHours()<14?'m':'t'].push(c/n);});
  if(fr.m.length>=6&&fr.t.length>=6){var dm=media(fr.m),dt=media(fr.t);if(Math.abs(dm-dt)>.08)o.push({i:'◷',t:'Rindes mejor por la '+(dm>dt?'mañana':'tarde'),x:'Cumples el '+Math.round(Math.max(dm,dt)*100)+' % de tus objetivos por la '+(dm>dt?'mañana':'tarde')+' y el '+Math.round(Math.min(dm,dt)*100)+' % el resto del día. Deja lo difícil para tu mejor momento.'});}
  return o.slice(0,4);
}

/* ===== Entreno del día ===== */
var PAT=[
 {n:'Tirón vertical',g:'Tirón',l:['pull','rpull'],m:['dor','bic'],w:1.1},
 {n:'Remo',g:'Tirón',l:['row'],m:['tra','hop','dor'],w:.9},
 {n:'Flexiones',g:'Empuje',l:['push','rpush'],m:['pec','tri'],w:1},
 {n:'Fondos',g:'Empuje',l:['dips'],m:['tri','pec'],w:1},
 {n:'Empuje vertical',g:'Empuje',l:['vpush'],m:['hom','tri'],w:.95},
 {n:'Sentadilla',g:'Piernas',l:['squat'],m:['cua','glu'],w:1.05},
 {n:'Zancada',g:'Piernas',l:['lunge'],m:['cua','glu'],w:.8},
 {n:'Cadena posterior',g:'Piernas',l:['ham','glute'],m:['isq','glu'],w:.9},
 {n:'Core',g:'Core',l:['abhang','abext','abfloor'],m:['abd'],w:.9,fin:1},
 {n:'Oblicuos',g:'Core',l:['lateral'],m:['obl'],w:.6,fin:1},
 {n:'Pino',g:'Habilidad',l:['hs'],m:['hom'],hab:1,w:.55},
 {n:'Front lever',g:'Habilidad',l:['fl'],m:['dor','abd'],hab:1,w:.55,pide:['dominadas-pronas-clasicas-pull-ups',8]},
 {n:'Planche',g:'Habilidad',l:['planche'],m:['hom','pec'],hab:1,w:.5,pide:['flexiones-estandar-neutras-en-suelo',15]},
 {n:'L-sit',g:'Habilidad',l:['lsit'],m:['abd','cua'],hab:1,w:.5},
 {n:'Muscle-up',g:'Habilidad',l:['mu'],m:['dor','tri'],hab:1,w:.55,pide:['dominadas-pronas-clasicas-pull-ups',8]}
];
var OBJ={equilibrado:{n:'Equilibrado',s:9,r:90,hab:1,maxh:1},fuerza:{n:'Fuerza',s:8,r:135,hab:1,maxh:1},habilidad:{n:'Habilidades',s:8,r:100,hab:2.3,maxh:2},musculo:{n:'Músculo',s:12,r:75,hab:.4,maxh:0}};
var DIAS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
/* Ejercicio de la escalera que te toca. Sin marcas propias, se estima por lo que haces en ejercicios parecidos */
function elige(K,lad,eq,ix){
  var ok=(lad||[]).filter(function(s){var e=K.EXMAP[s];return e&&!e.hidden&&eq.indexOf(e.equipment||'Suelo')>=0;});if(!ok.length)return null;
  var con=ok.filter(function(s){return K.bestSingle(s)>0;});
  if(con.length){var p=K.levelPick(lad,eq);con.forEach(function(s){if(K.EXMAP[s].difficulty>K.EXMAP[p].difficulty&&K.bestSingle(s)>=K.exLimits(s).start*.5)p=s;});return {s:p,datos:1};}
  var c=K.EXMAP[ok[0]].category,v=0,m=[];ix.ejes.forEach(function(x){if(x.v)m.push(x.v);EJES.forEach(function(e){if(e[0]===x.n&&e[1].indexOf(c)>=0)v=x.v;});});
  var est=v?v*.72:media(m)*.62,q=ok[0];ok.forEach(function(s){var d=K.EXMAP[s].difficulty;if(d<=est&&d>=K.EXMAP[q].difficulty)q=s;});return {s:q,datos:0};
}
function ajustes(K){var a=K.S.state.aj.coach||{};return {min:a.min||45,obj:OBJ[a.obj]?a.obj:'equilibrado',ene:a.ene||2,sem:K.S.state.aj.sem||{}};}
function diario(K,q){
  q=q||ajustes(K);var O=OBJ[q.obj],ws=K.S.workouts.filter(function(w){return !w.level;}),ah=Date.now(),D=new Date(),rec=C().recupera(ws,ah),vol=C().volumen(ws,7),DEP=C().DEPORTE,NOM=C().NOM,por=[],hoy=q.sem[D.getDay()],man=q.sem[(D.getDay()+1)%7];
  var eq=(K.S.state.equip&&K.S.state.equip.length)?K.S.state.equip:['Suelo','Barra','Paralelas'],hab=q.ene===1?0:O.maxh,ix=indice(K);
  function dura(a,m){return a&&DEP[a]?m.some(function(x){return (DEP[a][x]||0)>=4;}):false;}
  var c=PAT.map(function(p){
    var r=.65*rec[p.m[0]].pct+.35*media(p.m.map(function(m){return rec[m].pct;})),hecho=media(p.m.map(function(m){return vol[m]||0;})),need=lim(1-hecho/O.s,.06,1),k=p.w*(p.hab?O.hab:1)*need*(.35+.65*r);
    if(r<.5)k*=.08;if(dura(man,p.m))k*=.3;if(dura(hoy,p.m))k*=.5;
    if(p.hab&&!hab)k=0;if(p.pide&&K.bestSingle(p.pide[0])<p.pide[1])k=0;
    var sl=null;if(k>0){
      var ops=p.l.map(function(l){return elige(K,K.LADDERS[l],eq,ix);}).filter(Boolean),con=ops.filter(function(o){return o.datos;});if(con.length)ops=con;
      if(ops.length){var u=K.S.workouts.filter(function(w){return !w.act&&(w.sets||[]).length;})[0];sl=(ops.length>1&&u&&ops.filter(function(o){return !u.sets.some(function(x){return x.slug===o.s;});})[0]||ops[0]).s;}
    }
    return {p:p,k:sl?k:0,r:r,hecho:hecho,sl:sl};
  }).filter(function(x){return x.k>0;}).sort(function(a,b){return b.k-a.k;});
  var N=q.min<=20?3:q.min<=30?4:q.min<=45?5:6,sel=[],cu={},nh=0;
  c.forEach(function(x){if(sel.length>=N)return;var g=x.p.g;if(x.p.hab){if(nh>=hab||sel.length>=N)return;nh++;}else if((cu[g]||0)>=(N>=5?2:1)+(g==='Core'?-(N<5?0:1):0))return;if(sel.some(function(y){return y.sl===x.sl;}))return;cu[g]=(cu[g]||0)+1;sel.push(x);});
  if(sel.length<N)c.forEach(function(x){if(sel.length<N&&sel.indexOf(x)<0&&!x.p.hab&&!sel.some(function(y){return y.sl===x.sl;}))sel.push(x);});
  sel.forEach(function(x,i){x.o=i;});
  sel.sort(function(a,b){return (b.p.hab?1:0)-(a.p.hab?1:0)||(a.p.fin||0)-(b.p.fin||0)||(a.p.g===b.p.g?K.EXMAP[b.sl].difficulty-K.EXMAP[a.sl].difficulty:a.o-b.o);});
  var corto=q.min<=30,items=sel.map(function(x,i){var it=K.newItem(x.sl);it.sets=q.ene===1?(q.min<=20?2:3):(!corto&&!x.p.fin&&!x.p.hab&&i<3&&q.min>=45)?4:3;it.rest=x.p.fin?60:x.p.hab?90:q.ene===1?Math.min(120,O.r+15):O.r;return it;});
  /* poco tiempo: por parejas (superseries) que no se estorban */
  if(corto){for(var i=0;i+1<items.length;i+=2){var id='s'+i;items[i].ss=id;items[i+1].ss=id;items[i].rest=15;items[i+1].rest=q.min<=20?45:60;}}
  function tiempo(){return items.reduce(function(s,it){return s+it.sets*((K.exMeasure(it.slug)==='seconds'?(it.seconds||20):36)+it.rest);},0)/60;}
  /* encajar en el tiempo: primero se quitan series, después el último ejercicio; si sobra, se añaden series */
  for(var v=0;v<30&&tiempo()>q.min*1.08;v++){
    var mx=items.reduce(function(a,it){return !a||it.sets>=a.sets?it:a;},null);
    if(mx.sets>2){if(corto)items.forEach(function(it){if(it.sets===mx.sets&&it!==mx)it.sets--;});mx.sets--;}
    else if(items.length>2){items.pop();if(corto&&items.length%2){var u=items[items.length-1];delete u.ss;u.rest=q.min<=20?45:60;}}
    else break;
  }
  if(q.ene>1)for(v=0;v<8&&tiempo()<q.min*.82;v++){var mn=items.filter(function(it){return it.sets<5;}).reduce(function(a,it){return !a||it.sets<a.sets?it:a;},null);if(!mn)break;if(mn.ss)items.forEach(function(it){if(it.ss===mn.ss)it.sets++;});else mn.sets++;}
  /* el porqué */
  if(hoy&&DEP[hoy])por.push('Hoy también tienes '+DEP[hoy].n.toLowerCase()+': he bajado lo que más se pisa con ello.');
  if(man&&DEP[man])por.push('Mañana toca '+DEP[man].n.toLowerCase()+', así que dejo frescos '+lista(Object.keys(DEP[man]).filter(function(m){return DEP[man][m]>=4;}).slice(0,3).map(function(m){return NOM[m].toLowerCase();}))+'.');
  sel.slice(0,3).forEach(function(x){if(x.p.hab)return;por.push(x.p.n+': '+Math.round(x.r*100)+' % recuperado y '+Math.round(x.hecho)+' de '+O.s+' series esta semana.');});
  var can=C().ORDEN.filter(function(m){return rec[m].pct<.5;}).slice(0,3);if(can.length)por.push('Siguen cargados: '+lista(can.map(function(m){return NOM[m].toLowerCase()+' ('+Math.round(rec[m].pct*100)+' %)';}))+'.');
  if(corto)por.push('Vas justo de tiempo: van por parejas, sin parar entre uno y otro.');
  if(q.ene===1)por.push('Día flojo: menos series y nada de habilidades. Lo importante hoy es no romper la racha.');
  var gs=[];sel.slice(0,items.length).forEach(function(x){if(gs.indexOf(x.p.g)<0)gs.push(x.p.g);});
  return {items:items,por:por,min:Math.max(5,Math.round(tiempo()/5)*5),titulo:lista(gs.slice(0,3)),q:q};
}
function lista(a){return a.length<2?(a[0]||''):a.slice(0,-1).join(', ')+' y '+a[a.length-1];}

raiz.KPCoach={elige:elige,EJES:EJES,RANGOS:RANGOS,OBJ:OBJ,DIAS:DIAS,indice:indice,historia:historia,nivel:nivel,serieDe:serieDe,predice:predice,avisos:avisos,diario:diario,ajustes:ajustes,lista:lista};
})(typeof window!=='undefined'?window:globalThis);
