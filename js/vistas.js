/* Kinetic Pro · pantallas de la versión 2: figuras, índice, cuerpo, coach, habilidades, celebración y compartir.
   K es el puente que abre js/app.js con sus datos y utilidades. */
(function(raiz){
'use strict';
var K=null,esc,$,F=raiz.KPFigura,Q=raiz.KPCoach,B=raiz.KPCuerpo,DIA=864e5;
var ui={cuerpo:'rec',mus:null,coachVer:false};
function S(){return K.S;}
function sexo(){return S().state.aj.cuerpo==='f'?'f':'m';}
function cod(slug){var c=raiz.PATRON[(raiz.ALIAS&&raiz.ALIAS[slug])||slug];return c?c.split('|')[0]:'';}
function hayFig(slug){var c=cod(slug);return !!c&&c.charAt(0)!=='~'&&F.existe(c);}
function camDe(slug){var c=raiz.PATRON[(raiz.ALIAS&&raiz.ALIAS[slug])||slug];return c&&c.indexOf('|')>0?c.split('|')[1]:'';}
function mini(slug,t){return hayFig(slug)?F.mini(cod(slug),t):'';}
function figura(slug,asp){return hayFig(slug)?F.html(cod(slug),asp||1.7):'';}
function th(slug,cls){return '<span class="th '+(cls||'')+'" data-th="'+esc(slug)+'" aria-hidden="true"></span>';}
/* Miniaturas: se dibujan solo cuando van a verse (el catálogo tiene más de 700) */
var ojo=null;
function pinta(e){if(e._ok)return;e._ok=1;var s=e.getAttribute('data-th'),V3=raiz.KPVisor;
  if(V3&&V3.hay()&&hayFig(s)){var c=null;try{c=V3.mini3(cod(s),e.classList.contains('g')?192:144);}catch(x){}if(c){e.textContent='';e.appendChild(c);return;}}
  e.innerHTML=mini(s)||'<i>'+esc((K.exName(s)||'?').charAt(0))+'</i>';}
/* El título al lado del atleta: si una palabra no cabe (o la letra del móvil es grande), encoge un poco en vez de partirse */
function encaja(h){h.style.fontSize='';for(var i=0;i<4&&h.scrollWidth>h.clientWidth+1;i++)h.style.fontSize=(parseFloat(h.style.fontSize||getComputedStyle(h).fontSize)*h.clientWidth/h.scrollWidth*.985).toFixed(1)+'px';}
function vivo(cont){
  cont=cont||document;F.anima(cont);cont.querySelectorAll('.ses3.conf h2').forEach(encaja);if(raiz.KPSerie)raiz.KPSerie.anima(cont);if(raiz.KPWeb)raiz.KPWeb.tac(cont);var l=cont.querySelectorAll('[data-th]');if(!l.length)return;
  if(!('IntersectionObserver' in raiz)){l.forEach(pinta);return;}
  if(!ojo)ojo=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){pinta(e.target);ojo.unobserve(e.target);}});},{rootMargin:'300px'});
  l.forEach(function(e,i){if(e._ok)return;if(i<14)pinta(e);else ojo.observe(e);}); /* las primeras, ya: si no, parpadean al repintar */
}
function fecha(t){var d=new Date(t),a=d.getFullYear()!==new Date().getFullYear();return d.toLocaleDateString('es-ES',a?{day:'numeric',month:'short',year:'numeric'}:{day:'numeric',month:'long'});}

