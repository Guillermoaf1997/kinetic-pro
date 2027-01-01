/* Kinetic Pro 4 · la serie que acabas de hacer delante de la cámara, en 3D: repetición a repetición, velocidad, técnica ideal de fantasma,
   estela, fuerzas y un vídeo para compartir. También los rayos X en directo sobre la imagen de la cámara. */
(function(raiz){
'use strict';
var M=Math,F=raiz.KPFigura,K3=raiz.KP3D,V=K3.V,S3=raiz.KPPose,E=raiz.KPEscena,X=raiz.KPFisica,C3=raiz.KPCaptura,V3=raiz.KPVisor,K=null,esc,ult=null,memo=null;
/* ---------- Guardar en el aparato (no va a la nube: pesa y es tuya) ---------- */
function bd(){return new Promise(function(ok,no){var q;try{q=raiz.indexedDB.open('kinetic-pro-series',1);}catch(e){no(e);return;}q.onupgradeneeded=function(){q.result.createObjectStore('tomas',{keyPath:'t'});};q.onsuccess=function(){ok(q.result);};q.onerror=function(){no(q.error);};});}
function guarda(to){
  var o={};for(var k in to)if(k.charAt(0)!=='_')o[k]=to[k];
  return bd().then(function(d){return new Promise(function(ok){var x=d.transaction('tomas','readwrite'),s=x.objectStore('tomas');s.put(o);var c=s.getAllKeys();c.onsuccess=function(){var l=c.result.sort(function(a,b){return a-b;});while(l.length>30)s.delete(l.shift());};x.oncomplete=function(){d.close();memo=null;ok();};x.onerror=function(){d.close();ok();};});}).catch(function(){});
}
function lista(){if(memo)return Promise.resolve(memo);return bd().then(function(d){return new Promise(function(ok){var q=d.transaction('tomas').objectStore('tomas').getAll();q.onsuccess=function(){d.close();memo=q.result.sort(function(a,b){return b.t-a.t;});ok(memo);};q.onerror=function(){d.close();ok([]);};});}).catch(function(){return [];});}
function borra(t){return bd().then(function(d){return new Promise(function(ok){var x=d.transaction('tomas','readwrite');x.objectStore('tomas').delete(t);x.oncomplete=function(){d.close();memo=null;ok();};});}).catch(function(){});}
/* Al cerrar sesión o entrar otra persona no puede quedar nada de la anterior */
function vacia(){ult=null;memo=null;return Promise.race([bd().then(function(d){return new Promise(function(ok){var x=d.transaction('tomas','readwrite');x.objectStore('tomas').clear();x.oncomplete=x.onerror=function(){d.close();ok();};});}).catch(function(){}),new Promise(function(ok){setTimeout(ok,1500);})]);}
/* ---------- Durante la serie ---------- */
function puede(slug){return V3.hay()&&raiz.KPVistas.hayFig(slug);}
function empieza(o){if(!puede(o.slug)){C3.olvida();return;}C3.empieza({slug:o.slug,cod:raiz.KPVistas.cod(o.slug),tipo:o.tipo.charAt(0)==='='?o.tipo.slice(1):o.tipo});}
function acaba(cont,seg,jz){
  var to=null;try{to=C3.procesa(C3.corta(C3.rec(),cont,seg));}catch(e){if(raiz.console)console.warn('serie 3D',e);}C3.olvida();
  if(to){to.t=Date.now();if(jz)to.jz=jz;ult=to;guarda(to);}else ult=null;return to;
}
/* Con 5 repeticiones o más, la caída de velocidad dice cómo de cerca del fallo has llegado mejor que la sensación */
function sensacion(to){var m=to&&to.m;if(!m||to.seg||!m.mejor||to.rep.length<5)return null;return {f:m.cae<.10?'f':m.cae>.50?'x':'j',cae:m.cae,res:C3.reserva(m.cae)};}
/* Con qué carga se hizo: hace falta para el perfil de fuerza y para no comparar repeticiones con cargas distintas */
function anota(slug,kg){var t=ultima(slug);if(!t)return;t.kg=+kg||0;t.pc=V3.cuerpoDe(t.cod).kg;guarda(t);}
function fantasma(to,l){var me=null;l.concat([to]).forEach(function(t){if(t.slug!==to.slug||t.cod!==to.cod||t.seg||M.abs((t.kg||0)-(to.kg||0))>1)return;t.rep.forEach(function(z,k){if(z.v&&z.i!=null&&(!me||z.v>me.z.v))me={to:t.t===to.t?to:t,z:z,k:k};});});return me;}
function ultima(slug){return ult&&(!slug||ult.slug===slug)&&Date.now()-ult.t<9e5?ult:null;}

/* ---------- Encuadre y cuadro a cuadro ---------- */
function cuadro(to){
  if(to._q)return to._q;var l=[],i,P,q0=E.cuadro.apply(null,F.parte(to.cod));for(i=0;i<=14;i++){P=C3.poseDe(to,i/14*(to.n-1));['pel','nb','cab','shL','shR','elL','elR','wrL','wrR','knL','knR','anL','anR','toeL','toeR'].forEach(function(m){l.push([P[m][0],P[m][1],P[m][2],m==='cab'?.16:/^(pel|sh)/.test(m)?.13:.07]);});}
  q0.l.forEach(function(p){if(p[3]<=.05)l.push(p);});return to._q={su:q0.su,l:l,az:q0.az,el:q0.el,w:q0.w};
}
function repDe(to,i){for(var k=0;k<to.rep.length;k++){var z=to.rep[k],s=to.rep[k+1];if(i<(s?s.a:to.n))return i<z.a-6&&k===0?-1:k;}return to.rep.length-1;}
/* Punto del recorrido ideal que toca ahora: el fantasma completa siempre la repetición entera mientras tú haces la tuya */
function idealT(to,i){
  if(to.seg)return 1;var k=repDe(to,i);if(k<0)return 0;if(!to._h){to._h=to.rep.map(function(z){var a=9,b=-9,j,f=M.min(to.n-1,(to.rep[to.rep.indexOf(z)+1]||{a:to.n-1}).a);for(j=z.a;j<=f;j++){var y=C3.altura(to,j);a=M.min(a,y);b=M.max(b,y);}return [a,b];});}
  var h=to._h[k],u=(C3.altura(to,M.round(i))-h[0])/M.max(.02,h[1]-h[0]),P0=C3.base(to).P0,P1=to._p1||(to._p1=S3.pose(C3.base(to).id,C3.base(to).par,1));return P1.nb[1]>P0.nb[1]+.02?u:P1.nb[1]<P0.nb[1]-.02?1-u:u;
}
function escena(to,i,o){
  var P=C3.poseDe(to,i),q=cuadro(to),b=C3.base(to),cam=E.camara(q,o.az==null?q.az:o.az,o.el==null?q.el:o.el,o.asp||1,o.zoom||1,o.fov),c=cam.c,t=idealT(to,i),d=F.MOV[b.id],act=o.sin?{}:E.pulso(E.activos(b.id,b.par),t,d.iso);
  var cu=[{P:P,sexo:V3.sexo(),act:act}],pz=E.piezas(P,q.su).concat(E.pelo(P,V3.sexo()));
  if(o.ideal){var I=S3.pose(b.id,b.par,to.seg?(d.iso?.5:1):t),dx=V.res(C3.mitad(P.wrL,P.wrR),C3.mitad(I.wrL,I.wrR));dx[1]=0;if(P.fija||X.apoyos(I).some(function(a){return a.q==='mano';}))despl(I,dx);cu.push({P:I,sexo:V3.sexo(),act:{},modo:1});}
  if(o.mejor&&!to.seg){var k2=repDe(to,i),z2=to.rep[M.max(0,k2)],mz=o.mejor.z,x2=M.max(mz.a,M.min(mz.c,mz.i+(i-(z2.i==null?z2.a:z2.i)))),R=C3.poseDe(o.mejor.to,x2),d2=V.res(C3.mitad(P.wrL,P.wrR),C3.mitad(R.wrL,R.wrR));if(X.apoyos(R).some(function(a){return a.q==='mano';}))despl(R,[d2[0],0,d2[2]]);cu.push({P:R,sexo:V3.sexo(),act:{},modo:1});}
  return {cuerpos:cu,piezas:pz,cam:cam,cen:[c[0],M.max(q.su+.6,c[1]-.1),c[2]],ysuelo:q.su,rsuelo:M.max(1.9,cam.d*.62),radio:1.9,P:P,q:q,t:t};
}
function despl(P,d){['pel','nb','cab','shL','shR','elL','elR','wrL','wrR','hipL','hipR','knL','knR','anL','anR','toeL','toeR'].forEach(function(m){P[m]=V.sum(P[m],d);});}
/* Estela: por dónde ha pasado la base del cuello, del blanco (rápido) al rojo (lento) */
function estela(to,i,e,g,w,h,r){
  var k=M.max(0,M.round(i)),a=M.max(0,k-75),j,an=null,mx=(to.m&&to.m.mejor||.6)/C3.FPS;g.save();g.lineCap='round';
  for(j=a;j<=k;j++){var p=C3.punto(to,'nb',j),q=K3.pantalla(e.VP,p,w,h);if(an){var v=V.lar(V.res(p,an.p)),z=M.min(1,v/(mx*1.2)),al=(j-a)/(k-a||1);g.strokeStyle='rgba(235,'+M.round(67+170*z)+','+M.round(50+165*z)+','+(al*.9).toFixed(2)+')';g.lineWidth=(1.5+4*al)*r;g.beginPath();g.moveTo(an.q[0],an.q[1]);g.lineTo(q[0],q[1]);g.stroke();}an={p:p,q:q};}
  g.restore();
}
function lienzo(v){var c=v.c,b=c.getBoundingClientRect(),r=M.min(V3._q().dpr,raiz.devicePixelRatio||1),w=M.round(b.width*r),h=M.round(b.height*r);if(b.width<4||b.bottom<-40||b.top>innerHeight+40)return null;var k=M.min(1,1500/M.max(w,h));w=M.max(8,M.round(w*k));h=M.max(8,M.round(h*k));if(c.width!==w||c.height!==h){c.width=w;c.height=h;}return [w,h,r*k];}
function avanza(v,ts){var to=v.to,dt=v.ua?M.min(.1,(ts-v.ua)/1000):0;v.ua=ts;if(!v.pau){v.i+=dt*C3.FPS*v.vel;if(v.i>=(v.fin==null?to.n-1:v.fin)){v.i=v.ini||0;v.vueltas=(v.vueltas||0)+1;}}}
function cuadroA(v,ts){
  var z=lienzo(v);if(!z)return false;avanza(v,ts);var to=v.to,w=z[0],h=z[1];if(!v.rap&&M.abs(v.vaz||0)>.02){v.az+=v.vaz;v.vaz*=.93;}
  var q=cuadro(to),me=v.mece?10*M.sin(ts/3800):0,e=escena(to,v.i,{az:(v.az==null?q.az:v.az)+me,el:v.el==null?q.el:v.el,zoom:v.zoom,asp:w/h,ideal:v.ideal,mejor:v.mejor&&v.fan,sin:v.sin});e.w=w;e.h=h;e.tpo=ts/1000;e.sombra=V3._q().sombra;e.borde=!v.toca;
  var g=K3.dibuja(e);if(!g)return false;v.g.clearRect(0,0,w,h);v.g.drawImage(g.c,g.x,g.y,w,h,0,0,w,h);v.r=z[2];if(v.est)estela(to,v.i,e,v.g,w,h,z[2]);if(v.fue){v.cod=to.cod;V3.dibujaFuerzas(v,e,v.g,w,h);}if(v.luego)v.luego(ts);return true;
}
/* Repetición en pequeño, para el descanso y las listas */
var TO={},nn=0;
function mini(to,cl){var id='s'+(nn++);TO[id]=to;return '<div class="se3-mi '+(cl||'')+'"><canvas data-s3="'+id+'" role="img" aria-label="Tu última serie en 3D"></canvas></div>';}
function anima(cont){if(!V3.hay())return;(cont||document).querySelectorAll('canvas[data-s3]').forEach(function(c){if(c._v)return;var to=TO[c.getAttribute('data-s3')];if(!to)return;V3.alta({c:c,to:to,i:0,vel:1,mece:1,est:to.seg?0:1,zoom:1,propia:cuadroA});});}
function tarjeta(to){
  if(!to)return '';var n=to.seg?M.round(to.n/C3.FPS)+' s':K.plural(to.rep.length,'repetición','repeticiones');
  return '<button class="se3-ca" data-se="abre" data-t="'+to.t+'">'+mini(to)+'<span><b>Tu serie en 3D</b><span class="small muted num">'+n+(to.m&&to.m.mejor?' · '+K.fmtN(M.round(to.m.mejor*escala()*100)/100)+' m/s':'')+'</span><span class="se3-ve">Ver y compartir</span></span></button>';
}
function escala(){var o=V3.cuerpoDe('fx:');return o.cm/178;}

/* ---------- Ventana con el análisis ---------- */
function abre(to){
  if(!to)return;if(!V3.hay()){K.toast('Este aparato no puede mostrar el 3D');return;}var h=document.createElement('div'),sg=to.seg,n=to.rep.length;h.className='es3 se3';h.setAttribute('role','dialog');h.setAttribute('aria-modal','true');h.setAttribute('aria-label','Tu serie en 3D');
  h.innerHTML='<div class="es3-c"><div class="grow"><b>'+esc(K.spoken(to.slug))+'</b><span class="small muted num">'+(sg?M.round(to.n/C3.FPS)+' segundos':K.plural(n,'repetición','repeticiones'))+' · '+K.fmtDate(to.t)+'</span></div><button class="btn sm ghost" data-se="x">Cerrar</button></div>'+
    '<div class="v3 v3-gr on"><div class="v3-e"><canvas class="v3-c" tabindex="0" role="img" aria-label="Tu serie en 3D. Arrastra para girarla."></canvas><div class="se3-n num" aria-hidden="true"></div><span class="v3-h" aria-hidden="true">'+V3.IC.giro+'Arrastra para girar</span></div>'+
    '<div class="v3-m"><button class="v3-i" data-se="play" aria-label="Pausar">'+V3.IC.pausa+'</button><div class="se3-t"><input class="v3-r" type="range" min="0" max="'+(to.n-1)+'" value="0" aria-label="Momento de la serie">'+to.rep.map(function(z){return '<i style="left:'+(z.b/(to.n-1)*100).toFixed(1)+'%"></i>';}).join('')+'</div><button class="v3-i num" data-se="vel" aria-label="Velocidad 1×">1×</button></div>'+
    '<div class="v3-o" role="group" aria-label="Qué se ve"><button data-se="ideal" aria-pressed="false">Ideal</button>'+(sg||n<2?'':'<button data-se="mejor" aria-pressed="false">Tu mejor</button>')+(sg?'':'<button data-se="est" aria-pressed="true">Estela</button>')+'<button data-se="fue" aria-pressed="false">Fuerzas</button></div></div><div class="es3-p"><p class="se3-f small muted" hidden></p>'+informe(to)+'</div>';
  document.body.appendChild(h);document.documentElement.classList.add('es3-on');
  var cv=h.querySelector('.v3-c'),q=cuadro(to),v=V3.alta({c:cv,to:to,i:0,vel:1,az:q.az,el:q.el,zoom:1,vaz:0,toca:1,mece:1,est:sg?0:1,propia:cuadroA}),ra=h.querySelector('.v3-r'),nu=h.querySelector('.se3-n'),el=h.querySelector('.v3'),P={},dist=0,ur=-2;
  v.luego=function(){if(!v.ra)ra.value=M.round(v.i);var r=sg?-3:repDe(to,v.i);if(sg)nu.textContent=M.floor(v.i/C3.FPS)+' s';else if(r!==ur){ur=r;nu.innerHTML=r<0?'':'<b>'+(r+1)+'</b><small>'+(to.rep[r].v?K.fmtN(M.round(to.rep[r].v*escala()*100)/100)+' m/s':'')+'</small>';h.querySelectorAll('.ba3 button').forEach(function(b,k){b.classList.toggle('ya',k===r);});}};
  if(!sg)lista().then(function(l){var f=fantasma(to,l);if(!f||!h.isConnected)return;v.fan=f;h.querySelector('.se3-f').innerHTML='El fantasma es tu repetición más rápida'+((to.kg||0)>0?' con +'+K.fmtN(to.kg)+' kg':'')+': <b class="num">'+K.fmtN(M.round(f.z.v*escala()*100)/100)+' m/s</b>, '+(f.to===to?'la '+(f.k+1)+'.ª de esta serie.':'del '+K.fmtDate(f.to.t)+'.');var pf=perfilHTML(to.slug,l);if(pf)h.querySelector('.es3-p .btn.primary').insertAdjacentHTML('beforebegin',pf);});
  function bo(){var b=h.querySelector('[data-se=play]');b.innerHTML=v.pau?V3.IC.play:V3.IC.pausa;b.setAttribute('aria-label',v.pau?'Reproducir':'Pausar');}
  cv.addEventListener('pointerdown',function(e){P[e.pointerId]=[e.clientX,e.clientY];v.rap=1;v.vaz=0;dist=0;try{cv.setPointerCapture(e.pointerId);}catch(z){}});
  cv.addEventListener('pointermove',function(e){var a=P[e.pointerId];if(!a)return;var l=Object.keys(P),dx=e.clientX-a[0],dy=e.clientY-a[1];P[e.pointerId]=[e.clientX,e.clientY];v.mece=0;el.classList.add('ya');if(l.length===1){v.az-=dx*.45;v.vaz=v.vaz*.5-dx*.225;v.el=M.max(-28,M.min(84,v.el+dy*.32));}else{var p=l.map(function(k){return P[k];}),d=M.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]);if(dist)v.zoom=M.max(.7,M.min(3.4,v.zoom*d/dist));dist=d;}});
  function fin(e){delete P[e.pointerId];dist=0;if(!Object.keys(P).length)v.rap=0;}cv.addEventListener('pointerup',fin);cv.addEventListener('pointercancel',fin);
  cv.addEventListener('wheel',function(e){e.preventDefault();v.zoom=M.max(.7,M.min(3.4,v.zoom*M.exp(-e.deltaY*.0016)));},{passive:false});
  cv.addEventListener('keydown',function(e){var d={ArrowLeft:[-9,0],ArrowRight:[9,0],ArrowUp:[0,7],ArrowDown:[0,-7]}[e.key];if(d){e.preventDefault();v.mece=0;v.az+=d[0];v.el=M.max(-28,M.min(84,v.el+d[1]));}else if(e.key===' '){e.preventDefault();v.pau=!v.pau;bo();}});
  ra.addEventListener('input',function(){v.ra=1;v.pau=1;v.ini=v.fin=null;v.i=+ra.value;bo();});ra.addEventListener('change',function(){v.ra=0;});
  function cierra(){h.remove();if(!document.querySelector('.es3'))document.documentElement.classList.remove('es3-on');document.removeEventListener('keydown',tecla,true);}
  function tecla(e){if(e.key==='Escape'&&!document.querySelector('#modal>*')){e.stopPropagation();cierra();}}document.addEventListener('keydown',tecla,true);h._cierra=cierra;
  h.addEventListener('click',function(e){
    var b=e.target.closest('[data-se]');if(!b)return;var a=b.getAttribute('data-se');e.stopPropagation();
    if(a==='x')cierra();else if(a==='play'){v.pau=!v.pau;bo();}else if(a==='vel'){v.vel=v.vel===1?.5:v.vel===.5?.25:1;V3.ponVel(b,v.vel);}
    else if(a==='ideal'||a==='est'||a==='fue'||a==='mejor'){v[a]=!v[a];b.setAttribute('aria-pressed',v[a]?'true':'false');if((a==='ideal'||a==='mejor')&&v[a]){var ot=a==='ideal'?'mejor':'ideal',bt=h.querySelector('[data-se='+ot+']');v[ot]=false;if(bt)bt.setAttribute('aria-pressed','false');}h.querySelector('.se3-f').hidden=!v.mejor||!v.fan;if((a==='ideal'||a==='mejor')&&v[a]&&v.vel===1){v.vel=.5;V3.ponVel(h.querySelector('[data-se=vel]'),.5);}}
    else if(a==='rep'){var k=+b.getAttribute('data-k'),z=to.rep[k],s=to.rep[k+1];if(v.solo===k){v.solo=null;v.ini=v.fin=null;}else{v.solo=k;v.ini=M.max(0,z.a-5);v.fin=s?s.a:M.min(to.n-1,z.c+18);v.i=v.ini;}v.pau=0;bo();h.querySelectorAll('.ba3 button').forEach(function(x,j){x.setAttribute('aria-pressed',v.solo===j?'true':'false');});}
    else if(a==='video')video(to,b,{az:v.az,ideal:v.ideal});
    else if(a==='borra'){if(!b._si){b._si=1;b.textContent='¿Seguro? Borrar';setTimeout(function(){if(b.isConnected){b._si=0;b.textContent='Borrar';}},4000);return;}borra(to.t).then(function(){if(ult===to)ult=null;cierra();K.render();});}
    else if(a==='reta'){cierra();raiz.KPRetos.lanza(to.slug,to.seg?M.round(to.n/C3.FPS):n,true);}
  });
  return h;
}
/* Lo que ha visto el juez: cuántos grados se ha apartado lo peor de la postura en cada medio segundo */
var JT=['#7FC26B','#E3B341','#FF8A65','#EB4332'];
function juezHTML(j){
  if(!j||!j.his||!j.his.length)return '';var C=raiz.KPContador,n=j.his.length,W=300,H=78,b=W/n,y=function(g){return H-M.min(45,g)/45*(H-6);},seg=M.round(n/2),p=j.peor,l='';
  l+='<svg class="jz3" viewBox="0 0 '+W+' '+(H+14)+'" role="img" aria-label="Desvío de la línea a lo largo de la postura">'+j.his.map(function(h,i){var t=y(M.max(1.5,h[0]));return '<rect x="'+(i*b+.6).toFixed(1)+'" y="'+t.toFixed(1)+'" width="'+M.max(1,b-1.2).toFixed(1)+'" height="'+(H-t).toFixed(1)+'" fill="'+JT[C.nivel(h[0])]+'"/>';}).join('')+[15,30].map(function(g){return '<path d="M0 '+y(g).toFixed(1)+'H'+W+'"/><text x="'+W+'" y="'+(y(g)-3).toFixed(1)+'" text-anchor="end">'+g+'°</text>';}).join('')+'<text x="0" y="'+(H+12)+'">0 s</text><text x="'+W+'" y="'+(H+12)+'" text-anchor="end">'+seg+' s</text></svg>';
  return '<section><div class="label">Juez: cuánto te apartas de la línea</div>'+l+'<dl class="da3">'+da(j.limpio+'<small> s</small>','con la línea limpia')+da(j.media+'<small>°</small>','de desvío medio')+(p&&p.g>=5?da(p.g+'<small>°</small>','lo peor: '+C.TJ[p.q]):'')+'</dl><p class="small muted">Los cortes son los de la gimnasia olímpica: hasta 15°, falta leve; hasta 30°, media; más de 30°, grave.</p></section>';
}
function informe(to){
  var m=to.m||{},es=escala(),h='',n=to.rep.length,F2=function(x){return K.fmtN(M.round(x*100)/100);};
  if(to.seg){
    var r=X.resumen(X.calcula(C3.poseDe(to,to.n*.5),V3.cuerpoDe(to.cod))),p=V3.palancas(to.cod),j=p?p.j:Object.keys(r).filter(function(k){return k!=='tobillo';}).sort(function(a,b){return r[b]-r[a];})[0],NO={hombro:'Cada hombro',codo:'Cada codo',cadera:'Cada cadera',rodilla:'Cada rodilla',core:'El tronco'};
    h+=juezHTML(to.jz)+'<section><dl class="da3">'+da(M.round(to.n/C3.FPS)+'<small> s</small>','aguantados')+(to.jz?'':m.inc!=null&&/^(pl|fl|bl|pla|lean)/.test(to.cod)?da(M.abs(M.round(m.inc))+'<small>°</small>',M.abs(m.inc)<4?'casi horizontal':m.inc>0?'pies por encima':'pies por debajo'):'')+(!to.jz&&m.cad!=null&&/^(pl|fl|bl|hs|pla)(:|$)/.test(to.cod.split(',')[0])&&m.cad<60?da(M.round(m.cad)+'<small>°</small>','de ángulo en la cadera'):'')+da(M.round(r[j])+'<small> N·m</small>',NO[j].toLowerCase())+'</dl>';
    var pcf=p?M.round(r[j]/p.l[p.l.length-1].v*100):0;if(p)h+='<p>En esta postura, '+NO[j].toLowerCase()+' ha hecho '+(pcf>=93?'<b>toda la fuerza</b>':'el <b class="num">'+pcf+' %</b> de la fuerza')+' que pide '+({pl:'la plancha completa',fl:'el front lever completo',bl:'el back lever completo',hf:'la bandera completa'})[to.cod.split(':')[0]]+'.</p>';
    h+='</section>';
  }else if(n){
    var mx=M.max.apply(null,to.rep.map(function(z){return z.v||0;}).concat([.1]));
    h+='<section><div class="label">Velocidad de cada repetición</div><div class="ba3" style="--n:'+n+'">'+to.rep.map(function(z,k){var c=m.mejor?M.max(0,M.min(1,(1-(z.v||0)/m.mejor)/.5)):0;return '<button data-se="rep" data-k="'+k+'" aria-pressed="false" aria-label="Repetición '+(k+1)+(z.v?', '+F2(z.v*es)+' metros por segundo':'')+'"><i style="height:'+M.round((z.v||0)/mx*100)+'%;background:rgb('+[237-2*c,230-163*c,216-166*c].map(M.round).join(',')+')"></i><span class="num">'+(n<=12||k%2===0?(k+1):'')+'</span></button>';}).join('')+'</div></section>';
    h+='<section><dl class="da3">'+(m.mejor?da(F2(m.mejor*es)+'<small> m/s</small>','la más rápida'):'')+(n>2&&m.mejor?da('−'+M.round(m.cae*100)+'<small> %</small>','has frenado'):'')+(m.rom?da(M.round(m.rom*es*100)+'<small> cm</small>','de recorrido'):'')+'</dl>';
    var l=[];if(n>2&&m.mejor)l.push('Por lo que has frenado, te quedaban <b>'+C3.reserva(m.cae)+'</b> repeticiones. Es orientativo.');
    if(m.corta)l.push('La más corta ha sido la número <b class="num">'+m.corta+'</b>: '+M.round(to.rep[m.corta-1].rom*es*100)+' cm.');
    if(m.asim!=null&&M.abs(m.asim)>=8)l.push('El codo '+(m.asim>0?'derecho':'izquierdo')+' se dobla <b class="num">'+M.abs(M.round(m.asim))+'°</b> más que el otro.');else if(m.asim!=null)l.push('Los dos brazos trabajan igual.');
    h+=l.map(function(x){return '<p>'+x+'</p>';}).join('')+'</section>';
  }
  return h+'<button class="btn primary big" data-se="video">Compartir en vídeo</button>'+(to.ej?'':'<button class="btn" data-se="reta">Retar a un amigo con esta serie</button>')+'<div class="row"><p class="small muted grow">Se guarda solo en este aparato. La imagen de la cámara no se guarda nunca.</p><button class="btn sm ghost" data-se="borra">Borrar</button></div>';
}
/* Perfil de fuerza: la velocidad con cada carga y, con dos o más, tu máximo sin tener que probarlo */
function perfilDe(slug,l){var es=escala();l=l.filter(function(t){return t.slug===slug&&t.tipo==='dominada'&&!t.seg&&!t.ej&&t.m&&t.m.mejor>0&&!/(^|[:,])(una|asi|gom|jun)/.test(t.cod)&&(t.kg||0)>=0&&Date.now()-t.t<120*864e5;});if(!l.length)return null;return C3.perfil(l.map(function(t){return {kg:t.kg||0,pc:t.pc||V3.cuerpoDe(t.cod).kg,v:t.m.mejor*es,t:t.t};}));}
function perfilHTML(slug,l){
  var p=perfilDe(slug,l);if(!p)return '';var KG=function(x){return (x<0?'−':'+')+M.abs(M.round(x))+' kg';},W=320,H=150,h='<section class="pf3"><div class="label">Tu perfil de fuerza</div>';
  if(p.falta){return h+'<p>'+(p.falta==='raro'?'Con las series que tienes la cuenta no sale: hacen falta dos cargas distintas tirando lo más rápido que puedas en las dos.':'Graba otra serie con '+(p.pts[0].kg>0?'al menos 8 kg más o menos':'lastre, 8 kg o más')+', tirando lo más rápido que puedas. Con dos cargas te digo tu máximo a una repetición sin tener que probarlo.')+'</p></section>';}
  var u=p.pts[p.pts.length-1],x1=M.max(p.hi,u.kg)+4,vm=M.max.apply(null,p.pts.map(function(q){return q.v;}).concat([p.a+p.b*p.pc]))*1.08,X1=function(k){return 34+k/x1*(W-46);},Y=function(v){return H-24-v/vm*(H-40);};
  h+='<svg class="pf3-g" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Velocidad con cada carga. Máximo estimado '+KG(p.rm)+'"><path class="ej" d="M34 '+(H-24)+'H'+(W-8)+'"/><rect x="'+X1(M.max(0,p.lo)).toFixed(1)+'" y="14" width="'+(X1(p.hi)-X1(M.max(0,p.lo))).toFixed(1)+'" height="'+(H-38)+'"/><path class="re" d="M'+X1(0).toFixed(1)+' '+Y(p.a+p.b*p.pc).toFixed(1)+'L'+X1(p.rm).toFixed(1)+' '+Y(C3.VMAX).toFixed(1)+'"/>'+p.pts.map(function(q){return '<circle cx="'+X1(q.kg).toFixed(1)+'" cy="'+Y(q.v).toFixed(1)+'" r="4.5"/><text x="'+(X1(q.kg)+7).toFixed(1)+'" y="'+(Y(q.v)-6).toFixed(1)+'">'+K.fmtN(M.round(q.v*100)/100)+'</text>';}).join('')+'<circle class="mx" cx="'+X1(p.rm).toFixed(1)+'" cy="'+Y(C3.VMAX).toFixed(1)+'" r="5.5"/>'+p.pts.map(function(q){return '<text class="k" text-anchor="middle" x="'+X1(q.kg).toFixed(1)+'" y="'+(H-8)+'">'+(q.kg?'+'+K.fmtN(q.kg):'0')+'</text>';}).join('')+'<text class="k mxt" text-anchor="middle" x="'+X1(p.rm).toFixed(1)+'" y="'+(H-8)+'">'+KG(p.rm)+'</text></svg>';
  return h+'<p>Tu máximo a una repetición rondaría <b class="num">'+KG(p.rm)+'</b>, entre '+KG(M.max(0,p.lo))+' y '+KG(p.hi)+'. Sale de lo que frenas al cargar más: en la última repetición posible se sube a unos 0,2 m/s.</p></section>';
}
function da(a,b){return '<div><dd class="num">'+a+'</dd><dt>'+b+'</dt></div>';}

