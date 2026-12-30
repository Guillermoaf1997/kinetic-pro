/* Kinetic Pro · una app para cada pantalla: columnas, ficha y charla acopladas, teclado, ratón, hoja para imprimir
   y la pantalla grande que sigue en directo el entreno del móvil. Qué tamaño es lo decide el script de index.html (KPTam).
   K es el puente con js/app.js. */
(function(raiz){
'use strict';
var K=null,esc,$,T=raiz.KPTam||{on:{}},ui={que:'',id:{},ayuda:0},DIA=864e5;
function S(){return K.S;}
function es(k){return !!T.on[k];}
function M(){return raiz.KPMotor;}
function V(){return raiz.KPVistas;}

/* ===== Columnas =====
   l = [[columna, html], …] en el orden en que se leen en el móvil. Columna 'c' = ancho completo, 0 = izquierda, 1 = derecha */
function cols(l,cl){
  if(!es('dos'))return l.map(function(x){return x[1]||'';}).join('');
  if(quePanel()==='charla'&&!es('gran'))return l.map(function(x){return x[1]||'';}).join('');
  var c=[[],[]],cab='';l.forEach(function(x){if(!x[1])return;if(x[0]==='c')cab+=x[1];else c[x[0]].push(x[1]);});
  if(!c[0].length||!c[1].length)return cab+c[0].concat(c[1]).join('');
  return cab+'<div class="cols '+(cl||'')+'"><div class="col">'+c[0].join('')+'</div><div class="col">'+c[1].join('')+'</div></div>';
}

/* ===== Panel lateral: la charla en Hoy y Mi plan, la ficha en Ejercicios y Programas ===== */
function quePanel(){
  var u=S().ui,t=u.tab,p=u.ptab0;if(!S().state||u.fuera)return '';
  if(t==='hoy')return es('cha')?'charla':'';if(t==='planes'&&p==='plan')return es('gran')?'charla':'';
  if(t==='ejercicios')return es('pan')?'ej':'';
  if(t==='planes'&&p==='progs')return es('pan')?'prog':'';
  return '';
}
/* Después de pintar cada sección */
function tras(){
  var a=$('lado'),q=quePanel(),u=S().ui;$('app').setAttribute('data-v',u.tab+(u.tab==='planes'?'-'+u.ptab0:''));
  a.hidden=!q;if(q!==ui.que){ui.que=q;a.className=q;a.innerHTML='';}
  $('app').style.setProperty('--lado',q?a.offsetWidth+'px':'0px');
  if(q==='charla'){if(!a.firstChild)raiz.KPEntrenador.charlaEn(a);else raiz.KPEntrenador.charlaPone();}
  else if(q==='ej')K.ficha(ui.id.ej&&K.EXMAP[ui.id.ej]?ui.id.ej:porDefecto());
  else if(q==='prog'){var pl=M().planActivo();var x=ui.id.prog||(pl?pl.id:'res-primera');if(x.indexOf('ruta:')===0)raiz.KPMapa.traza(x.slice(5));else raiz.KPMapa.ver(x);}
  extras();
}
function porDefecto(){var p=M().planActivo(),s=p&&M().prog(p.id).foco,l=document.querySelector('#exlist [data-ex]');return s&&K.EXMAP[s]?s:l?l.getAttribute('data-ex'):'dominadas-pronas-clasicas-pull-ups';}
/* Pone una ventana en el panel si está a la vista. Devuelve si lo ha hecho */
function acopla(k,html,id){
  if(ui.que!==k||S().ui.session||S().ui.editor||$('modal').innerHTML)return false;
  var a=$('lado'),sb=a.querySelector('.sb'),y=ui.id[k]===id&&sb?sb.scrollTop:0;ui.id[k]=id;a.innerHTML=html;sb=a.querySelector('.sb');if(sb)sb.scrollTop=y;V().vivo(a);marca();return true;
}
/* En el mapa la ficha se abre encima, a la derecha, sin tapar ni bloquear el resto */
function lateral(k){return k==='prog'&&es('pan')&&S().ui.tab==='planes'&&S().ui.ptab0==='mapa'&&!S().ui.session;}
/* Señala en la lista lo que enseña el panel */
function marca(){
  var m=$('main'),q=ui.que,id=ui.id[q];if(q!=='ej'&&q!=='prog')return;
  m.querySelectorAll('.exrow[aria-current]').forEach(function(x){x.removeAttribute('aria-current');});
  m.querySelectorAll(q==='ej'?'#exlist [data-ex]':'.pgr[data-v]').forEach(function(x){if(x.getAttribute(q==='ej'?'data-ex':'data-v')===id)x.setAttribute('aria-current','true');});
}

/* ===== Barra ancha del ordenador: accesos, plan y cuenta ===== */
function extras(){
  var n=$('nb-mas'),h='';if(!n)return;if(!es('exp')||!S().state||S().ui.fuera){n.innerHTML='';return;}
  var p=M().planActivo(),q=p&&M().prog(p.id);
  h+='<div class="nb-g"><button data-act="quick">Entreno rápido</button><button data-act="cam-elige">Contar con la cámara</button><button data-kv="act">Apuntar otro deporte</button></div><span class="nb-hueco"></span>';
  if(q)h+='<button class="nb-plan" data-ptab-go="plan" style="--mo:'+M().modo(q.mo).c+'"><b>'+esc(q.n)+'</b><span class="small muted num">Semana '+p.sem+' de '+q.sem+'</span>'+raiz.KPEntrenador.bloques(p)+'</button>';
  h+='<div class="nb-pie">'+(raiz.KPWeb?raiz.KPWeb.pie():'')+'<button data-pt="teclas" aria-label="Atajos de teclado">Atajos <kbd>?</kbd></button></div>';
  n.innerHTML=h;
}

/* ===== Teclado ===== */
function clic(q){var e=document.querySelector(q);if(!e||e.disabled)return false;e.click();return true;}
function ultimo(q){var l=document.querySelectorAll(q),e=l[l.length-1];if(!e)return false;e.click();return true;}
function escribe(t){return !!t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)&&!/^(checkbox|radio)$/.test(t.type)||t.isContentEditable);}
function mueveLista(d){
  var q=ui.que,l=[].slice.call($('main').querySelectorAll(q==='ej'?'#exlist [data-ex]':'.pgr[data-v]'));if(!l.length)return;
  var i=l.map(function(x){return x.getAttribute('aria-current');}).indexOf('true'),e=l[Math.max(0,Math.min(l.length-1,i<0?0:i+d))];e.click();e.scrollIntoView({block:'nearest'});
}
var MAS='[data-ss=step]:not([data-f=load])[data-d="1"],[data-ss=step]:not([data-f=load])[data-d="5"],[data-fo=corr][data-v="1"],[data-fo=em-r][data-v="1"],[data-fo=mt-kg][data-v="1.25"],[data-fo=in-corr][data-v="1"]',
  MEN='[data-ss=step]:not([data-f=load])[data-d="-1"],[data-ss=step]:not([data-f=load])[data-d="-5"],[data-fo=corr][data-v="-1"],[data-fo=em-r][data-v="-1"],[data-fo=mt-kg][data-v="-1.25"],[data-fo=in-corr][data-v="-1"]';