/* ===== Índice Kinetic ===== */
function aro(v,max,r,w,cl){var c=2*Math.PI*r;return '<circle cx="60" cy="60" r="'+r+'" class="aro-b" stroke-width="'+w+'"/><circle cx="60" cy="60" r="'+r+'" class="'+(cl||'aro-v')+'" stroke-width="'+w+'" stroke-dasharray="'+c.toFixed(1)+'" stroke-dashoffset="'+(c*(1-Math.max(0,Math.min(1,v/max)))).toFixed(1)+'" transform="rotate(-90 60 60)"/>';}
function chispa(a,w,h){if(a.length<2)return '';var mx=Math.max.apply(null,a),mn=Math.min.apply(null,a);if(mx-mn<20){mn=Math.max(0,mn-10);mx=mn+30;}var p=a.map(function(v,i){return [4+i*(w-8)/(a.length-1),h-5-(v-mn)/(mx-mn)*(h-12)];});return '<svg class="chispa" viewBox="0 0 '+w+' '+h+'" aria-hidden="true"><path d="M'+p.map(function(q){return q[0].toFixed(1)+' '+q[1].toFixed(1);}).join('L')+'" fill="none" stroke="var(--gold)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="'+p[p.length-1][0].toFixed(1)+'" cy="'+p[p.length-1][1].toFixed(1)+'" r="4" fill="var(--gold)"/></svg>';}
function radar(ix){
  var n=ix.ejes.length,cx=150,cy=122,R=88,pt=function(i,v){var a=(-90+i*360/n)*Math.PI/180;return [cx+R*v*Math.cos(a),cy+R*v*Math.sin(a)];},P=function(v){return ix.ejes.map(function(e,i){return pt(i,typeof v==='function'?v(e):v).map(function(z){return z.toFixed(1);}).join(',');}).join(' ');};
  return '<svg class="radar" viewBox="0 0 300 244" role="img" aria-label="'+ix.ejes.map(function(e){return e.n+' '+K.fmtN(Math.round(e.v*10)/10);}).join(', ')+' sobre 10">'+[.25,.5,.75,1].map(function(v){return '<polygon points="'+P(v)+'" class="rd-r"/>';}).join('')+ix.ejes.map(function(e,i){var p=pt(i,1);return '<line x1="'+cx+'" y1="'+cy+'" x2="'+p[0].toFixed(1)+'" y2="'+p[1].toFixed(1)+'" class="rd-r"/>';}).join('')+
    '<polygon points="'+P(function(e){return Math.max(.03,e.v/10);})+'" class="rd-v"/>'+ix.ejes.map(function(e,i){var p=pt(i,Math.max(.03,e.v/10)),q=pt(i,1.2);return '<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="4" class="rd-p"/><text x="'+q[0].toFixed(1)+'" y="'+(q[1]+(i===0?0:6)).toFixed(1)+'" text-anchor="middle" class="rd-t">'+e.n+'</text><text x="'+q[0].toFixed(1)+'" y="'+(q[1]+(i===0?14:20)).toFixed(1)+'" text-anchor="middle" class="rd-n">'+K.fmtN(Math.round(e.v*10)/10)+'</text>';}).join('')+'</svg>';
}
function indiceMini(){
  var ix=Q.indice(K);if(!ix.total)return '';var h=Q.historia(K,8),d=h.length>4?ix.total-h[h.length-5]:0;
  return '<button class="card indice" data-kv="indice"><span class="aro-c"><svg viewBox="0 0 120 120" aria-hidden="true">'+aro(ix.total,1000,52,9)+'</svg><b class="num">'+ix.total+'</b></span><span class="grow"><span class="label">Índice Kinetic</span><span class="rango">'+ix.rango+'</span><span class="small muted num">'+(ix.sig?'A '+(ix.sig[0]-ix.total)+' puntos de '+ix.sig[1]:'Nivel máximo')+(d?' · '+(d>0?'+':'')+d+' en 4 semanas':'')+'</span></span>'+chispa(h,92,46)+'</button>';
}
function indiceCard(){
  var ix=Q.indice(K);if(!ix.total)return '<section class="card"><h3>Índice Kinetic</h3><p class="muted">Haz la prueba de nivel o tu primer entreno y aquí verás tu nota global de 0 a 1000, con lo que tienes fuerte y lo que falta.</p><button class="btn primary" data-act="lt-open">Hacer la prueba de nivel</button></section>';
  var h=Q.historia(K,12),flo=ix.ejes.slice().sort(function(a,b){return a.v-b.v;})[0];
  return '<section class="card"><div class="row"><div class="grow"><div class="label">Índice Kinetic</div><p class="rango grande">'+ix.rango+'</p></div><span class="aro-c"><svg viewBox="0 0 120 120" aria-hidden="true">'+aro(ix.total,1000,52,9)+'</svg><b class="num">'+ix.total+'</b></span></div>'+radar(ix)+
    (ix.sig?'<div class="pbar oro" role="img" aria-label="Camino a '+ix.sig[1]+'"><i style="width:'+Math.round((ix.total-ix.desde)/(ix.sig[0]-ix.desde)*100)+'%"></i></div><p class="small muted num">'+(ix.sig[0]-ix.total)+' puntos para '+ix.sig[1]+'.</p>':'')+
    '<p class="small"><b>Lo que más te haría subir:</b> '+flo.n.toLowerCase()+(flo.v?' ('+K.fmtN(Math.round(flo.v*10)/10)+' sobre 10'+(flo.mejor?', tu mejor marca es en '+esc(K.exName(flo.mejor)):'')+').':': todavía no hay ninguna marca.')+'</p>'+
    (h.length>2?'<div class="row small muted"><span class="grow">Últimas '+(h.length-1)+' semanas</span>'+chispa(h,150,40)+'</div>':'')+
    '<details class="small muted"><summary>Cómo se calcula</summary><p style="margin-top:6px">Cada marca se traduce a la escala de dificultad del catálogo: dominar un ejercicio de nivel 6 vale 6 puntos. Cuentan tus tres mejores ejercicios de cada bloque, sin goma, y las marcas de más de 6 meses valen un 10 % menos.</p></details></section>';
}

