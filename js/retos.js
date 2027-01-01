/* Kinetic Pro 4 · retos por enlace. «Te reto: 12 dominadas».
   Quien abre el enlace ve el ejercicio en 3D y la cámara le cuenta, en el navegador, sin instalar nada y sin cuenta. Al acabar puede devolver
   el reto con su marca. Todo el reto cabe en el propio enlace (número, ejercicio y nombre): no pasa por ningún servidor.
   Lo que llega en el enlace lo ha escrito otra persona: se comprueba y se limpia antes de enseñarlo. */
(function(raiz){
'use strict';
var M=Math,K=null,esc,BASE='https://guillermoaf1997.github.io/kinetic-pro/',hoja=null;
function V3(){return raiz.KPVisor;}
function seg(s){return K.exMeasure(s)==='seconds';}
function limpia(n){return String(n||'').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e<>"&{}\\]/g,'').replace(/\s+/g,' ').trim().slice(0,24);}
function yo(){return limpia(K.S.state&&K.S.state.aj&&K.S.state.aj.nombre);}

/* ---------- El enlace ---------- */
function enlace(r){return BASE+'?reto='+r.n+'&e='+encodeURIComponent(r.slug)+(r.kg>0?'&kg='+r.kg:'')+(r.cam?'&c=1':'')+(limpia(r.de)?'&de='+encodeURIComponent(limpia(r.de)):'');}
function lee(q){
  var P;try{P=new URLSearchParams(q||'');}catch(e){return null;}var n=parseInt(P.get('reto'),10),s=String(P.get('e')||''),kg=parseFloat(P.get('kg'));
  if(!(n>0&&n<3601)||!/^[a-z0-9-]{3,90}$/.test(s)||!Object.prototype.hasOwnProperty.call(K.EXMAP,s))return null;
  return {n:n,slug:s,kg:kg>0&&kg<=200?M.round(kg*2)/2:0,cam:P.get('c')==='1',de:limpia(P.get('de')),t:Date.now()};
}
/* «12 dominadas», «30 segundos de plancha», «5 dominadas con +20 kg» */
function frase(r){var x=K.spoken(r.slug).toLowerCase();return (seg(r.slug)?r.n+(r.n===1?' segundo de ':' segundos de ')+x:r.n===1?'una repetición de '+x:r.n+' '+x)+(r.kg>0?' con +'+K.fmtN(r.kg)+' kg':'');}
function puedeCamara(r){return !!(raiz.KPVistas.camDe(r.slug)&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);}

/* ---------- Ventana ---------- */
function abre(cl,html,rot){
  if(hoja)hoja._cierra(true);var h=document.createElement('div'),antes=document.activeElement;h.className='es3 rt3 '+(cl||'');h.setAttribute('role','dialog');h.setAttribute('aria-modal','true');h.setAttribute('aria-label',rot);h.innerHTML=html;document.body.appendChild(h);document.documentElement.classList.add('es3-on');hoja=h;
  function tec(e){if(e.key==='Escape'){e.stopPropagation();h._cierra();}}document.addEventListener('keydown',tec,true);
  h._cierra=function(sigue){document.removeEventListener('keydown',tec,true);h.remove();if(hoja===h)hoja=null;if(!document.querySelector('.es3'))document.documentElement.classList.remove('es3-on');if(!sigue&&K.listo())K.render();if(antes&&antes.isConnected&&antes.focus)antes.focus({preventScroll:true});};
  h.addEventListener('click',function(e){var b=e.target.closest('[data-rt]');if(!b)return;e.stopPropagation();pulsa(b.getAttribute('data-rt'),b);});
  var f=h.querySelector('.rt3-f');if(f)figura(f,f.getAttribute('data-slug'));var p=h.querySelector('[data-foco]');if(p)p.focus({preventScroll:true});return h;
}
/* El atleta en 3D; si tarda o no se puede, la figura plana */
function figura(f,slug){
  var V=raiz.KPVistas,hecho=false;if(!V.hayFig(slug))return;var cod=V.cod(slug);
  function plana(){if(hecho||!f.isConnected)return;hecho=true;f.innerHTML=raiz.KPFigura.html(cod,f.clientWidth/M.max(1,f.clientHeight));raiz.KPFigura.anima(f);}
  setTimeout(plana,3500);V3().carga().then(function(ok){if(!ok){plana();return;}if(!f.isConnected)return;hecho=true;f.innerHTML='';V3().heroe(f,cod,{zoom:.95});},plana);
}

/* ---------- Te retan ---------- */
function muestra(r){
  var cam=puedeCamara(r),n=seg(r.slug)?r.n+'<small>s</small>':String(r.n);
  abre('rt3-in','<div class="es3-c"><div class="grow"><span class="brand3">Kinetic<i>·</i>Pro</span></div><button class="btn sm ghost" data-rt="luego">Luego</button></div>'+
    '<div class="rt3-f" data-slug="'+esc(r.slug)+'"></div><div class="rt3-t"><h2>'+(r.de?esc(r.de)+' te reta':'Te retan')+'</h2><p class="rt3-n"><b class="num">'+n+'</b><span>'+esc(K.spoken(r.slug))+(r.kg>0?'<em>con +'+esc(K.fmtN(r.kg))+' kg</em>':'')+'</span></p>'+
    (r.cam?'<p>Las suyas las contó la cámara.</p>':'')+'<button class="btn primary big" data-rt="'+(cam?'si':'mano')+'" data-foco>Acepto el reto</button>'+
    (cam?'<button class="btn" data-rt="mano">Lo hago y lo apunto yo</button><p class="small muted">Apoya el móvil y la cámara cuenta tus repeticiones. La imagen no se graba ni sale de él.</p>':'<p class="small muted">Hazlo ahora y apunta cuánto has sacado.</p>')+'</div>',(r.de||'Alguien')+' te reta: '+frase(r));
  hoja._r=r;
}
function pide(r){
  abre('rt3-in','<div class="es3-c"><div class="grow"><b>'+esc(frase(r))+'</b></div><button class="btn sm ghost" data-rt="luego">Luego</button></div><div class="rt3-f" data-slug="'+esc(r.slug)+'"></div><div class="rt3-t"><label for="rt-n"><h2>¿'+(seg(r.slug)?'Cuántos segundos':'Cuántas')+' has sacado?</h2></label><div class="rt3-pon"><button class="btn" data-rt="menos" aria-label="Una menos">−</button><input class="input num" id="rt-n" inputmode="numeric" value="'+r.n+'" autocomplete="off"><button class="btn" data-rt="mas" aria-label="Una más">+</button></div><button class="btn primary big" data-rt="hecho">Guardar mi marca</button></div>','Apunta tu marca');
  hoja._r=r;
}
function camara(r){
  var t0=Date.now(),fin=false;
  raiz.KPCamara.abre({slug:r.slug,tipo:raiz.KPVistas.camDe(r.slug),meta:r.n,serie:r.de?'Reto de '+r.de:'Reto',marca:K.bestSingle(r.slug),
    fin:function(x){fin=true;var s3=raiz.KPSerie&&!x.seg?raiz.KPSerie.sensacion(raiz.KPSerie.ultima(r.slug)):null,c=x.seg?{s:1}:{p:x.prof,m:x.medias||0,r:x.ritmo};if(s3)c.v=M.round(s3.cae*100);acaba(r,x.valor,c,t0);},
    cierra:function(){setTimeout(function(){if(!fin&&!hoja)muestra(r);},60);}});
}
function acepta(r){
  if(K.S.open){K.toast('Termina primero el entreno en curso');return false;}
  K.guarda('reto',r);if(!K.estrena()){K.toast('Espera un momento: están llegando tus datos');return false;}return true;
}

/* ---------- Resultado ---------- */
function acaba(r,v,cam,t0){
  var nuevo=!K.S.workouts.length,a=K.apuntaPrueba(r.slug,v,r.de?'Reto de '+r.de:'Reto',{reto:{n:r.n,de:r.de||''},cam:cam},t0);K.guarda('reto',null);
  var d=v-r.n,gana=d>0,igual=d===0,u=seg(r.slug)?' s':'',mx=M.max(v,r.n),otro=r.de||'El reto',to=cam&&raiz.KPSerie?raiz.KPSerie.ultima(r.slug):null;
  function fila(n,x,cl){return '<div class="rt3-b '+cl+'"><span>'+esc(n)+'</span><i style="--p:'+M.max(4,M.round(x/mx*100))+'%"></i><b class="num">'+x+u+'</b></div>';}
  var h=abre('rt3-fin','<div class="es3-c"><div class="grow"><b>'+esc(K.spoken(r.slug))+'</b></div><button class="btn sm ghost" data-rt="cierra">Cerrar</button></div><div class="rt3-t"><h2 class="rt3-g">'+(gana?'Reto superado':igual?'Empate':'Casi')+'</h2><p>'+(gana?'Ganas '+(r.de?'a '+esc(r.de)+' ':'')+'por '+d+u+'.':igual?'Habéis sacado lo mismo. Con una más, ganas.':'Te '+(d===-1?'ha':'han')+' faltado '+(-d)+u+'.')+(a.pr?' Y es tu récord: antes '+a.antes+u+'.':'')+'</p>'+
    '<div class="rt3-bs">'+fila(yo()||'Tú',v,'yo')+fila(otro,r.n,'')+'</div>'+(to?'<div class="rt3-s">'+raiz.KPSerie.tarjeta(to)+'</div>':'')+
    '<button class="btn primary big" data-rt="'+(d<0?'otra':'vuelve')+'" data-foco>'+(d<0?'Otra vez':'Devolver el reto')+'</button>'+(d<0?'<button class="btn" data-rt="vuelve">Retar yo con mis '+v+u+'</button>':'')+(nuevo?'<button class="btn" data-rt="plan">Quiero un plan para mejorar</button>':'')+'</div>',gana?'Reto superado':igual?'Empate':'Reto no superado');
  h._r=r;h._v={n:v,cam:!!cam};if(raiz.KPSerie)raiz.KPSerie.anima(h);
  if(gana||igual){raiz.KPVistas.confeti(h);K.vib([60,60,60,60,240]);K.fanfarria();K.say(gana?'¡Reto superado!':'¡Empate!');}
}

/* ---------- Retar ---------- */
function lanza(slug,n,cam,kg){
  n=+n;if(!(n>0)||!K.EXMAP[slug])return;var r={slug:slug,n:n,cam:!!cam,kg:kg>0?kg:0,de:yo()};
  abre('rt3-in rt3-out','<div class="es3-c"><div class="grow"><b>Retar a un amigo</b></div><button class="btn sm ghost" data-rt="cierra">Cerrar</button></div><div class="rt3-f" data-slug="'+esc(slug)+'"></div><div class="rt3-t"><p class="rt3-n"><b class="num">'+(seg(slug)?n+'<small>s</small>':n)+'</b><span>'+esc(K.spoken(slug))+(r.kg?'<em>con +'+esc(K.fmtN(r.kg))+' kg</em>':'')+'</span></p><div class="field"><label for="rt-de">Tu nombre, para que sepa quién le reta</label><input class="input" id="rt-de" maxlength="24" autocomplete="given-name" value="'+esc(r.de)+'" placeholder="Sin nombre"></div><button class="btn primary big" data-rt="envia" data-foco>Enviar el reto</button><p class="small muted">Le llega un enlace. Lo abre en cualquier móvil y la cámara le cuenta, sin instalar nada. Solo viajan tu nombre y el número.</p></div>','Retar a un amigo');
  hoja._r=r;
}
function elige(){
  var mejor={};K.S.workouts.forEach(function(w){(w.sets||[]).forEach(function(s){if(s.parc||(s.load||0)<0||!K.EXMAP[s.slug])return;var v=s.seconds||s.reps||0;if(v>((mejor[s.slug]||{}).v||0))mejor[s.slug]={v:v,t:w.startedAt};});});
  var l=Object.keys(mejor).sort(function(a,b){var ca=!!raiz.KPVistas.camDe(a),cb=!!raiz.KPVistas.camDe(b);return cb-ca||mejor[b].t-mejor[a].t||mejor[b].v-mejor[a].v;}).slice(0,12);
  if(!l.length)l=['flexiones-estandar-neutras-en-suelo','dominadas-pronas-clasicas-pull-ups','sentadillas-libres-de-peso-corporal','fondos-en-barras-paralelas-libres','plancha-frontal-sobre-antebrazos'].filter(function(s){return K.EXMAP[s];});
  K.modal('<div class="sh"><h3 class="grow">¿A qué le retas?</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb"><p class="small muted">'+(Object.keys(mejor).length?'Con tus mejores marcas.':'Aún no tienes marcas: haz la primera con la cámara y reta con ella.')+'</p><div class="stack" style="gap:8px">'+l.map(function(s){var m=mejor[s];return '<button class="exrow" '+(m?'data-rt="lanza" data-slug="'+esc(s)+'" data-n="'+m.v+'"':'data-act="test-cam" data-slug="'+esc(s)+'"')+'>'+raiz.KPVistas.th(s)+'<span class="grow t">'+esc(K.spoken(s))+'</span><span class="num">'+(m?m.v+(seg(s)?' s':''):'')+'</span></button>';}).join('')+'</div></div>',{label:'Retar a un amigo'});
  if(raiz.KPVistas.vivo)raiz.KPVistas.vivo(K.$('modal'));
}
function texto(r){return (r.de?'':'')+'Te reto: '+frase(r)+'. ¿Me superas? '+(raiz.KPVistas.camDe(r.slug)?'La cámara de tu móvil te las cuenta, sin instalar nada:':'Ábrelo y demuéstralo:');}
function envia(r,b){
  var url=enlace(r),tx=texto(r),N=K.nplug('Nativo');
  if(N){K.toast('Preparando el reto…');cartel(r).then(function(c){return N.comparte({nombre:'reto-kinetic.png',mime:'image/png',datos:c.toDataURL('image/png').split(',')[1],texto:tx+' '+url});}).catch(function(){K.toast('No se pudo compartir');});return;}
  function copia(){var ok=function(){K.toast('Enlace copiado. Pégalo en el chat');if(b)b.textContent='Enlace copiado';};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(tx+' '+url).then(ok,ensena);else ensena();}
  function ensena(){var t=hoja&&hoja.querySelector('.rt3-t');if(!t)return;var i=t.querySelector('.rt3-u')||document.createElement('textarea');i.className='input rt3-u';i.readOnly=true;i.rows=4;i.value=tx+' '+url;i.setAttribute('aria-label','Mensaje con el enlace');t.appendChild(i);i.focus();i.select();}
  if(navigator.share)navigator.share({text:tx,url:url}).catch(function(e){if(!e||e.name!=='AbortError')copia();});else copia();
}
/* Imagen que acompaña al enlace cuando se manda desde la app */
function cartel(r){
  var W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;var g=c.getContext('2d'),L=document.fonts&&document.fonts.load?Promise.all(['400 100px Anton','600 40px Oswald'].map(function(f){return document.fonts.load(f,'RETO 123');})).catch(function(){}):Promise.resolve();
  return L.then(function(){
    var gr=g.createRadialGradient(W/2,420,60,W/2,420,900);gr.addColorStop(0,'#3a1512');gr.addColorStop(.7,'#120d0c');gr.addColorStop(1,'#0c0b0a');g.fillStyle=gr;g.fillRect(0,0,W,H);
    function tx(t,x,y,f,cl,al,mw){g.font=f;var s=+/(\d+)px/.exec(f)[1];while(mw&&g.measureText(t).width>mw&&s>30){s-=4;g.font=f.replace(/\d+px/,s+'px');}g.fillStyle=cl;g.textAlign=al||'left';g.fillText(t,x,y);return g.measureText(t).width;}
    var im=V3().hay()&&raiz.KPVistas.hayFig(r.slug)?V3().fotoEj(raiz.KPVistas.cod(r.slug),1080,720,1.05):null;if(im)g.drawImage(im,0,110,1080,720);
    var a=tx('KINETIC',72,112,'400 54px Anton','#EDE6D8');tx('·',72+a+6,112,'400 54px Anton','#EB4332');tx('PRO',72+a+30,112,'400 54px Anton','#EDE6D8');
    tx(r.de?r.de.toUpperCase()+' TE RETA':'TE RETO',W/2,912,'400 84px Anton','#EB4332','center',W-120);tx(String(r.n)+(seg(r.slug)?' S':''),W/2,1120,'400 220px Anton','#EDE6D8','center');
    tx((K.spoken(r.slug)+(r.kg?' con +'+K.fmtN(r.kg)+' kg':'')).toUpperCase(),W/2,1204,'400 68px Anton','#EDE6D8','center',W-120);tx('¿Me superas? Abre el enlace y la cámara te cuenta',W/2,1288,'600 34px Oswald','#B9B1A3','center',W-120);return c;});
}

/* ---------- Hoy: el reto que dejaste para luego ---------- */
function tarjeta(){
  var r=K.guardado('reto');if(!r||!r.slug||!K.EXMAP[r.slug]||Date.now()-(r.t||0)>21*864e5)return '';
  return '<section class="card rt3-ca"><span class="grow"><b>'+(r.de?esc(r.de)+' te reta':'Tienes un reto')+'</b><span class="small muted">'+esc(frase(r))+'</span></span><button class="btn sm primary" data-rt="ver">Hacerlo</button><button class="btn sm ghost" data-rt="quita" aria-label="Quitar el reto">✕</button></section>';
}

/* ---------- Botones ---------- */
function pulsa(a,b){
  var r=hoja&&hoja._r;
  if(a==='luego'){if(r)K.guarda('reto',r);if(hoja)hoja._cierra();if(K.listo())K.toast('Te espera en Hoy');}
  else if(a==='cierra'){if(hoja)hoja._cierra();}
  else if(a==='si'){if(!acepta(r))return;hoja._cierra(true);camara(r);}
  else if(a==='mano'){if(!acepta(r))return;pide(r);}
  else if(a==='menos'||a==='mas'){var i=hoja.querySelector('#rt-n');i.value=M.max(0,(parseInt(i.value,10)||0)+(a==='mas'?1:-1));}
  else if(a==='hecho'){var v=parseInt(hoja.querySelector('#rt-n').value,10);if(!(v>0&&v<10000)){K.toast('Pon cuánto has sacado');return;}acaba(r,v,null);}
  else if(a==='otra'){hoja._cierra(true);if(puedeCamara(r)&&true)camara(r);else pide(r);}
  else if(a==='vuelve'){var q=hoja._v;lanza(r.slug,q.n,q.cam,r.kg);}
  else if(a==='plan'){hoja._cierra(true);K.render();raiz.KPEntrenador.entrevista();}
  else if(a==='envia'){var de=limpia(hoja.querySelector('#rt-de').value);r.de=de;if(K.S.state){K.S.state.aj.nombre=de;K.saveState();}envia(r,b);}
  else if(a==='lanza'){var s=b.getAttribute('data-slug'),n=+b.getAttribute('data-n');if(K.$('modal').innerHTML)K.closeModal();lanza(s,n,b.hasAttribute('data-cam'));}
  else if(a==='elige')elige();
  else if(a==='ver'){var g=K.guardado('reto');if(g)muestra(g);}
  else if(a==='quita'){K.guarda('reto',null);K.render();}
}
document.addEventListener('click',function(e){var b=e.target.closest('[data-rt]');if(!b||b.closest('.rt3'))return;e.preventDefault();pulsa(b.getAttribute('data-rt'),b);});

/* Al cargar la página: si el enlace trae un reto, sale encima de lo que haya (la portada o Hoy) */
function inicia(k){
  K=k;esc=k.esc;if(K.NATIVE||!/[?&]reto=/.test(location.search))return;
  setTimeout(function(){var r=lee(location.search);try{history.replaceState(history.state,'',location.pathname+location.hash);}catch(e){}if(r)muestra(r);},0);
}
raiz.KPRetos={inicia:inicia,lanza:lanza,elige:elige,muestra:muestra,tarjeta:tarjeta,lee:lee,enlace:enlace,texto:texto,cartel:cartel,acaba:acaba,limpia:limpia};
})(window);