function enEntreno(e,k,t){
  var num=t.id==='in-main'||t.id==='in-load',ok=true,o='#overlay ';if(escribe(t)&&!num)return false;
  if(k==='Enter'||k===' '&&!num){if(t.tagName==='BUTTON')return false;if(num)t.blur();ok=clic(o+'.fo-pie .btn.primary')||clic(o+'.descansa [data-ss=rest-skip]')||clic(o+'.ex.active .btn.primary.big')||clic(o+'.btn.primary.big');}
  else if(k==='ArrowUp'||k==='+'||k==='ArrowRight'&&!num)ok=t.id==='in-load'?clic(o+'[data-f=load][data-d^="1"],'+o+'[data-f=load][data-d^="2"]'):ultimo(o+MAS.split(',').join(','+o));
  else if(k==='ArrowDown'||k==='-'&&!num||k==='ArrowLeft'&&!num)ok=t.id==='in-load'?clic(o+'[data-f=load][data-d^="-"]'):ultimo(o+MEN.split(',').join(','+o));
  else if(num)return false;
  else if(/^[1-5]$/.test(k)){var l=document.querySelectorAll(o+'[data-fo=sens],'+o+'[data-fo=esf]'),n=l.length>5?l.length-3:0;if(!l[n+ +k-1])return false;l[n+ +k-1].click();}
  else if(k==='z'||k==='Backspace')ok=clic(o+'[data-fo=deshaz]')||clic(o+'[data-ss=undo]');
  else if(k==='c')ok=clic(o+'[data-ss=camara],'+o+'[data-fo=in-cam]');
  else if(k==='k')ok=clic(o+'[data-fo=kg]')||!!$('in-load')&&($('in-load').focus(),true);
  else if(k==='x')ok=clic(o+'[data-ss=swap]');
  else if(k==='m')ok=clic(o+'[data-fo=menu]');
  else if(k==='n')ok=clic(o+'[data-fo=rec][data-v="0"],'+o+'[data-fo=mt][data-v="0"]');
  else return false;
  return ok;
}
document.addEventListener('keydown',function(e){
  if(!K||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.isComposing||!S().state||S().ui.fuera)return;
  var t=e.target,k=e.key.length===1?e.key.toLowerCase():e.key,u=S().ui,ok=false;
  if(raiz.KPCamara&&raiz.KPCamara.abierta()||document.querySelector('.celebra'))return;
  if(u.espejo){if(k==='f')ok=pantallaCompleta()||true;}
  else if($('modal').innerHTML){if(k==='Enter'&&document.querySelector('.pleno [data-e3=en-sigue]')&&t.tagName!=='BUTTON'){if(escribe(t))t.blur();ok=clic('.pleno [data-e3=en-sigue]');}}
  else if(u.editor)return;
  else if(u.session)ok=enEntreno(e,k,t)||k==='f'&&!escribe(t)&&(pantallaCompleta(),true);
  else if(escribe(t)){if(t.id==='q'&&/^Arrow(Down|Up)$/.test(k)&&ui.que==='ej'){mueveLista(k==='ArrowDown'?1:-1);ok=true;}else return;}
  else if(/^[1-5]$/.test(k)){location.hash=['#hoy','#ejercicios','#planes','#sesiones','#perfil'][+k-1];ok=true;}
  else if(k==='/'){if(u.tab!=='ejercicios'){location.hash='#ejercicios';}setTimeout(function(){var q=$('q');if(q){q.focus();q.select();}},60);ok=true;}
  else if(k==='t'){raiz.KPEntrenador.charla();ok=true;}
  else if(k==='e'){ok=clic('[data-act=resume]')||clic('[data-e3=empieza]')||clic('#main .ses3 .btn.primary.big,#main .card.accent .btn.primary.big');}
  else if(k==='?'){teclas();ok=true;}
  else if((k==='ArrowDown'||k==='ArrowUp')&&(ui.que==='ej'||ui.que==='prog')&&(t===document.body||$('main').contains(t))){mueveLista(k==='ArrowDown'?1:-1);ok=true;}
  else if(u.tab==='planes'&&u.ptab0==='mapa'&&/^([+\-0]|Arrow.*)$/.test(k)){if(k==='+'||k==='-')ok=clic('[data-mp=zoom][data-v="'+(k==='+'?'1.35':'.74')+'"]');else if(k==='0')ok=clic('[data-mp=yo]');else{raiz.KPMapa.anda(k==='ArrowLeft'?120:k==='ArrowRight'?-120:0,k==='ArrowUp'?120:k==='ArrowDown'?-120:0);ok=true;}}
  if(ok)e.preventDefault();
});
/* Un clic de ratón no se queda con el foco: si no, la barra espaciadora repetiría ese botón en vez de «Hecho» */
document.addEventListener('click',function(e){var a=document.activeElement;if(e.detail>0&&a&&a.tagName==='BUTTON'&&$&&$('overlay').contains(a))a.blur();});
function teclas(){
  var g=function(t,l){return '<div><h3>'+t+'</h3><dl>'+l.map(function(x){return '<div><dt>'+x[0].split(' ').map(function(y){return '<kbd>'+y.replace('_',' ')+'</kbd>';}).join(' ')+'</dt><dd>'+x[1]+'</dd></div>';}).join('')+'</dl></div>';};
  K.modal('<div class="sh"><h3 class="grow">Atajos de teclado</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb"><div class="teclas">'+g('En la app',[['1 2 3 4 5','Hoy, Ejercicios, Planes, Sesiones y Perfil'],['E','Empezar o seguir el entreno'],['T','Hablar con tu entrenador'],['/','Buscar un ejercicio'],['↑ ↓','Recorrer la lista con la ficha al lado'],['+ − 0','Acercar, alejar y centrar el mapa'],['Esc','Cerrar']])+g('Entrenando',[['Espacio','Hecho, o seguir ya si descansas'],['↑ ↓','Una repetición más o menos'],['1 2 3','Fácil, justa o al fallo'],['Z','Deshacer'],['K','Poner kilos'],['X','Cambiar de ejercicio'],['C','Contar con la cámara'],['M','Lista y opciones'],['F','Pantalla completa']])+'</div></div>',{label:'Atajos de teclado',cl:'v-ancha'});
}