/* ---------- Vídeo vertical para compartir ---------- */
var TIPOS=['video/mp4;codecs=avc1.42E01F','video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'],grabando=false;
function tipoVideo(){if(typeof raiz.MediaRecorder==='undefined'||!HTMLCanvasElement.prototype.captureStream)return '';for(var i=0;i<TIPOS.length;i++)try{if(raiz.MediaRecorder.isTypeSupported(TIPOS[i]))return TIPOS[i];}catch(e){}return '';}
/* Un fotograma del vídeo en el segundo s de T */
function cartel(g,W,H,to,s,T,o){
  var es=escala(),n=to.rep.length,INI=.9,FIN=2.6,u=M.max(0,M.min(1,(s-INI)/(T-INI-FIN))),i=u*(to.n-1),q=cuadro(to),az=(o.az==null?q.az:o.az)+(-70+250*(u*u*(3-2*u))),fin=s>T-FIN?M.min(1,(s-(T-FIN))/.5):0,ent=M.min(1,s/.5);
  var e=escena(to,i,{az:az,el:q.el+4*M.sin(s*.6),asp:W/H,zoom:.90,fov:.44});e.cam.oy=.10;e.w=W;e.h=H;e.tpo=s;e.fondo=null;var d=K3.dibuja(e);
  var f=g.createRadialGradient(W/2,H*.42,40,W/2,H*.42,H*.62);f.addColorStop(0,'#2b2723');f.addColorStop(.55,'#161412');f.addColorStop(1,'#0c0b0a');g.fillStyle=f;g.fillRect(0,0,W,H);if(d)g.drawImage(d.c,d.x,d.y,W,H,0,0,W,H);estela(to,i,e,g,W,H,W/412);
  function tx(t,x,y,fu,c,a,mw){g.font=fu;g.fillStyle=c;g.textAlign=a||'left';g.textBaseline='alphabetic';if(mw){var z=g.measureText(t).width;if(z>mw){g.save();g.translate(x,y);g.scale(mw/z,1);g.fillText(t,0,0);g.restore();return;}}g.fillText(t,x,y);}
  var som=g.createLinearGradient(0,0,0,H*.2);som.addColorStop(0,'rgba(12,11,10,.85)');som.addColorStop(1,'rgba(12,11,10,0)');g.fillStyle=som;g.fillRect(0,0,W,H*.2);som=g.createLinearGradient(0,H*.72,0,H);som.addColorStop(0,'rgba(12,11,10,0)');som.addColorStop(1,'rgba(12,11,10,.92)');g.fillStyle=som;g.fillRect(0,H*.72,W,H*.28);
  g.globalAlpha=ent*(1-fin);tx('KINETIC·PRO',44,74,'400 34px Anton','#EB4332');tx(K.spoken(to.slug).toUpperCase(),44,142,'400 62px Anton','#EDE6D8','left',W-88);g.globalAlpha=1;
  if(!fin){
    if(to.seg){tx(String(M.floor(i/C3.FPS)),W-44,H-150,'400 190px Anton','#EDE6D8','right');tx('SEGUNDOS',W-44,H-104,'600 30px Oswald','#A8A196','right');}
    else{var r=repDe(to,i);if(r>=0&&s>INI*.6){tx(String(r+1),W-44,H-150,'400 190px Anton','#EDE6D8','right');tx('DE '+n,W-44,H-104,'600 30px Oswald','#A8A196','right');
      var bw=M.min(34,(W*.56)/n-6),mx=M.max.apply(null,to.rep.map(function(z){return z.v||0;}).concat([.1]));to.rep.forEach(function(z,k){var hh=10+110*(z.v||0)/mx,x=44+k*(bw+6);g.fillStyle=k<r?'#EDE6D8':k===r?'#EB4332':'#3a3632';g.fillRect(x,H-104-hh,bw,hh);});tx('VELOCIDAD',44,H-64,'600 24px Oswald','#A8A196');}}
  }else{
    g.globalAlpha=fin*.78;g.fillStyle='#0c0b0a';g.fillRect(0,0,W,H);g.globalAlpha=fin;tx('KINETIC·PRO',W/2,H*.16,'400 46px Anton','#EB4332','center');var m=to.m||{},l=to.seg?[[M.round(to.n/C3.FPS)+' S','AGUANTADOS']]:[[String(n),n===1?'REPETICIÓN':'REPETICIONES']];if(m.mejor)l.push([K.fmtN(M.round(m.mejor*es*100)/100)+' M/S','LA MÁS RÁPIDA']);if(m.rom)l.push([M.round(m.rom*es*100)+' CM','DE RECORRIDO']);
    tx(K.spoken(to.slug).toUpperCase(),W/2,H*.30,'400 76px Anton','#EDE6D8','center',W-88);l.forEach(function(x,k){tx(x[0],W/2,H*.30+170+k*190,'400 '+(k?112:150)+'px Anton',k?'#EDE6D8':'#EB4332','center',W-88);tx(x[1],W/2,H*.30+214+k*190,'600 32px Oswald','#A8A196','center');});
    tx('Medido en 3D con Kinetic Pro',W/2,H-70,'600 30px Oswald','#EDE6D8','center');g.globalAlpha=1;
  }
}
/* Graba en tiempo real lo que pinta dib(g,W,H,s,T) durante T segundos */
function graba(dib,T,bo,slug){
  if(grabando)return;var tp=tipoVideo();if(!tp){K.toast('Este navegador no puede crear vídeos. Prueba con Chrome o Safari al día');return;}
  grabando=true;var W=720,H=1280,c=document.createElement('canvas'),g,tr=[],t0=0,tx=bo.textContent,vivo=true;c.width=W;c.height=H;g=c.getContext('2d');
  Promise.all(['400 60px Anton','600 30px Oswald'].map(function(f){return document.fonts&&document.fonts.load?document.fonts.load(f,'KINETIC 123'):null;})).catch(function(){}).then(function(){
    dib(g,W,H,0,T);var st=c.captureStream(30),mr=new raiz.MediaRecorder(st,{mimeType:tp,videoBitsPerSecond:7e6});mr.ondataavailable=function(e){if(e.data&&e.data.size)tr.push(e.data);};
    return new Promise(function(ok,no){mr.onstop=function(){ok(new Blob(tr,{type:tp.split(';')[0]}));};mr.onerror=function(e){no(e.error||e);};mr.start(500);bo.disabled=true;
      (function paso(ts){if(!vivo)return;if(!t0)t0=ts;var s=(ts-t0)/1000;if(!bo.isConnected){vivo=false;mr.stop();no({name:'AbortError'});return;}if(s>=T){dib(g,W,H,T,T);setTimeout(function(){mr.stop();},120);return;}dib(g,W,H,s,T);bo.textContent='Creando el vídeo… '+M.ceil(T-s)+' s';raiz.requestAnimationFrame(paso);})(performance.now());});
  }).then(function(b){bo.textContent=tx;bo.disabled=false;grabando=false;return manda(b,{slug:slug},bo);}).catch(function(e){grabando=false;bo.textContent=tx;bo.disabled=false;if(!(e&&e.name==='AbortError')){if(raiz.console)console.warn('vídeo',e);K.toast('No se pudo crear el vídeo');}});
}
function video(to,bo,o){var d=to.n/C3.FPS;graba(function(g,W,H,s,T){cartel(g,W,H,to,s,T,o);},M.max(6.5,M.min(14,d*(d>12?.62:1)+3.5)),bo,to.slug);}
/* Vídeo de un récord hecho sin cámara: el atleta lo hace, el número sube desde la marca de antes hasta la nueva y queda el sello */
function fondo(g,W,H,c){var f=g.createRadialGradient(W/2,H*.42,40,W/2,H*.42,H*.62);f.addColorStop(0,c||'#2b2723');f.addColorStop(.55,'#161412');f.addColorStop(1,'#0c0b0a');g.fillStyle=f;g.fillRect(0,0,W,H);}
function cartelRec(g,W,H,o,s,T){
  var FIN=2.5,cod=raiz.KPVistas.cod(o.slug),x=F.parte(cod),d=F.MOV[x[0]],q=E.cuadro(x[0],x[1]),u=M.min(1,s/(T-FIN)),t=V3.cicla(cod,s*1000*1.15),fin=s>T-FIN?M.min(1,(s-(T-FIN))/.4):0,ent=M.min(1,s/.5),sec=K.exMeasure(o.slug)==='seconds';
  var e=E.escena(cod,t,{az:q.az-80+230*(u*u*(3-2*u)),el:q.el+5*M.sin(s*.7),asp:W/H,zoom:.92,sexo:V3.sexo(),fov:.44});e.cam.oy=.12;e.w=W;e.h=H;e.tpo=s;var z=K3.dibuja(e);
  fondo(g,W,H,'#3a1a14');if(z)g.drawImage(z.c,z.x,z.y,W,H,0,0,W,H);
  function tx(t,x,y,fu,c,a,mw){g.font=fu;g.fillStyle=c;g.textAlign=a||'left';g.textBaseline='alphabetic';var w=g.measureText(t).width;g.save();g.translate(x,y);if(mw&&w>mw)g.scale(mw/w,mw/w);g.fillText(t,0,0);g.restore();}
  var so=g.createLinearGradient(0,H*.66,0,H);so.addColorStop(0,'rgba(12,11,10,0)');so.addColorStop(1,'rgba(12,11,10,.94)');g.fillStyle=so;g.fillRect(0,H*.66,W,H*.34);so=g.createLinearGradient(0,0,0,H*.2);so.addColorStop(0,'rgba(12,11,10,.8)');so.addColorStop(1,'rgba(12,11,10,0)');g.fillStyle=so;g.fillRect(0,0,W,H*.2);
  var nom=K.spoken(o.slug).toUpperCase(),k=M.max(0,M.min(1,(s-.5)/(T-FIN-1.2)));k=1-M.pow(1-k,3);var n=M.round((o.antes||0)+(o.v-(o.antes||0))*k);
  g.globalAlpha=ent*(1-fin);tx('KINETIC·PRO',44,74,'400 34px Anton','#EB4332');tx(o.dom?'DOMINADO':'NUEVO RÉCORD',44,142,'400 62px Anton','#E3B341','left',W-88);
  tx(String(n)+(sec?' S':''),44,H-118,'400 230px Anton','#EDE6D8','left',W-88);tx(nom,44,H-54,'400 56px Anton','#EDE6D8','left',W-88);g.globalAlpha=1;
  if(fin){g.globalAlpha=fin*.72;g.fillStyle='#0c0b0a';g.fillRect(0,0,W,H);g.globalAlpha=fin;tx('KINETIC·PRO',W/2,H*.13,'400 46px Anton','#EB4332','center');
    g.save();g.translate(W/2,H*.30);g.rotate(-.07);var es=1.35-.35*M.min(1,fin*1.1);g.scale(es,es);g.font='400 112px Anton';var st=o.dom?'DOMINADO':'RÉCORD',w=g.measureText(st).width;g.strokeStyle='#E3B341';g.lineWidth=11;g.strokeRect(-w/2-34,-104,w+68,150);tx(st,0,16,'400 112px Anton','#E3B341','center');g.restore();
    tx(String(o.v)+(sec?' S':''),W/2,H*.62,'400 330px Anton','#EDE6D8','center',W-88);tx(nom,W/2,H*.69,'400 72px Anton','#EDE6D8','center',W-88);if(o.antes)tx('ANTES '+o.antes+(sec?' S':''),W/2,H*.745,'600 38px Oswald','#A8A196','center');
    tx('¿Me superas?',W/2,H*.86,'400 58px Anton','#EB4332','center');g.globalAlpha=1;}
}
function videoRecord(o,bo){graba(function(g,W,H,s,T){cartelRec(g,W,H,o,s,T);},7.5,bo,o.slug);}
function manda(b,to,bo){
  var ex=/mp4/.test(b.type)?'mp4':'webm',nom='kinetic-'+to.slug.split('-').slice(0,3).join('-')+'.'+ex,txt='Hecho con Kinetic Pro',N=K.nplug('Nativo');raiz.__video=b;
  if(N)return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){ok(String(r.result).split(',')[1]);};r.onerror=no;r.readAsDataURL(b);}).then(function(d){return N.comparte({nombre:nom,mime:b.type,datos:d,texto:txt});});
  var f=new File([b],nom,{type:b.type});
  if(navigator.canShare&&navigator.canShare({files:[f]})){ /* compartir exige un toque reciente: el vídeo ha tardado unos segundos, así que se pide otro */
    bo.textContent='Vídeo listo: enviar';bo.onclick=function(e){e.stopPropagation();navigator.share({files:[f]}).then(function(){bo.onclick=null;bo.textContent='Compartir en vídeo';}).catch(function(x){if(x&&x.name!=='AbortError'){baja(b,nom);}});};return;}
  baja(b,nom);K.toast('Vídeo guardado en tus descargas');
}
function baja(b,nom){var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=nom;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href);},60000);}

