/* Kinetic Pro 3 · planificación: tu plan semana a semana, el mapa de evolución, los 50 programas y sus fichas.
   Los números salen de js/motor.js. K es el puente con js/app.js. */
(function(raiz){
'use strict';
var K=null,M=raiz.KPMotor,E=M.E,V=raiz.KPVistas,P3=raiz.KPEntrenador,DIA=864e5,esc,$;
var ui={sem:null,mo:null,sel:null,ruta:null,x:null,y:0,k:.62,fsem:{}};
function S(){return K.S;}
function col(p){return M.modo(p.mo).c;}
var EST={curso:'Tu plan',sec:'Segundo objetivo',hecho:'Conseguido',listo:'Puedes empezar',cerca:'Te falta poco',lejos:'Más adelante'};
function rango(d){d=d.map(Number).sort();return d.length<2?''+d[0]:d[d.length-1]-d[0]===d.length-1&&d.length>2?d[0]+' a '+d[d.length-1]:d.join('-');}
function corta(t){return new Date(t).toLocaleDateString('es-ES',{day:'numeric',month:'short'}).replace('.','');}

/* ===== Mi plan ===== */
function deSemana(plan){ /* entrenos hechos, por semana del plan */
  var o={};S().workouts.forEach(function(w){if(w.ent&&w.ent.id===plan.id&&w.startedAt>=plan.ini-DIA)(o[w.ent.sem]=o[w.ent.sem]||[]).push(w);});Object.keys(o).forEach(function(k){o[k].sort(function(a,b){return a.startedAt-b.startedAt;});});return o;
}
/* Lo previsto de aquí al final y, en las semanas pasadas, lo que se hizo de verdad */
function curvaPlan(plan,sim,he){
  var p=M.prog(plan.id),cu=M.curva(plan,sim),m=M.medida(p),max=m==='kg'||m==='pin',w;he=he||deSemana(plan);
  for(w=1;w<=plan.sem;w++){var l=he[w]||[],v=0;l.forEach(function(x){var q=M.cargaDe(p,x.items||[]);v=max?Math.max(v,q):v+q;});var i=M.info(plan,w),y=cu.w[w-1];if(w<plan.sem||!y)cu.w[w-1]={sem:w,v:v,des:i.des,b:i.b,test:i.test};else y.v=max?Math.max(y.v,v):y.v+v;}
  return cu;
}
function planV(){
  var plan=M.planActivo();if(!plan){var f=M.ent().fin;return (f?P3.hoy():P3.invita())+historial();}
  var p=M.prog(plan.id),c=col(p),sim=M.simula(plan),he=deSemana(plan),cu=curvaPlan(plan,sim,he),z=[];
  z.push([0,'<section class="ses3" style="--mo:'+c+'"><div class="row"><span class="label grow">'+esc(M.modo(p.mo).n)+'</span><button class="btn sm ghost" data-e3="aj-plan">Ajustes</button></div><h2>'+esc(p.n)+'</h2><p class="small">'+esc(p.l)+'</p>'+P3.bloques(plan)+'<div class="cif3"><span><b class="num">'+plan.sem+'<small>/'+p.sem+'</small></b>semana</span><span><b class="num">'+(plan.n||0)+'</b>sesiones</span><span><b class="num">'+Math.round(M.avance(plan)*100)+' %</b>recorrido</span></div></section>']);
  z.push([0,'<section class="card" style="--mo:'+c+'"><h3>La sobrecarga</h3>'+P3.escalera(cu,plan.sem,{h:140})+'<p class="small muted">Lo hecho y lo que viene si cumples. Se recalcula después de cada entreno.</p></section>']);
  z.push([0,marcaCard(plan,p,c)],[1,'<section class="stack"><h2>Semana a semana</h2>'+semanas(plan,p,sim,he)+'</section>']);
  var sb=M.subido(plan);if(sb.length)z.push([0,'<section class="card"><h3>Lo que has subido</h3><div class="sub3">'+sb.map(function(z){var a=z.l[0],b=z.l[z.l.length-1];return '<button data-ex="'+esc(b.s)+'">'+V.th(b.s)+'<span class="grow"><b>'+esc(K.spoken(b.s))+(QT[z.q]?' · <span class="muted">'+QT[z.q]+'</span>':'')+'</b><span class="small muted num">'+esc(a.o)+' → '+esc(b.o)+'</span></span>'+V_mini(z)+'</button>';}).join('')+'</div></section>']);
  var rv=revisiones(plan);if(rv.length)z.push([0,'<section class="card"><h3>Lo que he ido decidiendo</h3><div class="stack" style="gap:10px">'+rv.map(function(r){return '<div class="rv3"><b class="num">S'+r.sem+'</b><p class="small">'+esc(r.x)+'<span class="muted num"> '+r.n+' de '+r.de+' sesiones · '+r.cum+' % cumplido</span></p></div>';}).join('')+'</div></section>']);
  if(plan.sec&&M.prog(plan.sec.id)){var q=M.prog(plan.sec.id);z.push([1,'<button class="exrow pgr" style="--mo:'+col(q)+'" data-mp="ver" data-v="'+q.id+'">'+V.th(q.foco)+'<span class="grow"><span class="label">Segundo objetivo</span><br><span class="t">'+esc(q.n)+'</span></span><span aria-hidden="true">›</span></button>']);}
  z.push([1,'<div class="row wrap"><button class="btn sm" data-mp="ver" data-v="'+p.id+'">Ficha del programa</button><button class="btn sm" data-ptab="mapa">Ver el mapa</button>'+(raiz.KPPantalla.es('dos')&&!K.NATIVE&&raiz.print?'<button class="btn sm" data-pt="hoja">Imprimir la semana</button>':'')+'</div>'],[1,historial()]);
  return raiz.KPPantalla.cols(z,'c-plan');
}
var QT={vol:'series cortas',lar:'series largas',den:'minuto a minuto',kg:'lastre',sos:'aguante','int':'intentos',rec:'intentos'};
function V_mini(z){var a=z.l.map(function(x){return z.q==='kg'?x.kg:x.v;}).slice(-10),mx=Math.max.apply(null,a)||1,mn=Math.min.apply(null,a);if(a.length<2)return '';if(mx===mn)mn=mx-1;return '<svg class="mich" viewBox="0 0 64 30" aria-hidden="true"><path d="M'+a.map(function(v,i){return (3+i*58/(a.length-1)).toFixed(1)+' '+(26-(v-mn)/(mx-mn)*22).toFixed(1);}).join('L')+'"/></svg>';}
function revisiones(plan){var e=M.ent(),o=[];Object.keys(e).forEach(function(k){if(k.indexOf('rev:'+plan.ini+':')===0&&e[k])o.push(e[k]);});return o.sort(function(a,b){return b.sem-a.sem;}).slice(0,6);}
/* La marca de salida: dónde estabas, dónde estás y hacia cuándo */
function marcaCard(plan,p,c){
  var o=M.proyecta(plan),m=o.m,h='<section class="card" style="--mo:'+c+'"><h3>Tu marca</h3>',meta=m.m,v=m.v,u=m.u||'';
  if(m.q[0]==='rut'||m.q[0]==='meet'||m.q[0]==='combo')return h+P3.reqFila(m)+'<p class="small">'+esc(P3.prevision(plan))+'</p></section>';
  if(m.q[0]==='var'){var L=E.LAD[m.q[1]];h+='<ol class="esc3">'+L.slice(0,m.q[2]+1).map(function(s,i){var ok=i<m.nivel||i===m.nivel&&(i<m.q[2]||m.ok);return '<li class="'+(ok?'ok':i===m.nivel+1||i===m.nivel?'ya':'')+'"><button data-ex="'+esc(s)+'">'+V.th(s)+'<span class="small">'+esc(K.spoken(s))+'</span><b class="small num">'+(M.vale(s)?M.vale(s)+' s':'—')+'</b></button></li>';}).join('')+'</ol>';}
  else{
    h+='<div class="deA3"><span><span class="small muted">Al empezar</span><b class="num">'+o.ini+u+'</b></span><span><span class="small muted">Ahora</span><b class="num ya">'+v+u+'</b></span><span><span class="small muted">Meta</span><b class="num">'+meta+u+'</b></span></div>';
    var t0=plan.ini,t1=Math.max(o.fin,o.pred?o.pred.t:0,Date.now()+DIA),pts=o.pts.filter(function(x){return x.t>=t0-3*DIA;}),W=340,H=130,mx=Math.max(meta,v,o.ini)*1.08,mn=Math.min.apply(null,[o.ini,v].concat(pts.map(function(x){return x.v;})))*.8,X=function(t){return 8+Math.max(0,Math.min(1,(t-t0)/(t1-t0)))*(W-44);},Y=function(z){return H-20-(z-mn)/(mx-mn||1)*(H-34);},hoy=Date.now(),lin=[[t0,o.ini]].concat(pts.map(function(x){return [x.t,x.v];}));
    h+='<svg class="lin3" viewBox="0 0 '+W+' '+H+'" aria-hidden="true"><line class="l-m" x1="8" x2="'+(W-36)+'" y1="'+Y(meta).toFixed(1)+'" y2="'+Y(meta).toFixed(1)+'"/><text x="'+(W-32)+'" y="'+(Y(meta)+4).toFixed(1)+'">'+meta+u+'</text><path class="l-f" d="M'+X(hoy).toFixed(1)+' '+Y(v).toFixed(1)+'L'+X(o.pred?o.pred.t:o.fin).toFixed(1)+' '+Y(o.pred||m.ok?Math.max(meta,v):v+(meta-v)*.75).toFixed(1)+'"/><path class="l-r" d="M'+lin.map(function(q){return X(q[0]).toFixed(1)+' '+Y(q[1]).toFixed(1);}).concat([X(hoy).toFixed(1)+' '+Y(v).toFixed(1)]).join('L')+'"/>'+pts.map(function(q){return '<circle cx="'+X(q.t).toFixed(1)+'" cy="'+Y(q.v).toFixed(1)+'" r="3"/>';}).join('')+'<circle class="l-h" cx="'+X(hoy).toFixed(1)+'" cy="'+Y(v).toFixed(1)+'" r="5"/><text x="8" y="'+(H-5)+'">'+corta(t0)+'</text><text x="'+(W-36)+'" y="'+(H-5)+'" text-anchor="end">'+corta(t1)+'</text></svg>';
  }
  h+='<p class="small">'+esc(P3.prevision(plan))+'</p>';var rf=m.slug&&M.referencia(m.slug);
  if(rf&&p.kg)h+='<p class="small muted">Media de quien compite en tu categoría ('+rf.cat+'): '+rf.ref+' % de su peso; para ti serían '+K.fmtN(rf.kg)+' kg. Tú vas por el '+rf.v+' %.</p>';
  return h+'</section>';
}
function semanas(plan,p,sim,he){
  var h='',w,ab=ui.sem==null?plan.sem:ui.sem;
  for(w=1;w<=p.sem;w++){
    var i=M.info(plan,w),l=M.letras(plan,w),done=he[w]||[],fut=sim.filter(function(x){return x.sem===w;}),t0=w<=plan.sem?(done[0]?M.lunes(done[0].startedAt):plan.lun):plan.lun+(w-plan.sem)*7*DIA,on=ab===w,pas=w<plan.sem;
    if(i.q===1)h+='<div class="label blq3">'+esc(i.n)+'</div>';
    h+='<div class="sm3'+(w===plan.sem?' ya':pas?' fue':'')+'"><button data-mp="sem" data-v="'+w+'" aria-expanded="'+on+'"><b class="num">'+w+'</b><span class="grow"><span class="small muted num">'+corta(t0)+' – '+corta(t0+6*DIA)+'</span></span>'+(i.test?'<span class="tg3 test">Test</span>':i.des?'<span class="tg3 des">Descarga</span>':'')+'<span class="pts3" aria-label="'+(pas||w===plan.sem?done.length+' de '+l.length+' hechas':l.length+' sesiones')+'">'+l.split('').map(function(_,k){return '<i class="'+(k<(pas?done.length:w===plan.sem?plan.ses:0)?'ok':'')+'"></i>';}).join('')+'</span></button>';
    if(on){h+='<div class="sm3-d">'+done.map(function(x){return ses(x.name,x.items||[],x,'Hecha el '+corta(x.startedAt));}).join('')+(pas?done.length?'':'<p class="small muted">Sin sesiones.</p>':fut.map(function(x,k){return ses(x.titulo,x.items,null,w===plan.sem&&k===0?'La próxima':'Previsto si cumples');}).join(''))+'</div>';}
    h+='</div>';
  }
  return '<div class="sms3">'+h+'</div>';
}
function ses(n,items,w,pie){
  return '<div class="ss3"><div class="row"><b class="grow">'+esc(n)+'</b><span class="small muted">'+pie+'</span></div>'+items.map(function(it,ix){var o=it.k&&it.k.o||K.itemTarget(it),t=it.k&&it.k.tag;if(w){var s=(w.sets||[]).filter(function(x){return x.ix===ix;});if(!s.length)return '';var a=s.map(function(x){return x.seconds||x.reps||0;}),kg=Math.max.apply(null,s.map(function(x){return x.load||0;}));o=it.b==='rut'?o:M.resumen(a.length>7?a.slice(0,7):a,K.exMeasure(it.slug)==='seconds'?' s':'')+(a.length>7?'…':'')+(kg>0?' con '+M.kgs(it.slug,kg):'');t=null;}
    return '<div class="ln3'+(it.k&&it.k.rol==='p'?' p':'')+'"><span>'+esc(M.nom(it))+'</span><b class="num">'+esc(o)+'</b>'+(t&&/sube|test|baja/.test(t[0])?P3.tag(t):'')+'</div>';}).join('')+'</div>';
}
function historial(){
  var e=M.ent(),l=Object.keys(e).filter(function(k){return k.indexOf('hist:')===0&&M.prog(e[k].id)&&(e[k].n||!e[k].dejado);}).map(function(k){return e[k];}).sort(function(a,b){return b.fin-a.fin;});if(!l.length)return '';
  return '<section class="card"><h3>Programas anteriores</h3><div class="stack" style="gap:8px">'+l.slice(0,8).map(function(x){var p=M.prog(x.id);return '<button class="exrow sin" data-mp="ver" data-v="'+p.id+'">'+V.th(p.foco)+'<span class="grow"><span class="t">'+esc(p.n)+'</span><br><span class="small muted num">'+K.plural(x.n||0,'sesión','sesiones')+' · hasta el '+corta(x.fin)+'</span></span><span class="tg3 '+(x.ok?'test':'igual')+'">'+(x.ok?'Conseguido':x.dejado?'Dejado':'Terminado')+'</span></button>';}).join('')+'</div></section>';
}

/* ===== Mapa ===== */
var C=1120,R0=165,DR=132,POS=null,LIN=null;
/* Cada programa sale en el rumbo de su modalidad y a la distancia de su nivel; luego se separan un poco para que quepan los nombres */
function coloca(){
  var l=E.PROGS.map(function(p){var m=M.modo(p.mo),a=(m.a+p.pos[1]*24)*Math.PI/180,r=R0+p.pos[0]*DR,x=r*Math.cos(a),y=r*Math.sin(a);return {id:p.id,m:m.a,x:x,y:y,x0:x,y0:y};}),i,j,k;
  for(k=0;k<320;k++){
    for(i=0;i<l.length;i++)for(j=i+1;j<l.length;j++){var a=l[i],b=l[j],dx=b.x-a.x,dy=b.y-a.y,px=142-Math.abs(dx),py=134-Math.abs(dy);if(px<=0||py<=0)continue;if(px<py){var q=px*.26*(dx<0?-1:1);a.x-=q;b.x+=q;}else{var z=py*.26*(dy<0?-1:1);a.y-=z;b.y+=z;}}
    l.forEach(function(n){var mu=k<190?.05:0;n.x+=(n.x0-n.x)*mu;n.y+=(n.y0-n.y)*mu;var r=Math.hypot(n.x,n.y),g=Math.atan2(n.y,n.x)*180/Math.PI,d=((g-n.m+540)%360)-180,lim=29-Math.min(12,3400/r);if(Math.abs(d)>lim){g=(n.m+(d<0?-lim:lim))*Math.PI/180;n.x+=(r*Math.cos(g)-n.x)*.5;n.y+=(r*Math.sin(g)-n.y)*.5;}if(r<190){n.x*=190/r;n.y*=190/r;}});
  }
  POS={};l.forEach(function(n){POS[n.id]={x:C+n.x,y:C+n.y};});
}
function pos(p){if(!POS)coloca();return POS[p.id];}
function lineas(){if(LIN)return LIN;LIN=[];var v={};E.PROGS.forEach(function(q){q.entra.forEach(function(r){var p=M.quien(r);if(!p||p.id===q.id||v[p.id+'>'+q.id])return;v[p.id+'>'+q.id]=1;LIN.push([p.id,q.id]);});});return LIN;}
function arco(a,b){var p=pos(M.prog(a)),q=pos(M.prog(b)),mx=(p.x+q.x)/2,my=(p.y+q.y)/2,d=Math.hypot(mx-C,my-C)||1,k=1+Math.min(40,Math.hypot(p.x-q.x,p.y-q.y)*.12)/d;return 'M'+p.x.toFixed(0)+' '+p.y.toFixed(0)+'Q'+(C+(mx-C)*k).toFixed(0)+' '+(C+(my-C)*k).toFixed(0)+' '+q.x.toFixed(0)+' '+q.y.toFixed(0);}
function cuna(m){var R=C-60,f=function(g,r){var z=g*Math.PI/180;return (C+r*Math.cos(z)).toFixed(1)+' '+(C+r*Math.sin(z)).toFixed(1);},a=m.a-29.4,b=m.a+29.4;return '<path d="M'+f(a,100)+'L'+f(a,R)+'A'+R+' '+R+' 0 0 1 '+f(b,R)+'L'+f(b,100)+'A100 100 0 0 0 '+f(a,100)+'Z" fill="url(#mg-'+m.id+')"/>';}
function mapaV(){
  var est={},n=0;E.PROGS.forEach(function(p){est[p.id]=M.estado(p.id);if(est[p.id].e==='hecho')n++;});var ix=raiz.KPCoach.indice(K),h='';
  h+='<section class="mapa3" id="mapa3"><div class="mp-chs">'+E.MODOS.map(function(m){return '<button style="--mo:'+m.c+'" data-mp="va" data-v="'+m.id+'">'+esc(m.n)+'</button>';}).join('')+'</div><div class="mp-v" id="mp-v"><div class="mp-w" id="mp-w" style="width:'+C*2+'px;height:'+C*2+'px"><svg width="'+C*2+'" height="'+C*2+'" viewBox="0 0 '+C*2+' '+C*2+'" aria-hidden="true"><defs>'+E.MODOS.map(function(m){return '<radialGradient id="mg-'+m.id+'" gradientUnits="userSpaceOnUse" cx="'+C+'" cy="'+C+'" r="'+(C-60)+'"><stop offset=".1" stop-color="'+m.c+'" stop-opacity=".26"/><stop offset="1" stop-color="'+m.c+'" stop-opacity=".03"/></radialGradient>';}).join('')+'</defs>'+E.MODOS.map(cuna).join('')+[1,2,3,4,5,6].map(function(t){return '<circle cx="'+C+'" cy="'+C+'" r="'+(R0+t*DR)+'" class="mp-r"/>';}).join('')+'<g id="mp-l">'+lineas().map(function(l){return '<path d="'+arco(l[0],l[1])+'" data-a="'+l[0]+'" data-b="'+l[1]+'" class="'+(est[l[0]].e==='hecho'?'ok':'')+'"/>';}).join('')+'</g>'+
    E.MODOS.map(function(m){var z=m.a*Math.PI/180,r=C-95;return '<text class="mp-t" x="'+(C+r*Math.cos(z)).toFixed(0)+'" y="'+(C+r*Math.sin(z)).toFixed(0)+'" fill="'+m.c+'">'+esc(m.n)+'</text>';}).join('')+'</svg>';
  h+='<div class="mp-yo" style="left:'+C+'px;top:'+C+'px"><b class="num">'+(ix.total||'·')+'</b><span>'+(ix.total?esc(ix.rango):'Tú')+'</span></div>';
  h+=E.PROGS.map(function(p){var o=pos(p),e=est[p.id];return '<button class="nd3 e-'+e.e+'" style="left:'+o.x.toFixed(0)+'px;top:'+o.y.toFixed(0)+'px;--mo:'+col(p)+';--p:'+(e.e==='hecho'?1:Math.max(.02,e.p)).toFixed(2)+'" data-mp="sel" data-v="'+p.id+'" aria-label="'+esc(p.n)+': '+EST[e.e]+'"><span class="nd3-d">'+V.th(p.foco)+(e.e==='hecho'?'<i>✓</i>':'')+'</span><span class="nd3-n">'+esc(p.n)+'</span></button>';}).join('');
  h+='</div><div class="mp-z"><button data-mp="zoom" data-v="1.35" aria-label="Acercar">+</button><button data-mp="zoom" data-v=".74" aria-label="Alejar">−</button><button data-mp="yo" aria-label="Volver a mi sitio"><svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/></svg></button></div><div class="mp-c" id="mp-c"></div></div><p class="small muted num">'+n+' de '+E.PROGS.length+' programas conseguidos. Toca uno para ver qué pide y qué abre.</p></section>';
  return h;
}
function aplica(suave){var w=$('mp-w');if(!w)return;w.style.transition=suave?'transform .45s cubic-bezier(.2,.8,.2,1)':'none';w.style.transform='translate('+ui.x.toFixed(1)+'px,'+ui.y.toFixed(1)+'px) scale('+ui.k.toFixed(4)+')';w.classList.toggle('lejos',ui.k<.46);w.classList.toggle('muy',ui.k<.31);escala(w);}
function ve(x,y,k,suave){var v=$('mp-v');if(!v)return;ui.k=k;ui.x=v.clientWidth/2-x*k;ui.y=v.clientHeight/2-y*k;aplica(suave);}
function limita(){var v=$('mp-v');ui.x=Math.min(v.clientWidth*.7,Math.max(v.clientWidth*.3-2*C*ui.k,ui.x));ui.y=Math.min(v.clientHeight*.7,Math.max(v.clientHeight*.3-2*C*ui.k,ui.y));}
function zoom(f,cx,cy,suave){var v=$('mp-v'),k=Math.max(.16,Math.min(1.5,ui.k*f));f=k/ui.k;if(cx==null){cx=v.clientWidth/2;cy=v.clientHeight/2;}ui.x=cx-(cx-ui.x)*f;ui.y=cy-(cy-ui.y)*f;ui.k=k;limita();aplica(suave);}
function monta(){ /* después de pintar la vista: gestos y sitio inicial */
  var v=$('mp-v');if(!v)return;var main=$('main'),r=v.getBoundingClientRect(),m=main.getBoundingClientRect();v.style.height=Math.max(raiz.KPPantalla.es('dos')?220:360,m.bottom-r.top-(raiz.KPPantalla.es('dos')?0:58))+'px';
  if(ui.x==null)yo();else aplica();if(ui.sel)elige(ui.sel);else if(ui.ruta)marca(ui.ruta);
  var pt={},mov=0,d0=0,vx=0,vy=0,tm=0,raf=0;
  v.addEventListener('pointerdown',function(e){if(e.target.closest('.mp-z,.mp-c'))return;cancelAnimationFrame(raf);pt[e.pointerId]={x:e.clientX,y:e.clientY};mov=0;d0=0;vx=vy=0;});
  function mueve(e){
    var a=pt[e.pointerId];if(!a)return;var ids=Object.keys(pt),dx=e.clientX-a.x,dy=e.clientY-a.y;
    if(ids.length===1){mov+=Math.abs(dx)+Math.abs(dy);if(mov<7)return;if(mov-Math.abs(dx)-Math.abs(dy)<7)try{v.setPointerCapture(e.pointerId);}catch(x){}ui.x+=dx;ui.y+=dy;var t=performance.now(),dt=Math.max(8,t-tm);tm=t;vx=.7*vx+.3*dx/dt;vy=.7*vy+.3*dy/dt;limita();aplica();a.x=e.clientX;a.y=e.clientY;}
    else{mov=99;a.x=e.clientX;a.y=e.clientY;var p=pt[ids[0]],q=pt[ids[1]],d=Math.hypot(p.x-q.x,p.y-q.y),b=v.getBoundingClientRect(),cx=(p.x+q.x)/2-b.left,cy=(p.y+q.y)/2-b.top;if(d0)zoom(d/d0,cx,cy);d0=d;}
  }
  function suelta(e){var a=pt[e.pointerId],hv=Math.hypot(vx,vy);if(!a)return;if(e.type==='pointerup'&&mov>=7&&Object.keys(pt).length===1&&(a.x!==e.clientX||a.y!==e.clientY)){ui.x+=e.clientX-a.x;ui.y+=e.clientY-a.y;limita();aplica();}if(hv>2.4){vx*=2.4/hv;vy*=2.4/hv;}delete pt[e.pointerId];d0=0;setTimeout(function(){if(!Object.keys(pt).length)mov=0;},90);if(mov>=7&&!Object.keys(pt).length&&performance.now()-tm<60&&Math.hypot(vx,vy)>.25){var u=performance.now();(function f(){var t=performance.now(),dt=t-u;u=t;if(!v.isConnected)return;ui.x+=vx*dt;ui.y+=vy*dt;vx*=Math.pow(.995,dt);vy*=Math.pow(.995,dt);limita();aplica();if(Math.hypot(vx,vy)>.03)raf=requestAnimationFrame(f);})();}}
  v.addEventListener('pointermove',mueve);v.addEventListener('pointerup',suelta);v.addEventListener('pointercancel',suelta);
  v.addEventListener('click',function(e){if(mov>=7){e.stopPropagation();e.preventDefault();mov=0;return;}if(!e.target.closest('[data-mp]'))elige(null);},true);
  v.addEventListener('wheel',function(e){e.preventDefault();var b=v.getBoundingClientRect();zoom(Math.exp(-e.deltaY*.0016),e.clientX-b.left,e.clientY-b.top);},{passive:false});
}
function yo(suave){var plan=M.planActivo(),l=E.PROGS.filter(function(p){return M.estado(p.id).e==='listo';});if(plan){var o=pos(M.prog(plan.id));ve(C+(o.x-C)*.82,C+(o.y-C)*.82,.66,suave);}else ve(C,C,.5,suave);}
/* Encaja en pantalla el camino entero, por encima de la ficha */
function encuadra(l,id){
  var v=$('mp-v');if(!v||!l.length)return;var q=l.map(function(x){return pos(M.prog(x));}),f=function(k,m){return Math[m].apply(null,q.map(function(o){return o[k];}));},x0=f('x','min'),x1=f('x','max'),y0=f('y','min'),y1=f('y','max');
  var fi=v.querySelector('.fi3'),gr=raiz.KPPantalla.es('dos'),la=document.querySelector('.scrim.lateral .sheet'),ix=gr&&fi?fi.offsetWidth+48:0,W=v.clientWidth-54-68-ix-(la?la.offsetWidth:0),H=v.clientHeight-(fi&&!gr?fi.offsetHeight+8:0)-32-50,k=l.length<2?.66:Math.max(.13,Math.min(.8,W/Math.max(1,x1-x0),H/Math.max(1,y1-y0))); /* hueco para la ficha, los nombres y los botones de ampliar */
  ui.k=k;ui.x=54+ix+W/2-(x0+x1)/2*k;ui.y=32+H/2-(y0+y1)/2*k;aplica(true);
}
/* El camino elegido se lee igual de cerca que de lejos: círculos, nombres y líneas crecen al alejarse */
function escala(w){if(!w.classList.contains('con')||w._k===ui.k)return;w._k=ui.k;w.style.setProperty('--iz',(1/ui.k).toFixed(3));w.style.setProperty('--es',Math.max(1,.42/ui.k).toFixed(3));nombres(w);}
/* Si dos nombres del camino se pisan, manda el de la meta y luego el orden */
function nombres(w){
  var l=w._l||[],id=ui.sel,k=ui.k,R=42*k*Math.max(1,.42/k),P=l.map(function(x){var p=M.prog(x),o=pos(p);return {id:x,x:o.x*k,y:o.y*k,n:p.n};}),ya=[];
  P.slice().sort(function(a,b){return (b.id===id)-(a.id===id)||l.indexOf(a.id)-l.indexOf(b.id);}).forEach(function(a){
    var t=a.n.length*5.6,an=Math.min(92,t)/2,c=[a.x-an,a.x+an,a.y+R+2,a.y+R+2+13*Math.ceil(t/92)],n=w.querySelector('.nd3[data-v="'+a.id+'"]'),
      ch=ya.some(function(b){return c[0]<b[1]&&c[1]>b[0]&&c[2]<b[3]&&c[3]>b[2];})||P.some(function(b){return b.id!==a.id&&c[0]<b.x+R-4&&c[1]>b.x-R+4&&c[2]<b.y+R-4&&c[3]>b.y-R+4;});
    if(n)n.classList.toggle('sn',ch);if(!ch)ya.push(c);});
}
function marca(l){ /* enciende un camino y apaga el resto */
  var w=$('mp-w');if(!w)return;w.classList.toggle('con',!!l);w._l=l;w._k=0;if(!l)w.querySelectorAll('.sn').forEach(function(n){n.classList.remove('sn');});else escala(w);w.querySelectorAll('.nd3').forEach(function(n){var i=l?l.indexOf(n.getAttribute('data-v')):-1;n.classList.toggle('on',i>=0);if(i>=0&&l.length>1)n.setAttribute('data-n',i+1);else n.removeAttribute('data-n');});
  w.querySelectorAll('#mp-l path').forEach(function(p){var a=p.getAttribute('data-a'),b=p.getAttribute('data-b');p.classList.toggle('on',!!l&&l.indexOf(a)>=0&&l.indexOf(b)>=0);});
}
function elige(id){
  var c=$('mp-c');ui.sel=id;ui.ruta=null;if(!c)return;if(!id){c.innerHTML='';marca(null);return;}
  var p=M.prog(id),e=M.estado(id),r=M.ruta(id).filter(function(x){return x===id||M.estado(x).e!=='hecho';}),ab=E.PROGS.filter(function(q){return q.entra.some(function(a){var z=M.quien(a);return z&&z.id===id;});}),fal=M.requisitos(id).filter(function(x){return !x.ok&&!x.sd;});
  var enc=r.length>1?r:[id].concat(ab.map(function(q){return q.id;}));marca(enc);if(r.length<2)$('mp-w').querySelectorAll('[data-n]').forEach(function(n){n.removeAttribute('data-n');});
  c.innerHTML='<div class="fi3" style="--mo:'+col(p)+'"><div class="row"><span class="grow"><span class="label">'+EST[e.e]+' · '+p.sem+' semanas</span><b class="fi3-n">'+esc(p.n)+'</b></span><button class="btn sm ghost" data-mp="nada" aria-label="Cerrar">✕</button></div><p class="small">'+(fal.length&&e.e!=='curso'&&e.e!=='hecho'?'Te falta: '+esc(M.lista(fal.slice(0,2).map(function(x){return M.minus(x.s)+(x.v?' (vas por '+x.v+(x.u||'')+')':'');})))+'.':esc(p.l))+'</p>'+(r.length>1?'<p class="small muted fi3-c">Camino: '+esc(r.map(function(x){return M.prog(x).n;}).join(' → '))+'</p>':ab.length?'<p class="small muted fi3-c">Abre: '+esc(ab.slice(0,3).map(function(q){return q.n;}).join(' · '))+'</p>':'')+'<div class="row"><button class="btn sm primary grow" data-mp="ver" data-v="'+id+'">Ver el programa</button>'+(r.length>1?'<button class="btn sm grow" data-mp="traza" data-v="'+id+'">Trazar la ruta</button>':'')+'</div></div>';
  encuadra(enc,id);
}

/* ===== Lista de programas ===== */
function fila(p,e){
  return '<button class="exrow pgr" style="--mo:'+col(p)+'" data-mp="ver" data-v="'+p.id+'">'+V.th(p.foco)+'<span class="grow"><span class="t">'+esc(p.n)+'</span><br><span class="small muted">'+esc(p.l)+'</span></span><span class="an3" style="--p:'+(e.e==='hecho'?1:e.p).toFixed(2)+'"><b class="num">'+(e.e==='hecho'?'✓':Math.round(e.p*100))+'</b></span></button>';
}
function progsV(){
  var h='<div class="chips" role="group" aria-label="Modalidad"><button class="chip" data-mp="mo" data-v="" aria-pressed="'+!ui.mo+'">Todas</button>'+E.MODOS.map(function(m){return '<button class="chip" style="--mo:'+m.c+'" data-mp="mo" data-v="'+m.id+'" aria-pressed="'+(ui.mo===m.id)+'">'+esc(m.n)+'</button>';}).join('')+'</div>',l=E.PROGS.filter(function(p){return !ui.mo||p.mo===ui.mo;}).map(function(p){return {p:p,e:M.estado(p.id)};});
  if(ui.mo)h+='<p class="small muted">'+esc(M.modo(ui.mo).l)+'.</p>';
  ['curso','sec','listo','cerca','lejos','hecho'].forEach(function(k){var q=l.filter(function(x){return x.e.e===k;}).sort(function(a,b){return a.p.pos[0]-b.p.pos[0]||b.e.p-a.e.p;});if(q.length)h+='<section class="stack" style="gap:8px"><h2>'+(k==='hecho'?'Ya lo tienes':EST[k])+' <small class="num">'+q.length+'</small></h2>'+q.map(function(x){return fila(x.p,x.e);}).join('')+'</section>';});
  return h+'<p class="small muted">El número es cuánto llevas: de lo que pide si aún no puedes empezar, y de la marca de salida si ya puedes.</p>';
}

/* ===== Ficha de un programa ===== */
function ver(id){
  var p=M.prog(id),e=M.estado(id);if(!p)return;ui.ficha=id;
  var n=(M.perfil().dias||[1,3,5]).length,plan=M.planActivo(),mio=plan&&plan.id===id,q=mio?plan:M.nuevo(id,n),sim=M.simula(q),c=mio?curvaPlan(q,sim):M.curva(q,sim),rq=M.requisitos(id),mt=M.metas(id),sems=[],ini=1;p.bl.forEach(function(b,i){sems.push(ini);ini+=b[1];});sems.push(p.sem);
  if(mio)sems=sems.filter(function(w){return w>=plan.sem;});var act=ui.fsem[id]||sems[0];if(sems.indexOf(act)<0)act=sems[0];
  var h='<div class="sh"><h3 class="grow">'+esc(M.modo(p.mo).n)+'</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb" style="--mo:'+col(p)+'"><div class="pr3">'+V.figura(p.foco,2)+'<div class="label">'+EST[e.e]+' · '+p.sem+' semanas · '+rango(Object.keys(p.dias))+' días'+(p.min?' · '+p.min+' min':'')+'</div><h2>'+esc(p.n)+'</h2><p>'+esc(p.l)+'</p></div><p class="small muted">'+esc(p.para)+(p.vu>=2?' Lo normal es darle '+(p.vu>2?'dos o tres':'dos')+' vueltas, y cada una arranca con tus marcas nuevas.':p.vv>2?' La completa pide años, no meses: cuenta con dos o tres vueltas por variante.':p.sale[0]&&p.sale[0][0]==='var'&&p.sale[0][2]>1?' Cuenta con una vuelta por variante'+(p.vv?', a veces dos':'')+': cada una arranca donde acaba la anterior.':p.rep?' Se puede repetir: cada vuelta arranca con tus marcas nuevas.':'')+'</p>';
  h+='<div class="dos3"><div><div class="label">Entras con</div>'+(rq.length?rq.map(P3.reqFila).join(''):'<p class="small">Nada. Cualquiera puede empezar.</p>')+'</div><div><div class="label">Sales con</div>'+mt.map(P3.reqFila).join('')+'</div></div>';
  h+='<div class="card flat"><div class="label">Con tus números</div>'+P3.escalera(c,mio?plan.sem:null)+'</div>';
  h+='<div class="label">Qué harías</div><div class="chips">'+sems.filter(function(w,i,l){return l.indexOf(w)===i;}).map(function(w){var i=M.info(q,w);return '<button class="chip mini" data-mp="fsem" data-v="'+w+'" aria-pressed="'+(w===act)+'">Semana '+w+(i.test?' · test':'')+'</button>';}).join('')+'</div>'+sim.filter(function(x){return x.sem===act;}).map(function(x){return ses(x.titulo,x.items,null,'~'+x.min+' min');}).join('');
  h+='<div class="label">En qué me baso</div>'+p.f.map(function(k){var f=E.FU[k];return '<p class="small">'+esc(f.x)+' <a href="'+esc(f.u)+'" target="_blank" rel="noopener">'+esc(f.t)+'</a></p>';}).join('');
  if(p.mat)h+='<p class="small muted">Material: '+esc(p.mat.join(', ').toLowerCase())+'.</p>';if(p.seg)h+='<p class="small av3">Tiene sueltas y giros: barra que conozcas, colchoneta o arena debajo y nunca a solas.</p>';
  h+='</div><div class="pie3">'+botones(id,p,e,plan)+'</div>';
  K.modal(h,{label:p.n,lado:'prog',id:id});
}
function botones(id,p,e,plan){
  if(e.e==='curso')return '<button class="btn primary grow" data-ptab-go="plan" data-close-m="1">Ir a mi plan</button>';
  var r=M.ruta(id).filter(function(x){return x===id||M.estado(x).e!=='hecho';}),lejos=e.e==='cerca'||e.e==='lejos',b='';
  if(lejos&&r.length>1)b+='<button class="btn primary grow" data-mp="traza" data-v="'+id+'">Trazar la ruta</button><button class="btn grow" data-mp="empieza" data-v="'+id+'">Empezar igual</button>';
  else b+='<button class="btn primary grow" data-mp="empieza" data-v="'+id+'">'+(e.e==='hecho'?'Repetirlo':'Empezar')+'</button>';
  if(plan&&!lejos&&e.e!=='sec'&&(p.pos[0]<=4))b+='<button class="btn grow" data-mp="sec" data-v="'+id+'">Como segundo</button>';
  return b;
}
function traza(id){
  var r=M.ruta(id).filter(function(x){return x===id||M.estado(x).e!=='hecho';}),t=Date.now(),ac=0,p=M.prog(id),pr=M.prog(r[0]);
  var h='<div class="sh"><h3 class="grow">Tu ruta</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb"><h2>'+esc(p.n)+'</h2><ol class="ruta3 g">'+r.map(function(x){var q=M.prog(x),s=M.semanas(x),d=t+ac*7*DIA,f=M.requisitos(x).filter(function(y){return !y.ok;})[0];ac+=s;return '<li style="--mo:'+col(q)+'"><button data-mp="ver" data-v="'+x+'">'+V.th(q.foco)+'<span class="grow"><b>'+esc(q.n)+'</b><span class="small muted num">'+s+' semanas · '+corta(d)+' – '+corta(t+ac*7*DIA)+'</span><span class="small">Sales con: '+esc(M.minus(M.metas(x)[0].s))+'</span></span></button></li>';}).join('')+'</ol><p class="small muted">Unas '+ac+' semanas: hacia el '+esc(P3.fecha(t+ac*7*DIA))+'. Es una estimación con tus marcas de hoy; cada test la corrige.</p></div><div class="pie3"><button class="btn primary grow" data-mp="empieza" data-v="'+r[0]+'" data-r="'+id+'">Empezar la ruta</button><button class="btn" data-mp="enmapa" data-v="'+id+'">Ver en el mapa</button></div>';
  K.modal(h,{label:'Tu ruta',lado:'prog',id:'ruta:'+id});
}
function empieza(id,meta){
  var plan=M.planActivo(),p=M.prog(id),pf=M.perfil(),ruta=meta?M.ruta(meta).filter(function(x){return x===meta||M.estado(x).e!=='hecho';}):null;
  if(!pf.dias||!pf.min){K.closeModal();P3.entrevista(meta||id);return;}
  function ya(){P3.activa(id,{ruta:ruta});location.hash='#hoy';S().ui.tab='hoy';K.render();$('main').scrollTop=0;K.unlockAudio();K.fanfarria();K.toast('Plan en marcha');}
  K.closeModal();if(plan&&plan.n)K.ask('¿Cambiar de programa?','Dejas «'+M.prog(plan.id).n+'» en la semana '+plan.sem+'. Tus marcas y entrenos se quedan.','Cambiar',false).then(function(ok){if(ok)ya();});else ya();
}

/* ===== Botones ===== */
function accion(a,el){
  var v=el.getAttribute('data-v');
  if(a==='ver')ver(v);
  else if(a==='fsem'){ui.fsem[ui.ficha]=+v;var caja=el.closest('#lado')?'#lado .sb':'#modal .sb',sb=document.querySelector(caja),y=sb?sb.scrollTop:0;ver(ui.ficha);sb=document.querySelector(caja);if(sb)sb.scrollTop=y;}
  else if(a==='traza')traza(v);
  else if(a==='empieza')empieza(v,el.getAttribute('data-r'));
  else if(a==='sec'){var pl=M.planActivo();if(pl){pl.sec={id:v,it:{},lv:{},rm:{},n:0,dias:M.ajustaDias(M.prog(v),3)};K.saveState();K.closeModal();K.render();K.toast('Segundo objetivo añadido');}}
  else if(a==='sem'){ui.sem=ui.sem===+v||ui.sem==null&&M.planActivo()&&M.planActivo().sem===+v?-1:+v;K.render();}
  else if(a==='mo'){ui.mo=v||null;K.render();}
  else if(a==='sel')elige(ui.sel===v?null:v);
  else if(a==='nada')elige(null);
  else if(a==='zoom')zoom(+v,null,null,true);
  else if(a==='yo'){elige(null);yo(true);}
  else if(a==='va'){var m=M.modo(v),z=m.a*Math.PI/180;elige(null);ve(C+560*Math.cos(z),C+560*Math.sin(z),.5,true);}
  else if(a==='enmapa'){K.closeModal();ui.sel=v;var o=pos(M.prog(v));S().ui.ptab='mapa';if(location.hash!=='#planes')location.hash='#planes';else K.render();setTimeout(function(){ve(C+(o.x-C)*.55,C+(o.y-C)*.55,.5,true);},60);}
}
/* Mover el mapa con las flechas del teclado */
function anda(dx,dy){if(!$('mp-v'))return;ui.x+=dx;ui.y+=dy;limita();aplica(true);}
raiz.KPMapa={inicia:function(k){K=k;esc=k.esc;$=k.$;},plan:planV,mapa:mapaV,monta:monta,progs:progsV,ver:ver,traza:traza,accion:accion,anda:anda,ui:ui};
})(window);