/* ===== Ratón: arrastrar las filas que en el móvil se deslizan con el dedo ===== */
document.addEventListener('pointerdown',function(e){
  if(e.pointerType!=='mouse'||e.button||!e.target.closest)return;var c=e.target.closest('.via,.en-vr,.esc3,.chips,.mp-chs');if(!c||c.scrollWidth<=c.clientWidth+2)return;
  var x=e.clientX,s=c.scrollLeft,m=0;function mv(v){m=Math.max(m,Math.abs(v.clientX-x));if(m>4)c.scrollLeft=s-(v.clientX-x);}
  function fin(){removeEventListener('pointermove',mv);removeEventListener('pointerup',fin);if(m>4){var no=function(v){v.stopPropagation();v.preventDefault();};c.addEventListener('click',no,true);setTimeout(function(){c.removeEventListener('click',no,true);},60);}}
  addEventListener('pointermove',mv);addEventListener('pointerup',fin);
});

/* ===== Pantalla completa ===== */
function puedeCompleta(){var d=document.documentElement;return !K.NATIVE&&!!(d.requestFullscreen||d.webkitRequestFullscreen)&&!/iPhone|iPod/.test(navigator.userAgent);}
function pantallaCompleta(){
  var d=document.documentElement;if(!puedeCompleta())return false;
  try{if(document.fullscreenElement||document.webkitFullscreenElement)(document.exitFullscreen||document.webkitExitFullscreen).call(document);else{var r=(d.requestFullscreen||d.webkitRequestFullscreen).call(d);if(r&&r.catch)r.catch(function(){});}}catch(x){}return true;
}