/* ---------- Rayos X en directo ----------
   El mismo cuerpo, transparente y con los músculos encendidos, encima de la persona que está viendo la cámara */
var vf=null;
function vivo(f,slug,t,c,g,esp){
  if(!V3.hay()||!f.l||!f.w)return false;var l=f.l,w=f.w,ar=f.ar,i,L=F.H.L;if(M.min(l[11].v,l[12].v,l[23].v,l[24].v)<.35)return false;
  /* metros por alto de imagen: comparando huesos en la imagen y en el espacio */
  var si=0,sw=0;[[11,23],[12,24],[11,12],[23,25],[24,26],[11,13],[12,14]].forEach(function(b){var q=M.min(l[b[0]].v,l[b[1]].v);if(q<.4)return;si+=M.hypot((l[b[0]].x-l[b[1]].x)*ar,l[b[0]].y-l[b[1]].y);sw+=M.hypot(w[b[0]].x-w[b[1]].x,w[b[0]].y-w[b[1]].y);});if(si<.05)return false;var k=sw/si;
  if(!vf||f.t-vf.t>600)vf={t:f.t,p:null,k:k};vf.k+=.12*(k-vf.k);k=vf.k;var nu=[];for(i=0;i<33;i++)nu.push([(l[i].x-.5)*ar*k,(.5-l[i].y)*k,-w[i].z]);
  var dt=M.max(.01,(f.t-vf.t)/1000);vf.t=f.t;if(vf.p)nu=nu.map(function(p,j){var a=vf.p[j],d=V.lar(V.res(p,a)),al=M.min(1,dt*(7+90*d)),z=M.min(1,dt*(4+40*d));return [a[0]+(p[0]-a[0])*al,a[1]+(p[1]-a[1])*al,a[2]+(p[2]-a[2])*z];});vf.p=nu;
  var H=C3.mitad(nu[23],nu[24]),S=C3.mitad(nu[11],nu[12]),up=V.uni(V.res(S,H)),la=V.uni(V.sum(V.uni(V.res(nu[11],nu[12])),V.uni(V.res(nu[23],nu[24])))),es=V.lar(V.res(S,H))/L.to;la=V.uni(V.mas(la,up,-V.esc(la,up)));var fo=V.cru(la,up);
  /* el cuerpo se dibuja a tamaño fijo: se mueve todo a la escala de la persona */
  function e(p){return V.por(p,1/es);}var or=C3.mitad(nu[7],nu[8]),cu=V.uni(V.mez(up,V.uni(V.res(or,S)),.5)),cf=V.uni(V.mas(V.res(nu[0],or),cu,-V.esc(V.res(nu[0],or),cu)));
  var P={pel:e(H),up:up,izq:la,fro:fo,pup:up,cdir:up,cup:cu,cfr:cf,su:0,mat:[],dat:{},w:0,ag:'x'};P.nb=V.mas(e(S),up,.10);P.cab=V.sum(P.nb,V.por(V.uni(V.mez(up,cu,.7)),.098));
  [['L',0],['R',1]].forEach(function(z){var a=z[1],u=z[0],g1=a?-1:1;P['sh'+u]=V.mez(e(nu[11+a]),V.mas(e(S),la,g1*.2),.35);P['hip'+u]=V.mas(e(H),la,g1*.1);P['el'+u]=e(nu[13+a]);P['wr'+u]=e(nu[15+a]);P['kn'+u]=e(nu[25+a]);P['an'+u]=e(nu[27+a]);P['toe'+u]=V.mas(P['an'+u],V.uni(V.res(nu[31+a],nu[27+a])),.15);P['eb'+u]=V.por(la,-1);});
  P.brz={L:{d:V.uni(V.res(P.wrL,P.elL))},R:{d:V.uni(V.res(P.wrR,P.elR))}};var man=munieca(l)?'b':'x';S3.manos(P,P.brz,man,la,fo,up);
  if(man==='x')[['L',0],['R',1]].forEach(function(z){var a=z[1],u=z[0];if(M.min(l[17+a].v,l[19+a].v)<.5)return;var d=V.uni(V.res(C3.mitad(nu[17+a],nu[19+a]),nu[15+a])),hl=V.res(nu[19+a],nu[17+a]);hl=V.mas(hl,d,-V.esc(hl,d));if(V.lar(hl)<.01)return;hl=V.uni(hl);P['hd'+u]=d;P['hl'+u]=hl;P['hp'+u]=V.uni(V.por(V.cru(d,hl),a?1:-1));});
  var W=c.width,Hh=c.height,x=F.parte(slug.indexOf(':')>=0?slug:raiz.KPVistas.cod(slug)),act={},A=E.activos(x[0],x[1]);for(var m in A)act[m]=A[m]*(.35+.65*M.max(0,M.min(1,t)));
  /* la imagen ocupa el lienzo sin recortes laterales: misma cuenta que al dibujar los puntos */
  var vw=ar,vh=1,en=M.max(W/vw,Hh/vh),alto=k/es*(Hh/(vh*en)),sc={cuerpos:[{P:P,sexo:V3.sexo(),act:act,modo:1.25}],cam:{o:[0,0,8],c:[0,0,0],orto:alto/2},suelo:false,sombra:false,w:W,h:Hh,tpo:f.t/1000};
  var d=K3.dibuja(sc);if(!d)return false;g.save();if(esp){g.translate(W,0);g.scale(-1,1);}g.drawImage(d.c,d.x,d.y,W,Hh,0,0,W,Hh);g.restore();return true;
}
function munieca(l){return (l[15].y<l[11].y&&l[15].v>.4)||(l[16].y<l[12].y&&l[16].v>.4);}