/* ===== Cuerpo ===== */
function siluetas(color,toca,sel){var V3=raiz.KPVisor;if(V3&&V3.hay())return V3.siluetas(color,toca,sel);return '<div class="cuerpos">'+['f','b'].map(function(v){return B.svg({sexo:sexo(),vista:v,color:color,toca:toca,sel:sel});}).join('')+'</div>';}
/* Músculo tocado en el cuerpo 3D: igual que tocarlo en la lista */
function musculo(m){if(!B.NOM[m])return;K.vib&&K.vib(12);ui.mus=ui.mus===m?null:m;K.render();}
function cuerpoMini(){
  var ws=S().workouts;if(!ws.some(function(w){return Date.now()-w.startedAt<7*DIA&&!w.level;}))return '';
  var r=B.recupera(ws),l=B.ORDEN.filter(function(m){return r[m].pct<.98;}).sort(function(a,b){return r[a].pct-r[b].pct;}),lis=l.slice(0,3);
  return '<button class="card cuerpo-mini" data-kv="cuerpo"><span class="grow"><span class="label">Tu cuerpo hoy</span><b class="tit">'+(l.length?(l.length>8?'Hoy, algo suave':'Listo a medias'):'Recuperado del todo')+'</b>'+(lis.length?lis.map(function(m){return '<span class="small muted num">'+B.NOM[m]+': '+Math.round(r[m].pct*100)+' % · '+r[m].horas+' h</span>';}).join(''):'<span class="small muted">Todos los músculos al 100 %.</span>')+'</span>'+siluetas(B.colorRec(r))+'</button>';
}
function cuerpoCard(){
  var ws=S().workouts,r=B.recupera(ws),v=B.volumen(ws,7),vol=ui.cuerpo==='vol',mx=12,m=ui.mus,h='';
  h+='<section class="card"><div class="row wrap"><h3 class="grow">Mapa muscular</h3><div class="chips" role="group" aria-label="Qué ver"><button class="chip" data-kv="c-modo" data-v="rec" aria-pressed="'+!vol+'">Recuperación</button><button class="chip" data-kv="c-modo" data-v="vol" aria-pressed="'+vol+'">Series 7 días</button></div></div>';
  h+=siluetas(vol?B.colorVol(v,mx):B.colorRec(r),true,m);
  h+=vol?'<div class="leyenda small muted"><i style="background:#483c26"></i>poco<i style="background:#e3b341"></i>12 series o más</div>':'<div class="leyenda small muted"><i style="background:#eb4332"></i>cargado<i style="background:#96783c"></i>a medias<i style="background:#58604a"></i>listo</div>';
  if(m){
    var ex=mejoresPara(m);
    h+='<div class="card flat"><div class="row"><b class="grow">'+B.NOM[m]+'</b><button class="btn sm ghost" data-kv="c-quita" aria-label="Quitar selección">✕</button></div><p class="small num">'+(r[m]&&r[m].pct<1?Math.round(r[m].pct*100)+' % recuperado, listo en unas '+r[m].horas+' h':'Recuperado')+' · '+K.fmtN(Math.round((v[m]||0)*10)/10)+' series en 7 días</p>'+(ex.length?'<div class="label">Para trabajarlo, a tu nivel</div><div class="stack" style="gap:6px">'+ex.map(function(s){return filaEx(s);}).join('')+'</div>':'')+'</div>';
  }else h+='<p class="small muted">Toca un músculo para ver cómo está y con qué trabajarlo.</p>';
  h+='<div class="barras">'+B.ORDEN.map(function(k){var x=vol?Math.min(1,(v[k]||0)/mx):r[k].pct;return '<button class="barra" data-kv="c-mus" data-v="'+k+'"><span>'+B.NOM[k]+'</span><i class="pbar'+(vol?' oro':x<.5?' mal':x<1?' med':' bien')+'"><i style="width:'+Math.round(x*100)+'%"></i></i><b class="num">'+(vol?K.fmtN(Math.round((v[k]||0)*10)/10):Math.round(x*100)+' %')+'</b></button>';}).join('')+'</div></section>';
  return h;
}
function filaEx(s){var e=K.EXMAP[s];return '<button class="exrow" data-ex="'+esc(s)+'">'+th(s)+'<span class="grow"><span class="t">'+esc(e.name)+'</span></span><span class="badge num">'+K.fmtD(e.difficulty)+'</span></button>';}
function mejoresPara(m){
  var eq=(S().state.equip&&S().state.equip.length)?S().state.equip:['Suelo','Barra','Paralelas','Banco'],ix=Q.indice(K),niv=Math.max(2.5,ix.total/100+.6);
  return K.EX.filter(function(e){return !e.hidden&&(B.de(e.slug)[m]||0)>=1&&eq.indexOf(e.equipment||'Suelo')>=0&&e.difficulty<=niv+.4&&hayFig(e.slug);}).sort(function(a,b){return b.difficulty-a.difficulty;}).filter(function(e,i,a){return i===0||cod(e.slug)!==cod(a[i-1].slug);}).slice(0,4).map(function(e){return e.slug;});
}

/* ===== Coach ===== */
function coachDatos(){var q=Q.ajustes(K);return Q.diario(K,q);}
function filasCoach(items){var o='',i=0;while(i<items.length){var it=items[i];if(it.ss&&items[i+1]&&items[i+1].ss===it.ss){o+='<div class="pareja"><span class="tag">Superserie</span>'+fila(it)+fila(items[i+1])+'</div>';i+=2;}else{o+=fila(it);i++;}}return o;
  function fila(it){return '<button class="exrow sin" data-ex="'+esc(it.slug)+'">'+th(it.slug)+'<span class="grow"><span class="t">'+esc(K.exName(it.slug))+'</span><br><span class="small muted num">'+K.itemTarget(it)+' · desc. '+it.rest+' s</span></span></button>';}}
function coachCard(principal){
  var q=Q.ajustes(K),r=Q.diario(K,q),O=Q.OBJ;ui.dia=r;if(!r.items.length)return '';
  var ch=function(k,l){return '<div class="chips" role="group">'+l.map(function(x){return '<button class="chip mini" data-kv="q-'+k+'" data-v="'+x[0]+'" aria-pressed="'+(String(q[k])===String(x[0]))+'">'+x[1]+'</button>';}).join('')+'</div>';};
  var abierto=principal||ui.coachVer,h='<section class="card '+(principal?'accent':'')+' coach" aria-label="Coach"><div class="row"><div class="grow"><div class="label">Coach · a tu medida</div><h2>'+esc(r.titulo)+'</h2></div><span class="small num">~'+r.min+' min</span></div>';
  h+=ch('min',[[20,'20 min'],[30,'30'],[45,'45'],[60,'60']])+ch('ene',[[1,'Flojo'],[2,'Normal'],[3,'A tope']]);
  if(abierto){h+='<div class="stack" style="gap:6px">'+filasCoach(r.items)+'</div>';
    h+='<details class="porque"><summary>Por qué este entreno</summary><ul class="small">'+r.por.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul></details>';
    h+='<button class="btn primary big" data-kv="coach-go">Empezar</button><button class="btn sm ghost" data-kv="coach-aj" style="align-self:flex-start">Objetivo: '+O[q.obj].n+' · mi semana y material</button>';
  }else h+='<p class="small muted">'+esc(r.items.map(function(it){return K.exName(it.slug);}).join(' · '))+'</p><div class="row wrap"><button class="btn sm primary" data-kv="coach-go">Empezar</button><button class="btn sm" data-kv="coach-ver">Ver y ajustar</button></div>';
  return h+'</section>';
}
function coachAjustes(){
  var st=S().state,q=Q.ajustes(K),D=B.DEPORTE,eq=(st.equip&&st.equip.length)?st.equip:['Suelo','Barra','Paralelas'];
  var h='<div class="sh"><h3 class="grow">Ajustes del coach</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb"><div class="field"><span class="label">Qué buscas</span><div class="chips">'+Object.keys(Q.OBJ).map(function(k){return '<button class="chip" data-kv="aj-obj" data-v="'+k+'" aria-pressed="'+(q.obj===k)+'">'+Q.OBJ[k].n+'</button>';}).join('')+'</div></div>';
  h+='<div class="field"><span class="label">Material que tienes</span><div class="chips">'+K.EQUIP.map(function(k){return '<button class="chip" data-kv="aj-eq" data-v="'+esc(k)+'" aria-pressed="'+(eq.indexOf(k)>=0)+'">'+k+'</button>';}).join('')+'</div></div>';
  h+='<div class="field"><span class="label">Tus otros deportes fijos</span><p class="small muted">El coach reparte la carga para que no se pisen: nada de piernas la víspera de un partido.</p><div class="stack" style="gap:6px">'+[1,2,3,4,5,6,0].map(function(d){return '<label class="row small"><span class="grow" style="text-transform:capitalize">'+Q.DIAS[d]+'</span><select class="input sel" data-kvs="sem" data-d="'+d+'"><option value="">—</option>'+Object.keys(D).map(function(k){return '<option value="'+k+'"'+(q.sem[d]===k?' selected':'')+'>'+D[k].n+'</option>';}).join('')+'</select></label>';}).join('')+'</div></div><button class="btn primary" data-close="1">Listo</button></div>';
  K.modal(h,{label:'Ajustes del coach'});
}
function avisosHTML(){var a=Q.avisos(K);if(!a.length)return '';return '<section class="stack"><h2>El coach ha visto…</h2>'+a.map(function(x){return '<div class="card flat aviso"><span class="ico" aria-hidden="true">'+x.i+'</span><div class="grow"><b>'+esc(x.t)+'</b><p class="small muted">'+esc(x.x)+'</p></div></div>';}).join('')+'</section>';}