/* ===== La semana en papel: para colgarla junto a la barra ===== */
function hoja(){
  var p=M().planActivo();if(!p)return;var q=M().prog(p.id),h=$('hoja')||document.body.appendChild(Object.assign(document.createElement('section'),{id:'hoja'})),l=M().letras(p),f=function(t){return new Date(t).toLocaleDateString('es-ES',{day:'numeric',month:'long'});};
  h.innerHTML='<header><div><b>Kinetic·Pro</b><h1>'+esc(q.n)+'</h1></div><p>Semana '+p.sem+' de '+q.sem+'<br>'+f(p.lun)+' – '+f(p.lun+6*DIA)+'</p></header>'+l.split('').map(function(x,i){
    var s;try{s=M().sesion(p,x,p.sem,{pos:i});}catch(e){return '';}var mx=Math.max.apply(null,s.items.map(function(it){return Math.min(8,it.b?0:it.sets);}).concat([3]));
    return '<article><h2>'+esc(s.titulo)+' <small>unos '+s.min+' min · fecha ____ / ____</small></h2><table><tr><th>Ejercicio</th><th>Objetivo</th><th>Descanso</th><th colspan="'+mx+'">Lo que haces</th></tr>'+s.items.map(function(it){var n=it.b&&it.b!=='max'?0:Math.min(mx,it.sets),r=it.prest!=null?it.prest:it.rest,c='';for(var j=0;j<mx;j++)c+='<td class="'+(j<n?'caja':'')+'"></td>';return '<tr><td>'+esc(M().nom(it))+(it.ss?' <i>(en pareja)</i>':'')+'</td><td><b>'+esc(it.k.o)+'</b></td><td>'+(r>0&&it.b!=='emom'?K.clock(r):'')+'</td>'+(n?c:'<td class="caja" colspan="'+mx+'"></td>')+'</tr>';}).join('')+'</table></article>';}).join('')+'<footer>Si cierras todas las repeticiones, la próxima vez sube. Apúntalo luego en la app para que lo tenga en cuenta.</footer>';
  setTimeout(function(){raiz.print();},60);
}

