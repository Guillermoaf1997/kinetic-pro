/* Kinetic Pro 3 · modo entreno: un ejercicio a la vez, un toque por serie.
   También los bloques especiales: calentamiento, minuto a minuto, intentos, circuito contra tu fantasma, máximos,
   competición de lastre y combinaciones. Las series se guardan en S.open como siempre, así que todo lo demás sigue igual. */
(function(raiz){
'use strict';
var K=null,M=raiz.KPMotor,E=M.E,X=M.X,V=raiz.KPVistas,P3=raiz.KPEntrenador,PT=raiz.KPPantalla,esc,$,ui={kg:false,luz:null,c:null};
function S(){return K.S;}
function o_(){return S().open;}
function ix(){return S().ui.activeIx;}
function item(){return o_().items[ix()];}
function sec(s){return K.exMeasure(s)==='seconds';}
function activo(){var o=o_();return !!o&&!o.mode&&(S().state.aj.vista!=='lista'||!!S().ui.foco1);}
function fase(){
  var o=o_();if(o.cal&&o.cal.length&&!o.calOk)return 'cal';if(o.restEndAt>Date.now())return 'desc';
  if(S().ui.acaba||o.items.every(function(_,i){return K.completo(i);})&&!S().ui.extra)return 'fin';return 'ej';
}
function btn(t,a,cl,v){return '<button class="btn '+(cl||'')+'" data-fo="'+a+'"'+(v!=null?' data-v="'+esc(v)+'"':'')+'>'+t+'</button>';}
var IC={cam:'<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M4 7h3l2-2h6l2 2h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.4"/></svg>',cam2:'<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg>',inf:'<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6v.1"/></svg>',atr:'<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M9 7L4 12l5 5M4 12h10a5 5 0 0 1 0 10"/></svg>',x:'<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',men:'<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'};

/* ===== Pantalla ===== */
function pinta(){
  var o=o_(),ov=$('overlay'),esp=S().ui.espejo;if(!o||!(S().ui.session||esp))return;if(ix()>=o.items.length)S().ui.activeIx=0;
  var f=fase(),h='<div class="fo-bar"><button data-ss="back" aria-label="Salir sin terminar">✕</button><div class="fo-av" role="img" aria-label="'+o.sets.length+' series hechas">'+o.items.map(function(it,i){var n=K.setsDone(i).length+((o.fallos||{})[i]||0),p=it.fin?1:Math.min(1,n/Math.max(1,it.sets));return '<i class="'+(i===ix()&&f!=='cal'&&f!=='fin'?'ya':'')+'" style="--p:'+p.toFixed(2)+'"></i>';}).join('')+'</div><span class="num muted" id="elapsed">0:00</span><button data-fo="menu" aria-label="Lista y opciones">'+IC.men+'</button></div>';
  h+='<div class="fo-c" id="ss-body">'+(f==='cal'?calor():f==='desc'?descanso():f==='fin'?final():ejercicio())+'</div>';
  var par=PT.es('ap')&&PT.es('lat');ov.hidden=false;ov.className='overlay foco f-'+f+(par?' par':'');ov.innerHTML=h;if(par)paneles(f);if(esp)return;V.vivo(ov);K.avisoNativo();K.tick();
}
/* Encuadre de la figura: en apaisado tiene media pantalla para ella */
function asp(a){return PT.es('ap')&&PT.es('lat')?(PT.es('tum')?1.35:1.02):a;}
/* Con la pantalla apaisada: a la izquierda lo que se mira (figura o reloj), a la derecha lo que se toca. En el ordenador, además, la lista entera */
function paneles(f){
  var c=$('ss-body'),d=document.createElement('div'),z=document.createElement('div'),tum=PT.es('tum'),mira=[].slice.call(c.querySelectorAll('.fo-fig,.fo-aro:not(.m)')).concat([].slice.call(c.children).filter(function(x){return /^svg$/i.test(x.tagName);}));
  d.className='fo-de';z.className='fo-iz';while(c.firstChild)d.appendChild(c.firstChild);
  if(mira.length){mira.slice(0,1).forEach(function(x){z.appendChild(x);});if(f==='ej'||f==='cal')[tum?'.fo-n':'.fo-dos',tum?'':'.fo-pq'].forEach(function(q){var x=q&&d.querySelector(q);if(x)z.appendChild(x);});c.appendChild(z);}else if(tum){[].slice.call(d.children).forEach(function(x){if(!x.classList.contains('fo-pie'))z.appendChild(x);});z.classList.add('tx');c.appendChild(z);}else c.classList.add('uno');
  c.appendChild(d);if(PT.es('exp')&&o_().items.length>1){var l=document.createElement('aside');l.className='fo-li';l.setAttribute('aria-label','La sesión');l.innerHTML='<h3>'+esc(o_().name)+'</h3>'+lista_();c.insertBefore(l,c.firstChild);}
}
function lista_(){var o=o_();return '<div class="stack" style="gap:6px">'+o.items.map(function(it,i){var n=K.setsDone(i).length+((o.fallos||{})[i]||0),c=K.completo(i);return '<button class="exrow sin'+(i===ix()?' ya3':'')+'" data-fo="ir" data-v="'+i+'">'+V.th(it.slug)+'<span class="grow"><span class="t">'+esc(M.nom(it))+'</span><br><span class="small muted num">'+esc(it.cam?(n===1?'1 serie hecha':n+' series hechas')+', cambiado':it.k&&it.k.o||K.itemTarget(it))+'</span></span><span class="small num">'+(c?'✓':n+'/'+it.sets)+'</span></button>';}).join('')+'</div>';}
function dato(l,v,cl){return '<span class="'+(cl||'')+'"><small>'+l+'</small><b class="num">'+v+'</b></span>';}
function cabeza(it,sub){
  var k=it.k||{};return '<button class="fo-fig" data-ex="'+esc(it.slug)+'" aria-label="Ver la ficha">'+(V.figura(it.slug,asp(1.75))||V.th(it.slug,'g'))+'</button><div class="fo-n"><h2>'+esc(K.spoken(it.slug))+'</h2><p class="num">'+sub+(k.tag?' '+P3.tag(k.tag):'')+'</p></div>';
}
function porque(it){
  var k=it.k,h=it.b&&it.b!=='max'?null:K.lastSetsFor(it.slug),u=k&&k.u&&k.u.d?k.u.d:h?M.resumen(h.sets.slice(0,8).map(function(s){return s.seconds||s.reps||0;}),sec(it.slug)?' s':''):'';
  return '<div class="fo-dos">'+(u?dato('Última vez',esc(u)):'')+dato('Hoy',esc(it.b==='emom'?it.sets+' × '+M.porMin(it):k&&k.o||it.sets+' × '+(it.target||[])[0]),'hoy')+'</div>'+(k&&k.pq?'<p class="fo-pq">'+esc(k.pq)+'</p>':k&&k.x?'<p class="fo-pq">'+esc(k.x)+'</p>':'');
}
function ejercicio(){
  var it=item(),i=ix(),o=o_(),b=it.b;
  if(b&&o.ent&&M.prog(o.ent.id)&&M.prog(o.ent.id).seg&&(b==='rec')&&!o.seg)return puerta();
  if(b==='emom')return emom(it,i);if(b==='int')return intento(it,i);if(b==='rec')return habilidad(it,i);if(b==='rut')return carrera(it,i);if(b==='meet')return competi(it,i);
  var done=K.setsDone(i),n=done.length,se=sec(it.slug),d=K.draftFor(i),tg=it.target[Math.min(n,it.target.length-1)],hd=S().ui.hold,max=b==='max',cam=V.camDe(it.slug),kg=it.pload>0||(it.k&&it.k.q==='kg'&&!it.k.sin)||ui.kg||d.load,h='';
  if(max&&!d.feel)d.feel='x';
  if(se&&hd&&hd.ix===i)return '<div class="fo-hold hold"><div class="label" id="hold-lbl">Preparado</div><div class="hold-t num" id="hold-t">3</div><div class="hold-goal num">Objetivo '+tg+' s</div><div class="pbar"><i id="hold-bar" style="width:0"></i></div></div>'+V.figura(it.slug,asp(1.9))+'<div class="fo-pie"><button class="btn primary big" data-ss="hold-stop">Parar</button><button class="btn sm ghost" data-ss="hold-cancel">No vale, repetir</button></div>';
  h+=cabeza(it,n>=it.sets?'Serie extra':'Serie '+(n+1)+' de '+it.sets+(it.ss?' · en pareja':''));
  if(se&&!S().ui.manualHold)h+='<div class="fo-num solo"><b class="num">'+tg+'</b><span>'+(max?'segundos a batir':'segundos')+'</span></div>';
  else h+='<div class="fo-num"><button data-ss="step" data-f="'+(se?'seconds':'reps')+'" data-d="-1" aria-label="Una menos">−</button><div><input id="in-main" class="num" inputmode="numeric" data-df="'+(se?'seconds':'reps')+'" value="'+(se?d.seconds:d.reps)+'" aria-label="'+(se?'Segundos':'Repeticiones')+'"><span>'+(se?'segundos':max?'al máximo':d.reps===1?'repetición':'repeticiones')+'</span></div><button data-ss="step" data-f="'+(se?'seconds':'reps')+'" data-d="1" aria-label="Una más">+</button></div>';
  if(kg)h+='<div class="fo-kg"><button data-ss="step" data-f="load" data-d="-1.25" aria-label="Menos peso">−</button><label><input id="in-load" class="num" inputmode="decimal" data-df="load" value="'+K.fmtN(d.load)+'" aria-label="Kilos, en negativo si es goma"><span>kg</span></label><button data-ss="step" data-f="load" data-d="1.25" aria-label="Más peso">+</button></div>'+(it.pload>0?'<div class="fo-dis" id="fo-dis">'+P3.discos(d.load,it.slug===X.SQB)+'</div>':'<p class="small muted" style="text-align:center">Con goma, en negativo.</p>');
  if(it.sets>1)h+='<div class="pts3 gr" role="img" aria-label="'+n+' de '+it.sets+' series">'+(function(){var x='';for(var j=0;j<Math.max(it.sets,n);j++){var s=done[j],q=s&&(s.seconds||s.reps||0);x+='<i class="'+(s?q>=it.target[Math.min(j,it.target.length-1)]?'ok':'ko':j===n?'ya':'')+'">'+(s?q:'')+'</i>';}return x;})()+'</div>';
  h+=porque(it)+K.botonVolver();
  h+='<div class="fo-pie">'+(se&&!S().ui.manualHold?'<button class="btn primary big" data-ss="hold-start">Empezar</button>':'<button class="btn primary big" data-ss="log">Hecho</button>')+'<div class="fo-he">'+(cam?'<button data-ss="camara">'+IC.cam+'Cámara</button>':'')+(kg?'':'<button data-fo="kg">'+IC.cruz()+'Kilos</button>')+(se?'<button data-ss="'+(S().ui.manualHold?'timer-hold':'manual-hold')+'">'+IC.inf+(S().ui.manualHold?'Reloj':'A mano')+'</button>':'')+(it.k&&it.k.test?'':'<button data-ss="swap">'+IC.cam2+'Cambiar</button>')+(o.sets.length||K.cambioPend()?'<button data-fo="deshaz">'+IC.atr+'Deshacer</button>':'')+'</div></div>';
  return h;
}
IC.cruz=function(){return '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';};

/* ===== Descanso ===== */
function descanso(){
  var o=o_(),u=o.sets[o.sets.length-1],ul=o.ult!=null?o.items[o.ult]:u?o.items[u.ix]:null,ai=item(),n=K.setsDone(ix()).length+((o.fallos||{})[ix()]||0),rem=Math.ceil((o.restEndAt-Date.now())/1000),h='';
  h+='<div class="fo-aro"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="aro-b" stroke-width="5"/><circle cx="60" cy="60" r="52" class="aro-v" id="rest-aro" stroke-width="5" stroke-dasharray="326.7" stroke-dashoffset="0" transform="rotate(-90 60 60)"/></svg><div><span class="label">Descanso</span><b class="num" id="rest-time">'+K.clock(rem)+'</b></div></div>';
  if(ul&&(ul.b==='int'||ul.b==='rec'||ul.b==='meet'))h+=trasIntento(o,ul,u);
  else if(u&&!(ul.b==='rut')){
    var l=[u];if(ul.ss&&o.sets.length>1){var v=o.sets[o.sets.length-2];if(o.items[v.ix].ss===ul.ss&&v.ix!==u.ix)l.unshift(v);}if(ul.b==='emom')l=[u];
    h+='<div class="fo-sens">'+l.map(function(s){var j=o.sets.indexOf(s),se=s.seconds!=null&&!s.reps,em=o.items[s.ix].b==='emom';return '<div class="fs3"><div class="row"><span class="grow small">'+esc(K.spoken(s.slug))+'</span>'+(em?'<b class="num">'+K.setsDone(s.ix).length+' minutos</b>':'<button data-fo="corr" data-i="'+j+'" data-v="-1" aria-label="Quitar una">−</button><b class="num">'+(se?s.seconds+' s':s.reps)+(s.load?' · '+M.kgs(s.slug,s.load):'')+'</b><button data-fo="corr" data-i="'+j+'" data-v="1" aria-label="Sumar una">+</button>')+'</div><div class="seg3 ancho" role="group" aria-label="Cómo ha ido">'+[['f','Fácil'],['j','Justa'],['x','Al fallo']].map(function(z){return '<button data-fo="sens" data-i="'+j+'" data-v="'+z[0]+'" aria-pressed="'+((s.feel||'j')===z[0])+'">'+z[1]+'</button>';}).join('')+'</div>'+(s.vel&&s.cam&&s.cam.v!=null?'<p class="small muted num">'+(s.cam.v<10?'Casi no has frenado':'Has frenado un '+s.cam.v+' %')+' entre la mejor repetición y la última. De ahí sale lo marcado; cámbialo si no te cuadra.</p>':'')+'</div>';}).join('')+'</div>';
  }
  h+='<div class="fo-sig">'+V.th(ai.slug,'g')+'<span class="grow"><span class="label">Después</span><b>'+esc(M.nom(ai))+'</b><span class="small muted num">'+(ai.b?esc(ai.k&&ai.k.o||''):'Serie '+(n+1)+' de '+ai.sets+' · '+ai.target[Math.min(n,ai.target.length-1)]+(sec(ai.slug)?' s':' rep')+(ai.pload>0?' con '+M.kgs(ai.slug,ai.pload):''))+'</span></span></div>'+bombeo(o);
  return h+'<div class="fo-pie"><div class="row"><button class="btn grow" data-ss="rest-" aria-label="Quitar 15 segundos">−15</button><button class="btn primary grow" style="flex:2" data-ss="rest-skip">Seguir ya</button><button class="btn grow" data-ss="rest+" aria-label="Añadir 15 segundos">+15</button></div><div class="fo-he"><button data-fo="deshaz">'+IC.atr+'Deshacer</button></div></div>';
}
/* Mientras descansas, tu cuerpo en 3D con lo que llevas trabajado en esta sesión */
function bombeo(o){
  var V3=raiz.KPVisor,B=raiz.KPCuerpo;if(!V3||!V3.hay()||!o.sets.length)return '';
  /* Si la serie se ha hecho con la cámara, lo que se enseña es la propia serie */
  var u=o.sets[o.sets.length-1],t3=raiz.KPSerie&&raiz.KPSerie.ultima(u.slug);if(t3&&t3.t>u.at-9e4)return raiz.KPSerie.tarjeta(t3);
  if(PT.es('ap')&&raiz.innerHeight<600)return '';var c=B.carga(o);
  return V3.giratorio(function(m){var x=Math.min(1,(c[m]||0)/6);if(x<.04)return null;x=.28+.72*x;return 'rgb('+[[96,235],[52,67],[34,50]].map(function(a){return Math.round(a[0]+(a[1]-a[0])*x);}).join(',')+')';},'fo-c3');
}
function trasIntento(o,it,u){
  var r=o.res||{},t=it.b==='meet'?(r.ok?'Válido: '+M.kgs(it.slug,r.kg):'Nulo'):it.b==='rec'?(r.ok?'Limpia':'Esta no cuenta'):r.v>=1?r.v+' segundos':'Se fue pronto';
  return '<div class="fo-res '+(r.ok?'ok':'ko')+'">'+(it.b==='meet'?luces(r.ok):'')+'<b>'+t+'</b>'+(it.b==='int'&&r.v>=1?'<div class="row" style="justify-content:center"><button class="btn sm" data-fo="in-corr" data-v="-1">−1 s</button><button class="btn sm" data-fo="in-corr" data-v="1">+1 s</button></div>':'')+'</div>'+puntos(it,o.items.indexOf(it));
}
function luces(ok){return '<div class="luz3" aria-hidden="true"><i class="'+(ok?'ok':'ko')+'"></i><i class="'+(ok?'ok':'ko')+'"></i><i class="'+(ok?'ok':'ko')+'"></i></div>';}
/* Un punto por intento: lleno si vale */
function puntos(it,i){
  var o=o_(),l=(o.hx||{})[i]||[],g=it.k&&it.k.g||1,h='';for(var j=0;j<Math.max(it.sets,l.length);j++){var x=l[j];h+='<i class="'+(x==null?(j===l.length?'ya':''):(it.b==='int'?x>=g:x>0)?'ok':'ko')+'">'+(x!=null&&it.b==='int'&&x>0?x:'')+'</i>';}
  return '<div class="pts3 gr" role="img" aria-label="'+l.filter(function(x){return it.b==='int'?x>=g:x>0;}).length+' aciertos de '+l.length+' intentos">'+h+'</div>';
}

/* ===== Registrar sin formulario ===== */
function mete(i,d){var o=o_(),it=o.items[i],s=Object.assign({ix:i,slug:it.slug,n:K.setsDone(i).length+1,load:0,at:Date.now(),feel:'j'},d);o.sets.push(s);return s;}
function anota(i,v){var o=o_();o.hx=o.hx||{};(o.hx[i]=o.hx[i]||[]).push(v);if(!v){o.fallos=o.fallos||{};o.fallos[i]=(o.fallos[i]||0)+1;}}
function pasa(i,rs){var o=o_();o.ult=i;o.bl=null;if(S().ui.foco1&&K.completo(i))S().ui.foco1=false;K.avanza(i,rs);}

/* ===== Minuto a minuto ===== */
function emom(it,i){
  var o=o_(),b=o.bl&&o.bl.ix===i?o.bl:null,h=cabeza(it,it.sets+' minutos · '+M.porMin(it)+' cada minuto');
  if(!b)return h+'<div class="fo-num solo"><b class="num">'+M.porMin(it)+'</b><span>al empezar cada minuto</span></div>'+porque(it)+'<div class="fo-pie"><button class="btn primary big" data-fo="em-go">Empezar</button><div class="fo-he"><button data-ss="swap">'+IC.cam2+'Cambiar</button>'+(o.sets.length?'<button data-fo="deshaz">'+IC.atr+'Deshacer</button>':'')+'</div></div>';
  return '<div class="fo-em"><div class="label" id="em-l">Preparado</div><div class="fo-gr num" id="em-t">5</div><div class="pbar"><i id="em-b" style="width:0"></i></div></div><button class="fo-fig ch" data-ex="'+esc(it.slug)+'">'+V.figura(it.slug,asp(2.2))+'</button><div class="fo-num"><button data-fo="em-r" data-v="-1" aria-label="Me ha faltado una">−</button><div><b class="num" id="em-r">'+it.target[0]+'</b><span>'+esc(K.spoken(it.slug))+'</span></div><button data-fo="em-r" data-v="1" aria-label="Una de más">+</button></div><p class="small muted" style="text-align:center">Hazlas del tirón y descansa lo que quede. Si te falta alguna, réstala.</p><div class="pts3 gr" id="em-p">'+emPuntos(it,b)+'</div><div class="fo-pie">'+btn('Parar aquí','em-fin','ghost')+'</div>';
}
function emPuntos(it,b){var h='',m=emMin(b);for(var j=0;j<it.sets;j++){var r=b.r[j]!=null?b.r[j]:it.target[j];h+='<i class="'+(j<m?(r>=it.target[j]?'ok':'ko'):j===m?'ya':'')+'"></i>';}return h;}
function emMin(b){return Math.floor((Date.now()-b.t0)/6e4);}
function emLog(i,b,hasta){var it=o_().items[i],n=K.setsDone(i).length;for(;n<Math.min(hasta,it.sets);n++){var r=b.r[n]!=null?b.r[n]:it.target[n];if(r>0)mete(i,{reps:r,load:it.pload||0,at:b.t0+(n+1)*6e4});else mete(i,{reps:0,load:0});}}
function emTic(it,i,b){
  var t=$('em-t'),ah=Date.now(),l=$('em-l');if(!t)return;
  if(ah<b.t0){var c=Math.ceil((b.t0-ah)/1000);if(c!==ui.c){ui.c=c;K.tone(660,.09);}t.textContent=c;l.textContent='Preparado';return;}
  var m=emMin(b),q=60-((ah-b.t0)%6e4)/1000,c2=Math.ceil(q);
  if(m>=it.sets){emLog(i,b,it.sets);K.fanfarria();K.say('Bloque terminado. Buen trabajo.');pasa(i,90);return;}
  t.textContent=c2;$('em-b').style.width=((60-q)/60*100).toFixed(1)+'%';l.textContent='Minuto '+(m+1)+' de '+it.sets;
  if(b.m!==m){b.m=m;emLog(i,b,m);K.saveOpen();K.tone(1046,.25,.18);K.vib(90);var r=it.target[m];$('em-r').textContent=b.r[m]!=null?b.r[m]:r;$('em-p').innerHTML=emPuntos(it,b);K.say(m===0?'¡Vamos! '+r+' por minuto.':m===it.sets-1?'Último minuto. '+r+'.':m===Math.floor(it.sets/2)?'Mitad. '+r+'.':'Minuto '+(m+1)+'. '+r+'.');}
  if(c2<=3&&c2!==ui.c){ui.c=c2;K.tone(660,.08);}else if(c2>3)ui.c=0;
}

/* ===== Intentos de equilibrio ===== */
function intento(it,i){
  var o=o_(),b=o.bl&&o.bl.ix===i?o.bl:null,g=it.k.g||it.target[0],l=(o.hx||{})[i]||[],cam=V.camDe(it.slug);
  if(b)return '<div class="fo-hold hold '+(b.ok?'ok':'')+'"><div class="label" id="in-l">Sube</div><div class="hold-t num" id="in-t">3</div><div class="hold-goal num">Vale con '+g+' s</div><div class="pbar"><i id="in-b" style="width:0"></i></div></div>'+V.figura(it.slug,asp(1.6))+'<div class="fo-pie"><button class="btn primary big alto" data-fo="in-fin">Abajo</button></div>';
  return cabeza(it,'Intento '+(l.length+1)+' de '+it.sets)+'<div class="fo-num solo"><b class="num">'+g+'</b><span>segundos para que cuente</span></div>'+puntos(it,i)+porque(it)+'<div class="fo-pie"><button class="btn primary big" data-fo="in-go">Subo</button><div class="fo-he">'+(cam?'<button data-fo="in-cam">'+IC.cam+'Que cuente la cámara</button>':'')+(l.length?'<button data-fo="deshaz">'+IC.atr+'Deshacer</button><button data-fo="blq-fin">'+IC.x+'Dejarlo aquí</button>':'<button data-ss="swap">'+IC.cam2+'Cambiar</button>')+'</div></div>';
}
function inTic(it,b){
  var t=$('in-t');if(!t)return;var ah=Date.now();if(ah<b.t0){var c=Math.ceil((b.t0-ah)/1000);if(c!==ui.c){ui.c=c;K.tone(660,.08);}t.textContent=c;return;}
  var g=it.k.g||it.target[0],s=(ah-b.t0)/1000;if(!b.go){b.go=1;K.tone(1046,.2,.16);K.vib(60);$('in-l').textContent='Aguanta';}
  t.textContent=Math.floor(s);$('in-b').style.width=Math.min(100,s/g*100)+'%';if(s>=g&&!b.ok){b.ok=1;K.tone(1174,.3,.16);K.vib([80,50,80]);K.say('¡Vale!');var h=document.querySelector('.fo-hold');if(h)h.classList.add('ok');}
}
function inGuarda(i,v){var o=o_(),it=o.items[i],g=it.k.g||it.target[0];anota(i,v);if(v>0)mete(i,{seconds:v});o.res={v:v,ok:v>=g};}

/* ===== Habilidades: sale o no sale ===== */
function habilidad(it,i){
  var o=o_(),l=(o.hx||{})[i]||[],cb=it.k&&it.k.combo;
  return (cb?'<div class="fo-n fo-cb"><h2>Tu combinación</h2><p class="num">Pase '+(l.length+1)+' de '+it.sets+'</p></div>'+combo():cabeza(it,'Intento '+(l.length+1)+' de '+it.sets))+puntos(it,i)+(it.k?'<p class="fo-pq">'+esc(it.k.x||it.k.pq||'')+'</p>':'')+'<div class="fo-pie"><div class="row"><button class="btn big no3" data-fo="rec" data-v="0">'+(cb?'Caída':'No salió')+'</button><button class="btn primary big" data-fo="rec" data-v="1">Limpia</button></div><div class="fo-he">'+(l.length?'<button data-fo="deshaz">'+IC.atr+'Deshacer</button><button data-fo="blq-fin">'+IC.x+'Dejarlo aquí</button>':cb?'<button data-fo="blq-fin">'+IC.x+'Hoy no</button>':'<button data-ss="swap">'+IC.cam2+'Cambiar</button>')+'</div></div>';
}
function puerta(){
  var c=ui.pu||{};return '<div class="fo-pu"><div class="label">Antes de soltar las manos</div><h2>Tres cosas</h2>'+[['b','La barra es firme, está seca y la conozco'],['s','Debajo y detrás hay colchoneta, arena o césped'],['a','Hay alguien cerca']].map(function(x){return '<button class="chk3" data-fo="pu" data-v="'+x[0]+'" aria-pressed="'+!!c[x[0]]+'"><i></i>'+x[1]+'</button>';}).join('')+'<p class="small muted">El freestyle es donde más gente se lesiona. Si falta algo, hoy se entrena la fuerza y las sueltas esperan.</p></div><div class="fo-pie"><button class="btn primary big" data-fo="pu-ok"'+(c.b&&c.s&&c.a?'':' disabled')+'>Todo listo</button><button class="btn ghost" data-fo="pu-no">Hoy sin sueltas</button></div>';
}
/* Constructor de combinaciones */
function nivelEl(e){var s=e[2],v=M.vale(s);return v>0||e[3]<=2||e[3]<=1+Math.floor(M.valeI(X.DOM)/6);}
function baraja(){
  var p=E.ELEM.filter(nivelEl),r=function(t){var l=p.filter(function(e){return e[1]===t;});return l.length?E.ELEM.indexOf(l[Math.floor(Math.random()*l.length)]):null;},o=[r('fue'),r('din'),r('est'),r('din'),r('est')].filter(function(x,i,a){return x!=null&&a.indexOf(x)===i;});return o;
}
function combo(){
  var e=M.ent(),c=o_().combo||(o_().combo=(e.combo&&e.combo.l||baraja()).slice());
  return '<div class="cmb3">'+c.map(function(j,i){var x=E.ELEM[j];return (i?'<i aria-hidden="true">→</i>':'')+'<button data-fo="cb-q" data-v="'+i+'" aria-label="Quitar '+esc(x[0])+'">'+V.th(x[2])+'<span>'+esc(x[0])+'</span></button>';}).join('')+'<button class="mas" data-fo="cb-mas" aria-label="Añadir un elemento">+</button></div><div class="row" style="justify-content:center"><button class="btn sm" data-fo="cb-bar">Otra combinación</button></div>';
}

/* ===== Circuito contrarreloj, con fantasma ===== */
function carrera(it,i){
  var o=o_(),r=M.rutina(it.rut),b=o.bl&&o.bl.ix===i?o.bl:null,rec=M.ent()['rec:'+it.rut],tot=M.suma(r.e.map(function(x){return x[1];}));
  if(!b)return '<div class="fo-rut"><div class="label">Contrarreloj</div><h2>'+esc(r.n)+'</h2><p class="small">'+esc(r.x)+'</p><div class="fo-dos">'+dato('Repeticiones',tot)+dato(rec?'Tu marca':'Marca',rec?K.clock(rec.t):'—','hoy')+'</div><ol class="est3">'+r.e.map(function(x){return '<li>'+V.th(x[0])+'<b class="num">'+x[1]+'</b><span>'+esc(K.spoken(x[0]))+(x[2]?' con '+x[2]+' kg':'')+'</span></li>';}).join('')+'</ol></div><div class="fo-pie"><button class="btn primary big" data-fo="ra-go">'+(rec?'Correr contra mi marca':'Empezar')+'</button><div class="fo-he"><button data-fo="ra-otra">'+IC.cam2+'Otra rutina</button><button data-fo="blq-fin">'+IC.x+'Hoy no</button></div></div>';
  var x=r.e[b.i],z=r.e[b.i+1];
  return '<div class="fo-ra"><div class="fo-gr num" id="ra-t">0:00</div>'+(rec?'<div class="pis3"><div><small>Tú</small><i id="ra-y" style="width:0"></i></div><div class="f"><small>'+K.clock(rec.t)+'</small><i id="ra-f" style="width:0"></i></div></div>':'<div class="pis3"><div><small>Tú</small><i id="ra-y" style="width:0"></i></div></div>')+'<div class="label num">Estación '+(b.i+1)+' de '+r.e.length+'<span id="ra-d"></span></div><button class="fo-fig ch" data-ex="'+esc(x[0])+'">'+V.figura(x[0],asp(2.2))+'</button><div class="fo-num solo"><b class="num">'+x[1]+'</b><span>'+esc(K.spoken(x[0]))+(x[2]?' con '+x[2]+' kg':'')+'</span></div><p class="small muted num" style="text-align:center">'+(z?'Después, '+z[1]+' × '+esc(K.spoken(z[0])):'Última estación')+'</p></div><div class="fo-pie"><button class="btn primary big alto" data-fo="ra-sig">Hecho</button><div class="fo-he">'+(b.i?'<button data-fo="ra-atr">'+IC.atr+'Estación anterior</button>':'')+'<button data-fo="ra-par">'+IC.x+'Abandonar</button></div></div>';
}
function raTic(it,b){
  var t=$('ra-t');if(!t)return;var ah=Date.now();if(ah<b.t0){var c=Math.ceil((b.t0-ah)/1000);if(c!==ui.c){ui.c=c;K.tone(660,.09);}t.textContent=c;return;}
  if(!b.go){b.go=1;K.tone(1046,.4,.2);K.vib(120);K.say('¡Ya!');}
  var s=(ah-b.t0)/1000,r=M.rutina(it.rut),rec=M.ent()['rec:'+it.rut],ac=[0],tot=0;r.e.forEach(function(x){tot+=x[1];ac.push(tot);});t.textContent=K.clock(s);$('ra-y').style.width=(ac[b.i]/tot*100).toFixed(1)+'%';
  if(rec&&rec.sp&&$('ra-f')){var j=0;while(j<rec.sp.length&&rec.sp[j]<s)j++;var a=j?rec.sp[j-1]:0,z=rec.sp[j]||rec.t,p=j>=rec.sp.length?1:(ac[j]+(ac[j+1]-ac[j])*Math.min(1,(s-a)/Math.max(1,z-a)))/tot;$('ra-f').style.width=(p*100).toFixed(1)+'%';
    var d=$('ra-d');if(d&&b.i){var q=b.sp[b.i-1]-rec.sp[b.i-1];d.textContent=' · '+(q<=0?'−':'+')+K.clock(Math.abs(q));d.className=q<=0?'ok':'ko';}}
}
function raFin(i,b,ab){
  var o=o_(),it=o.items[i],r=M.rutina(it.rut),e=M.ent(),k='rec:'+it.rut,rec=e[k],n=ab?b.i:r.e.length,t=b.sp.length?b.sp[b.sp.length-1]:0;
  for(var j=0;j<n;j++){var x=r.e[j];o.sets.push({ix:i,slug:x[0],n:j+1,load:x[2]||0,at:b.t0+b.sp[j]*1000,feel:'j',reps:x[1]});}
  if(ab){it.fin=1;}else{var mj=!rec||t<rec.t;o.carr={rut:it.rut,t:Math.round(t),antes:rec?rec.t:null,mj:mj};if(mj)e[k]={t:Math.round(t),sp:b.sp.map(function(x){return Math.round(x);}),at:Date.now()};K.saveState();K.fanfarria();K.vib([80,60,80,60,240]);K.say(mj&&rec?'¡Nueva marca! '+K.clock(t).replace(':',' minutos ')+'.':'Tiempo: '+K.clock(t).replace(':',' minutos ')+'.');K.toast(mj&&rec?'¡Nueva marca: '+K.clock(t)+'!':'Tiempo: '+K.clock(t));}
  pasa(i,120);
}

/* ===== Competición de lastre: tres intentos ===== */
function mtKg(it,i){var o=o_();o.mt=o.mt||{};if(o.mt[i]==null)o.mt[i]=it.pload||0;return o.mt[i];}
function competi(it,i){
  var o=o_(),l=(o.hx||{})[i]||[],kg=mtKg(it,i),bar=it.slug===X.SQB,mj=0;K.setsDone(i).forEach(function(s){mj=Math.max(mj,s.load);});
  return cabeza(it,'Intento '+(l.length+1)+' de 3')+'<div class="fo-kg g"><button data-fo="mt-kg" data-v="-1.25" aria-label="Menos peso">−</button><label><b class="num" id="mt-v">'+(bar?'':'+')+K.fmtN(kg)+'</b><span>kg'+(bar?'':' · '+Math.round(kg/M.peso()*100)+' % de tu peso')+'</span></label><button data-fo="mt-kg" data-v="1.25" aria-label="Más peso">+</button></div><div class="fo-dis" id="fo-dis">'+P3.discos(kg,bar)+'</div><p class="fo-pq">'+(l.length===0?'El primero es para asegurar: un peso que harías cualquier día.':l.length===1?(mj?'El segundo, serio. Descansa lo que haga falta.':'Mismo peso y con calma. Un nulo no cambia nada.'):mj?'El tercero es para ti.':'Asegura uno. Baja si hace falta.')+'</p>'+(mj?'<p class="small muted num" style="text-align:center">Mejor intento: '+(bar?'':'+')+K.fmtN(mj)+' kg</p>':'')+'<div class="fo-pie"><div class="row"><button class="btn big no3" data-fo="mt" data-v="0">Nulo</button><button class="btn primary big" data-fo="mt" data-v="1">Válido</button></div><div class="fo-he">'+(l.length?'<button data-fo="deshaz">'+IC.atr+'Deshacer</button><button data-fo="blq-fin">'+IC.x+'Me quedo aquí</button>':'<button data-fo="blq-fin">'+IC.x+'Hoy no</button>')+'</div></div>';
}

/* ===== Calentamiento ===== */
function calor(){
  var o=o_(),l=o.cal,j=o.calI||0,x=l[j],n=l[j+1];
  if(o.calT==null)return '<div class="fo-pu"><div class="label">Antes de empezar</div><h2>Calentamiento</h2><p class="muted num">'+Math.round(l.reduce(function(a,y){return a+y[1]+4;},0)/60)+' minutos. Lo llevo yo: sigue la figura.</p><ol class="est3">'+l.map(function(y){return '<li>'+V.th(y[0])+'<b class="num">'+y[1]+' s</b><span>'+esc(K.spoken(y[0]))+'</span></li>';}).join('')+'</ol></div><div class="fo-pie"><button class="btn primary big" data-fo="ca-go">Empezar</button><button class="btn ghost" data-fo="ca-no">Ya vengo caliente</button></div>';
  return '<div class="fo-aro m"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="aro-b" stroke-width="5"/><circle cx="60" cy="60" r="52" class="aro-v" id="ca-a" stroke-width="5" stroke-dasharray="326.7" transform="rotate(-90 60 60)"/></svg><div><span class="label">'+(j+1)+' de '+l.length+'</span><b class="num" id="ca-t">'+x[1]+'</b></div></div><button class="fo-fig" data-ex="'+esc(x[0])+'">'+V.figura(x[0],asp(1.7))+'</button><div class="fo-n"><h2>'+esc(K.spoken(x[0]))+'</h2><p class="small muted">'+(n?'Después, '+esc(M.minus(K.spoken(n[0]))):'Y a entrenar')+'</p></div><div class="fo-pie"><button class="btn primary big" data-fo="ca-sig">Siguiente</button><button class="btn ghost" data-fo="ca-no">Saltar el calentamiento</button></div>';
}
function caPon(j){var o=o_();if(j>=o.cal.length){caFin();return;}o.calI=j;o.calT=Date.now()+(j?3000:1500);K.saveOpen();K.say(K.spoken(o.cal[j][0])+', '+o.cal[j][1]+' segundos.');pinta();}
function caFin(){var o=o_();o.calOk=1;delete o.calT;K.saveOpen();pinta();K.say('A entrenar. '+dice(ix()));}
function caTic(){
  var o=o_(),t=$('ca-t');if(!t||o.calT==null)return;var x=o.cal[o.calI||0],s=(Date.now()-o.calT)/1000,q=x[1]-Math.max(0,s);if(s>=x[1]){K.tone(880,.18);K.vib(60);caPon((o.calI||0)+1);return;}
  t.textContent=Math.ceil(q);$('ca-a').setAttribute('stroke-dashoffset',(326.7*(1-q/x[1])).toFixed(1));var c=Math.ceil(q);if(c<=3&&c!==ui.c){ui.c=c;K.tone(660,.07);}
}
/* Lo que dice la voz al llegar a un ejercicio */
function dice(i){var it=o_().items[i],k=it.k||{};if(!it.b)return K.sayTarget(i);var n=K.spoken(it.slug);return it.b==='emom'?n+'. '+it.target[0]+' cada minuto durante '+it.sets+' minutos.':it.b==='int'?n+'. '+it.sets+' intentos de '+(k.g||it.target[0])+' segundos.':it.b==='rec'?n+'. '+it.sets+' intentos.':it.b==='rut'?'Contrarreloj: '+M.rutina(it.rut).n+'.':it.b==='max'?n+'. Al máximo.':n+'. Tres intentos.';}

/* ===== Final ===== */
var ESF=[[3,'Paseo','Podría repetirlo entero'],[5,'Cómodo','Me quedaban varias en cada serie'],[7,'Exigente','Un par en la recámara'],[9,'Muy duro','Casi no llego'],[10,'Al límite','No había ni una más']];
function final(){
  var o=o_(),fa=o.items.filter(function(_,i){return !K.completo(i);}).length,e=S().ui.eff,r=o.items.length-fa;
  if(!o.sets.length&&!(o.fallos&&Object.keys(o.fallos).length))return '<div class="fo-pu"><h2>Aún no hay nada apuntado</h2><p class="muted">Haz al menos una serie, o descarta el entreno.</p></div><div class="fo-pie">'+btn('Seguir entrenando','sigue','primary big')+'<button class="btn ghost" data-ss="discard" style="color:var(--danger)">Descartar</button></div>';
  if(o.test){var ts=o.sets[o.sets.length-1],tb=ts.seconds||ts.reps;return '<div class="fo-pu" style="text-align:center"><div class="label">Prueba de máximo</div><h2>'+esc(K.spoken(ts.slug))+'</h2><div class="fo-num solo"><b class="num">'+tb+'</b><span>'+(ts.seconds?'segundos':tb===1?'repetición':'repeticiones')+'</span></div></div><div class="fo-pie">'+btn('Guardar','guarda','primary big')+btn('Deshacer','deshaz','ghost')+'</div>';}
  return '<div class="fo-pu"><div class="label">'+(fa?'Paras aquí':'Sesión completa')+'</div><h2>'+(fa?r+' de '+o.items.length+' ejercicios':'Hecho')+'</h2><p class="muted num">'+K.plural(o.sets.length,'serie','series')+' en '+K.plural(Math.max(1,Math.round((Date.now()-o.startedAt)/6e4)),'minuto','minutos')+'</p><div class="label">¿Cómo de dura ha sido?</div><div class="esf3">'+ESF.map(function(x){return '<button data-fo="esf" data-v="'+x[0]+'" aria-pressed="'+(e===x[0])+'"><b>'+x[1]+'</b><span class="small muted">'+x[2]+'</span></button>';}).join('')+'</div><textarea class="input" id="fin-notes" maxlength="400" rows="2" placeholder="Algo que recordar (opcional)">'+esc(S().ui.nota||'')+'</textarea></div><div class="fo-pie">'+btn('Guardar entreno','guarda','primary big')+(fa||S().ui.acaba?btn('Seguir entrenando','sigue','ghost'):'<button class="btn ghost" data-ss="add">Añadir otro ejercicio</button>')+'</div>';
}

/* ===== Menú ===== */
function menu(){
  var o=o_();K.modal('<div class="sh"><h3 class="grow">'+esc(o.name)+'</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb">'+lista_()+'<div class="row wrap"><button class="btn sm" data-ss="add" data-close-m="1">Añadir ejercicio</button>'+btn('Ver como lista','lista','sm')+'</div><button class="btn primary" data-fo="acaba">Terminar aquí</button><button class="btn ghost" data-ss="discard" style="color:var(--danger)">Descartar entreno</button></div>',{label:'Entreno'});
}

/* ===== Reloj: lo llama app.js diez veces por segundo ===== */
function tic(){
  var o=o_();if(!o||!S().ui.session||!activo())return;if(o.cal&&!o.calOk&&o.calT!=null){caTic();return;}
  var b=o.bl;if(!b||o.restEndAt>Date.now()||!o.items[b.ix])return;var it=o.items[b.ix];if(b.ix!==ix())return;if(it.b==='emom')emTic(it,b.ix,b);else if(it.b==='int')inTic(it,b);else if(it.b==='rut')raTic(it,b);
}

/* ===== Botones ===== */
function accion(a,el){
  var o=o_(),v=el.getAttribute('data-v'),i=ix(),it=o&&o.items[i];if(!o)return;
  if(a==='menu')menu();
  else if(a==='ir'){K.closeModal();o.restEndAt=0;o.bl=null;S().ui.hold=null;S().ui.acaba=false;S().ui.extra=K.completo(+v);if(o.cal&&!o.calOk){o.calOk=1;delete o.calT;}S().ui.activeIx=+v;S().ui.draft=null;K.saveOpen();pinta();}
  else if(a==='foco1'){S().ui.foco1=true;S().ui.activeIx=+v;S().ui.draft=null;if(o.cal)o.calOk=1;o.restEndAt=0;K.saveOpen();pinta();}
  else if(a==='lista'){S().ui.foco1=false;S().state.aj.vista='lista';K.saveState();K.closeModal();if(o.cal)o.calOk=1;o.bl=null;K.saveOpen();K.renderSession();}
  else if(a==='acaba'){K.closeModal();o.restEndAt=0;o.bl=null;S().ui.hold=null;S().ui.acaba=true;if(o.cal)o.calOk=1;K.saveOpen();pinta();}
  else if(a==='sigue'){S().ui.acaba=false;S().ui.activeIx=K.firstPending();S().ui.draft=null;pinta();}
  else if(a==='esf'){var tx=$('fin-notes');S().ui.nota=tx?tx.value:'';S().ui.eff=+v;pinta();}
  else if(a==='guarda'&&o.test){S().ui.acaba=false;K.saveFinish(null,'');}
  else if(a==='guarda'){if(!S().ui.eff){K.toast('Dime cómo de dura ha sido');var q=document.querySelector('.esf3');if(q)q.scrollIntoView({block:'center'});return;}var n=$('fin-notes'),ef=S().ui.eff;S().ui.eff=null;S().ui.nota='';S().ui.acaba=false;S().ui.extra=false;K.saveFinish(ef,n?n.value.trim():'');}
  else if(a==='kg'){ui.kg=true;K.leeInputs();pinta();ui.kg=false;}
  else if(a==='sens'){var s=o.sets[+el.getAttribute('data-i')];if(!s)return;if(o.items[s.ix].b==='emom')K.setsDone(s.ix).forEach(function(x){x.feel=v;});else{s.feel=v;delete s.vel;}K.saveOpen();el.parentNode.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',b===el);});K.vib(12);}
  else if(a==='corr'){var s2=o.sets[+el.getAttribute('data-i')];if(!s2)return;var f=s2.seconds!=null&&!s2.reps?'seconds':'reps';s2[f]=Math.max(1,(s2[f]||0)+(+v));K.saveOpen();el.parentNode.querySelector('b').textContent=(f==='seconds'?s2[f]+' s':s2[f])+(s2.load?' · '+M.kgs(s2.slug,s2.load):'');K.vib(10);}
  else if(a==='deshaz')deshaz();
  else if(a==='blq-fin'){it.fin=1;pasa(i,K.setsDone(i).length?60:0);}
  /* minuto a minuto */
  else if(a==='em-go'){K.unlockAudio();K.takeWake();o.bl={ix:i,t0:Date.now()+5000,r:{}};ui.c=null;K.saveOpen();pinta();}
  else if(a==='em-r'){var b=o.bl;if(!b)return;var m=Math.max(0,emMin(b)),r=b.r[m]!=null?b.r[m]:it.target[Math.min(m,it.target.length-1)];b.r[m]=Math.max(0,r+(+v));$('em-r').textContent=b.r[m];K.vib(12);K.saveOpen();}
  else if(a==='em-fin'){var b2=o.bl;K.ask('¿Parar el bloque?','Se guardan los minutos completos.','Parar',false).then(function(ok){if(!ok||!o_())return;emLog(i,b2,Math.max(0,emMin(b2)));it.fin=1;pasa(i,60);});}
  /* equilibrio */
  else if(a==='in-go'){K.unlockAudio();K.takeWake();o.restEndAt=0;o.bl={ix:i,t0:Date.now()+3000};ui.c=null;K.saveOpen();pinta();}
  else if(a==='in-fin'){var b3=o.bl;if(!b3)return;var sg=Math.max(0,Math.floor((Date.now()-b3.t0)/1000-.6));inGuarda(i,sg);pasa(i,it.prest!=null?it.prest:30);}
  else if(a==='in-corr'){var u=o.sets[o.sets.length-1],q2=o.ult,hx=o.hx&&o.hx[q2];if(!u||!hx)return;u.seconds=Math.max(1,u.seconds+(+v));hx[hx.length-1]=u.seconds;o.res={v:u.seconds,ok:u.seconds>=(o.items[q2].k.g||o.items[q2].target[0])};K.saveOpen();pinta();}
  else if(a==='in-cam')camara(i);
  /* habilidades */
  else if(a==='rec'){K.unlockAudio();var ok=v==='1';anota(i,ok?1:0);if(ok){if(sec(it.slug))mete(i,{seconds:3});else mete(i,it.k&&it.k.fa&&it.k.fi<(it.k.fu||0)?{reps:1,parc:1}:{reps:it.k&&it.k.r||1});K.tone(1174,.2,.14);}o.res={ok:ok};if(it.k&&it.k.combo&&ok)M.ent().combo={l:o.combo,t:Date.now()};K.vib(ok?[40,40,90]:30);pasa(i,it.prest!=null?it.prest:60);}
  else if(a==='pu'){ui.pu=ui.pu||{};ui.pu[v]=!ui.pu[v];pinta();}
  else if(a==='pu-ok'){o.seg=1;ui.pu=null;K.saveOpen();pinta();}
  else if(a==='pu-no'){ui.pu=null;o.items.forEach(function(x){if(x.b==='rec')x.fin=1;});S().ui.activeIx=K.firstPending();S().ui.draft=null;K.saveOpen();pinta();}
  else if(a==='cb-bar'){o.combo=baraja();K.saveOpen();pinta();}
  else if(a==='cb-q'){if(o.combo.length>2){o.combo.splice(+v,1);K.saveOpen();pinta();}else K.toast('Deja al menos dos elementos');}
  else if(a==='cb-mas')elementos();
  else if(a==='cb-pon'){K.closeModal();if(o.combo.length<8)o.combo.push(+v);K.saveOpen();pinta();}
  /* carrera */
  else if(a==='ra-go'){K.unlockAudio();K.takeWake();o.bl={ix:i,t0:Date.now()+5000,i:0,sp:[]};ui.c=null;K.saveOpen();pinta();}
  else if(a==='ra-sig'){var c=o.bl;if(!c||Date.now()<c.t0)return;c.sp.push((Date.now()-c.t0)/1000);c.i++;K.vib(40);K.tone(880,.09);var rt=M.rutina(it.rut);if(c.i>=rt.e.length){raFin(i,c);return;}K.saveOpen();pinta();var nx=rt.e[c.i];K.say(nx[1]+' '+K.spoken(nx[0]));}
  else if(a==='ra-atr'){var c2=o.bl;if(c2&&c2.i){c2.i--;c2.sp.pop();K.saveOpen();pinta();}}
  else if(a==='ra-par'){var c3=o.bl;K.ask('¿Abandonar el circuito?','Se guardan las estaciones hechas. No cuenta como marca.','Abandonar',true).then(function(ok){if(ok&&o_())raFin(i,c3,true);});}
  else if(a==='ra-otra'){var R=E.RUTINAS.filter(function(x){return x.id.slice(-2)===(M.sexo()==='m'?'-f':'-m')||!/-(f|m)$/.test(x.id);}),j=R.map(function(x){return x.id;}).indexOf(it.rut),nr=R[(j+1)%R.length];it.rut=nr.id;it.sets=nr.e.length;it.target=nr.e.map(function(x){return x[1];});it.slug=nr.e[0][0];if(it.k)it.k.o=M.objetivo(it);K.saveOpen();pinta();}
  /* competición */
  else if(a==='mt-kg'){o.mt[i]=Math.max(0,Math.round((mtKg(it,i)+(+v))*100)/100);K.saveOpen();var bar=it.slug===X.SQB;$('mt-v').textContent=(bar?'':'+')+K.fmtN(o.mt[i]);$('fo-dis').innerHTML=P3.discos(o.mt[i],bar);K.vib(8);}
  else if(a==='mt'){K.unlockAudio();var kg=mtKg(it,i),si=v==='1',bw=M.conCuerpo(it.slug)?M.peso():0;anota(i,si?1:0);if(si)mete(i,{reps:1,load:kg,feel:'x'});o.res={ok:si,kg:kg};if(si)o.mt[i]=Math.max(kg+1.25,M.red((bw+kg)*1.025-bw,1.25));K.tone(si?1318:200,.35,.18);K.vib(si?[60,40,60,40,160]:[200]);
    var dobles=o.items.filter(function(x){return x.b==='meet';}).length>1;if(si&&dobles&&o.ent&&o.ent.test){var tt=o.items.every(function(x,z){return x.b!=='meet'||z===i||K.setsDone(z).length>0;});if(tt)M.ent()['rec:meet']={t:Date.now()};}
    pasa(i,it.prest!=null?it.prest:180);}
  /* calentamiento */
  else if(a==='ca-go'){K.unlockAudio();K.takeWake();caPon(0);}
  else if(a==='ca-sig')caPon((o.calI||0)+1);
  else if(a==='ca-no')caFin();
}
function elementos(){
  var g=[['din','Dinámicos'],['fue','Fuerza'],['est','Estáticos']];K.modal('<div class="sh"><h3 class="grow">Añadir a la combinación</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb">'+g.map(function(t){return '<div class="label">'+t[1]+'</div><div class="en-su">'+E.ELEM.map(function(e,j){return e[1]!==t[0]?'':'<button data-fo="cb-pon" data-v="'+j+'">'+V.th(e[2])+'<b>'+esc(e[0])+'</b></button>';}).join('')+'</div>';}).join('')+'</div>',{label:'Elementos'});
}
function deshaz(){
  if(K.deshazCambio())return;
  var o=o_(),u=o.sets[o.sets.length-1],q=o.ult!=null?o.ult:u?u.ix:null;o.restEndAt=0;S().ui.draft=null;S().ui.acaba=false;if(q==null){pinta();return;}var it=o.items[q],hx=o.hx&&o.hx[q];delete it.fin;
  if((it.b==='int'||it.b==='rec'||it.b==='meet')&&hx&&hx.length){var v=hx.pop();if(!v)o.fallos[q]=Math.max(0,(o.fallos[q]||1)-1);else if(u&&u.ix===q)o.sets.pop();}
  else if(it.b==='emom'||it.b==='rut')o.sets=o.sets.filter(function(s){return s.ix!==q;});
  else if(u){o.sets.pop();q=u.ix;}
  o.ult=o.sets.length?o.sets[o.sets.length-1].ix:null;o.bl=null;S().ui.activeIx=q;K.saveOpen();pinta();K.toast('Quitada la última serie de '+K.spoken(it.slug));
}
/* La cámara apunta cada intento de pino sola: bajas, descansas y vuelves a subir sin tocar el móvil */
function camara(i){
  var o=o_(),it=o.items[i],l=(o.hx||{})[i]||[],g=it.k.g||it.target[0];o.bl=null;
  raiz.KPCamara.abre({slug:it.slug,tipo:V.camDe(it.slug),meta:g,serie:'Intento '+(l.length+1)+' de '+it.sets,marca:K.bestSingle(it.slug),
    intento:function(s){if(!o_())return '';inGuarda(i,s);o_().ult=i;K.saveOpen();var n=o_().hx[i].length;if(n>=it.sets)setTimeout(function(){raiz.KPCamara.cierra();if(o_())pasa(i,60);},1600);return 'Intento '+Math.min(it.sets,n+1)+' de '+it.sets;},
    fin:function(){},cierra:function(){if(S().ui.session)K.renderSession();}});
}
raiz.KPFoco={inicia:function(k){K=k;esc=k.esc;$=k.$;},activo:activo,pinta:pinta,tic:tic,accion:accion,dice:dice,fase:function(){return o_()?fase():'';},ui:ui};
})(window);