/* ===== Otras actividades ===== */
function actModal(){
  var D=B.DEPORTE;ui.act=ui.act||{t:Q.ajustes(K).sem[new Date().getDay()]||'boxeo',min:60,int:2,d:0};var a=ui.act;
  var h='<div class="sh"><h3 class="grow">Apuntar otro deporte</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb dep"><p class="small muted">Cuenta para tu racha y para la recuperación de cada músculo.</p><div class="chips">'+Object.keys(D).map(function(k){return '<button class="chip" data-kv="act-t" data-v="'+k+'" aria-pressed="'+(a.t===k)+'">'+D[k].n+'</button>';}).join('')+'</div>';
  h+='<div class="field"><span class="label">Duración</span><div class="chips">'+[20,30,45,60,90].map(function(m){return '<button class="chip" data-kv="act-min" data-v="'+m+'" aria-pressed="'+(a.min===m)+'">'+m+' min</button>';}).join('')+'</div></div><div class="field"><span class="label">Intensidad</span><div class="chips">'+[[1,'Suave'],[2,'Normal'],[3,'Dura']].map(function(x){return '<button class="chip" data-kv="act-int" data-v="'+x[0]+'" aria-pressed="'+(a.int===x[0])+'">'+x[1]+'</button>';}).join('')+'</div></div><div class="field"><span class="label">Cuándo</span><div class="chips">'+[[0,'Hoy'],[1,'Ayer'],[2,'Anteayer']].map(function(x){return '<button class="chip" data-kv="act-d" data-v="'+x[0]+'" aria-pressed="'+(a.d===x[0])+'">'+x[1]+'</button>';}).join('')+'</div></div>';
  h+=siluetas(function(m){var c=B.carga({act:a.t,startedAt:0,endedAt:a.min*6e4,int:a.int})[m]||0;return c<.4?null:c>3?'#eb4332':c>1.5?'#9c3a2f':'#5f322c';})+'<button class="btn primary big" data-kv="act-ok">Guardar</button></div>';
  K.modal(h,{label:'Apuntar otro deporte'});
}
function actGuarda(){var a=ui.act,fin=Date.now()-a.d*DIA,w={id:K.uid(''),templateId:null,name:B.DEPORTE[a.t].n,act:a.t,int:a.int,startedAt:fin-a.min*6e4,endedAt:fin,effort:null,notes:'',items:[],sets:[]};w.date=K.dateKey(w.startedAt);S().workouts.push(w);K.sortWorkouts();K.saveWorkout(w);K.saveState();K.closeModal();K.render();K.toast(w.name+' apuntado');}

/* ===== Próximos logros con fecha ===== */
function textoPred(p){return p.e==='fecha'?'Si sigues así, hacia el <b>'+fecha(p.t)+'</b>':p.e==='lejos'?'A este ritmo, más de 9 meses':p.e==='plano'?'Tu marca está plana: cambia algo del entreno':p.e==='parado'?'Hace más de 4 semanas que no lo entrenas':p.n?'Faltan '+(4-Math.min(3,p.n))+' o más entrenos para poder calcular la fecha':'Entrénalo y te diré cuándo llegarás';}
/* Paso en el que estás: lo que va antes de algo ya conseguido se da por superado aunque no lo hayas registrado */
function pasoDe(hecho){var u=-1;hecho.forEach(function(h,i){if(h)u=i;});return u+1<hecho.length?u+1:-1;}
function logros(max){
  var l=[],vis={};S().state.challenges.map(K.chById).filter(Boolean).forEach(function(c){var pr=K.chProgress(c),i=pasoDe(pr.steps.map(function(x){return x.ok;}));if(i<0)return;var s=pr.steps[i];if(vis[s.slug])return;l.push({n:c.name,slug:s.slug,goal:s.goal,best:s.best,t:K.chStepLabel(s)});vis[s.slug]=1;});
  K.SKILLS.forEach(function(b){var i=pasoDe(b[1].map(function(s){return K.bestSingle(s[0])>=s[1];}));if(i<0)return;var s=b[1][i],v=K.bestSingle(s[0]);if(v>0&&!vis[s[0]]){l.push({n:s[2],slug:s[0],goal:s[1],best:v,t:K.exName(s[0])+': '+s[1]});vis[s[0]]=1;}});
  l.forEach(function(x){x.p=Q.predice(K,x.slug,x.goal);x.k=x.p.e==='fecha'?x.p.dias:x.p.e==='lejos'?400:500+(1-x.best/x.goal)*100;});
  return l.sort(function(a,b){return a.k-b.k;}).slice(0,max||4);
}
function logrosCard(max){
  var l=logros(max);if(!l.length)return '';
  return '<section class="stack"><div class="row"><h2 class="grow">Lo siguiente que vas a sacar</h2><button class="btn sm ghost" data-ptab-go="metas">Metas</button></div>'+l.map(function(x){var sec=K.exMeasure(x.slug)==='seconds';return '<button class="card flat logro" data-ex="'+esc(x.slug)+'">'+th(x.slug,'g')+'<span class="grow"><b>'+esc(x.n)+'</b><span class="small muted num">'+x.best+' de '+x.goal+(sec?' s':'')+(x.p.porMes?' · +'+K.fmtN(Math.round(x.p.porMes*10)/10)+(sec?' s':'')+' al mes':'')+'</span><i class="pbar oro"><i style="width:'+Math.min(100,Math.round(x.best/x.goal*100))+'%"></i></i><span class="small">'+textoPred(x.p)+'</span></span></button>';}).join('')+'</section>';
}