/* ===== Pantalla grande: sigue en directo el entreno que llevas en otro dispositivo con la misma cuenta ===== */
var reloj=null,dif=null,sonoro=false;
function remoto(){var o=S().open;return !!o&&!!o.dev&&o.dev!==K.dev();}
/* Llega un cambio del otro dispositivo. Si su reloj no va igual que el de aquí, se corrigen las horas */
function llega(o){
  if(!o||!o.updatedAt)return o;var d=Date.now()-o.updatedAt,n=dif?dif.n+1:1;dif={d:dif?Math.min(dif.d,d):d,n:n};
  var c=dif.d<-1500?dif.d:dif.d>5000&&n>1?dif.d:0;if(!c)return o;['restEndAt','calT','startedAt'].forEach(function(k){if(o[k])o[k]+=c;});if(o.bl&&o.bl.t0)o.bl.t0+=c;if(o.hd&&o.hd.go)o.hd.go+=c;return o;
}
function alCambiar(){
  if(S().ui.espejo){pintaEspejo();return;}
  if(remoto()&&es('lat')&&K.guardado('espejo')&&!S().ui.session&&!S().ui.editor&&!$('modal').innerHTML&&Date.now()-(S().open.updatedAt||0)<6e5&&ui.cerrado!==S().open.id)abreEspejo();
}
function abreEspejo(){
  S().ui.espejo=true;ui.ultSer=null;K.takeWake();pintaEspejo();clearInterval(reloj);reloj=setInterval(ticEspejo,200);
}
function cierraEspejo(){clearInterval(reloj);reloj=null;if(S().open)ui.cerrado=S().open.id;S().ui.espejo=false;K.dropWake();var ov=$('overlay');ov.hidden=true;ov.innerHTML='';if(document.fullscreenElement)pantallaCompleta();K.render();}
function pintaEspejo(){
  var o=S().open,ov=$('overlay'),n;if(!S().ui.espejo)return;
  if(!o){finEspejo();return;}
  S().ui.activeIx=o.ax!=null&&o.items[o.ax]?o.ax:K.firstPending();S().ui.draft=null;S().ui.hold=o.hd||null;n=o.sets.length;
  if(o.mode){ov.hidden=false;ov.className='overlay foco esp par';ov.innerHTML='<div class="fo-bar"><b class="grow">'+esc(o.name)+'</b><span class="num muted" id="elapsed"></span></div><div class="fo-c"><div class="fo-iz" id="esp-fig"></div><div class="fo-de"><div class="fo-em" style="margin:auto 0"><div class="label" id="em-l"></div><div class="fo-gr num" id="em-t"></div><h2 id="esp-n"></h2></div></div></div>';}
  else raiz.KPFoco.pinta();
  ov.classList.add('esp');ov.insertAdjacentHTML('beforeend',pieEspejo());V().vivo(ov);
  if(ui.ultSer!=null&&n>ui.ultSer&&sonoro)K.tone(880,.12);ui.ultSer=n;ui.fase=raiz.KPFoco.fase();ticEspejo();
}
function pieEspejo(){
  return '<div class="esp-pie"><span class="grow"><i class="vivo3"></i> Lo llevas desde tu '+(S().open&&S().open.movil===0?'otro dispositivo':'móvil')+'</span><button class="btn sm" data-pt="esp-son" aria-pressed="'+sonoro+'">'+(sonoro?'Sonido aquí: sí':'Sonido aquí: no')+'</button>'+(puedeCompleta()?'<button class="btn sm" data-pt="completa">Pantalla completa</button>':'')+(S().open?'<button class="btn sm" data-pt="esp-sigue">Seguir en esta pantalla</button>':'')+'<button class="btn sm ghost" data-pt="esp-cierra">Cerrar</button></div>';
}
function finEspejo(){
  var w=S().workouts[0],ov=$('overlay'),r=w&&w.ent&&w.ent.r||[],rec=w&&Date.now()-(w.endedAt||0)<9e5;
  ov.hidden=false;ov.className='overlay foco esp';ov.innerHTML='<div class="fo-c esp-fin">'+(rec?'<div class="sello"><span>Hecho</span></div><h1>'+esc(w.name)+'</h1><p class="num">'+K.plural((w.sets||[]).length,'serie','series')+' en '+K.plural(Math.max(1,Math.round((w.endedAt-w.startedAt)/6e4)),'minuto','minutos')+'</p>'+(r.length?'<ul class="dec3">'+r.slice(0,5).map(function(x){return raiz.KPEntrenador.decFila(x[0],x[1],x[2]);}).join('')+'</ul>':''):'<h1>Esperando a que empieces</h1><p class="muted">En cuanto empieces un entreno en el móvil con esta misma cuenta, aparecerá aquí.</p>')+'</div>'+pieEspejo();
  if(rec&&ui.fiesta!==w.id){ui.fiesta=w.id;V().confeti(ov);if(sonoro)K.fanfarria();}
}
/* Mueve los relojes sin tocar el entreno: quien manda es el móvil */
function ticEspejo(){
  var o=S().open,ah=Date.now(),q=function(id,t){var e=$(id);if(e&&e.textContent!==String(t))e.textContent=t;return e;};if(!S().ui.espejo||!o)return;
  q('elapsed',K.clock((ah-o.startedAt)/1000));
  if(o.mode){var s=K.timedState(o),it=o.items[o.mode==='emom'?(s.min||0)%o.items.length:0],f=$('esp-fig');q('em-l',s.phase==='run'?(o.mode==='emom'?'Minuto '+(s.min+1)+' de '+o.minutes:'Quedan'):s.phase==='count'?'Preparado':s.phase==='end'?'Fin':'A punto de empezar');q('em-t',s.phase==='run'?(o.mode==='emom'?Math.ceil(60-s.secInMin):K.clock(s.left)):s.phase==='count'?s.c:'');q('esp-n',o.mode==='emom'?K.spoken(it.slug)+' × '+it.target[0]:K.plural(o.rounds||0,'ronda','rondas'));if(f&&f._s!==it.slug){f._s=it.slug;f.innerHTML=V().figura(it.slug,1.02);V().vivo(f);}return;}
  var fa=raiz.KPFoco.fase();if(fa!==ui.fase){if(ui.fase==='desc'&&sonoro)K.campana();pintaEspejo();return;}
  if(o.restEndAt>ah){var rem=(o.restEndAt-ah)/1000,a=$('rest-aro');q('rest-time',K.clock(Math.ceil(rem)));if(a)a.setAttribute('stroke-dashoffset',(326.7*(1-Math.min(1,rem/Math.max(1,o.restTotal||rem)))).toFixed(1));return;}
  if(o.cal&&!o.calOk&&o.calT!=null){var c=o.cal[o.calI||0],r=c[1]-Math.max(0,(ah-o.calT)/1000),ca=$('ca-a');q('ca-t',Math.max(0,Math.ceil(r)));if(ca)ca.setAttribute('stroke-dashoffset',(326.7*(1-Math.max(0,r)/c[1])).toFixed(1));return;}
  if(o.hd){var h=(ah-o.hd.go)/1000,b=$('hold-bar');q('hold-t',h<0?Math.ceil(-h):Math.floor(h));q('hold-lbl',h<0?'Preparado':'Aguanta');if(b&&h>0)b.style.width=Math.min(100,h/o.hd.target*100)+'%';return;}
  var bl=o.bl,i2=bl&&o.items[bl.ix];if(!i2)return;var z=(ah-bl.t0)/1000;
  if(i2.b==='emom'){var m=Math.floor(z/60),g=60-(z-m*60);q('em-t',z<0?Math.ceil(-z):Math.ceil(g));q('em-l',z<0?'Preparado':'Minuto '+Math.min(i2.sets,m+1)+' de '+i2.sets);var eb=$('em-b');if(eb&&z>0)eb.style.width=((60-g)/60*100).toFixed(1)+'%';}
  else if(i2.b==='int'){q('in-t',z<0?Math.ceil(-z):Math.floor(z));q('in-l',z<0?'Sube':'Aguanta');var ib=$('in-b'),g2=i2.k.g||i2.target[0];if(ib&&z>0)ib.style.width=Math.min(100,z/g2*100)+'%';}
  else if(i2.b==='rut')q('ra-t',z<0?Math.ceil(-z):K.clock(z));
}