/* ---------- Historial ---------- */
function historial(el,slug){lista().then(function(l){if(!el.isConnected)return;var todas=l;if(slug)l=l.filter(function(t){return t.slug===slug;});l=l.slice(0,slug?6:12);if(!l.length){el.hidden=true;return;}el.hidden=false;el.innerHTML='<h3>'+(slug?'Tus series en 3D':'Series en 3D')+'</h3>'+(slug?perfilHTML(slug,todas):'')+'<div class="se3-l">'+l.map(function(t){TO['h'+t.t]=t;return '<button data-se="abre" data-t="'+t.t+'"><canvas width="220" height="220" data-sm="'+t.t+'" aria-hidden="true"></canvas><b>'+esc(K.spoken(t.slug))+'</b><span class="small muted num">'+(t.seg?M.round(t.n/C3.FPS)+' s'+(t.jz?', '+t.jz.limpio+' limpios':''):t.rep.length+' rep')+' · '+K.fmtDate(t.t)+'</span></button>';}).join('')+'</div>';
  el.querySelectorAll('canvas[data-sm]').forEach(function(c,i){setTimeout(function(){if(!c.isConnected)return;var t=TO['h'+c.getAttribute('data-sm')],z=t.rep[0],e=escena(t,t.seg?t.n/2:z.b,{asp:1});e.w=e.h=220;e.tpo=0;e.borde=1;var g=K3.dibuja(e);if(g)c.getContext('2d').drawImage(g.c,g.x,g.y,220,220,0,0,220,220);},30*i);});});}