/* ===== Camino de habilidades ===== */
function camino(){
  var tot=0,ok=0,h='';
  K.SKILLS.forEach(function(br){
    var n='',sig=pasoDe(br[1].map(function(s){return K.bestSingle(s[0])>=s[1];}));br[1].forEach(function(s,i){var b=K.bestSingle(s[0]),d=b>=s[1]||(sig<0||i<sig);tot++;if(d)ok++;var es=i===sig,c=2*Math.PI*34;
      n+='<button class="nodo '+(d?'ok':es?'sig':'')+'" data-ex="'+esc(s[0])+'" aria-label="'+esc(s[2])+(d?', conseguido':es?' '+b+'/'+s[1]+', siguiente':', bloqueado')+'"><span class="aro-n"><svg viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="34" class="aro-b" stroke-width="4"/><circle cx="38" cy="38" r="34" class="aro-v" stroke-width="4" stroke-dasharray="'+c.toFixed(1)+'" stroke-dashoffset="'+(c*(1-(d?1:Math.min(1,b/s[1])))).toFixed(1)+'" transform="rotate(-90 38 38)"/></svg>'+th(s[0])+'</span><span class="small">'+esc(s[2])+'</span>'+(es?' <span class="small num muted">'+b+'/'+s[1]+'</span>':'')+'</button>';});
    h+='<div class="rama"><div class="label">'+br[0]+'</div><div class="via" data-sig="'+sig+'">'+n+'</div></div>';
  });
  return '<section class="card"><div class="row"><h3 class="grow">Camino de habilidades</h3><span class="badge num">'+ok+'<small>/'+tot+'</small></span></div><p class="small muted">Se desbloquean solas con tus mejores series, sin goma.</p>'+h+'</section>';
}
function centraCamino(c){(c||document).querySelectorAll('.via').forEach(function(v){var i=+v.getAttribute('data-sig'),n=v.children[i<0?v.children.length-1:i];if(n)v.scrollLeft=Math.max(0,n.offsetLeft-v.clientWidth/2+n.offsetWidth/2);});}

/* ===== Ficha del ejercicio ===== */
function fichaCab(slug){
  var c=camDe(slug),t=c?'<span class="tag con-cam">Con cámara</span>':'',V3=raiz.KPVisor;if(!hayFig(slug)&&!c)return '';
  if(V3&&V3.quiere()&&hayFig(slug))return V3.escenario(cod(slug),{tag:t,asp:1.6});
  return '<div class="fig">'+figura(slug,1.6)+t+'</div>';
}
function fichaPal(slug){var V3=raiz.KPVisor;return V3&&hayFig(slug)&&V3.hay()?V3.palancasHTML(cod(slug)):'';}
function fichaMus(slug){var m=B.de(slug),k=Object.keys(m);if(!k.length)return '';var p=k.filter(function(x){return m[x]>=1;}),s=k.filter(function(x){return m[x]<1;});
  return '<div class="fmus">'+siluetas(B.colorEj(slug))+'<div class="grow small"><div class="label">Principales</div><p>'+esc(Q.lista(p.map(function(x){return B.NOM[x];}))||'—')+'</p>'+(s.length?'<div class="label" style="margin-top:8px">Ayudan</div><p class="muted">'+esc(Q.lista(s.map(function(x){return B.NOM[x];})))+'</p>':'')+'</div></div>';}
function fichaPred(slug){
  var e=K.EXMAP[slug],b=K.bestSingle(slug);if(!b)return '';var m=K.exLimits(slug).mastery,metas=[m,Math.ceil(m*1.5/5)*5,m*2].filter(function(x){return x>b;}),g=metas[0];if(!g)return '';var p=Q.predice(K,slug,g);if(p.e==='faltan'||p.e==='hecho')return '';
  return '<div class="card flat"><div class="label">Tu próxima marca: '+g+(e.measure==='seconds'?' s':' repeticiones')+'</div><p class="small">'+textoPred(p)+(p.e==='fecha'?' (entre el '+fecha(p.de)+' y el '+fecha(p.a)+')':'')+'.</p></div>';
}
function fichaCam(slug){var n=0,s=0,b=null;S().workouts.forEach(function(w){(w.sets||[]).forEach(function(x){if(x.slug===slug&&x.cam&&x.cam.l>0&&(!b||x.cam.l>b.l||x.cam.l===b.l&&x.cam.g<b.g))b={l:x.cam.l,g:x.cam.g||0,t:x.at||w.startedAt};if(x.slug===slug&&x.cam&&x.cam.p){n++;s+=x.cam.p;}});});if(b)return '<p class="small muted num">Tu mejor línea con la cámara: '+b.l+' s limpios, con '+b.g+'° de desvío medio, el '+K.fmtDate(b.t)+'.</p>';return n?'<p class="small muted num">Técnica con cámara: '+Math.round(s/n)+' % de recorrido medio en '+K.plural(n,'serie','series')+'.</p>':'';}