function tarjeta(){
  var cu=K.conCuenta(),gr=es('lat');
  return '<section class="card"><h3>Pantalla grande</h3><p class="small muted">'+(gr?'Entrenas con el móvil y aquí se ve la figura, la serie y el descanso en grande, a la vez.':'Abre Kinetic Pro en la tele, la tablet o el ordenador con tu cuenta. Al entrenar con este móvil, allí se verán la figura, la serie y el descanso en grande.')+(cu?'':' Hace falta tener cuenta: es lo que une los dos.')+'</p>'+(cu?gr?'<label class="row small" style="gap:10px"><input type="checkbox" data-ptc="espejo"'+(K.guardado('espejo')?' checked':'')+' style="width:22px;height:22px"> Que se abra sola cuando empiece a entrenar</label><button class="btn sm" data-pt="espejo" style="align-self:flex-start">Abrirla ahora</button>':'':'<button class="btn sm" data-act="login-open" style="align-self:flex-start">Crear cuenta o entrar</button>')+'</section>';
}

/* ===== Botones ===== */
function accion(a){
  if(a==='teclas')teclas();
  else if(a==='hoja')hoja();
  else if(a==='espejo')abreEspejo();
  else if(a==='esp-cierra')cierraEspejo();
  else if(a==='esp-son'){sonoro=!sonoro;if(sonoro){K.unlockAudio();setTimeout(function(){K.campana();},60);}pintaEspejo();}
  else if(a==='esp-sigue'){clearInterval(reloj);reloj=null;S().ui.espejo=false;S().ui.hold=null;K.openSession();}
  else if(a==='completa')pantallaCompleta();
}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-pt]');if(b&&K)accion(b.getAttribute('data-pt'),b);});
document.addEventListener('change',function(e){var t=e.target;if(t.getAttribute&&t.getAttribute('data-ptc')==='espejo'&&K)K.guarda('espejo',t.checked);});

raiz.KPPantalla={inicia:function(k){K=k;esc=k.esc;$=k.$;},es:es,cols:cols,tras:tras,acopla:acopla,lateral:lateral,marca:marca,extras:extras,hoja:hoja,teclas:teclas,remoto:remoto,llega:llega,alCambiar:alCambiar,tarjeta:tarjeta,abreEspejo:abreEspejo,cierraEspejo:cierraEspejo,pantallaCompleta:pantallaCompleta,puedeCompleta:puedeCompleta,ui:ui};
})(window);
