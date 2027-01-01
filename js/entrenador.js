/* Kinetic Pro 3 · el entrenador: la entrevista, la pantalla Hoy, la charla, las revisiones y el final de cada programa.
   Decide js/motor.js; aquí se pregunta, se enseña y se explica. K es el puente con js/app.js. */
(function(raiz){
'use strict';
var K=null,M=raiz.KPMotor,E=M.E,X=M.X,V=raiz.KPVistas,DIA=864e5,esc,$,I=null,ch=[],ui={abre:{}};
function S(){return K.S;}
function col(p){return M.modo(p.mo).c;}
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
function fecha(t,dia){var d=new Date(t),o={day:'numeric',month:'long'};if(dia)o.weekday='long';if(d.getFullYear()!==new Date().getFullYear()&&!dia)o.year='numeric';return d.toLocaleDateString('es-ES',o);}
function pon(k,v){var h=M.ajustes();if(v==null)delete h[k];else h[k]=v;M.ent().hoy=h;K.saveState();}
function pleno(html,l){var m=$('modal');m.onclick=null;m.oninput=null;m.innerHTML='<div class="pleno" role="dialog" aria-modal="true" aria-label="'+esc(l)+'">'+html+'</div>';V.vivo(m);}

/* ===== Dibujos ===== */
/* La escalera de la sobrecarga: una barra por semana con lo previsto. act = semana en la que estás */
function escalera(c,act,o){
  o=o||{};var kgs=/kilos/.test(c.u),W=340,H=o.h||124,n=c.w.length,mx=Math.max.apply(null,c.w.map(function(x){return x.v;}))||1,bw=W/n,h='',im=0;c.w.forEach(function(x,i){if(x.v===mx)im=i;});
  var f=function(v){return v>=100?String(Math.round(v)):K.fmtN(Math.round(v*10)/10);};
  c.w.forEach(function(x,i){var y=Math.max(4,x.v/mx*(H-(c.w[im].test?50:36))),hoy=act===x.sem;h+='<g class="es-s'+(hoy?' ya':act&&x.sem<act?' fue':'')+'"><rect class="es-b b'+x.b%3+(kgs&&x.test?' max':x.des?' des':'')+'" x="'+(i*bw+1.5).toFixed(1)+'" y="'+(H-18-y).toFixed(1)+'" width="'+(bw-3).toFixed(1)+'" height="'+y.toFixed(1)+'" rx="1.5"/>'+(x.test?'<path class="es-t" d="M'+(i*bw+bw/2).toFixed(1)+' '+(H-23-y).toFixed(1)+'v-9l7 3.2-7 3.2"/>':'')+(i===0||i===im&&i>0||hoy||kgs?'<text class="es-v" x="'+(i*bw+bw/2).toFixed(1)+'" y="'+(H-23-y-(x.test?11:0)).toFixed(1)+'">'+f(x.v)+'</text>':'')+'<text class="es-n" x="'+(i*bw+bw/2).toFixed(1)+'" y="'+(H-5)+'">'+x.sem+'</text></g>';});
  return '<svg class="escalera" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(M.Cap(c.u)+': semana 1, '+f(c.w[0].v)+'; máximo, '+f(mx)+' en la semana '+(im+1))+'">'+h+'</svg><p class="small muted">'+M.Cap(c.u)+(kgs?'. En dorado, lo que esperas levantar el día de test.':'. Las barras bajas son descarga; la bandera, día de test.')+'</p>';
}
/* Discos de verdad para un peso: qué cargar en el cinturón o a cada lado de la barra */
var DISCOS=[[25,46,'#b5322a'],[20,42,'#2f5fa8'],[15,37,'#c9a227'],[10,32,'#4f8a45'],[5,26,'#d9d2c3'],[2.5,21,'#3a3835'],[1.25,17,'#8f8a80']];
function reparto(kg){var o=[];DISCOS.forEach(function(d){while(kg>=d[0]-.001){o.push(d);kg-=d[0];}});return {l:o,sobra:Math.round(kg*100)/100};}
function discos(kg,barra){
  var b=barra?Math.max(0,(kg-20)/2):kg,r=reparto(b);if(!r.l.length)return '';var x=barra?64:34,h='';
  r.l.slice(0,8).forEach(function(d){h+='<g><rect x="'+x+'" y="'+(50-d[1])+'" width="13" height="'+d[1]*2+'" rx="2.5" fill="'+d[2]+'" stroke="#0c0c0c" stroke-width="1"/><text x="'+(x+6.5)+'" y="54" class="di-t" transform="rotate(-90 '+(x+6.5)+' 50)"'+(d[0]===5?' fill="#0c0c0c"':'')+'>'+K.fmtN(d[0])+'</text></g>';x+=15;});
  return '<svg class="discos" viewBox="0 0 '+Math.max(120,x+34)+' 100" role="img" aria-label="'+(barra?'A cada lado: ':'Discos: ')+r.l.map(function(d){return K.fmtN(d[0]);}).join(' + ')+' kg">'+(barra?'<rect x="0" y="46" width="62" height="8" fill="#8f8a80"/><rect x="58" y="38" width="7" height="24" rx="2" fill="#6E6A63"/><rect x="'+x+'" y="45" width="26" height="10" fill="#8f8a80"/>':'<path d="M0 50h34" stroke="#8f8a80" stroke-width="5" stroke-dasharray="7 3"/><path d="M'+x+' 50h26" stroke="#8f8a80" stroke-width="5" stroke-dasharray="7 3"/>')+h+'</svg><p class="small muted num">'+(barra?'Barra de 20 kg y a cada lado: ':'En el cinturón: ')+r.l.map(function(d){return K.fmtN(d[0]);}).join(' + ')+(r.sobra?' (faltan '+K.fmtN(r.sobra)+' kg)':'')+'</p>';
}
function tag(t){return t?'<span class="tg3 '+t[0]+'">'+esc(t[1])+'</span>':'';}
function bloques(plan){ /* las semanas del programa en una línea, por bloques */
  var p=M.prog(plan.id),h='',s=1;p.bl.forEach(function(b,i){h+='<span class="bl3" style="flex:'+b[1]+'">';for(var k=0;k<b[1];k++,s++)h+='<i class="'+(s<plan.sem?'ok':s===plan.sem?'ya':'')+'"'+(s===plan.sem?' style="--p:'+(plan.ses/M.letras(plan).length)+'"':'')+'></i>';h+='</span>';});return '<div class="linea3" role="img" aria-label="Semana '+plan.sem+' de '+p.sem+'">'+h+'</div>';
}

/* ===== Hoy ===== */
function filaSes(it,i,larga){
  var k=it.k||{},ab=ui.abre[i],ver=larga&&(k.rol==='p'&&!k.sec||ab)||ab;
  return '<div class="it3'+(k.rol==='p'?' ppal':'')+(k.sec?' sec':'')+'"><button data-e3="porque" data-i="'+i+'" aria-expanded="'+!!ver+'">'+V.th(it.slug)+'<span class="grow"><b class="num">'+esc(k.o||K.itemTarget(it))+'</b><span class="small muted">'+esc(M.nom(it))+'</span></span>'+masDatos(it)+tag(k.tag)+'</button>'+(ver&&k.pq?'<p class="small">'+esc(k.pq)+(ab?' <button class="lnk" data-ex="'+esc(it.slug)+'">Ver ficha</button>'+(it.b?'':' · <button class="lnk" data-e3="no" data-v="'+esc(it.slug)+'">Hoy no lo quiero</button>'):'')+'</p>':'')+'</div>';
}
/* En pantallas anchas cabe lo que en el móvil está a un toque: la última vez y el descanso */
function masDatos(it){
  if(!raiz.KPPantalla.es('dos'))return '';var k=it.k||{},u=k.u&&k.u.d,r=it.prest!=null?it.prest:it.rest;
  return '<span class="it3-m num">'+(u?'<span><small>Última vez</small>'+esc(u)+'</span>':'')+(r>0&&it.b!=='emom'?'<span><small>Descanso</small>'+K.clock(r)+'</span>':'')+'</span>';
}
function listaSes(items,larga){
  var h='',i=0;while(i<items.length){var it=items[i];if(it.ss&&items[i+1]&&items[i+1].ss===it.ss){h+='<div class="pareja"><span class="tag">Por parejas, sin descanso entre medias</span>'+filaSes(it,i,larga)+filaSes(items[i+1],i+1,larga)+'</div>';i+=2;}else{h+=filaSes(it,i,larga);i++;}}
  return '<div class="lis3">'+h+'</div>';
}
function mandos(a,s){
  var ene=a.ene||2,min=a.min||M.perfil().min||s.min,op=[20,30,45,60,75].filter(function(x){return Math.abs(x-min)>1;}).concat([min]).sort(function(x,y){return x-y;}),dol=Object.keys(a.dolor||{}).filter(function(z){return a.dolor[z];});
  return '<div class="mandos3"><div class="seg3" role="group" aria-label="Cómo vienes hoy">'+[[1,'Flojo'],[2,'Normal'],[3,'A tope']].map(function(x){return '<button data-e3="ene" data-v="'+x[0]+'" aria-pressed="'+(ene===x[0])+'">'+x[1]+'</button>';}).join('')+'</div><label class="sel3">'+ICO.reloj+'<select data-e3s="min" aria-label="Minutos que tienes">'+op.map(function(x){return '<option value="'+x+'"'+(x===min?' selected':'')+'>'+x+' min</option>';}).join('')+'</select></label><button class="bot3'+(dol.length?' on':'')+'" data-e3="molestias">'+ICO.cruz+(dol.length?dol.map(function(z){return M.ZON[z].replace(/^(el|la) /,'');}).join(', '):'Molestias')+'</button></div>';
}
var ICO={reloj:'<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg>',cruz:'<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg>',voz:'<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M4 5h16v11H10l-5 4v-4H4z"/></svg>',env:'<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M4 12l16-8-5 16-3-7z"/></svg>'};
function barraCharla(){
  return '<div class="hab3"><button class="grow" data-e3="charla">'+ICO.voz+'<span>Habla con tu entrenador</span></button><div class="chips">'+['Tengo 20 minutos','Vengo cansado','Estoy sin material','¿Cuándo llegaré?'].map(function(x){return '<button class="chip mini" data-e3="di" data-v="'+x+'">'+x+'</button>';}).join('')+'</div></div>';
}
/* Tarjeta principal de Hoy cuando hay plan. Devuelve '' si no hay nada del entrenador que enseñar */
function hoy(){
  var plan=M.planActivo(),fin=M.ent().fin;if(!plan)return fin?finCard(fin):invita();
  var p=M.prog(plan.id),inf=M.info(plan),t=M.toca(plan),a=M.ajustes(),c=col(p),h='',ades=a.ya===1;
  var cab='<div class="row"><span class="label grow">Semana '+plan.sem+' de '+p.sem+(inf.nb>1?' · bloque '+(inf.b+1):'')+(inf.des?' · descarga':'')+'</span>';
  if(t.hecha&&!ades){
    var w=S().workouts.filter(function(x){return x.ent&&K.dateKey(x.startedAt)===K.dateKey(Date.now());})[0],r=w&&w.ent.r||[],cie=w&&w.ent.id===plan.id&&w.ent.sem<plan.sem,rv=cie&&M.ent()['rev:'+plan.ini+':'+w.ent.sem];
    h+='<section class="ses3" style="--mo:'+c+'" aria-label="Entreno de hoy">'+(cie?'<div class="row"><span class="label grow">Semana '+w.ent.sem+' de '+p.sem+', cerrada</span>':cab)+'</div><p class="hero-kicker">Hecho <span style="color:var(--ok)">✓</span></p>'+bloques(plan);
    if(r.length)h+='<div class="label">Lo que he decidido</div><ul class="dec3">'+r.slice(0,4).map(function(x){return decFila(x[0],x[1],x[2]);}).join('')+'</ul>';
    if(rv)h+='<p class="small av3">'+esc(rv.x)+'</p>';
    h+=proxima(plan,t)+'</section>';
  }else if(!t.hoy&&!ades&&!a.letra){
    h+='<section class="ses3" style="--mo:'+c+'" aria-label="Descanso">'+cab+'</div><p class="hero-kicker">Hoy, descanso</p><p class="small">'+(t.lleno?'Has hecho las '+plan.dias+' sesiones de esta semana. ':'')+'El músculo se construye ahora: duerme y come. Si te apetece moverte, diez minutos de movilidad suman.</p>'+bloques(plan)+proxima(plan,t)+'<div class="row wrap"><button class="btn sm primary" data-e3="movil10">Movilidad, 10 min</button><button class="btn sm" data-e3="adelanta">Adelantar la sesión a hoy</button></div></section>';
  }else{
    var s;try{s=M.deHoy();}catch(e){return invita();}ui.ses=s;
    var gr=raiz.KPPantalla.es('dos'),pf=s.items.filter(function(x){return x.k&&x.k.rol==='p';})[0]||s.items[0];if(pf&&!V.hayFig(pf.slug))pf=null;
    h+='<section class="ses3'+(gr?' ancha':pf?' conf':'')+'" style="--mo:'+c+'" aria-label="Entreno de hoy">'+(pf?'<button class="ses3-v" data-ex="'+esc(pf.slug)+'" aria-label="Ver '+esc(K.spoken(pf.slug))+'">'+V.figura(pf.slug,gr?1.15:1)+'</button>':'')+cab+'<span class="small num">~'+s.min+' min</span></div>'+(gr?'':'<div class="ses3-t">')+'<h2>'+esc(s.titulo)+'</h2><p class="pro3 small"><button class="lnk" data-ptab-go="plan">'+esc(p.n)+' ›</button>'+(gr?'<span class="muted"> · ':'<br><span class="muted">')+'sesión '+(plan.ses+1)+' de '+t.de+'</span>'+(t.de-plan.ses>1?' · <button class="lnk" data-e3="otra">cambiar</button>':'')+'</p>'+(gr?'':'</div>')+bloques(plan)+mandos(a,s);
    if(ui.sigue)h+='<p class="small av3">'+(ui.sigue===1?'La semana pasada quedó una sesión':'La semana pasada quedaron '+ui.sigue+' sesiones')+'. Seguimos donde estabas, sin compensar.</p>';
    if(s.av.length)h+='<div class="av3">'+s.av.map(function(x){return '<p class="small">'+esc(x)+'</p>';}).join('')+(['min','ene','dolor','eq','no'].some(function(k){return a[k];})?'<button class="lnk" data-e3="limpia">Dejarla como estaba</button>':'')+'</div>';
    h+=listaSes(s.items,true)+(s.cal.length?'<p class="small muted">Antes, calentamiento guiado de unos '+Math.max(2,Math.round(s.cal.reduce(function(q,x){return q+x[1]+6;},0)/60))+' minutos.</p>':'')+'<button class="btn primary big" data-e3="empieza">Empezar</button></section>';
  }
  return h+barraCharla();
}
function decFila(slug,kind,txt){var i={up:'▲',down:'▼',master:'★',test:'◎',pr:'★',same:'='}[kind]||'=';return '<li class="'+kind+'"><i aria-hidden="true">'+i+'</i><span><b>'+esc(K.spoken(slug))+'.</b> '+esc(txt)+'</span></li>';}
function enDias(n){return n===0?'Hoy':n===1?'Mañana':n<7?'El '+M.DS[(new Date().getDay()+n)%7]:'El '+fecha(Date.now()+n*DIA,1);}
function proxima(plan,t){
  var l=M.letras(plan),s;try{s=M.sesion(plan,t.letra,plan.sem,{pos:t.pos});}catch(e){return '';}
  var q=s.items.filter(function(x){return x.k.rol==='p';})[0]||s.items[0];if(!q)return '';
  return '<div class="prox3">'+V.th(q.slug)+'<span class="grow"><span class="label">'+enDias(t.en==null?1:t.en)+'</span><b>'+esc(s.titulo)+'</b><span class="small muted num">'+esc(K.spoken(q.slug))+': '+esc(q.k.o)+' · ~'+s.min+' min</span></span></div>';
}
function invita(){
  var nue=!S().workouts.length;
  return '<section class="ses3 inv3 conf" aria-label="Tu entrenador"><div class="ses3-v" aria-hidden="true">'+raiz.KPFigura.html('mu:',1)+'</div><div class="row"><span class="label grow">'+(nue?'Primer paso':'Para ti')+'</span></div><div class="ses3-t"><h2>Tu entrenador te está esperando</h2></div><p>Dime qué quieres conseguir. Miro tus marcas, elijo el programa y calculo cada serie, repetición y kilo de aquí al final. Después de cada entreno decido si subes, repites o bajas.</p><div class="mod3">'+E.MODOS.map(function(m){return '<i style="--mo:'+m.c+'">'+esc(m.n)+'</i>';}).join('')+'</div><button class="btn primary big" data-e3="entrevista">Empezar · 2 minutos</button>'+(nue&&!S().state.onboarded?'<button class="btn sm ghost" data-act="lt-skip" style="align-self:flex-start;color:var(--muted)">Prefiero ir por libre</button>':'')+'</section>';
}
/* Una sola línea, para quien ya tiene un programa clásico en marcha */
function invitaMini(){return '<button class="exrow inv3m" data-e3="entrevista"><span class="grow"><span class="t">Ficha a tu entrenador</span><br><span class="small muted">Un programa con números calculados para ti y que se ajusta cada día</span></span><span aria-hidden="true">›</span></button>';}

/* ===== Molestias ===== */
function molestias(){
  var a=M.ajustes(),d=a.dolor||{};
  K.modal('<div class="sh"><h3 class="grow">¿Te molesta algo?</h3><button class="btn sm ghost" data-close="1">Listo</button></div><div class="sb"><p class="small muted">Cambio la sesión de hoy. Si es dolor fuerte, te despierta o dura más de dos semanas, que lo vea un fisio.</p>'+Object.keys(M.ZON).map(function(z){var v=d[z]||0;return '<div class="row"><b class="grow">'+M.Cap(M.ZON[z].replace(/^(el|la) /,''))+'</b><div class="seg3 sem3" role="group" aria-label="'+M.ZON[z]+'">'+[[0,'Bien'],[1,'Molesta'],[2,'Duele']].map(function(x){return '<button class="s'+x[0]+'" data-e3="dolor" data-z="'+z+'" data-v="'+x[0]+'" aria-pressed="'+(v===x[0])+'">'+x[1]+'</button>';}).join('')+'</div></div>';}).join('')+'</div>',{label:'Molestias'});
}

/* ===== Empezar la sesión ===== */
function empieza(){
  if(S().open){K.toast('Termina primero el entreno en curso.');K.openSession();return;}
  var plan=M.planActivo(),s=M.deHoy();if(!s||!s.items.length)return;var a=M.ajustes();
  K.abre({name:s.titulo,items:JSON.parse(JSON.stringify(s.items)),cal:s.cal,fallos:{},ent:{id:plan.id,letra:s.letra,lv:s.lv,rm:s.rm,rk:s.rk,slv:s.slv,srm:s.srm,test:s.test,ene:a.ene||2}},s.titulo);
}
/* Sesión suelta de un programa, sin entrar en él (movilidad en día de descanso, probar una sesión) */
function suelta(id,letra){
  if(S().open){K.toast('Termina primero el entreno en curso.');K.openSession();return;}
  var q=M.nuevo(id,3),l=letra||M.letras(q).charAt(new Date().getDay()%M.letras(q).length),s=M.sesion(q,l,1,{});if(!s.items.length)return;K.abre({name:s.titulo,items:JSON.parse(JSON.stringify(s.items)),cal:/^mov/.test(id)?[]:s.cal,fallos:{},suelta:id},s.titulo);
}

/* ===== Entrevista ===== */
var SUE=[['Mi primera dominada','res-primera'],['Mi primer muscle-up','est-mu'],['30 dominadas','res-15-30'],['El pino libre','equ-pino'],['Front lever','est-fl'],['La plancha','est-pl'],['Bandera humana','est-ban'],['Dominada con +50 %','str-dom-fon'],['Pistol squat','base-pierna'],['100 flexiones','res-flex-40-100'],['L-sit y V-sit','est-lsit'],['Flexión en pino','equ-hspu'],['Dominada a una mano','est-oap'],['Giro 360 en la barra','fre-360'],['Back lever','est-bl'],['Flexión a una mano','est-flex1'],['50 fondos','res-fondos-20-50'],['Dragon flag','est-dragon'],['Subir al pino en press','equ-press'],['Competir en streetlifting','str-all4'],['Competir en resistencia','res-rutina'],['Anillas','est-anillas']];
var PASOS=['meta','tiempo','material','tu','marcas','molestias','plan'],FIGM={base:X.SEN,resis:X.DOM,lastre:'fondos-en-paralelas-con-lastre-10kg-a-20kg',estat:'front-lever-completo-full-front-lever',equil:X.PIN,free:'360-muscle-up'};
function entrevista(meta,dom){
  var pf=M.perfil(),st=S().state;
  I={i:0,modo:null,meta:null,vista:'mo',dias:(pf.dias||[]).slice(),min:pf.min||45,eq:(st.equip&&st.equip.length?st.equip:['Suelo','Barra']).slice(),sexo:pf.sexo||(st.aj.cuerpo==='f'?'m':st.aj.cuerpo==='m'?'h':null),kg:(st.body||[]).length||pf.kg?M.peso():null,mar:{},car:{},vr:{},dolor:Object.assign({},pf.dolor||{}),sec:null,el:null};
  if(!I.dias.length)I.dias=[1,3,5];if(dom!=null)I.mar[X.DOM]=dom;if(meta){I.meta=meta;I.i=pf.dias?4:1;}
  pinta();
}
function paso(){return PASOS[I.i];}
function cabEnt(t,x){return '<div class="en-top"><button class="btn sm ghost" data-e3="en-atras" aria-label="Volver">←</button><div class="en-av" aria-hidden="true">'+PASOS.map(function(_,i){return '<i class="'+(i<=I.i?'ok':'')+'"></i>';}).join('')+'</div><button class="btn sm ghost" data-e3="en-sal">Salir</button></div><div class="en-c" id="en-c"><h1>'+t+'</h1>'+(x?'<p class="muted">'+x+'</p>':'');}
function sigue(txt,off){return '</div><div class="en-pie"><button class="btn primary big" data-e3="en-sigue"'+(off?' disabled':'')+'>'+(txt||'Seguir')+'</button></div>';}
function pinta(mant){
  if(!I)return;var p=paso(),h='',sc=$('en-c'),y=mant&&sc?sc.scrollTop:0;
  if(p==='meta'){
    h=cabEnt('¿Qué quieres conseguir?');
    h+='<div class="seg3 ancho" role="group" aria-label="Cómo eliges"><button data-e3="en-vista" data-v="mo" aria-pressed="'+(I.vista==='mo')+'">Una modalidad</button><button data-e3="en-vista" data-v="su" aria-pressed="'+(I.vista==='su')+'">Algo concreto</button></div>';
    if(I.vista==='mo')h+='<div class="en-mo">'+E.MODOS.map(function(m){return '<button style="--mo:'+m.c+'" data-e3="en-mo" data-v="'+m.id+'" aria-pressed="'+(I.modo===m.id)+'">'+V.th(FIGM[m.id],'g')+'<span><b>'+esc(m.n)+'</b><span class="small">'+esc(m.l)+'</span></span></button>';}).join('')+'</div>';
    else h+='<div class="en-su">'+SUE.map(function(x){var q=M.prog(x[1]);return '<button style="--mo:'+col(q)+'" data-e3="en-meta" data-v="'+x[1]+'" aria-pressed="'+(I.meta===x[1])+'">'+V.th(q.foco)+'<b>'+esc(x[0])+'</b></button>';}).join('')+'</div>';
    h+=sigue('Seguir',!I.modo&&!I.meta);
  }
  else if(p==='tiempo'){
    h=cabEnt('¿Cuánto tiempo tienes de verdad?','Prefiero tres días cumplidos a cinco soñados.');
    h+='<div class="label">Qué días puedes entrenar</div><div class="en-dias">'+[1,2,3,4,5,6,0].map(function(d){return '<button data-e3="en-dia" data-v="'+d+'" aria-pressed="'+(I.dias.indexOf(d)>=0)+'" aria-label="'+M.DS[d]+'">'+['D','L','M','X','J','V','S'][d]+'</button>';}).join('')+'</div><p class="small muted">'+(I.dias.length<2?'Con dos días ya se progresa: elige otro.':K.plural(I.dias.length,'día','días')+' a la semana.')+'</p>';
    h+='<div class="label">Cuánto dura cada sesión</div><div class="en-min">'+[20,30,45,60,75,90].map(function(x){return '<button data-e3="en-min" data-v="'+x+'" aria-pressed="'+(I.min===x)+'"><b>'+x+'</b><span class="small">min</span></button>';}).join('')+'</div>'+sigue('Seguir',I.dias.length<2);
  }
  else if(p==='material'){
    var fi={Suelo:X.FLE,Barra:X.DOM,Paralelas:X.FON,Anillas:'muscle-up-en-anillas',Banco:'fondos-en-banco-silla','Barra olímpica':X.SQB,Kettlebell:'kb-swing-ruso','Rueda abdominal':'rueda-abdominal-desde-rodillas-completa',Cuerda:'trepa-de-cuerda-con-piernas-agarre-y-biceps'};
    h=cabEnt('¿Con qué cuentas?','El parque también vale. Si un día no tienes nada, me lo dices y cambio la sesión.');
    h+='<div class="en-su">'+K.EQUIP.map(function(q){return '<button data-e3="en-eq" data-v="'+esc(q)+'" aria-pressed="'+(I.eq.indexOf(q)>=0)+'"'+(q==='Suelo'?' disabled':'')+'>'+(fi[q]&&K.EXMAP[fi[q]]?V.th(fi[q]):'')+'<b>'+esc(q==='Barra'?'Barra de dominadas':q==='Barra olímpica'?'Barra y discos':q==='Cuerda'?'Cuerda de trepa':q)+'</b></button>';}).join('')+'</div>'+sigue();
  }
  else if(p==='tu'){
    h=cabEnt('Dos datos tuyos','El peso entra en la cuenta: tu cuerpo también es carga. El resto sirve para comparar tus marcas.');
    h+='<div class="label">Tu peso</div>'+paso2('kg',I.kg||75,1,'kg')+'<div class="label">Tu altura</div>'+paso2('cm',lee('cm'),1,'cm')+'<div class="label">Para las tablas de referencia</div><div class="seg3 ancho" role="group"><button data-e3="en-sexo" data-v="h" aria-pressed="'+(I.sexo==='h')+'">Hombre</button><button data-e3="en-sexo" data-v="m" aria-pressed="'+(I.sexo==='m')+'">Mujer</button></div>'+sigue('Seguir',!I.sexo);
  }
  else if(p==='marcas'){
    var q=quePregunto();h=cabEnt('Tus marcas de hoy','Una sola serie, con buena técnica. A ojo vale: el primer día lo mido yo.');
    h+='<div class="en-mar">'+q.map(function(s){var se=K.exMeasure(s)==='seconds';if(I.mar[s]==null)I.mar[s]=M.vale(s);return '<div class="en-m">'+V.th(s)+'<span class="grow en-mn"><b>'+esc(K.spoken(s))+'</b>'+(V.camDe(s)&&navigator.mediaDevices?'<button data-e3="en-cam" data-v="'+esc(s)+'">Con la cámara</button>':'')+'</span>'+paso2('m:'+s,I.mar[s],se?5:1,se?'s':'reps')+'</div>';}).join('');
    cargas().forEach(function(s){var f=M.fuerza(s),d=I.car[s]||(I.car[s]={kg:f&&f.kg>0?Math.round(f.kg/1.25/1.1)*1.25:0,r:3});h+='<div class="en-m car">'+V.th(s)+'<span class="grow"><b>'+esc(K.spoken(s))+(s===X.SQB?'':', con lastre')+'</b><span class="small muted">'+(s===X.SQB?'Peso total en la barra':'Kilos añadidos')+' y repeticiones. Si no lo has hecho, deja 0.</span></span><div class="row">'+paso2('k:'+s,d.kg,2.5,'kg')+paso2('r:'+s,d.r,1,'reps')+'</div></div>';});
    escs().forEach(function(l){var L=E.LAD[l],v=I.vr[l];if(!v){var j=-1;L.forEach(function(s,i){if(M.vale(s)>=3)j=i;});v=I.vr[l]={i:j,s:j>=0?M.vale(L[j]):0};}h+='<div class="en-m car"><b>¿Hasta dónde llegas en '+esc({fl:'front lever',pl:'plancha',bl:'back lever',ban:'bandera',ls:'L-sit'}[l]||l)+'?</b><div class="en-vr"><button data-e3="en-vr" data-l="'+l+'" data-v="-1" aria-pressed="'+(v.i<0)+'"><b>Aún nada</b></button>'+L.map(function(s,i){return '<button data-e3="en-vr" data-l="'+l+'" data-v="'+i+'" aria-pressed="'+(v.i===i)+'">'+V.th(s)+'<b>'+esc(corto(s))+'</b></button>';}).join('')+'</div>'+(v.i>=0?paso2('v:'+l,v.s||5,1,'segundos'):'')+'</div>';});
    h+='</div>'+sigue('Calcular mi plan');
  }
  else if(p==='molestias'){
    h=cabEnt('¿Algo que cuidar?','Lo tengo en cuenta en todas las sesiones, hasta que me digas lo contrario.');
    h+='<div class="stack">'+Object.keys(M.ZON).map(function(z){var v=I.dolor[z]||0;return '<div class="row"><b class="grow">'+M.Cap(M.ZON[z].replace(/^(el|la) /,''))+'</b><div class="seg3 sem3" role="group">'+[[0,'Bien'],[1,'Molesta'],[2,'Duele']].map(function(x){return '<button class="s'+x[0]+'" data-e3="en-dolor" data-z="'+z+'" data-v="'+x[0]+'" aria-pressed="'+(v===x[0])+'">'+x[1]+'</button>';}).join('')+'</div></div>';}).join('')+'</div><p class="small muted">No sustituyo a un médico ni a un fisio. Si algo duele de verdad, primero ellos.</p>'+sigue('Ver mi plan');
  }
  else h=propuesta();
  var gr=raiz.KPPantalla.es('dos')&&raiz.KPPantalla.es('ap'),fa=document.querySelector('.en-iz svg.fx'),fn;pleno(gr?libreta()+'<div class="en-de">'+h+'</div>':h,'Entrevista');if(gr){document.querySelector('.pleno').classList.add('par');fn=document.querySelector('.en-iz svg.fx');if(fa&&fn&&fa.getAttribute('data-fx')===fn.getAttribute('data-fx'))fn.replaceWith(fa);} /* la figura sigue su movimiento, sin saltos */if(y&&$('en-c'))$('en-c').scrollTop=y;
}
/* En pantallas anchas, a la izquierda se va llenando tu ficha con lo que contestas */
function libreta(){
  var p=I.meta||paso()==='plan'?M.prog(paso()==='plan'?I.prop||I.meta:I.meta):null,c=p?col(p):I.modo?M.modo(I.modo).c:'#EB4332',f=p?p.foco:I.modo?FIGM[I.modo]:X.DOM,l=[],i=I.i,dl;
  if(I.modo||I.meta)l.push(['Quieres',I.meta?M.prog(I.meta).n:M.modo(I.modo).n]);
  if(i>=1)l.push(['Entrenas',I.dias.length?M.lista(I.dias.slice().sort(function(a,b){return (a||7)-(b||7);}).map(function(d){return M.DS[d];}))+', '+I.min+' minutos':'Elige tus días']);
  if(i>=2)l.push(['Tienes',M.Cap(M.lista(I.eq.map(function(x){return x.toLowerCase();})))]);
  if(i>=3)l.push(['Pesas',K.fmtN(I.kg||75)+' kg']);
  if(i>=4)l.push(['Haces',Object.keys(I.mar).filter(function(s){return I.mar[s]>0;}).slice(0,4).map(function(s){return I.mar[s]+(K.exMeasure(s)==='seconds'?' s de ':' ')+M.minus(K.spoken(s));}).join(', ')||'Lo medimos el primer día']);
  if(i>=5){dl=Object.keys(I.dolor).filter(function(z){return I.dolor[z];});l.push(['Cuidamos',dl.length?M.Cap(M.lista(dl.map(function(z){return M.ZON[z];}))):'Nada, estás entero']);}
  return '<aside class="en-iz" style="--mo:'+c+'" aria-label="Tu ficha">'+V.figura(f,1.05)+'<dl>'+l.map(function(x){return '<div><dt>'+x[0]+'</dt><dd>'+esc(x[1])+'</dd></div>';}).join('')+'</dl></aside>';
}
/* −  número  + , con pulsación mantenida */
function paso2(k,v,d,u){return '<div class="st3"><button data-st="'+esc(k)+'" data-d="'+(-d)+'" aria-label="Menos">−</button><label><input inputmode="decimal" data-stv="'+esc(k)+'" value="'+K.fmtN(v||0)+'" aria-label="'+esc(u)+'"><span class="small muted">'+u+'</span></label><button data-st="'+esc(k)+'" data-d="'+d+'" aria-label="Más">+</button></div>';}
function lee(k){if(k==='kg')return I.kg||75;if(k==='cm')return I.cm||S().state.aj.alt||(I.sexo==='m'?165:176);var q=k.split(':'),s=q.slice(1).join(':');return q[0]==='m'?I.mar[s]||0:q[0]==='k'?I.car[s].kg:q[0]==='r'?I.car[s].r:I.vr[s].s;}
function escribe(k,v){v=Math.max(0,v);if(k==='kg'){I.kg=Math.min(250,Math.max(30,v));return I.kg;}if(k==='cm'){I.cm=Math.round(Math.min(230,Math.max(120,v)));return I.cm;}var q=k.split(':'),s=q.slice(1).join(':');if(q[0]==='m')return I.mar[s]=Math.min(999,Math.round(v));if(q[0]==='k')return I.car[s].kg=Math.min(400,v);if(q[0]==='r')return I.car[s].r=Math.max(1,Math.min(30,Math.round(v)));return I.vr[s].s=Math.max(1,Math.min(120,Math.round(v)));}
function corto(s){return K.spoken(s).replace(/ en suelo.*| en paralelas.*| completa?$| completo$/,'').replace(/^Mantenimiento de /,'').replace('Single-Leg / Straddle','Straddle');}
/* Se preguntan los básicos y lo que pidan los programas del camino elegido */
function camino(){return I.meta?M.ruta(I.meta):E.PROGS.filter(function(p){return p.mo===I.modo;}).map(function(p){return p.id;});}
function quePregunto(){
  var b={base:[X.DOM,X.FON,X.FLE,X.REM,X.SEN],resis:[X.DOM,X.FON,X.FLE,X.REM,X.COL,X.SEN],lastre:[X.DOM,X.FON,X.MUE,X.SEN],estat:[X.DOM,X.FON,X.FLE,X.HOL,X.MUE],equil:[X.PPA,X.PIN,X.HPI,X.PIK,X.FLE,X.DOM],free:[X.DOM,X.FON,X.MUE,X.EPC,X.HOL]},l=b[I.meta?M.prog(I.meta).mo:I.modo].slice();
  if(I.meta)camino().forEach(function(id){M.prog(id).entra.concat(M.prog(id).sale).forEach(function(q){if(/^(kg|var|rut|meet|combo)$/.test(q[0])||l.indexOf(q[0])>=0||!K.EXMAP[q[0]])return;l.push(q[0]);});});
  var eq=I.eq;return l.filter(function(s){return eq.indexOf(K.EXMAP[s].equipment||'Suelo')>=0||s===X.DOM;}).slice(0,8);
}
function cargas(){var mo=I.meta?M.prog(I.meta).mo:I.modo;if(mo!=='lastre'||(I.mar[X.DOM]||0)<6)return [];return [X.DOM,X.FON].concat(I.eq.indexOf('Barra olímpica')>=0?[X.SQB]:[]);}
function escs(){var l=[];camino().forEach(function(id){M.prog(id).entra.concat(M.prog(id).sale).forEach(function(q){if(q[0]==='var'&&l.indexOf(q[1])<0)l.push(q[1]);});});return (I.mar[X.DOM]||0)<5&&(I.mar[X.FLE]||0)<12?[]:l.slice(0,I.meta?2:3);}
/* Guarda lo contado: marcas como prueba de nivel, material, peso, días y molestias */
function guarda(){
  var st=S().state,ah=Date.now(),pf=Object.assign({},M.perfil()),sets=[],items=[];pf.sexo=I.sexo||'h';pf.kg=I.kg||75;pf.dias=I.dias.slice().sort();pf.min=I.min;pf.dolor=I.dolor;pf.real=Object.assign({},pf.real||{});
  if(I.wid)K.borraNivel(I.wid);
  function mete(s,v,kg){var k=items.length,o={ix:k,slug:s,n:1,load:kg||0,at:ah,feel:'x'};if(K.exMeasure(s)==='seconds')o.seconds=v;else o.reps=v;items.push({slug:s,sets:1,rest:0});sets.push(o);}
  Object.keys(I.mar).forEach(function(s){var v=I.mar[s],a=M.vale(s);if(v===a&&!I.wid)return;if(v<a)pf.real[s]=ah-1;if(v>0)mete(s,v);});
  Object.keys(I.car).forEach(function(s){var d=I.car[s];if(d.kg>0&&d.r>0)mete(s,d.r,d.kg);});
  Object.keys(I.vr).forEach(function(l){var d=I.vr[l];if(d.i>=0&&d.s>0&&d.s!==M.vale(E.LAD[l][d.i]))mete(E.LAD[l][d.i],d.s);});
  M.ent().perfil=pf;st.equip=I.eq.slice();st.onboarded=true;st.aj.cuerpo=pf.sexo==='m'?'f':'m';st.aj.alt=lee('cm');var b=(st.body||[]),u=b.length?b.reduce(function(x,y){return y.t>x.t?y:x;}):null;if(I.kg&&(!u||Math.abs(u.kg-I.kg)>=.5)){st.body=b;st.body.push({t:ah,kg:I.kg});}
  if(sets.length){I.wid=K.uid('');K.guardaNivel({id:I.wid,templateId:null,name:'Marcas de la entrevista',startedAt:ah,endedAt:ah,date:K.dateKey(ah),effort:null,notes:'',items:items,sets:sets,test:true,level:true});}else I.wid=null;
  K.saveState();
}
function propuesta(){
  var r=I.meta?M.recomienda(null,I.meta):M.recomienda(I.modo),id=I.el||r.id,p=M.prog(id),plan=M.nuevo(id,I.dias.length),sim=M.simula(plan),c=M.curva(plan,sim),t=Date.now(),h,ac=0;
  I.prop=id;I.ruta=r.ruta;var pr=sim.filter(function(x){return !x.test&&!x.des;}),a=pr[0],z=pr.filter(function(x){return x.letra===a.letra;}).pop()||a,f=function(x){return x.items.filter(function(y){return y.k.rol==='p'&&!y.k.sec;})[0]||x.items[0];};
  h='<div class="mo3" style="--mo:'+col(p)+'">'+cabEnt('Este es tu plan');
  h+='<div class="pr3" style="--mo:'+col(p)+'">'+V.figura(p.foco,2)+'<div class="label">'+esc(M.modo(p.mo).n)+' · '+p.sem+' semanas · '+plan.dias+' días</div><h2>'+esc(p.n)+'</h2><p>'+esc(p.l)+'</p></div>';
  h+='<div class="card flat"><div class="label">Por qué este</div>'+(I.el&&I.el!==r.id?'<p class="small">Lo has elegido tú. '+esc(p.para)+'</p>':r.por.map(function(x){return '<p class="small">'+esc(x)+'</p>';}).join('')+'<p class="small muted">'+esc(p.para)+'</p>')+M.requisitos(id).map(reqFila).join('')+'</div>';
  if(a&&z){var fa=f(a),fz=f(z);h+='<div class="card flat"><div class="label">La sobrecarga, ya calculada</div><div class="deA3"><span><span class="small muted">Semana '+a.sem+'</span><b class="num">'+esc(fa.k.o)+'</b></span><i aria-hidden="true">→</i><span><span class="small muted">Semana '+z.sem+'</span><b class="num">'+esc(fz.k.o)+'</b></span></div><p class="small muted">'+esc(K.spoken(fa.slug))+(fz.slug!==fa.slug?' → '+esc(K.spoken(fz.slug)):'')+', si cumples. Si no, lo ajusto yo.</p>'+escalera(c)+'</div>';}
  if(r.ruta.length>1&&!I.el){h+='<div class="card flat"><div class="label">El camino hasta «'+esc(M.prog(I.meta||id).n)+'»</div><ol class="ruta3">'+r.ruta.map(function(x){var q=M.prog(x),s=x===id?Math.max(p.sem,M.semanas(x)):M.semanas(x);ac+=s;return '<li style="--mo:'+col(q)+'"><b>'+esc(q.n)+'</b><span class="small muted num">'+s+' semanas · hacia '+esc(fecha(t+ac*7*DIA).replace(/^\d+ de /,''))+'</span></li>';}).join('')+'</ol><p class="small muted">Es una estimación: se corrige con cada test.</p></div>';}
  var otros=E.PROGS.filter(function(q){return q.mo===p.mo&&q.id!==id&&M.estado(q.id).e==='listo';}).slice(0,3);if(I.el&&I.el!==r.id)otros=[M.prog(r.id)].concat(otros.filter(function(q){return q.id!==r.id;})).slice(0,3);
  if(otros.length&&(!I.meta||I.el))h+='<div class="label">También puedes empezar por</div><div class="stack" style="gap:6px">'+otros.map(function(q){return '<button class="exrow" data-e3="en-el" data-v="'+q.id+'">'+V.th(q.foco)+'<span class="grow"><span class="t">'+esc(q.n)+'</span><br><span class="small muted">'+esc(q.l)+'</span></span></button>';}).join('')+'</div>';
  var sc=M.secundarios(id);if(sc.length)h+='<div class="label">¿Le sumamos un segundo objetivo?</div><p class="small muted">Dos piezas suyas en cada sesión, sin robarle sitio a lo principal.</p><div class="chips"><button class="chip" data-e3="en-sec" data-v="" aria-pressed="'+!I.sec+'">Solo uno</button>'+sc.map(function(x){return '<button class="chip" data-e3="en-sec" data-v="'+x+'" aria-pressed="'+(I.sec===x)+'">'+esc(M.prog(x).n)+'</button>';}).join('')+'</div>';
  if(p.seg)h+='<p class="small av3">Este programa tiene sueltas y giros: barra que conozcas, colchoneta o arena debajo y nunca a solas.</p>';
  return h+sigue('Empezar este plan')+'</div>';
}
function reqFila(q){return '<div class="req3 '+(q.ok?'ok':'')+'"><i>'+(q.ok?'✓':'')+'</i><span class="grow small">'+esc(q.s)+'</span><b class="small num">'+(q.q[0]==='kg'||q.q[0]==='rut'||q.q[0]==='meet'||q.q[0]==='combo'?(q.ok?'Hecho':q.q[0]==='kg'&&q.v?q.v+' %':'—'):q.sd?'Se mide':q.v+(q.u||''))+'</b></div>';}
/* Activa un programa. Si había otro del entrenador, se guarda en el historial sin terminar */
function activa(id,o){
  o=o||{};var e=M.ent(),v=e.plan;if(v)e['hist:'+v.id+':'+v.ini]={id:v.id,ini:v.ini,fin:Date.now(),n:v.n,ok:0,dejado:1};
  var n=o.dias||(M.perfil().dias||[]).length||3;e.plan=M.nuevo(id,n);if(o.sec)e.plan.sec={id:o.sec,it:{},lv:{},rm:{},n:0,dias:M.ajustaDias(M.prog(o.sec),3)};if(o.ruta)e.ruta={l:o.ruta,t:Date.now()};delete e.fin;delete e.hoy;K.saveState();
}
function enSigue(){
  var p=paso();if(p==='marcas'||p==='molestias')guarda();
  if(p==='plan'){activa(I.prop,{dias:I.dias.length,sec:I.sec,ruta:I.meta&&I.ruta.length>1?I.ruta:null});var q=M.prog(I.prop);I=null;K.closeModal();location.hash='#hoy';S().ui.tab='hoy';K.render();$('main').scrollTop=0;K.unlockAudio();K.fanfarria();K.vib([40,60,120]);K.say('Hecho. '+q.n+', '+q.sem+' semanas. Empezamos.');K.toast('Plan en marcha');return;}
  I.i++;I.el=null;pinta();
}
function atras(){ /* botón atrás del móvil dentro de la entrevista */
  if(!I||!document.querySelector('.pleno .en-top'))return false;if(I.i>0){I.i--;I.el=null;pinta();return true;}I=null;K.closeModal();return true;
}

/* ===== Charla ===== */
/* Lo primero que dice: qué toca hoy y por qué. Mientras no contestes, se pone al día solo */
function saluda(){
  if(ch.length>1||ch.length&&ch[0].y)return;var p=M.planActivo(),t='Cuéntame qué quieres conseguir y te preparo el camino.';
  if(p){t='Cuéntame. Puedo cambiar la sesión de hoy por tiempo, cansancio, molestias o material, mover tus días y decirte cuándo llegarás a tu marca.';
    try{var c=M.toca(p),s=c.hoy&&!c.hecha?M.deHoy():null,q=s&&(s.items.filter(function(x){return x.k&&x.k.rol==='p';})[0]||s.items[0]);
      if(q)t='Hoy toca «'+s.titulo+'», unos '+s.min+' minutos. Lo principal: '+M.minus(M.nom(q))+', '+q.k.o+'.'+(q.k.pq?' '+q.k.pq:'')+'\nSi algo ha cambiado, dímelo: tiempo, cansancio, molestias o material.';
      else if(c.hecha)t='Lo de hoy ya está hecho. Come, duerme y mañana hablamos.\nSi quieres mover un día o saber cuándo llegarás a tu marca, pregúntame.';}catch(e){}}
  ch=[{y:0,t:t}];
}
function chHTML(){return '<div class="sh"><h3 class="grow">Tu entrenador</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="ch3" id="ch3" aria-live="polite"></div><div class="ch-pie"><div class="chips" id="ch-s"></div><form class="row" id="ch-f"><input class="input grow" id="ch-t" maxlength="160" autocomplete="off" enterkeyhint="send" placeholder="Me molesta el codo y tengo 25 minutos" aria-label="Escribe a tu entrenador"><button class="btn primary" aria-label="Enviar">'+ICO.env+'</button></form></div>';}
function chListo(){chPinta();$('ch-f').onsubmit=function(e){e.preventDefault();var t=$('ch-t').value.trim();if(!t)return;$('ch-t').value='';responde(t);chPinta();};}
/* En el ordenador la charla vive en el panel de la derecha; en el resto, en una ventana */
function charlaEn(el){saluda();el.innerHTML=chHTML();chListo();}
function charlaPone(){saluda();if($('ch3')&&chN!==chK())chPinta();}
function charla(txt){
  saluda();if(txt)responde(txt);
  if(document.querySelector('#lado #ch3')&&!S().ui.session){chPinta();if(!txt)$('ch-t').focus();return;}
  K.modal(chHTML(),{label:'Habla con tu entrenador',cl:'v-charla'});chListo();
}
var chN='';
function chK(){return ch.length+'|'+(ch.length?ch[ch.length-1].t:'');}
function chPinta(){
  var c=$('ch3');if(!c)return;chN=chK();c.innerHTML=ch.slice(-24).map(function(m){return '<div class="bo3 '+(m.y?'yo':'')+'">'+(m.y?esc(m.t):m.t.split('\n').map(function(x){return '<p>'+esc(x)+'</p>';}).join(''))+(m.h||'')+'</div>';}).join('');c.scrollTop=c.scrollHeight;V.vivo(c);
  var u=ch[ch.length-1],l=u.s||(M.planActivo()?['Tengo 20 minutos','Me molesta el hombro','Vengo a tope','¿Cómo voy?','¿Por qué hoy esto?']:['Quiero mi primer muscle-up','Quiero ganar músculo','Quiero hacer el pino']);$('ch-s').innerHTML=l.map(function(x){return '<button class="chip mini" data-e3="ch-di" data-v="'+esc(x)+'">'+esc(x)+'</button>';}).join('');
}
function di(t,o){ch.push(Object.assign({y:0,t:t},o||{}));}
function mini(s){return '<div class="chs3">'+s.items.map(function(it){return '<div><span>'+esc(M.nom(it))+'</span><b class="num">'+esc(it.k.o)+'</b></div>';}).join('')+'<button class="btn sm primary" data-e3="empieza-ch">Empezar · ~'+s.min+' min</button></div>';}
var ZTXT=[['codo','codo'],['hombro','hombro'],['muneca','muneca'],['rodilla','rodilla'],['espalda','espalda'],['lumbar','espalda'],['rinones','espalda'],['cuello','espalda']];
function busca(t){ /* sueño o programa mencionado en la frase */
  var A=[[/primera dominada|una dominada|sacar (la |una )?dominada/,'res-primera'],[/muscle ?-?up/,'est-mu'],[/front/,'est-fl'],[/back ?lever/,'est-bl'],[/plancha|planche/,'est-pl'],[/bandera|flag human|human flag/,'est-ban'],[/dragon/,'est-dragon'],[/v-?sit|l-?sit/,'est-lsit'],[/una mano.*(dominada)|dominada.*una mano|oap/,'est-oap'],[/flexion.*una mano/,'est-flex1'],[/flexion.*pino|hspu/,'equ-hspu'],[/press.*pino|pino.*press/,'equ-press'],[/pino|handstand|vertical/,'equ-pino'],[/pistol|una pierna/,'base-pierna'],[/nordic/,'base-nordico'],[/360|giro/,'fre-360'],[/freestyle|combos?/,'fre-base'],[/30 dominadas|treinta dominadas/,'res-15-30'],[/(15|quince|20|veinte) dominadas/,'res-8-15'],[/100 flexiones|cien flexiones/,'res-flex-40-100'],[/50 fondos/,'res-fondos-20-50'],[/lastre|streetlifting|kilos|peso maximo/,'str-dom-fon'],[/anillas/,'est-anillas'],[/abdominal|core|six ?pack/,'base-core'],[/movilidad|flexibilidad|estirar/,'mov-diaria'],[/musculo|volumen|grande|fuerte|hipertrofia/,'base-musculo'],[/pancake|spagat/,'mov-pancake'],[/competi/,'res-rutina'],[/mas dominadas|muchas dominadas/,'res-8-15'],[/primer fondo/,'res-primer-fondo'],[/mas fondos/,'res-fondos-5-20'],[/mas flexiones/,'res-flex-10-40']];
  for(var i=0;i<A.length;i++)if(A[i][0].test(t))return A[i][1];return null;
}
function quienEs(t,items){ /* ejercicio de hoy que se menciona */
  var pal=t.split(/[^a-z0-9]+/).filter(function(x){return x.length>3&&!/^(quiero|hoy|cambia|cambiame|hacer|quita|quitame|pero|tengo|gusta|gustan|otra|otro|cosa|ejercicio|molesta|duele|puedo)$/.test(x);}).map(function(x){return x.replace(/(es|s)$/,'');}),mj=null,mp=0;
  items.forEach(function(it){var n=norm(K.exName(it.slug)),p=pal.filter(function(x){return n.indexOf(x)>=0;}).length;if(p>mp){mp=p;mj=it;}});return mj;
}
function rutaTxt(id){
  var r=M.ruta(id).filter(function(x){return M.estado(x).e!=='hecho'||x===id;}),t=0,q=M.prog(id),s=r.map(function(x){var n=M.semanas(x);t+=n;return '«'+M.prog(x).n+'» ('+n+' semanas)';});
  return {t:(r.length>1?'Para «'+q.n+'» el camino es '+M.lista(s)+'. ':'Puedes empezar «'+q.n+'» ya. ')+'Calculo unas '+t+' semanas: hacia el '+fecha(Date.now()+t*7*DIA)+'.',h:'<div class="row wrap"><button class="btn sm primary" data-mp="ver" data-v="'+id+'">Ver el programa</button><button class="btn sm" data-mp="traza" data-v="'+id+'">Ver el camino</button></div>',s:['¿Cómo voy?','¿Qué toca la próxima?']};
}
function responde(txt){
  ch.push({y:1,t:txt});var t=norm(txt),plan=M.planActivo(),r=[],cambia=false,a=M.ajustes(),m,s0=null;try{if(plan)s0=M.deHoy();}catch(e){}
  if(!plan){var b=busca(t);if(b){var q=rutaTxt(b);di(q.t,{h:'<button class="btn sm primary" data-e3="entrevista" data-v="'+b+'">Hacer la entrevista y empezar</button>',s:q.s});}else di('Primero necesito conocerte. Son dos minutos.',{h:'<button class="btn sm primary" data-e3="entrevista">Empezar la entrevista</button>'});return;}
  if(/^(hola|buenas|buenos|hey|que tal)\b/.test(t)&&t.length<24){di('Buenas. ¿Cómo vienes hoy?',{s:['Vengo a tope','Normal','Vengo cansado','Me molesta el codo']});return;}
  if(/^(gracias|genial|perfecto|vale|ok)\b/.test(t)&&t.length<24){di('A entrenar.');return;}
  if(/(como estaba|reinicia|deshaz|olvida|quita los cambios|^normal$)/.test(t)){delete M.ent().hoy;K.saveState();var s1=M.deHoy();di('Sesión como estaba.',{h:mini(s1)});K.render();return;}
  if(/(lesion|roto|rotura|fractura|esguince|operad|cirug)/.test(t)){di('Eso no es cosa mía: que lo vea un médico o un fisio antes de volver a cargar. Mientras tanto, márcame la zona en «Molestias» y trabajamos lo que no la toque.',{h:'<button class="btn sm" data-e3="molestias">Marcar la zona</button>'});return;}
  if(/(comer|como de proteina|proteina|dieta|adelgaz|perder peso|grasa|calorias|suplement|creatina|definir)/.test(t)){di('De comida no te voy a dar números: eso, con un dietista. De lo mío: duerme, hidrátate y no entrenes en vacío las sesiones pesadas.');return;}
  /* tiempo */
  if((m=t.match(/(\d{2,3})\s*(min|m\b|')/))||(m=t.match(/tengo (\d{2})\b/)))a.min=Math.max(15,Math.min(120,+m[1]));else if(/hora y media/.test(t))a.min=90;else if(/tres cuartos/.test(t))a.min=45;else if(/media hora/.test(t))a.min=30;else if(/cuarto de hora/.test(t))a.min=15;else if(/(una|1) hora\b/.test(t))a.min=60;else if(/(poco tiempo|prisa|voy justo|rapidit)/.test(t))a.min=25;
  if(a.min!==M.ajustes().min){cambia=true;r.push('La dejo en '+a.min+' minutos.');}
  /* energía */
  if(/(cansad|flojo|floja|reventad|agotad|sin ganas|sin energia|dormi (mal|poco)|he dormido (mal|poco)|agujetas|hecho polvo|destrozad|resaca)/.test(t)){a.ene=1;cambia=true;r.push('Quito series y nada al límite.');}
  else if(/(a tope|con ganas|fresco|fresca|descansad|motivad|me sobra energia|fuerte hoy)/.test(t)){a.ene=3;cambia=true;r.push('Aprovechamos: una serie más en lo principal.');}
  else if(/vengo normal|estoy normal|estoy bien/.test(t)){a.ene=2;cambia=true;r.push('Sesión normal.');}
  /* molestias */
  if(/(molest|duele|dolor|pinch|cargad|tocad|resent)/.test(t)){var z=ZTXT.filter(function(x){return t.indexOf(x[0])>=0;});if(z.length){var gr=/(mucho|bastante|fuerte|pinch|no puedo|duele)/.test(t)&&!/un poco|algo/.test(t)?2:1;a.dolor=Object.assign({},a.dolor||{});z.forEach(function(x){a.dolor[x[1]]=gr;});cambia=true;r.push(gr===2?'Fuera todo lo que cargue '+M.lista(z.map(function(x){return M.ZON[x[1]];}))+'. Si sigue así dos semanas, al fisio.':'Bajo la carga en '+M.lista(z.map(function(x){return M.ZON[x[1]];}))+'.');}else{di('¿Qué te molesta?',{s:['Me molesta el codo','Me molesta el hombro','Me molesta la muñeca','Me molesta la rodilla','Me molesta la espalda']});return;}}
  /* material */
  var eq=null;if(/(sin material|sin nada|no tengo nada|hotel|de viaje|en casa sin)/.test(t))eq=['Suelo'];else if(/(sin barra|no hay barra|no tengo barra)/.test(t))eq=M.material().filter(function(x){return x!=='Barra'&&x!=='Paralelas'&&x!=='Barra olímpica';});else if(/(sin paralelas|no hay paralelas|no tengo paralelas)/.test(t))eq=M.material().filter(function(x){return x!=='Paralelas';});else if(/(sin discos|sin lastre|sin peso|no tengo (discos|lastre|peso))/.test(t)){a.ene=a.ene||2;r.push('Sin discos: haz las series con lastre a tu peso y añade dos o tres repeticiones a cada una. Pon 0 kg y lo apunto así.');}else if(/(en el parque|estoy en la calle)/.test(t))eq=['Suelo','Barra','Paralelas','Banco'];
  if(eq){a.eq=eq;cambia=true;r.push(eq.length===1?'Todo a suelo.':'Con lo que tienes: '+M.lista(eq.map(function(x){return x.toLowerCase();}))+'.');}
  /* un ejercicio que hoy no */
  if(s0&&!cambia&&/(cambia|no quiero|odio|quita|no me gusta|paso de)/.test(t)&&!/dia/.test(t)){var it=quienEs(t,s0.items);if(it){a.no=(a.no||[]).concat([it.slug]);cambia=true;}else{di('¿Cuál de estos?',{s:s0.items.slice(0,5).map(function(x){return 'Cambia '+M.minus(K.spoken(x.slug));})});return;}}
  /* días */
  var ds=M.DS.map(function(d,i){return t.indexOf(norm(d))>=0?i:-1;}).filter(function(i){return i>=0;});
  if(ds.length>1||ds.length===1&&/(cambia|entreno|puedo|mis dias)/.test(t)){if(ds.length>1){var pf=Object.assign({},M.perfil(),{dias:ds});M.ent().perfil=pf;K.saveState();K.render();di('Hecho: entrenas '+M.lista(ds.sort(function(x,y){return (x||7)-(y||7);}).map(function(d){return M.DS[d];}))+'.'+(ds.length<plan.dias?' Tu programa son '+plan.dias+' sesiones: cada «semana» tardará un poco más, y no pasa nada.':''));return;}}
  if(/(hoy no puedo|no puedo hoy|hoy no voy|pasa(la|lo)? (a|para) manana|lo dejo para manana|manana mejor)/.test(t)){var hy=M.ajustes();pon('letra',null);di('Sin problema. La sesión te espera: el plan avanza cuando entrenas, no cuando pasa el día.');return;}
  if(/(vacaciones|semana fuera|enferm|resfri|gripe|parar unos dias)/.test(t)){di('Para sin culpa. Una semana suave no resta casi nada. Cuando vuelvas, si han pasado doce días o más, bajo yo los números y en una o dos semanas estás donde estabas.');return;}
  if(cambia){M.ent().hoy=a;K.saveState();var s=M.deHoy();ui.abre={};var av=s.av.filter(function(x){return !/^De «/.test(x);});di(r.concat(av).filter(function(x,i,l){return l.indexOf(x)===i;}).join('\n'),{h:mini(s),s:['Dejarla como estaba','Vengo a tope','Me molesta el codo']});K.render();return;}
  if(/dejarla como estaba/.test(t)){delete M.ent().hoy;K.saveState();di('Hecho.',{h:mini(M.deHoy())});K.render();return;}
  /* preguntas */
  var p=M.prog(plan.id),sue=busca(t);
  if(/(cuando|cuanto (me )?(falta|queda|tardo|tardare)|que dia|llegar)/.test(t)){if(sue&&sue!==plan.id){var q2=rutaTxt(sue);di(q2.t,q2);return;}di(prevision(plan),{s:['¿Cómo voy?','¿Qué toca la próxima?']});return;}
  if(/(quiero|me gustaria|objetivo|meta|conseguir|aprender|sacar)/.test(t)&&sue){var q3=rutaTxt(sue);di(q3.t,q3);return;}
  if(/(como voy|progres|mejorando|resumen|que tal voy|semana)/.test(t)){di(comoVoy(plan),{h:'<button class="btn sm" data-ptab-go="plan" data-close-m="1">Abrir mi plan</button>'});return;}
  if(/(por ?que|para que)/.test(t)){var itq=s0&&quienEs(t,s0.items),fu=E.FU[p.f[(plan.n||0)%p.f.length]];di((itq?K.spoken(itq.slug)+': '+itq.k.o+'. '+itq.k.pq:'Hoy toca «'+(s0?s0.titulo:'')+'». '+(s0&&s0.items[0]?s0.items[0].k.pq:''))+'\n'+fu.x+' ('+fu.t+')',{s:['¿Cuándo llegaré?','¿Cuánto descanso?']});return;}
  if(/(descans)/.test(t)){var d=s0?s0.items.filter(function(x){return x.k.rol==='p';})[0]:null;di(d&&d.rest?'En '+M.minus(K.spoken(d.slug))+', '+d.rest+' segundos. En lo pesado, entre dos y tres minutos: si acortas, pierdes repeticiones y con ellas el estímulo. En los apoyos, un minuto sobra.':'En lo pesado, de dos a tres minutos. En los apoyos, uno.');return;}
  if(/(que toca|proxima|siguiente|manana)/.test(t)){var tc=M.toca(plan),sx=M.sesion(plan,tc.letra,plan.sem,{pos:tc.pos});di(enDias(tc.hoy?0:tc.en||0)+': '+sx.titulo+', unos '+sx.min+' minutos.',{h:'<div class="chs3">'+sx.items.map(function(x){return '<div><span>'+esc(M.nom(x))+'</span><b class="num">'+esc(x.k.o)+'</b></div>';}).join('')+'</div>'});return;}
  if(/(muy facil|demasiado facil|me sobra|mas dificil|mas duro|sube)/.test(t)){di(escalon(plan,1));return;}
  if(/(muy dificil|demasiado|no puedo con|mas facil|baja|muy duro)/.test(t)){di(escalon(plan,-1));return;}
  if(/(motiva|anima|animo|no me apetece|pereza)/.test(t)){di(plan.n?'Llevas '+K.plural(plan.n,'sesión','sesiones')+' de este plan. '+comoVoy(plan).split('\n')[0]+' Haz solo el primer ejercicio; si después quieres irte, te vas.':'Haz solo el primer ejercicio. Si después quieres irte, te vas.');return;}
  if(sue){var q4=rutaTxt(sue);di(q4.t,q4);return;}
  di('Eso no lo entiendo todavía. Háblame de tiempo, cansancio, molestias, material, días, un ejercicio que quieras cambiar o una meta.');
}
function escalon(plan,d){var a=M.ajustes();if(a.esc)return 'Hoy ya he movido el plan. Prueba la sesión y mañana me cuentas.';M.mueve(plan,d);a.esc=1;M.ent().hoy=a;K.saveState();K.render();return d>0?'Subo un escalón lo principal a partir de la próxima semana. Hoy, si te sobra, marca las series como «Fácil» y subo yo solo.':'Bajo un escalón lo principal a partir de la próxima semana. Hoy, si algo no sale, apunta lo que hagas y lo ajusto.';}
function prevision(plan){
  var o=M.proyecta(plan),m=o.m,p=M.prog(plan.id);if(m.ok)return 'Ya tienes la marca de salida de este programa. Ahora toca consolidarla y elegir la siguiente.';
  return (!m.v||m.q[0]==='var'?'La meta: '+M.minus(m.s)+'. ':m.q[0]==='kg'?'Vas por el '+m.v+' % de tu peso y la meta es el '+m.m+' % ('+M.minus(m.s.replace(/ \(.*/,''))+'). ':'Vas por '+m.v+(m.u||'')+' de '+m.m+(m.u||'')+' en '+M.minus(K.spoken(m.slug))+'. ')+(o.pred?'Con tu ritmo de las últimas semanas, hacia el '+fecha(o.pred.t)+'.':'El programa acaba hacia el '+fecha(o.est||o.fin)+' y el siguiente test es en la semana '+sigTest(plan)+'.')+(p.rep?' Si hace falta otra vuelta, la damos: aquí cada bloque suma.':'');
}
function sigTest(plan){var p=M.prog(plan.id);for(var w=plan.sem;w<=p.sem;w++)if(M.info(plan,w).test)return w;return p.sem;}
function comoVoy(plan){
  var sb=M.subido(plan),p=M.prog(plan.id),t=[];sb.forEach(function(z){var a=z.l[0],b=z.l[z.l.length-1];if(z.q==='kg'){if(b.kg>a.kg)t.push(M.minus(K.spoken(b.s))+', de '+(a.kg?M.kgs(b.s,a.kg):'tu peso')+' a '+M.kgs(b.s,b.kg));}else if(b.s!==a.s)t.push('de '+M.minus(K.spoken(a.s))+' a '+M.minus(K.spoken(b.s)));else if(b.v>a.v)t.push(M.minus(K.spoken(b.s))+', de '+a.v+' a '+b.v+(K.exMeasure(b.s)==='seconds'?' segundos':' repeticiones')+' por sesión');});
  return (t.length?'Has subido: '+M.lista(t.slice(0,3))+'.':plan.n?'Es pronto para ver subidas: llevas '+K.plural(plan.n,'sesión','sesiones')+'.':'Aún no has empezado: la primera sesión marca el punto de partida.')+'\nSemana '+plan.sem+' de '+p.sem+', '+K.plural(plan.ses,'sesión hecha','sesiones hechas')+' de '+M.letras(plan).length+'.';
}

/* ===== Después del entreno ===== */
function resumen(w,res,ix0,rev){
  var plan=M.planActivo(),h='<div class="sh"><h3 class="grow">'+esc(w.name)+'</h3><button class="btn sm ghost" data-e3="cierra-res">Cerrar</button></div><div class="sb">'+V.resumenCab(Object.assign({},w,{_ix0:ix0}),res);
  var pr=res.filter(function(r){return r.kind==='pr';}),de=res.filter(function(r){return r.kind!=='pr';});
  if(pr.length)h+=pr.slice(0,3).map(function(r){return '<div class="card flat oro"><b>'+esc(K.spoken(r.slug))+'</b><p class="small">'+esc(r.txt)+'</p></div>';}).join('');
  if(de.length)h+='<div class="label">Lo que he decidido</div><ul class="dec3">'+de.map(function(r){return decFila(r.slug,r.kind,r.txt);}).join('')+'</ul>';
  if(rev&&rev.tipo!=='fin')h+=revHTML(rev);
  if(plan&&(!rev||rev.tipo!=='fin'))h+='<div class="label">Lo siguiente</div>'+proxima(plan,M.toca(plan));
  h+='<div class="row wrap"><button class="btn grow" data-kv="comparte">Compartir</button><button class="btn primary grow" data-e3="cierra-res">'+(rev&&rev.tipo==='fin'?'Ver el resultado':'Hecho')+'</button></div></div>';
  ui.fin=rev&&rev.tipo==='fin'?rev:null;K.modal(h,{label:'Resumen del entreno'});V.celebra(res);
}
function revHTML(r){
  return '<div class="rev3"><div class="label">Semana '+r.sem+', cerrada</div><div class="cif3"><span><b class="num">'+r.n+'/'+r.de+'</b>sesiones</span><span><b class="num">'+r.series+'</b>series</span><span><b class="num">'+r.cum+' %</b>cumplido</span>'+(r.esf?'<span><b class="num">'+K.fmtN(r.esf)+'</b>esfuerzo</span>':'')+'</div><p><b>'+({sube:'Subimos.',afloja:'Aflojamos.',repite:'Consolidamos.',dias:'Menos días.',desc:'Descansado.',sigue:'Seguimos.'}[r.c]||'')+'</b> '+esc(r.x)+'</p></div>';
}
/* Final del programa: antes y después, y qué se ha abierto */
function graduacion(r){
  var p=M.prog(r.id),e=M.ent(),f=e.fin||{},an=r.antes2||{},de=r.despues||{},h,l=Object.keys(de).filter(function(k){return de[k]>0||an[k]>0;}).slice(0,4);
  h='<div class="gra3" style="--mo:'+col(p)+'"><div class="sello"><span>'+(r.ok?'Conseguido':'Terminado')+'</span></div>'+V.figura(p.foco,1.7)+'<h1>'+esc(p.n)+'</h1><p class="muted num">'+p.sem+' semanas</p>';
  h+='<div class="ant3">'+l.map(function(k){var q=k.split(':'),s=q[0]==='kg'||q[0]==='var'?q[1]:q[0],u=q[0]==='kg'?' %':K.EXMAP[s]&&K.exMeasure(s)==='seconds'?' s':'';if(q[0]==='var')s=E.LAD[q[1]][+q[2]];return '<div><span class="small">'+esc(K.spoken(s))+(q[0]==='kg'?', lastre sobre tu peso':'')+'</span><b class="num">'+(an[k]||0)+u+' <i>→</i> <em>'+de[k]+u+'</em></b></div>';}).join('')+'</div>';
  ui.gra=r;ui.graL=l.filter(function(k){return k.indexOf('var:')!==0;}).slice(0,3).map(function(k){var q=k.split(':'),s=q[0]==='kg'?q[1]:q[0];return {n:K.spoken(s)+(q[0]==='kg'?' (lastre)':''),a:(an[k]||0),d:de[k],u:q[0]==='kg'?' %':K.EXMAP[s]&&K.exMeasure(s)==='seconds'?' s':''};});
  h+='<p>'+(r.ok?'Marca de salida cumplida. Esto ya es tuyo.':'No has llegado a toda la marca de salida, pero lo ganado se queda. Otra vuelta con tus números nuevos suele cerrarla.')+'</p>'+'<button class="btn" data-e3="gra-comparte">Compartir</button>'+sigOpciones(r.sig||[],f)+'<button class="btn ghost" data-e3="gra-cierra">Decidirlo luego</button></div>';
  pleno(h,'Programa terminado');if(r.ok){V.confeti(document.querySelector('.pleno'));K.fanfarria();K.vib([60,60,60,60,240]);K.say('¡Conseguido! '+p.n+'.');}
}
function sigOpciones(l,f){
  var e=M.ent(),ru=e.ruta&&e.ruta.l,s=ru&&ru.filter(function(x){return M.estado(x).e!=='hecho';})[0];l=l.slice();if(s&&l.indexOf(s)!==0){l=l.filter(function(x){return x!==s;});l.unshift(s);}if(!l.length)l=[f.id];
  return '<div class="label">Lo siguiente</div><div class="stack" style="gap:8px">'+l.slice(0,4).map(function(id,i){var q=M.prog(id),es=M.estado(id).e;return '<button class="exrow pgr" style="--mo:'+col(q)+'" data-mp="ver" data-v="'+id+'">'+V.th(q.foco)+'<span class="grow"><span class="t">'+esc(q.n)+'</span><br><span class="small muted">'+(id===f.id?'Otra vuelta con números nuevos':id===s?'El siguiente paso de tu ruta':es==='listo'?'Ya cumples lo que pide':'Te falta poco')+'</span></span>'+(i===0?'<span class="tg3 sube">Te toca</span>':'')+'</button>';}).join('')+'</div>';
}
function finCard(f){
  var p=M.prog(f.id);if(!p)return invita();
  return '<section class="ses3" style="--mo:'+col(p)+'" aria-label="Programa terminado"><div class="label">Programa terminado</div><h2>'+esc(p.n)+'</h2><p class="small">'+(f.ok?'Marca cumplida. ¿Qué viene ahora?':'Lo ganado se queda. ¿Otra vuelta o cambiamos?')+'</p>'+sigOpciones(M.siguientes(f.id,!!f.ok),f)+'<div class="row wrap"><button class="btn sm" data-ptab-go="mapa">Ver el mapa</button><button class="btn sm ghost" data-e3="entrevista">Repetir la entrevista</button></div></section>'+barraCharla();
}
/* Al abrir la app: semana nueva, vuelta tras un parón */
function alAbrir(){
  var r=M.pulso();if(!r)return;
  if(r.tipo==='vuelta')K.modal('<div class="sb"><h3>Has vuelto</h3><p>Han pasado '+r.dias+' días. He bajado los números un par de escalones para que la primera semana entre bien. En nada estás donde lo dejaste.</p><button class="btn primary" data-close="1">Vamos</button></div>',{center:true,label:'Has vuelto'});
  else if(r.tipo==='semana')K.modal('<div class="sh"><h3 class="grow">Semana nueva</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb">'+revHTML(r)+'<button class="btn primary" data-close="1">A por la siguiente</button></div>',{label:'Semana nueva'});
  else if(r.tipo==='fin')graduacion(r);
  else if(r.tipo==='sigue'&&r.faltan>0&&r.faltan<M.letras(M.planActivo()).length)ui.sigue=r.faltan;
}
/* Elegir otra de las sesiones que quedan esta semana */
function otra(){
  var plan=M.planActivo(),l=M.letras(plan),h=(plan.h[plan.sem]||[]).slice(),o=[],v={};l.split('').forEach(function(x,i){var j=h.indexOf(x);if(j>=0){h.splice(j,1);return;}if(v[x])return;v[x]=1;o.push([x,i]);});
  K.modal('<div class="sh"><h3 class="grow">¿Cuál hacemos hoy?</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb"><p class="small muted">El orden de la semana es tuyo. Las demás quedan para los otros días.</p>'+o.map(function(x){var s=M.sesion(plan,x[0],plan.sem,{pos:x[1]});return '<div class="ss3"><div class="row"><b class="grow">'+esc(s.titulo)+'</b><button class="btn sm primary" data-e3="letra" data-v="'+x[0]+'">Esta</button></div>'+s.items.slice(0,5).map(function(it){return '<div class="ln3'+(it.k.rol==='p'?' p':'')+'"><span>'+esc(M.nom(it))+'</span><b class="num">'+esc(it.k.o)+'</b></div>';}).join('')+'</div>';}).join('')+'</div>',{label:'Elegir sesión'});
}

/* ===== Aviso de los días de entreno (solo Android): se dejan programados los próximos, con lo que toca de verdad ===== */
var ultRec='',recDe=0;
function recordatorios(){
  var n=K.nplug('Nativo'),ab=S().open&&(S().open.id||1);if(!n||!n.recordatorios||ab&&ab===recDe)return;recDe=ab||0;var l=[],plan=M.planActivo(),pf=M.perfil(),hh=pf.aviso;
  if(plan&&hh&&(pf.dias||[]).length){try{
    var s=M.simula(plan,8),t=M.toca(plan),k,i=0,h=+hh.split(':')[0],m=+hh.split(':')[1]||0,tope=t.lleno?8-(new Date().getDay()||7):t.hecha||ab?1:0; /* con un entreno a medias, hoy no; los demás días sí */
    for(k=0;k<21&&i<Math.min(8,s.length);k++){var d=new Date();d.setHours(h,m,0,0);d.setDate(d.getDate()+k);if(k<tope||pf.dias.indexOf(d.getDay())<0||d.getTime()<=Date.now()+6e4)continue;var x=s[i++],p=x.items.filter(function(y){return y.k.rol==='p';})[0]||x.items[0];l.push({t:d.getTime(),titulo:'Hoy toca: '+x.titulo,texto:(p?M.nom(p)+', '+p.k.o+'. ':'')+'Unos '+x.min+' minutos.'});}
  }catch(e){l=[];}}
  var q=JSON.stringify(l);if(q===ultRec)return;ultRec=q;K.nsafe(n.recordatorios({lista:l}));
}

/* ===== Ajustes del plan ===== */
function horas(){var l=[''],h;for(h=5;h<24;h++)l.push((h<10?'0':'')+h+':00',(h<10?'0':'')+h+':30');return l;}
function ajustesPlan(){
  var plan=M.planActivo(),pf=M.perfil(),p=plan&&M.prog(plan.id);if(!plan)return;var kd=Object.keys(p.dias).map(Number),dol=pf.dolor||{},sc=M.secundarios(plan.id);if(plan.sec&&sc.indexOf(plan.sec.id)<0)sc.unshift(plan.sec.id);
  var h='<div class="sh"><h3 class="grow">Ajustes del plan</h3><button class="btn sm ghost" data-close="1">Listo</button></div><div class="sb">';
  h+='<div class="label">Días en los que entrenas</div><div class="en-dias">'+[1,2,3,4,5,6,0].map(function(d){return '<button data-e3="pl-dia" data-v="'+d+'" aria-pressed="'+((pf.dias||[]).indexOf(d)>=0)+'" aria-label="'+M.DS[d]+'">'+['D','L','M','X','J','V','S'][d]+'</button>';}).join('')+'</div>';
  if(kd.length>1)h+='<div class="label">Sesiones por semana de este programa</div><div class="seg3 ancho">'+kd.map(function(n){return '<button data-e3="pl-n" data-v="'+n+'" aria-pressed="'+(plan.dias===n)+'">'+n+'</button>';}).join('')+'</div>';
  h+='<div class="label">Duración habitual</div><div class="seg3 ancho">'+[20,30,45,60,75,90].map(function(x){return '<button data-e3="pl-min" data-v="'+x+'" aria-pressed="'+(pf.min===x)+'">'+x+'</button>';}).join('')+'</div>';
  h+='<div class="label">Material</div><div class="chips">'+K.EQUIP.map(function(q){return '<button class="chip" data-e3="pl-eq" data-v="'+esc(q)+'" aria-pressed="'+(M.material().indexOf(q)>=0)+'">'+q+'</button>';}).join('')+'</div>';
  h+='<div class="label">Molestias habituales</div>'+Object.keys(M.ZON).map(function(z){var v=dol[z]||0;return '<div class="row"><b class="grow small">'+M.Cap(M.ZON[z].replace(/^(el|la) /,''))+'</b><div class="seg3 sem3">'+[[0,'Bien'],[1,'Molesta'],[2,'Duele']].map(function(x){return '<button class="s'+x[0]+'" data-e3="pl-dolor" data-z="'+z+'" data-v="'+x[0]+'" aria-pressed="'+(v===x[0])+'">'+x[1]+'</button>';}).join('')+'</div></div>';}).join('');
  if(K.NATIVE)h+='<div class="label">Avísame los días de entreno</div><div class="row wrap"><label class="sel3">'+ICO.reloj+'<select data-e3s="aviso" aria-label="Hora del aviso">'+horas().map(function(x){return '<option value="'+x+'"'+((pf.aviso||'')===x?' selected':'')+'>'+(x||'Sin aviso')+'</option>';}).join('')+'</select></label></div>';
  else if(raiz.KPWeb)h+='<div class="label">Avísame los días de entreno</div><button class="btn sm" data-wb="cal" style="align-self:flex-start">Añadir a mi calendario</button>';
  if(sc.length)h+='<div class="label">Segundo objetivo</div><div class="chips"><button class="chip" data-e3="pl-sec" data-v="" aria-pressed="'+!plan.sec+'">Ninguno</button>'+sc.map(function(x){return '<button class="chip" data-e3="pl-sec" data-v="'+x+'" aria-pressed="'+(!!plan.sec&&plan.sec.id===x)+'">'+esc(M.prog(x).n)+'</button>';}).join('')+'</div>';
  h+='<div class="label">Al entrenar</div><div class="seg3 ancho"><button data-e3="pl-vista" data-v="foco" aria-pressed="'+(S().state.aj.vista!=='lista')+'">Un ejercicio a la vez</button><button data-e3="pl-vista" data-v="lista" aria-pressed="'+(S().state.aj.vista==='lista')+'">Lista completa</button></div>';
  h+='<div class="row wrap"><button class="btn sm" data-e3="pl-peso">Peso: '+K.fmtN(M.peso())+' kg</button><button class="btn sm danger" data-e3="pl-deja">Dejar este plan</button></div></div>';
  K.modal(h,{label:'Ajustes del plan'});
}

/* ===== Botones ===== */
function accion(a,el){
  var v=el.getAttribute('data-v'),e=M.ent(),plan=M.planActivo(),z=el.getAttribute('data-z'),pf;
  function perfil(k,x){pf=Object.assign({},M.perfil());pf[k]=x;e.perfil=pf;K.saveState();ajustesPlan();K.render();}
  if(a==='porque'){var i=+el.getAttribute('data-i');ui.abre[i]=!ui.abre[i];K.render();}
  else if(a==='ene'){pon('ene',+v===2?null:+v);K.render();}
  else if(a==='molestias')molestias();
  else if(a==='dolor'){var d=Object.assign({},M.ajustes().dolor||{});d[z]=+v;pon('dolor',d);molestias();K.render();}
  else if(a==='limpia'){var hy=e.hoy||{};e.hoy={f:hy.f,ya:hy.ya,letra:hy.letra};K.saveState();ui.abre={};K.render();}
  else if(a==='no'){pon('no',(M.ajustes().no||[]).concat([v]));ui.abre={};K.render();}
  else if(a==='empieza')empieza();
  else if(a==='empieza-ch'){K.closeModal();empieza();}
  else if(a==='adelanta'){pon('ya',1);K.render();$('main').scrollTop=0;}
  else if(a==='otra')otra();
  else if(a==='letra'){K.closeModal();pon('letra',v);pon('ya',1);ui.abre={};K.render();}
  else if(a==='gra-comparte'){var gr=ui.gra;if(gr)V.comparteFin(gr,M.prog(gr.id),ui.graL);}
  else if(a==='movil10')suelta('mov-diaria');
  else if(a==='charla')charla();
  else if(a==='di')charla(v);
  else if(a==='ch-di'){responde(v);chPinta();}
  else if(a==='entrevista'){K.closeModal();entrevista(v);}
  else if(a==='en-atras')atras();
  else if(a==='en-sal'){I=null;K.closeModal();K.render();}
  else if(a==='en-sigue')enSigue();
  else if(a==='en-vista'){I.vista=v;pinta();}
  else if(a==='en-mo'){I.modo=v;I.meta=null;I.el=null;pinta(1);}
  else if(a==='en-meta'){I.meta=v;I.modo=null;I.el=null;pinta(1);}
  else if(a==='en-dia'){var k=I.dias.indexOf(+v);if(k>=0)I.dias.splice(k,1);else I.dias.push(+v);pinta(1);}
  else if(a==='en-min'){I.min=+v;pinta(1);}
  else if(a==='en-eq'){var j=I.eq.indexOf(v);if(j>=0)I.eq.splice(j,1);else I.eq.push(v);pinta(1);}
  else if(a==='en-sexo'){I.sexo=v;if(!I.kg)I.kg=v==='m'?60:75;pinta(1);}
  else if(a==='en-vr'){var L=el.getAttribute('data-l');I.vr[L]={i:+v,s:I.vr[L]&&I.vr[L].i===+v?I.vr[L].s:5};pinta(1);}
  else if(a==='en-cam'){K.unlockAudio();raiz.KPCamara.directa({slug:v,tipo:V.camDe(v),meta:0,serie:'Tu marca de hoy',marca:0,fin:function(r){if(!I)return;I.mar[v]=r.valor;pinta(1);K.toast(K.spoken(v)+': '+r.valor+(r.seg?' s':''));}});}
  else if(a==='en-dolor'){I.dolor[z]=+v;pinta(1);}
  else if(a==='en-el'){I.el=v;I.sec=null;pinta();}
  else if(a==='en-sec'){I.sec=v||null;pinta(1);}
  else if(a==='cierra-res'){K.closeModal();$('main').scrollTop=0;if(ui.fin){var r=ui.fin;ui.fin=null;graduacion(r);}}
  else if(a==='gra-cierra'){K.closeModal();K.render();}
  else if(a==='aj-plan')ajustesPlan();
  else if(a==='pl-dia'){var ds=(M.perfil().dias||[]).slice(),q=ds.indexOf(+v);if(q>=0)ds.splice(q,1);else ds.push(+v);if(ds.length)perfil('dias',ds);}
  else if(a==='pl-n'){if(plan){plan.dias=+v;plan.ses=Math.min(plan.ses,M.letras(plan).length-1);K.saveState();ajustesPlan();K.render();}}
  else if(a==='pl-min')perfil('min',+v);
  else if(a==='pl-dolor'){var dl=Object.assign({},M.perfil().dolor||{});dl[z]=+v;perfil('dolor',dl);}
  else if(a==='pl-eq'){var eq=M.material().slice(),x=eq.indexOf(v);if(x>=0)eq.splice(x,1);else eq.push(v);S().state.equip=eq.length?eq:['Suelo'];K.saveState();ajustesPlan();K.render();}
  else if(a==='pl-sec'){if(v)plan.sec={id:v,it:{},lv:{},rm:{},n:0,dias:M.ajustaDias(M.prog(v),3)};else delete plan.sec;K.saveState();ajustesPlan();K.render();}
  else if(a==='pl-vista'){if(v==='lista')S().state.aj.vista='lista';else delete S().state.aj.vista;K.saveState();ajustesPlan();}
  else if(a==='pl-peso'){K.closeModal();S().ui.pftab='cuerpo';location.hash='#perfil';}
  else if(a==='pl-deja'){K.closeModal();K.ask('¿Dejar el plan?','Tus entrenos y tus marcas se quedan. Podrás empezar otro o volver a este cuando quieras.','Dejarlo',true).then(function(ok){if(!ok)return;var b=M.planActivo();if(b){e['hist:'+b.id+':'+b.ini]={id:b.id,ini:b.ini,fin:Date.now(),n:b.n,ok:0,dejado:1};e.plan=null;delete e.hoy;K.saveState();K.render();}});}
}
/* Pulsadores − y + : un toque, un paso; mantenido, corre */
var rep=null;
function para(){clearTimeout(rep);clearInterval(rep);rep=null;}
document.addEventListener('pointerdown',function(ev){var b=ev.target.closest&&ev.target.closest('[data-st]');if(!b||!I)return;var k=b.getAttribute('data-st'),d=+b.getAttribute('data-d'),f=function(){if(!I||!b.isConnected){para();return;}var x=escribe(k,Math.round((lee(k)+d)*100)/100),i=document.querySelector('[data-stv="'+k+'"]');if(i)i.value=K.fmtN(x);};para();f();K.vib(8);rep=setTimeout(function(){rep=setInterval(f,70);},420);});
['pointerup','pointercancel','pointerleave','blur'].forEach(function(n){window.addEventListener(n,para,true);});
document.addEventListener('change',function(ev){var t=ev.target;if(!t.getAttribute)return;var k=t.getAttribute('data-stv');if(k&&I){var n=parseFloat(String(t.value).replace(',','.'));t.value=K.fmtN(escribe(k,isFinite(n)?n:0));return;}if(t.getAttribute('data-e3s')==='min'){pon('min',+t.value);K.render();}
  if(t.getAttribute('data-e3s')==='aviso'){var pf=Object.assign({},M.perfil());if(t.value)pf.aviso=t.value;else delete pf.aviso;M.ent().perfil=pf;K.saveState();recDe=0;recordatorios();if(t.value){var n=K.nplug('Nativo');if(n)n.estadoAvisos().then(function(r){if(!r||!r.ok)K.nsafe(n.pideAvisos());}).catch(function(){});K.toast('Te aviso a las '+t.value);}}});
document.addEventListener('focusin',function(ev){var t=ev.target;if(t.getAttribute&&t.getAttribute('data-stv')&&t.select)setTimeout(function(){try{t.select();}catch(e){}},0);});

raiz.KPEntrenador={inicia:function(k){K=k;esc=k.esc;$=k.$;},hoy:hoy,invita:invita,invitaMini:invitaMini,entrevista:entrevista,atras:atras,charla:charla,responde:responde,resumen:resumen,graduacion:graduacion,alAbrir:alAbrir,ajustesPlan:ajustesPlan,charlaEn:charlaEn,charlaPone:charlaPone,recordatorios:recordatorios,accion:accion,activa:activa,suelta:suelta,escalera:escalera,discos:discos,bloques:bloques,reqFila:reqFila,revHTML:revHTML,decFila:decFila,listaSes:listaSes,tag:tag,fecha:fecha,col:col,pleno:pleno,prevision:prevision,sigTest:sigTest,_ch:function(){return ch;},_i:function(){return I;}};
})(window);