/* ===== Final del entreno ===== */
function confeti(host){
  var c=document.createElement('canvas');c.className='confeti';host.appendChild(c);var r=Math.min(2,raiz.devicePixelRatio||1),W=c.width=innerWidth*r,H=c.height=innerHeight*r,g=c.getContext('2d'),P=[],col=['#EB4332','#E3B341','#EDE6D8','#8f8a80'];
  for(var i=0;i<130;i++){var a=-Math.PI/2+(Math.random()-.5)*2.1,v=(9+Math.random()*13)*r;P.push({x:W/2+(Math.random()-.5)*W*.3,y:H*.42,vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:(4+Math.random()*7)*r,g:Math.random()*6,w:(Math.random()-.5)*.35,c:col[i%4],p:i%3===0});}
  var t0=0;(function f(t){if(!t0)t0=t;if(!c.isConnected)return;g.clearRect(0,0,W,H);var k=(t-t0)/2600;P.forEach(function(p){p.vy+=.42*r;p.vx*=.985;p.vy*=.985;p.x+=p.vx;p.y+=p.vy;p.g+=p.w;g.globalAlpha=Math.max(0,1-k);g.fillStyle=p.c;g.save();g.translate(p.x,p.y);g.rotate(p.g);if(p.p){g.beginPath();g.arc(0,0,p.s*.45,0,7);g.fill();}else g.fillRect(-p.s/2,-p.s*.3,p.s,p.s*.6);g.restore();});if(k<1)requestAnimationFrame(f);else c.remove();})(0);
}
function resumenCab(w,res){
  var c=B.carga(w),n=(w.sets||[]).length,reps=0,seg=0,kg=0;(w.sets||[]).forEach(function(s){if(s.seconds)seg+=s.seconds;else reps+=s.reps||0;if(s.load>0)kg+=s.load*(s.reps||0);});
  var mx=Math.max.apply(null,[1].concat(Object.keys(c).map(function(k){return c[k];}))),min=Math.max(1,Math.round((w.endedAt-w.startedAt)/6e4));
  var K1=[[n,n===1?'serie':'series'],[min,'min']];if(reps)K1.push([reps,'reps']);if(seg)K1.push([seg,'s aguantados']);if(kg)K1.push([Math.round(kg),'kg de lastre movidos']);
  var ant=w._ix0,ix=Q.indice(K),sube=ant!=null?ix.total-ant.total:0,rg=ant&&ix.n>ant.n;
  return '<div class="resumen">'+siluetas(function(m){var x=(c[m]||0)/mx;return x<.08?null:x>.7?'#EB4332':x>.35?'#9c3a2f':'#5f322c';})+'<div class="cifras">'+K1.slice(0,4).map(function(x){return '<div><b class="num">'+x[0]+'</b><span class="small muted">'+x[1]+'</span></div>';}).join('')+'</div></div>'+(sube>0?'<div class="card flat oro"><b>'+(rg?'¡Subes a '+ix.rango+'!':'Índice Kinetic +'+sube)+'</b><p class="small muted num">'+ant.total+' → '+ix.total+'</p></div>':'');
}
function celebra(res){
  var pr=res.filter(function(r){return r.kind==='pr';}),ma=res.filter(function(r){return r.kind==='master';});if(!pr.length&&!ma.length)return;
  var r=pr[0]||ma[0],h=document.createElement('div'),V3=raiz.KPVisor,tres=V3&&V3.hay()&&hayFig(r.slug),vid=tres&&r.v&&raiz.KPSerie.tipoVideo(),an=/antes (\d+)/.exec(r.txt||'');h.className='celebra'+(tres?' ce3':'');h.innerHTML='<div class="sello"><span>'+(pr.length?'Récord':'Dominado')+'</span></div>'+(tres?'<div class="ce3-f"></div>':hayFig(r.slug)?F.html(cod(r.slug),1.5):'')+'<p class="cel-n">'+esc(K.spoken(r.slug))+'</p>'+(r.v?'<p class="cel-v num">'+r.v+'<small>'+(K.exMeasure(r.slug)==='seconds'?' s':' reps')+'</small></p>':'')+(vid?'<button class="btn" data-ce="video">Compartir en vídeo</button>':'')+'<p class="small muted">Toca para seguir</p>';
  document.body.appendChild(h);F.anima(h);confeti(h);K.vib([60,60,60,60,240]);K.fanfarria();K.say(pr.length?'¡Récord! '+(r.v?r.v+(K.exMeasure(r.slug)==='seconds'?' segundos':' repeticiones')+' en ':'')+K.spoken(r.slug):'¡Dominado! '+K.spoken(r.slug));
  if(tres){var v3=V3.heroe(h.querySelector('.ce3-f'),cod(r.slug),{zoom:1.02});if(v3)v3.vaz=1.1;}
  var q=function(){h.classList.add('sale');setTimeout(function(){h.remove();},260);},tq=setTimeout(q,tres?7000:5200);h.onclick=function(e){var b=e.target.closest('[data-ce]');if(b){clearTimeout(tq);raiz.KPSerie.videoRecord({slug:r.slug,v:r.v,antes:an?+an[1]:0,dom:!pr.length},b);return;}if(h.querySelector('[data-ce]:disabled'))return;q();};
}