function enganchaH(cont){if(!V3.hay())return;(cont||document).querySelectorAll('[data-sh]').forEach(function(el){if(el._h)return;el._h=1;historial(el,el.getAttribute('data-sh'));});}
document.addEventListener('click',function(e){var b=e.target.closest('[data-se=abre]');if(!b)return;e.preventDefault();e.stopPropagation();var t=+b.getAttribute('data-t');if(ult&&ult.t===t){abre(ult);return;}if(TO['h'+t]){abre(TO['h'+t]);return;}lista().then(function(l){abre(l.filter(function(x){return x.t===t;})[0]);});},true);
/* Serie de ejemplo con sus barras de velocidad: portada y novedades */
function ejemplo(host){
  if(!V3.hay()||host._e)return;host._e=1;var to=C3.muestra('dmf:','dominada',[.62,.64,.68,.74,.82,.95,1.14,1.42]),es=escala(),m=to.m,F2=function(x){return K.fmtN(M.round(x*100)/100);},mx=M.max.apply(null,to.rep.map(function(z){return z.v;}));
  host.innerHTML='<div class="ej3"><div class="ej3-v">'+mini(to)+'<div class="se3-n num" aria-hidden="true"></div></div><div class="ej3-t"><div class="label">Velocidad de cada repetición</div><div class="ba3" style="--n:8">'+to.rep.map(function(z,k){var c=M.max(0,M.min(1,(1-z.v/m.mejor)/.5));return '<button tabindex="-1" aria-hidden="true"><i style="height:'+M.round(z.v/mx*100)+'%;background:rgb('+[237-2*c,230-163*c,216-166*c].map(M.round).join(',')+')"></i><span class="num">'+(k+1)+'</span></button>';}).join('')+'</div><dl class="da3">'+da(F2(m.mejor*es)+'<small> m/s</small>','la más rápida')+da('−'+M.round(m.cae*100)+'<small> %</small>','has frenado')+da(C3.reserva(m.cae).replace(' o ','-'),'te quedaban')+'</dl></div></div>';
  anima(host);var c=host.querySelector('canvas'),v=c&&c._v,ur=-2;if(!v)return;v.luego=function(){var r=repDe(to,v.i);if(r===ur)return;ur=r;host.querySelector('.se3-n').innerHTML=r<0?'':'<b>'+(r+1)+'</b>';host.querySelectorAll('.ba3 button').forEach(function(b,k){b.classList.toggle('ya',k===r);});};
}
/* ---------- Lo nuevo de la versión 4 ---------- */
function novedades(){
  var h=document.createElement('div'),aj=K.S.state.aj,f=aj.cuerpo==='f',cm=aj.alt||(f?166:178),kg=V3.cuerpoDe('fx:').kg;h.className='es3 nov4';h.setAttribute('role','dialog');h.setAttribute('aria-modal','true');h.setAttribute('aria-label','Novedades de Kinetic Pro 4');
  h.innerHTML='<div class="es3-c"><div class="grow"><b>Kinetic Pro 4</b></div><button class="btn sm ghost" data-n4="x">Cerrar</button></div><div class="nov4-c">'+
    '<section class="nov4-a"><div class="nov4-f"></div><h2>Un atleta en 3D para cada ejercicio</h2><p>Gíralo con el dedo, frénalo y mira qué músculos trabajan. Lo tienes en todas las fichas y mientras entrenas.</p></section>'+
    '<section><h2>Monta un combo y míralo entero</h2><p>Junta elementos en la barra, las anillas, las paralelas o el suelo. El atleta los enlaza, ves cuánta fuerza pide cada momento y hasta dónde llegarías hoy. Y se lo mandas a quien quieras.</p><div class="nov4-k"></div><button class="btn" data-n4="cb">Abrir los combos</button></section>'+
    (raiz.KPCombos.camara()?'<section><h2>O hazlo tú, y la cámara lo reconoce</h2><p>Haz tu combo delante del móvil y la app va diciendo lo que ve: muscle-up, front lever, 3 segundos, back lever… Al acabar lo tienes en 3D, con los segundos y los grados de cada figura, listo para mandarlo.</p><div class="nov4-v"><i>Muscle-up</i><i>Front lever <b class="num">3 s</b></i><i>Back lever <b class="num">3 s</b></i><i>Dominadas <b class="num">×2</b></i></div><button class="btn" data-n4="hz">Hacer mi combo</button></section>':'')+
    '<section><h2>Cuánta fuerza haces de verdad</h2><p>Los kilos que lleva cada mano y lo que hace cada articulación, con tu cuerpo. Con tus marcas te digo cuánta te falta para el siguiente paso. Ponle tus medidas:</p><div class="two"><div class="field"><label for="n4-kg">Peso (kg)</label><input class="input num" id="n4-kg" inputmode="decimal" value="'+K.fmtN(kg)+'"></div><div class="field"><label for="n4-cm">Altura (cm)</label><input class="input num" id="n4-cm" inputmode="numeric" value="'+cm+'"></div></div><div class="seg3 ancho" role="group" aria-label="Silueta"><button data-n4="sx" data-v="m" aria-pressed="'+!f+'">Hombre</button><button data-n4="sx" data-v="f" aria-pressed="'+f+'">Mujer</button></div><div class="nov4-p"></div></section>'+
    '<section><h2>Tu serie, en 3D</h2><p>Haz una serie con la cámara. Al acabar la verás desde cualquier lado, con la velocidad de cada repetición, dónde has frenado y cuántas te quedaban. Y la compartes en vídeo. La imagen no sale de tu móvil.</p><div class="nov4-e"></div></section>'+
    '<section><h2>Un juez para los estáticos</h2><p>En el front lever, la plancha, el pino, la L o la bandera, la cámara mide los grados que te apartas de la línea, te corrige en voz alta y cuenta los segundos limpios.</p><div class="nov4-j"></div></section>'+
    '<section><h2>Y además</h2><ul>'+(raiz.KPRA.puede()?'<li><b>Delante de ti, a tamaño real:</b> pon al atleta en tu parque con la cámara y grábalo. Está en la ficha de cada ejercicio y en los combos.</li>':'')+'<li><b>Rayos X en directo:</b> tus músculos encendidos encima de la imagen de la cámara, y la velocidad de cada repetición.</li><li><b>Tu máximo en dominadas</b> sin probarlo: con dos cargas distintas, te lo calcula.</li><li><b>Reta a un amigo:</b> le mandas un enlace con tu marca y la cámara le cuenta a él, sin instalar nada.</li><li><b>Mapa del cuerpo en 3D</b> en Perfil › Cuerpo: gíralo y toca un músculo.</li><li><b>En el descanso</b> ves lo que llevas trabajado.</li></ul><p class="small muted">Si tu móvil va justo, en Perfil › Ajustes puedes volver a las figuras planas.</p></section></div><div class="nov4-b"><button class="btn primary big" data-n4="x">A entrenar</button></div>';
  document.body.appendChild(h);document.documentElement.classList.add('es3-on');var C=h.querySelector.bind(h);V3.heroe(C('.nov4-f'),'fl:',{zoom:.93});
  function pal(){C('.nov4-p').innerHTML=V3.palancasHTML('fl:',true);}pal();ejemplo(C('.nov4-e'));raiz.KPCombos.escaparate(C('.nov4-k'),'b.mu.fb1.f43.k43');
  C('.nov4-j').innerHTML=juezHTML({limpio:6,media:9,peor:{g:26,q:'ca',s:-3,t:8},his:[[6,'tr'],[3,'tr'],[2,'tr'],[4,'ca'],[3,'ca'],[5,'ca'],[7,'ca'],[6,'ca'],[9,'ca'],[11,'ca'],[13,'ca'],[14,'ca'],[18,'ca'],[21,'ca'],[24,'ca'],[26,'ca']]});
  function mide(){V3.medidas(C('#n4-kg').value,C('#n4-cm').value);pal();}
  h.addEventListener('change',mide);
  function cierra(){mide();h.remove();document.documentElement.classList.remove('es3-on');document.removeEventListener('keydown',tec,true);K.render();}function tec(e){if(e.key==='Escape'){e.stopPropagation();cierra();}}document.addEventListener('keydown',tec,true);h._cierra=cierra;
  h.addEventListener('click',function(e){var b=e.target.closest('[data-n4]');if(!b)return;if(b.getAttribute('data-n4')==='x')cierra();else if(b.getAttribute('data-n4')==='cb'){cierra();raiz.KPCombos.abre();}else if(b.getAttribute('data-n4')==='hz'){cierra();raiz.KPCombos.hazlo();}else{K.S.state.aj.cuerpo=b.getAttribute('data-v');K.saveState();h.querySelectorAll('[data-n4=sx]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});pal();}});
}
raiz.KPSerie={graba:graba,ocupado:function(){return grabando;},vacia:vacia,videoRecord:videoRecord,cartelRec:cartelRec,anota:anota,perfilHTML:perfilHTML,guarda:guarda,novedades:novedades,ejemplo:ejemplo,sensacion:sensacion,inicia:function(k){K=k;esc=k.esc;},empieza:empieza,acaba:acaba,ultima:ultima,abre:abre,tarjeta:tarjeta,anima:function(c){anima(c);enganchaH(c);},lista:lista,vivo:vivo,video:video,tipoVideo:tipoVideo,cartel:cartel,escena:escena,puede:puede,guarda:guarda,_pon:function(t){ult=t;},informe:informe};
})(window);