/* ===== Tarjeta para compartir ===== */
function img(svg){return new Promise(function(ok,ko){var i=new Image();i.onload=function(){ok(i);};i.onerror=ko;i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));});}
function tarjeta(w,res){
  var W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;var g=c.getContext('2d'),B1=B.carga(w),mx=Math.max.apply(null,[1].concat(Object.keys(B1).map(function(k){return B1[k];})));
  var col=function(m){var x=(B1[m]||0)/mx;return x<.08?null:x>.7?'#EB4332':x>.35?'#9c3a2f':'#5f322c';};
  var L=document.fonts&&document.fonts.load?Promise.all(['400 100px Anton','600 40px Oswald','500 40px Barlow'].map(function(f){return document.fonts.load(f);})).catch(function(){}):Promise.resolve();
  var V3=raiz.KPVisor,tres=V3&&V3.hay(),cu=function(v,az){return L.then(function(){return tres&&V3.fotoCuerpo(col,az,330,660)||img(B.svg({sexo:sexo(),vista:v,color:col}));});};
  return Promise.all([cu('f',-16),cu('b',164),L]).then(function(r){
    var gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,'#1f1010');gr.addColorStop(.5,'#0f0f0f');gr.addColorStop(1,'#0c0c0c');g.fillStyle=gr;g.fillRect(0,0,W,H);
    g.fillStyle='#EB4332';g.fillRect(0,0,14,H);g.textBaseline='alphabetic';
    function tx(t,x,y,f,cl,al,mw){g.font=f;g.fillStyle=cl;g.textAlign=al||'left';if(mw){while(g.measureText(t).width>mw&&t.length>4)t=t.slice(0,-2)+'…';}g.fillText(t,x,y);return g.measureText(t).width;}
    var a=tx('KINETIC',72,120,'400 54px Anton','#EDE6D8');tx('·',72+a+6,120,'400 54px Anton','#EB4332');tx('PRO',72+a+30,120,'400 54px Anton','#EDE6D8');
    tx(new Date(w.startedAt).toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'}).toUpperCase(),W-72,116,'600 32px Oswald','#A8A196','right');
    var t=w.name.toUpperCase(),fs=112;g.font='400 '+fs+'px Anton';while(g.measureText(t).width>W-144&&fs>54){fs-=4;g.font='400 '+fs+'px Anton';}tx(t,72,170+fs,'400 '+fs+'px Anton','#EDE6D8','left',W-144);
    var y=250+fs,bh=620,bw=310;if(r[0].getContext){g.drawImage(r[0],46,y-38,330,660);g.drawImage(r[1],46+310,y-38,330,660);}else{g.drawImage(r[0],56,y-18,bw,bh);g.drawImage(r[1],56+bw+14,y-18,bw,bh);}
    var n=(w.sets||[]).length,min=Math.max(1,Math.round((w.endedAt-w.startedAt)/6e4)),reps=0,seg=0;(w.sets||[]).forEach(function(s){if(s.seconds)seg+=s.seconds;else reps+=s.reps||0;});
    var x=56+bw*2+60,cy=y+100;[[n,'SERIES'],[reps||seg,reps?'REPETICIONES':'SEGUNDOS'],[min,'MINUTOS']].forEach(function(q){tx(String(q[0]),x,cy,'400 118px Anton','#EDE6D8');tx(q[1],x,cy+46,'600 32px Oswald','#A8A196');cy+=196;});
    var ix=Q.indice(K),yy=y+bh+40,pr=(res||[]).filter(function(q){return q.kind==='pr';});
    if(pr.length){g.fillStyle='#E3B341';g.fillRect(72,yy-14,W-144,108);tx('RÉCORD',98,yy+62,'400 60px Anton','#0C0C0C');var an=pr[0].v?tx(pr[0].v+(K.exMeasure(pr[0].slug)==='seconds'?' s':' reps'),W-98,yy+62,'400 60px Anton','#0C0C0C','right'):0;tx(K.spoken(pr[0].slug).toUpperCase(),316,yy+58,'600 38px Oswald','#0C0C0C','left',W-98-an-30-316);yy+=130;}
    {var bs={};(w.sets||[]).forEach(function(s){var v=s.seconds||s.reps||0;if(v>(bs[s.slug]||0))bs[s.slug]=v;});Object.keys(bs).filter(function(s){return !pr.length||s!==pr[0].slug;}).slice(0,Math.max(0,Math.floor((H-150-yy)/62))).slice(0,3).forEach(function(s){tx(K.spoken(s),72,yy+40,'500 38px Barlow','#EDE6D8','left',W-330);tx(bs[s]+(K.exMeasure(s)==='seconds'?' s':' reps'),W-72,yy+40,'600 40px Oswald','#E3B341','right');yy+=62;});yy+=16;}
    if(ix.total){tx('ÍNDICE KINETIC',72,H-62,'600 32px Oswald','#A8A196');var z=tx(String(ix.total),W-72,H-56,'400 74px Anton','#E3B341','right');tx(ix.rango.toUpperCase(),W-72-z-22,H-60,'600 40px Oswald','#EDE6D8','right');}
    return c;
  });
}
/* Final de programa: antes y después, para enseñarlo */
function tarjetaFin(r,p,l){
  var W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;var g=c.getContext('2d'),mo=raiz.KPMotor.modo(p.mo),L=document.fonts&&document.fonts.load?Promise.all(['400 100px Anton','600 40px Oswald'].map(function(f){return document.fonts.load(f);})).catch(function(){}):Promise.resolve(),fig=cod(p.foco);
  var css='<style>.fx-mat{stroke:#6E6A63;fill:none;stroke-linecap:round}.fx-hierro{fill:#8f8a80;stroke:none}.fx-caja{fill:#262422;stroke:#4d4943}.fx-aro{fill:none;stroke-width:2.4}.fx-lejos{fill:#7d776c}.fx-cuerpo{fill:#ded5c4}.fx-borde{stroke:#151515;stroke-width:3;fill:#151515}.fx-m1{fill:#EB4332}.fx-m2{fill:#EB4332;opacity:.42}</style>',V3=raiz.KPVisor,f3=V3&&V3.hay()&&hayFig(p.foco)?V3.fotoEj(fig,1000,600,1.05):null,im=f3?Promise.resolve(f3):hayFig(p.foco)?img(F.mini(fig).replace('<svg ','<svg width="900" height="520" ').replace(/(<svg[^>]*>)/,'$1'+css)).catch(function(){return null;}):Promise.resolve(null);
  return Promise.all([im,L]).then(function(q){
    var gr=g.createRadialGradient(W/2,420,60,W/2,420,900);gr.addColorStop(0,mo.c+'66');gr.addColorStop(1,'#0c0c0c');g.fillStyle='#0c0c0c';g.fillRect(0,0,W,H);g.fillStyle=gr;g.fillRect(0,0,W,H);
    function tx(t,x,y,f,cl,al,mw){g.font=f;var m=/(\d+)px/.exec(f),s=+m[1];while(mw&&g.measureText(t).width>mw&&s>30){s-=4;g.font=f.replace(/\d+px/,s+'px');}g.fillStyle=cl;g.textAlign=al||'left';g.fillText(t,x,y);return g.measureText(t).width;}
    var a=tx('KINETIC',72,118,'400 54px Anton','#EDE6D8');tx('·',72+a+6,118,'400 54px Anton','#EB4332');tx('PRO',72+a+30,118,'400 54px Anton','#EDE6D8');tx(new Date().toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'}).toUpperCase(),W-72,114,'600 32px Oswald','#A8A196','right');
    if(q[0])g.drawImage(q[0],q[0].getContext?40:90,q[0].getContext?296:320,q[0].getContext?1000:900,q[0].getContext?600:520);
    g.save();g.translate(W/2,240);g.rotate(-.07);var t=r.ok?'CONSEGUIDO':'TERMINADO';g.font='400 104px Anton';var w=g.measureText(t).width;g.strokeStyle='#E3B341';g.lineWidth=11;g.strokeRect(-w/2-34,-94,w+68,142);tx(t,0,26,'400 104px Anton','#E3B341','center');g.restore();
    tx(p.n.toUpperCase(),W/2,950,'400 112px Anton','#EDE6D8','center',W-120);tx(p.sem+' SEMANAS',W/2,1008,'600 38px Oswald',mo.c,'center');
    var y=1112;l.forEach(function(x){tx(x.n.toUpperCase(),72,y,'600 40px Oswald','#EDE6D8','left',430);var d=tx(x.d+x.u,W-72,y+8,'400 92px Anton','#E3B341','right');tx(x.a+x.u+'  →',W-72-d-34,y+4,'400 60px Anton','#A8A196','right');y+=104;});return c;
  });
}
function comparteFin(r,p,l){manda(tarjetaFin(r,p,l),'kinetic-'+p.id+'.png','«'+p.n+'», terminado con Kinetic Pro');}
function comparte(w,res){manda(tarjeta(w,res),'kinetic-'+K.dateKey(w.startedAt)+'.png','Entreno hecho con Kinetic Pro');}
function manda(pr,nom,txt){
  K.toast('Preparando la imagen…');
  pr.then(function(c){
    var N=K.nplug('Nativo');
    if(N)return N.comparte({nombre:nom,mime:'image/png',datos:c.toDataURL('image/png').split(',')[1],texto:txt});
    return new Promise(function(ok){c.toBlob(ok,'image/png');}).then(function(b){var f=new File([b],nom,{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share({files:[f]}).catch(function(){});descarga(b,nom);});
  }).catch(function(){K.toast('No se pudo crear la imagen');});
}
function descarga(b,nom){var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=nom;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href);},20000);}

/* ===== Botones ===== */
function accion(a,el){
  var v=el.getAttribute('data-v'),st=S().state,aj=st.aj,co=aj.coach=aj.coach||{};
  if(a==='indice'||a==='cuerpo'){S().ui.pftab=a==='indice'?'resumen':'cuerpo';location.hash='#perfil';}
  else if(a==='c-modo'){ui.cuerpo=v;K.render();}
  else if(a==='c-mus'){ui.mus=ui.mus===v?null:v;K.render();}
  else if(a==='c-quita'){ui.mus=null;K.render();}
  else if(a==='q-min'){co.min=+v;ui.coachVer=true;K.saveState();K.render();}
  else if(a==='q-ene'){co.ene=+v;ui.coachVer=true;K.saveState();K.render();}
  else if(a==='coach-ver'){ui.coachVer=true;K.render();}
  else if(a==='coach-aj')coachAjustes();
  else if(a==='aj-obj'){co.obj=v;K.saveState();coachAjustes();K.render();}
  else if(a==='aj-eq'){var e=(st.equip&&st.equip.length)?st.equip.slice():['Suelo','Barra','Paralelas'],i=e.indexOf(v);if(i>=0)e.splice(i,1);else e.push(v);st.equip=e.length?e:['Suelo'];K.saveState();coachAjustes();K.render();}
  else if(a==='coach-go'){var r=ui.dia||coachDatos();K.empiezaCoach(r);}
  else if(a==='act')actModal();
  else if(a==='act-t'){ui.act.t=v;actModal();}else if(a==='act-min'){ui.act.min=+v;actModal();}else if(a==='act-int'){ui.act.int=+v;actModal();}else if(a==='act-d'){ui.act.d=+v;actModal();}
  else if(a==='act-ok')actGuarda();
  else if(a==='comparte')comparte(ui.ultimo.w,ui.ultimo.res);
  else if(a==='sexo'){aj.cuerpo=v;K.saveState();K.render();}
}
document.addEventListener('change',function(e){var t=e.target;if(t.getAttribute&&t.getAttribute('data-kvs')==='sem'){var aj=S().state.aj;aj.sem=aj.sem||{};if(t.value)aj.sem[t.getAttribute('data-d')]=t.value;else delete aj.sem[t.getAttribute('data-d')];K.saveState();K.render();}});

raiz.KPVistas={tarjeta:tarjeta,tarjetaFin:tarjetaFin,musculo:musculo,inicia:function(k){K=k;esc=k.esc;$=k.$;},vivo:vivo,th:th,figura:figura,hayFig:hayFig,camDe:camDe,indiceMini:indiceMini,indiceCard:indiceCard,cuerpoMini:cuerpoMini,cuerpoCard:cuerpoCard,coachCard:coachCard,avisosHTML:avisosHTML,logrosCard:logrosCard,camino:camino,centraCamino:centraCamino,fichaCab:fichaCab,fichaMus:fichaMus,fichaPal:fichaPal,cod:cod,fichaPred:fichaPred,fichaCam:fichaCam,resumenCab:resumenCab,celebra:celebra,confeti:confeti,tarjetaFin:tarjetaFin,comparteFin:comparteFin,accion:accion,descarga:descarga,textoPred:textoPred,tarjeta:tarjeta,ui:ui};
})(window);
