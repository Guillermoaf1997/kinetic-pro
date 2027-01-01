(function(){
'use strict';

/* ====== Utilidades ====== */
var CATS=[['empuje','Empuje'],['tiron','Tirón'],['hombros','Hombros'],['core','Core'],['piernas','Piernas'],['estaticos','Estáticos'],['freestyle','Freestyle'],['movilidad','Movilidad'],['cardio','Cardio'],['kettlebell','Kettlebell']];
var BANDS=[['todos','Todos',1,10],['principiante','Principiante',1,5.49],['intermedio','Intermedio',5.5,7.99],['avanzado','Avanzado',8,9.49],['elite','Élite',9.5,10]];
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function $(id){return document.getElementById(id);}
function clone(o){return JSON.parse(JSON.stringify(o));}
function uid(p){return p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function fmtD(d){return d%1?d.toFixed(1).replace('.',','):String(d);}
function fmtN(n){return (Math.round(n*100)/100).toString().replace('.',',');}
function bandOf(d){return d<5.5?'Principiante':d<8?'Intermedio':d<9.5?'Avanzado':'Élite';}
function catLabel(k){for(var i=0;i<CATS.length;i++)if(CATS[i][0]===k)return CATS[i][1];return k;}
function pad2(n){return n<10?'0'+n:''+n;}
function dateKey(ts){var d=new Date(ts);return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate());}
function fmtDate(ts){return new Date(ts).toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'});}
function fmtClock(sec){sec=Math.max(0,Math.round(sec));var m=Math.floor(sec/60),s=sec%60;return m+':'+pad2(s);}
function startOfWeek(ts){var d=new Date(ts);d.setHours(0,0,0,0);var wd=(d.getDay()+6)%7;d.setDate(d.getDate()-wd);return d.getTime();}
function num(v,def){var n=parseFloat(String(v).replace(',','.'));return isFinite(n)?n:def;}

var EX=EXERCISES.map(function(a){var e={slug:a[0],name:a[1],category:a[2],difficulty:a[3],measure:a[4]?'seconds':'reps',descriptor:a[5],tags:a[6],reviewed:!!a[7],start:a[8],mastery:a[9],equipment:a[10],fam:a[11],como:a[12],claude:!!a[13]};e._n=norm(e.name+' '+(e.descriptor||''));return e;});
var EXMAP={};EX.forEach(function(e){EXMAP[e.slug]=e;});Object.keys(ALIAS).forEach(function(k){if(EXMAP[ALIAS[k]])EXMAP[k]=EXMAP[ALIAS[k]];});
function exName(slug){return EXMAP[slug]?EXMAP[slug].name:slug;}
function exMeasure(slug){return EXMAP[slug]?EXMAP[slug].measure:'reps';}

/* Firestore no admite listas dentro de listas ni campos sin nombre: al subir se envuelven y al bajar se deshace */
function paraNube(v,enLista){
  if(Array.isArray(v)){var a=v.map(function(x){return paraNube(x,true);});return enLista?{l_:a}:a;}
  if(v&&typeof v==='object'){var o={};Object.keys(v).forEach(function(k){if(k)o[k]=paraNube(v[k],false);});return o;}
  return v;
}
function deLaNube(v){
  if(Array.isArray(v))return v.map(deLaNube);
  if(v&&typeof v==='object'){var c=Object.keys(v);if(c.length===1&&c[0]==='l_'&&Array.isArray(v.l_))return v.l_.map(deLaNube);var o={};c.forEach(function(k){o[k]=deLaNube(v[k]);});return o;}
  return v;
}

/* ====== Guardado: copia en este dispositivo al instante y, con cuenta, en la nube ======
   La app siempre arranca con la copia local, sin esperar a la red. Los datos de la nube llegan después y se funden
   con js/sync.js: nunca se sustituye una copia por otra. */
var Store={
  mode:'local', slots:{}, cloudOk:true, cloudMsg:'', pendiente:false, onStatus:function(){}, onRemoto:function(){},
  lsOk:(function(){try{localStorage.setItem('cal1.t','1');localStorage.removeItem('cal1.t');return true;}catch(e){return false;}})(),
  mem:{},
  lsGet:function(k){try{if(!this.lsOk)return this.mem[k]||null;var v=localStorage.getItem('cal1.'+k);return v?JSON.parse(v):null;}catch(e){return this.mem[k]||null;}},
  lsSet:function(k,v){this.mem[k]=v;try{if(this.lsOk)localStorage.setItem('cal1.'+k,JSON.stringify(v));}catch(e){this.lsOk=false;}},
  lsDel:function(k){delete this.mem[k];try{if(this.lsOk)localStorage.removeItem('cal1.'+k);}catch(e){}},
  lsAll:function(){var out={};try{if(this.lsOk){for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf('cal1.')===0&&k!=='cal1.t'){try{out[k.slice(5)]=JSON.parse(localStorage.getItem(k));}catch(e){}}}return out;}}catch(e){}return clone(this.mem);},
  timeout:function(p,ms){return Promise.race([p,new Promise(function(r){setTimeout(function(){r(null);},ms);})]);},
  provider:'local',user:null,needLogin:false,fb:null,col:null,
  fbAvailable:function(){return !!window.KPFirebase&&window.FIREBASE_CONFIG&&window.FIREBASE_CONFIG.apiKey;},
  init:function(){
    var self=this;
    if(typeof claude!=='undefined'&&claude&&typeof claude.use==='function'){
      return Promise.all([self.timeout(claude.use('user'),10000),self.timeout(claude.use('db'),10000)]).then(function(r){
        var user=r[0],db=r[1];
        if(!user||!db)return;
        return self.timeout(user.id(),10000).then(function(id){
          if(id){self.col=db.collection('data/users/'+id);self.mode='cloud';self.provider='claude';}
        });
      }).catch(function(){});
    }
    if(!self.fbAvailable())return Promise.resolve();
    return self.initFirebase().catch(function(e){self.fbError=(e&&e.code)||String(e);});
  },
  initFirebase:function(){
    var self=this,F=window.KPFirebase;
    var app=F.initializeApp(window.FIREBASE_CONFIG),auth=F.getAuth(app);
    var db;try{db=F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()}),ignoreUndefinedProperties:true});}
    catch(e){db=F.initializeFirestore(app,{ignoreUndefinedProperties:true});}
    self.fb={F:F,app:app,auth:auth,db:db};
    return new Promise(function(res){
      var done=false,un=F.onAuthStateChanged(auth,function(u){if(done)return;done=true;try{un();}catch(e){}res(u);});
      setTimeout(function(){if(!done){done=true;res(auth.currentUser);}},8000);
    }).then(function(u){
      if(!u){self.needLogin=true;return;}
      self.user={uid:u.uid,email:u.email||'',name:u.displayName||''};
      self.ref=function(id){return F.doc(db,'users',u.uid,'docs',id);};
      self.mode='cloud';self.provider='firebase';
      /* La copia local era de otra persona: se aparta antes de mezclar nada */
      var ow=self.lsGet('owner');if(ow&&ow!==u.uid){self.clearLocal();self.ajena=true;}
      self.lsSet('owner',u.uid);self.lsSet('sesion',u.uid);self.lsDel('localOnly');
    });
  },
  /* Copia de este dispositivo */
  local:function(){
    var m=this.lsAll(),w=[];Object.keys(m).forEach(function(k){if(k.indexOf('w-')===0&&m[k]&&m[k].id&&Array.isArray(m[k].sets))w.push(m[k]);});
    return {state:m.state&&Array.isArray(m.state.templates)?m.state:null,open:m.open||null,workouts:w};
  },
  /* Escucha la nube. Cada vez que llega algo se funde con lo que hay aquí */
  escucha:function(cb){
    var self=this,fb=this.fb;
    if(this.provider==='claude')return this.col.limit(5000).get().then(function(s){var m={};s.docs.forEach(function(d){m[d.id]=d.data();});cb(m,true);}).catch(function(e){self.setCloud(false,e);cb({},false);});
    try{this.unsub=fb.F.onSnapshot(fb.F.collection(fb.db,'users',this.user.uid,'docs'),{includeMetadataChanges:true},function(s){
      var srv=!s.metadata.fromCache;if(s.metadata.hasPendingWrites&&self.vista)return;
      var m={};s.docs.forEach(function(d){m[d.id]=deLaNube(d.data());});if(m.state)m.state=self.deNube(m.state);self.vista=self.vista||srv;if(srv)self.setCloud(true);cb(m,srv);
    },function(e){self.setCloud(false,e);cb({},false);});}catch(e){self.setCloud(false,e);cb({},false);}
    if(!this.oye){this.oye=true;window.addEventListener('online',function(){if(self.pendiente)self.empuja();});}
  },
  /* El estado general se sube leyendo antes lo que hay: así dos móviles no se pisan */
  empuja:function(){
    var self=this,fb=this.fb;if(this.mode!=='cloud'||!S.state)return;
    if(this.provider==='claude'){this.pon('state',S.state);return;}
    if(this.emp){this.otra=true;return;}
    this.emp=true;this.otra=false;var ref=this.ref('state');
    fb.F.runTransaction(fb.db,function(tx){return tx.get(ref).then(function(s){
      var rem=s.exists()?self.deNube(deLaNube(s.data())):null,j=KPSync.funde(S.state,rem,Date.now());if(!rem||!KPSync.igual(j,rem))tx.set(ref,paraNube(clone(j)));return j;});
    }).then(function(j){self.emp=false;self.pendiente=false;self.reint=0;self.setCloud(true);self.lsSet('base',KPSync.base(j));adopta(j);if(self.otra)self.empuja();},
    function(e){self.emp=false;self.pendiente=true;var c=(e&&e.code)||'';if(!/unavailable|failed-precondition|aborted|deadline/.test(c)&&navigator.onLine!==false)self.setCloud(false,e);
      self.reint=Math.min(6,(self.reint||0)+1);clearTimeout(self.tr);self.tr=setTimeout(function(){if(self.pendiente&&navigator.onLine!==false)self.empuja();},5000*Math.pow(2,self.reint));});
  },
  /* Si la última en guardar fue una versión antigua de la app, se averigua qué cambió */
  deNube:function(b){if(!b)return b;if(b.m){this.lsSet('base',KPSync.base(b));return b;}return KPSync.deVieja(b,this.lsGet('base'));},
  clearLocal:function(){var all=this.lsAll();var self=this;Object.keys(all).forEach(function(k){self.lsDel(k);});this.mem={};return window.KPSerie?window.KPSerie.vacia():Promise.resolve();},
  signOut:function(){
    var self=this,fb=this.fb;if(!fb)return Promise.resolve();
    return Promise.race([Promise.all([fb.F.waitForPendingWrites(fb.db),self.pendiente?new Promise(function(r){self.empuja();setTimeout(r,3500);}):null]),new Promise(function(r){setTimeout(r,6000);})]).then(function(){if(self.unsub)try{self.unsub();}catch(e){}return fb.F.signOut(fb.auth);}).then(function(){return self.clearLocal();});
  },
  save:function(key,obj){
    var self=this;
    if(key==='state'){this.lsSet(key,obj);if(this.mode==='cloud'){this.pendiente=true;clearTimeout(this.tp);this.tp=setTimeout(function(){self.empuja();},900);}return;}
    if(key==='open'&&obj===null)obj={cerrado:true,updatedAt:Date.now()};
    if(obj===null)this.lsDel(key);else this.lsSet(key,clone(obj));
    if(this.mode==='cloud')this.pon(key,obj);
  },
  /* Escritura directa (entrenos y sesión en curso). Firestore la guarda en el móvil y la sube cuando hay red */
  pon:function(key,v){
    var self=this;
    if(this.provider==='firebase'){try{var F=this.fb.F,r=this.ref(key);(v===null?F.deleteDoc(r):F.setDoc(r,paraNube(clone(v)))).catch(function(e){self.setCloud(false,e);});}catch(e){self.setCloud(false,e);}return;} /* un fallo al subir nunca para el entreno: la copia del móvil ya está hecha */
    var s=this.slots[key]||(this.slots[key]={busy:false,has:false,next:null});s.next=v===null?null:clone(v);s.has=true;if(!s.busy)this.flush(key);
  },
  flush:function(key){
    var self=this,s=this.slots[key];s.busy=true;
    (function step(){
      if(!s.has){s.busy=false;return;}
      var v=s.next;s.has=false;
      var ref=self.col.doc(key);
      (v===null?ref.delete():ref.set(v)).then(function(){self.setCloud(true);step();},function(e){self.setCloud(false,e);step();});
    })();
  },
  setCloud:function(ok,e){var c=ok?'':((e&&e.code)||'error');if(this.cloudOk===ok&&this.cloudMsg===c)return;this.cloudOk=ok;this.cloudMsg=c;this.onStatus();}
};
/* Aplica un estado ya fundido si trae algo nuevo. Devuelve si ha cambiado algo */
function adopta(j){
  if(!j||KPSync.igual(j,S.state))return false;
  S.state=sanitizeState(j);Store.sombra=KPSync.foto(S.state);Store.lsSet('state',S.state);applyRev();Store.onRemoto();return true;
}
/* Junta lo que llega de la nube (m) con lo de aquí. srv = viene del servidor, no de la caché */
function funde(m,srv){
  var cambio=false,ahora=Date.now();
  var j=m.state?KPSync.funde(S.state,m.state,ahora):S.state;
  if(m.state&&adopta(j))cambio=true;
  if(srv&&(!m.state||!KPSync.igual(j,m.state)||Store.pendiente))Store.empuja();
  var aqui={};S.workouts.forEach(function(w){aqui[w.id]=w;});
  Object.keys(m).forEach(function(k){if(k.indexOf('w-')!==0)return;var w=m[k];if(!w||!w.id||!Array.isArray(w.sets))return;
    if(KPSync.borrado(S.state,'w:'+w.id)){if(srv)Store.pon(k,null);return;}
    var l=aqui[w.id];if(!l||(w.u||0)>(l.u||0)){if(l)S.workouts[S.workouts.indexOf(l)]=w;else S.workouts.push(w);aqui[w.id]=w;Store.lsSet(k,w);cambio=true;}});
  S.workouts=S.workouts.filter(function(w){if(!KPSync.borrado(S.state,'w:'+w.id))return true;Store.lsDel('w-'+w.id);cambio=true;return false;});
  if(srv)S.workouts.forEach(function(w){var r=m['w-'+w.id];if(!r||(w.u||0)>(r.u||0))Store.pon('w-'+w.id,w);});
  if(cambio)sortWorkouts();
  /* Entreno en curso: manda el último que se tocó, salvo que lo tengas abierto en este móvil */
  var o=m.open,lo=S.open||Store.lsGet('open');
  if(o&&!S.ui.session&&(o.updatedAt||0)>((lo&&lo.updatedAt)||0)){Store.lsSet('open',o);S.open=o.items&&o.sets?PT.llega(o):null;cambio=true;}
  else if(srv&&lo&&(!o||(lo.updatedAt||0)>(o.updatedAt||0)))Store.pon('open',lo);
  return cambio;
}

/* ====== Estado de la app ====== */
var S={state:null,open:null,workouts:[],ui:{tab:'hoy',session:false,activeIx:0,draft:null,cat:'todas',band:'todos',q:'',editor:null,openHist:null}};
var wakeLock=null,audioCtx=null;

function saveState(){if(!S.state)return;var t=Date.now();Store.sombra=KPSync.sella(S.state,Store.sombra,t);S.state.updatedAt=t;Store.save('state',S.state);widget();}
/* Entrenos: al guardar llevan fecha de cambio; al borrar queda una marca para que otro móvil no los devuelva */
function saveWorkout(w){w.u=Date.now();Store.save('w-'+w.id,w);}
function dropWorkout(id){S.workouts=S.workouts.filter(function(x){return x.id!==id;});S.state.m=S.state.m||{};S.state.m['w:'+id]=Date.now();Store.save('w-'+id,null);saveState();}
/* El entreno en curso viaja con lo justo para que otra pantalla lo siga en directo: desde qué aparato va, qué ejercicio está abierto y el reloj del aguante */
function miDev(){return Store.lsGet('dev')||(Store.lsSet('dev',uid('d')),Store.lsGet('dev'));}
function saveOpen(){var o=S.open,h=S.ui.hold;if(o){o.updatedAt=Date.now();o.dev=miDev();o.ax=S.ui.activeIx;o.movil=window.KPTam&&KPTam.on.lat?0:1;if(h)o.hd={ix:h.ix,go:h.go,target:h.target};else delete o.hd;}Store.save('open',o);avisoNativo();}
function sortWorkouts(){S.workouts.sort(function(a,b){return b.startedAt-a.startedAt;});}

/* ====== Cálculos ====== */
function lastSetsFor(slug){ /* último entreno terminado con ese ejercicio */
  for(var i=0;i<S.workouts.length;i++){
    var w=S.workouts[i],sets=(w.sets||[]).filter(function(s){return s.slug===slug;});
    if(sets.length)return {w:w,sets:sets};
  }
  return null;
}
function historyFor(slug,max){
  var out=[];
  for(var i=0;i<S.workouts.length&&out.length<max;i++){
    var w=S.workouts[i],sets=(w.sets||[]).filter(function(s){return s.slug===slug;});
    if(sets.length)out.push({w:w,sets:sets});
  }
  return out;
}
function bestsFor(slug){
  var r=0,sec=0,load=null,any=false;
  S.workouts.forEach(function(w){(w.sets||[]).forEach(function(s){
    if(s.slug!==slug)return;any=true;
    if(s.reps&&s.reps>r)r=s.reps;
    if(s.seconds&&s.seconds>sec)sec=s.seconds;
    if(s.load&&(load===null||s.load>load))load=s.load;
  });});
  return {any:any,reps:r,seconds:sec,load:load};
}
function itemTarget(it){
  if(exMeasure(it.slug)==='seconds')return it.sets+' × '+(it.seconds||30)+' s';
  if(it.repsMin&&it.repsMax&&it.repsMin!==it.repsMax)return it.sets+' × '+it.repsMin+'–'+it.repsMax;
  return it.sets+' × '+(it.repsMax||it.repsMin||10);
}
function setText(s){
  var core=s.seconds?s.seconds+' s':(s.reps||0)+' rep';
  var ld=s.load?(s.load>0?' +':' ')+fmtN(s.load)+' kg':'';
  return core+ld;
}
function estMinutes(t){var sec=0;t.items.forEach(function(it){var work=exMeasure(it.slug)==='seconds'?(it.seconds||30):45;sec+=it.sets*(work+(it.rest||90));});return Math.max(5,Math.round(sec/60/5)*5);}
function totalSets(t){return t.items.reduce(function(a,it){return a+it.sets;},0);}
function setsDone(ix){return S.open?S.open.sets.filter(function(s){return s.ix===ix;}):[];}

/* ====== Motor de sobrecarga progresiva ======
   Fase 1: subir repeticiones (o segundos) serie a serie hasta el tope del rango.
   Fase 2: con el tope en todas las series, bajar el descanso 15 s por sesión hasta 45 s.
   Fase 3: dominado. Se propone pasar al siguiente ejercicio o añadir lastre.
   Dos sesiones seguidas sin llegar al objetivo: descarga automática. */
var PHASES={1:'Subiendo repeticiones',2:'Bajando descanso',3:'Dominado'};
function faseDe(slug,f){return f===1&&exMeasure(slug)==='seconds'?'Subiendo segundos':PHASES[f]||PHASES[1];}
function exLimits(slug){
  var e=EXMAP[slug]||{difficulty:5,measure:'reps'},d=e.difficulty;
  if(e.measure==='seconds')return {start:d<=3?20:d<=6?15:10,mastery:d<=3?60:d<=6?45:d<=8?30:20,step:5};
  if(e.start&&e.mastery)return {start:e.start,mastery:e.mastery,step:1};
  if(d<=2.5)return {start:10,mastery:25,step:1};
  if(d<=4.5)return {start:8,mastery:20,step:1};
  if(d<=6.5)return {start:6,mastery:15,step:1};
  if(d<=8)return {start:4,mastery:12,step:1};
  return {start:3,mastery:8,step:1};
}
function rangeOf(it){
  if(exMeasure(it.slug)==='seconds'){var L=exLimits(it.slug),b=it.seconds||L.start;return {min:b,max:Math.max(b+10,L.mastery),step:5};}
  var mn=it.repsMin||it.repsMax||exLimits(it.slug).start,mx=it.repsMax||mn;
  return {min:mn,max:Math.max(mn,mx),step:1};
}
/* La progresión se guarda por ejercicio y por rango: dominar 3 × 12 no significa dominar 3 × 25 */
function claveRango(L){return L.min+'-'+L.max;}
function progDe(it){
  var L=rangeOf(it),p=S.state.prog[it.slug];if(!p)return {phase:1,target:[],rest:null,fails:0};
  var c=p.ctx&&p.ctx[claveRango(L)];if(c)return c;
  var f=p.phase||1,t=p.target||[];
  if(f>=2&&!p.man&&(!t.length||Math.min.apply(null,t)<L.max))f=1; /* aún no has llegado al tope de este rango */
  return {phase:f,target:t,rest:f>=2?p.rest:null,fails:0};
}
function prescription(it){
  var L=rangeOf(it),p=S.state.prog[it.slug],c=progDe(it),t=[],i;
  for(i=0;i<it.sets;i++){
    var v=c.target&&c.target.length?(c.target[i]!=null?c.target[i]:c.target[c.target.length-1]):L.min;
    t.push(Math.min(L.max,Math.max(L.min,v)));
  }
  var phase=c.phase||1,rest=it.rest||0;
  if(phase>=2&&c.rest)rest=Math.min(rest,c.rest);
  return {target:t,rest:rest,load:p&&p.load?p.load:0,phase:phase};
}
function nextHarder(slug,n){
  var e=EXMAP[slug];if(!e)return [];
  return EX.filter(function(x){return x.category===e.category&&x.slug!==slug&&x.difficulty>e.difficulty&&x.difficulty<=e.difficulty+2;})
    .sort(function(a,b){return (b.reviewed-a.reviewed)||(a.difficulty-b.difficulty);}).slice(0,n||3);
}
function nextEasier(slug,n){
  var e=EXMAP[slug];if(!e)return [];
  return EX.filter(function(x){return x.category===e.category&&x.slug!==slug&&x.difficulty<e.difficulty&&x.difficulty>=e.difficulty-2;})
    .sort(function(a,b){return (b.reviewed-a.reviewed)||(b.difficulty-a.difficulty);}).slice(0,n||3);
}
function evaluateItem(it,ss,eff){
  var L=rangeOf(it),pre=prescription(it),sec=exMeasure(it.slug)==='seconds',u=sec?' s':'';
  var p=S.state.prog[it.slug]||(S.state.prog[it.slug]={phase:1,fails:0,sessions:0,load:0,best:0}),c=clone(progDe(it));c.phase=c.phase||1;
  var us=ss.slice(0,it.sets),vals=us.map(function(s){return sec?(s.seconds||0):(s.reps||0);});
  p.sessions=(p.sessions||0)+1;p.last=Date.now();
  p.best=Math.max.apply(null,[p.best||0].concat(us.map(function(s,i){return (s.load||0)<0?0:vals[i];})));
  var t=pre.target.slice(),cur=c.phase>=2&&c.rest?Math.min(c.rest,it.rest):it.rest,r={slug:it.slug,kind:'same',txt:''};
  /* Goma (lastre negativo): cuenta como ayuda, nunca como ejercicio dominado */
  var gomas=us.filter(function(s){return (s.load||0)<0;}),ay=gomas.length?Math.min.apply(null,gomas.map(function(s){return s.load;})):0,conGoma=gomas.length*2>=us.length&&ay<0,algo=gomas.length&&!conGoma;
  function sube(){
    t=t.map(function(x,i){return Math.min(L.max,vals[i]>=x+3?Math.max(x,vals[i]-1):x);});
    var fs=us.map(function(s){return s.feel||'j';}),anyFail=fs.indexOf('x')>=0,allEasy=fs.every(function(f){return f==='f';});
    var n=(anyFail||eff>=9)?1:allEasy?t.length:Math.ceil(t.length/2),k;
    for(k=0;k<n;k++){var lo=Math.min.apply(null,t),ix=t.indexOf(lo);if(lo<L.max)t[ix]=Math.min(L.max,lo+L.step);}
    r.kind='up';r.txt='Próximo objetivo: '+t.join(' · ')+u+(anyFail?' (subida suave: alguna serie al fallo)':allEasy?' (subida en todas las series: te resultaron fáciles)':eff>=9?' (subida suave: esfuerzo muy alto)':'')+'.';
  }
  if(vals.length<it.sets){r.txt='No completaste todas las series: se mantiene el objetivo.';}
  else{
    var hit=vals.every(function(v,i){return v>=t[i];}),tope=t.every(function(x){return x>=L.max;});
    if(hit&&algo){c.fails=0;r.txt='Objetivo cumplido, pero con goma en alguna serie: lo repetimos hasta hacerlo entero sin ayuda.';}
    else if(hit&&conGoma){
      c.fails=0;c.phase=1;c.rest=null;p.load=ay;
      if(tope){var na=Math.min(0,ay+(ay<=-20?5:2.5));p.load=na;t=t.map(function(){return L.min;});r.kind='up';r.txt='Tope del rango con '+fmtN(-ay)+' kg de ayuda. La próxima vez, '+(na<0?'con '+fmtN(-na)+' kg':'sin goma')+' y desde el inicio del rango.';}
      else{sube();r.txt+=' Con la misma goma ('+fmtN(-ay)+' kg).';}
    }
    else if(hit){
      c.fails=0;
      if(c.phase===3||(c.phase===2&&cur<=45)){c.phase=3;c.rest=Math.min(it.rest,45);r.kind='master';r.txt='Dominado: tope del rango en todas las series con '+c.rest+' s de descanso.';}
      else if(c.phase===2&&us.some(function(s){return s.feel==='x';})){r.kind='same';r.txt='Cumpliste, pero con series al fallo: mantenemos '+cur+' s de descanso una sesión más.';}
      else if(c.phase===2){c.rest=Math.max(45,cur-15);r.kind='up';r.txt='Descanso: '+cur+' s → '+c.rest+' s la próxima vez.';}
      else if(tope){
        if(it.rest>45){c.phase=2;c.rest=Math.max(45,it.rest-15);r.kind='up';r.txt='Tope del rango en todas las series. Ahora bajamos el descanso a '+c.rest+' s.';}
        else{c.phase=3;c.rest=it.rest;r.kind='master';r.txt='Dominado: tope del rango en todas las series.';}
      }else sube();
    }else{
      c.fails=(c.fails||0)+1;
      if(c.fails>=2){
        c.fails=0;r.kind='down';
        if(c.phase>=2){c.phase=2;c.rest=Math.min(it.rest,cur+15);r.txt='Dos sesiones sin llegar: el descanso vuelve a '+c.rest+' s.';}
        else{t=t.map(function(x){return Math.max(L.min,Math.round(x*0.85));});r.txt='Descarga: dos sesiones sin llegar. Objetivo baja a '+t.join(' · ')+u+'.';}
      }else r.txt='No llegaste al objetivo ('+vals.join(' · ')+' de '+pre.target.join(' · ')+u+'): lo repetimos.';
    }
  }
  c.target=t;p.ctx=p.ctx||{};p.ctx[claveRango(L)]=c;delete p.man;
  p.phase=c.phase;p.target=t.slice();p.rest=c.rest;p.fails=c.fails; /* resumen del último rango, para la ficha */
  return r;
}
function progLine(it){
  var sec=exMeasure(it.slug)==='seconds',t=it.target||prescription(it).target;
  return 'Objetivo hoy '+t.join(' · ')+(sec?' s':' rep')+' · descanso '+(it.prest!=null?it.prest:it.rest)+' s'+(it.pload?' · '+M3.kgs(it.slug,it.pload):'');
}
function bestSingle(slug){
  var b=0,sec=exMeasure(slug)==='seconds';
  S.workouts.forEach(function(w){(w.sets||[]).forEach(function(s){if(s.slug===slug&&!s.parc&&(s.load||0)>=0){var v=sec?(s.seconds||0):(s.reps||0);if(v>b)b=v;}});});
  if(S.open)S.open.sets.forEach(function(s){if(s.slug===slug&&!s.parc&&(s.load||0)>=0){var v=sec?(s.seconds||0):(s.reps||0);if(v>b)b=v;}});
  return b;
}
function chartFor(slug){
  var sec=exMeasure(slug)==='seconds',pts=[];
  S.workouts.slice().reverse().forEach(function(w){var m=0;(w.sets||[]).forEach(function(s){if(s.slug===slug){var v=sec?(s.seconds||0):(s.reps||0);if(v>m)m=v;}});if(m)pts.push({v:m,t:w.startedAt});});
  pts=pts.slice(-12);if(pts.length<2)return '';
  var W=320,H=110,P=22,mx=Math.max.apply(null,pts.map(function(p){return p.v;})),mn=Math.min.apply(null,pts.map(function(p){return p.v;}));if(mx===mn){mx++;mn=Math.max(0,mn-1);}
  var x=function(i){return P+i*(W-2*P)/(pts.length-1);},y=function(v){return H-P-(v-mn)/(mx-mn)*(H-2*P);};
  var d=pts.map(function(p,i){return (i?'L':'M')+x(i).toFixed(1)+' '+y(p.v).toFixed(1);}).join(' ');
  return '<div><div class="label">Mejor serie por entreno</div><svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Mejor serie en tus últimos '+plural(pts.length,'entreno','entrenos')+': '+pts.map(function(p){return p.v;}).join(', ')+'"><path d="'+d+'" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round"/>'+pts.map(function(p,i){return '<circle cx="'+x(i).toFixed(1)+'" cy="'+y(p.v).toFixed(1)+'" r="3.5" fill="var(--accent)"/>';}).join('')+'<text x="'+P+'" y="12" font-size="11" fill="var(--muted)">'+mx+(sec?' s':'')+'</text><text x="'+P+'" y="'+(H-4)+'" font-size="11" fill="var(--muted)">'+mn+(sec?' s':'')+'</text></svg></div>';
}

/* ====== Planes y retos ====== */
function planById(id){return PLANS.filter(function(p){return p.id===id;})[0];}
function chById(id){return CHALLENGES.filter(function(c){return c.id===id;})[0];}
function totalWeeks(p){return p.phases.reduce(function(a,ph){return a+ph.weeks;},0);}
function phaseTarget(p,i){return p.phases[i].weeks*p.perWeek;}
function prereqStatus(p){return (p.prereq||[]).map(function(q){var b=bestSingle(q[0]);return {slug:q[0],goal:q[1],best:b,ok:b>=q[1]};});}
function prereqText(q){return exName(q.slug)+': '+q.goal+(exMeasure(q.slug)==='seconds'?' s':'');}
function ensurePhaseTemplates(p,up){
  var ph=p.phases[up.phase];
  ph.sessions.forEach(function(se,i){
    var key=up.phase+'-'+i,tid=up.tpl[key];
    if(tid&&S.state.templates.some(function(t){return t.id===tid;}))return;
    var nm=p.name+(p.phases.length>1?' · F'+(up.phase+1):'')+(ph.sessions.length>1?' · '+se.name:'');
    var t={id:uid('t-'),name:nm,notes:'Programa «'+p.name+'», fase '+(up.phase+1)+': '+ph.name,items:clone(se.items),planId:p.id,planKey:key};
    S.state.templates.push(t);up.tpl[key]=t.id;
  });
}
function planInfo(){
  var up=S.state.plan;if(!up)return null;var p=planById(up.id);if(!p)return null;
  var ph=p.phases[up.phase],target=phaseTarget(p,up.phase),din=up.doneInPhase||0,si=din%ph.sessions.length;
  var tid=up.tpl[up.phase+'-'+si],t=S.state.templates.filter(function(x){return x.id===tid;})[0];
  var left=Math.max(0,target-din);for(var i=up.phase+1;i<p.phases.length;i++)left+=phaseTarget(p,i);
  var end=Date.now()+Math.ceil(left/p.perWeek)*7*864e5;
  return {p:p,up:up,ph:ph,target:target,din:din,next:t,ready:din>=target,last:up.phase===p.phases.length-1,week:Math.min(ph.weeks,Math.floor(din/p.perWeek)+1),end:end,left:left};
}
function startPlan(id,phase){
  var p=planById(id);if(!p)return;
  var up={id:p.id,startedAt:Date.now(),phase:phase||0,phaseStartedAt:Date.now(),doneInPhase:0,done:0,tpl:{}};
  S.state.templates.forEach(function(t){if(t.planId===p.id&&t.planKey)up.tpl[t.planKey]=t.id;});
  ensurePhaseTemplates(p,up);S.state.plan=up;saveState();
}
function setPhase(n){var pi=planInfo();if(!pi)return;var up=pi.up;up.phase=Math.max(0,Math.min(pi.p.phases.length-1,n));up.doneInPhase=0;up.phaseStartedAt=Date.now();ensurePhaseTemplates(pi.p,up);saveState();}
function planCardHTML(pi,big){
  var p=pi.p,h='';
  h+='<div class="row"><div class="grow"><div class="label">Tu programa</div><h2>'+esc(p.name)+'</h2></div><span class="badge num">F'+(pi.up.phase+1)+'<small>/'+p.phases.length+'</small></span></div>';
  h+='<p class="small"><b>Fase '+(pi.up.phase+1)+': '+esc(pi.ph.name)+'</b>'+(big?' · '+esc(pi.ph.desc):'')+'</p>';
  h+='<div class="pbar" role="img" aria-label="'+Math.min(pi.din,pi.target)+' de '+pi.target+' entrenos de esta fase"><i style="width:'+Math.min(100,Math.round(pi.din/pi.target*100))+'%"></i></div>';
  h+='<p class="small muted num">'+Math.min(pi.din,pi.target)+' de '+pi.target+' entrenos de la fase · semana '+pi.week+' de '+pi.ph.weeks+(pi.left?' · fin estimado '+esc(new Date(pi.end).toLocaleDateString('es-ES',{day:'numeric',month:'short',year:'numeric'})):'')+'</p>';
  if(pi.ready){
    h+='<div class="banner">'+(pi.last?'Has completado la última fase. Puedes repetirla o dar el programa por terminado.':'Has hecho los entrenos previstos para esta fase. Si los ejercicios te salen con soltura, pasa a la siguiente; si no, repítela.')+'</div><div class="row wrap">'+(pi.last?'':'<button class="btn sm primary" data-act="next-phase">Pasar a la fase '+(pi.up.phase+2)+'</button>')+'<button class="btn sm" data-act="repeat-phase">Repetir fase</button>'+(pi.last?'<button class="btn sm danger" data-act="quit-plan">Terminar programa</button>':'')+'</div>';
  }
  if(pi.next)h+='<button class="btn '+(pi.ready?'':'primary')+'" data-act="start" data-id="'+esc(pi.next.id)+'">'+(pi.ready?'Seguir entrenando: ':'Toca: ')+esc(pi.next.name)+'</button>';
  return h;
}
function openProgram(id){
  var p=planById(id);if(!p)return;var pi=planInfo(),active=pi&&pi.p.id===p.id,pr=prereqStatus(p),h='';
  h+='<div class="sh"><h3 class="grow">'+esc(p.name)+'</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb">';
  h+='<p>'+esc(p.goal)+'</p>';
  h+='<div class="kpis"><div class="card flat kpi"><b class="num">'+totalWeeks(p)+'</b><span class="small muted">semanas aprox.</span></div><div class="card flat kpi"><b class="num">'+p.perWeek+'×</b><span class="small muted">por semana · ~'+p.minutes+' min</span></div></div>';
  h+='<p class="small"><b>Nivel:</b> '+esc(p.level)+'<br><b>Material:</b> '+esc(p.equipment.join(', '))+'</p>';
  if(pr.length){h+='<div><div class="label">Requisitos (según tus marcas)</div><div class="stack" style="gap:6px;margin-top:6px">'+pr.map(function(q){return '<div class="step '+(q.ok?'ok':'')+'"><span class="dot">'+(q.ok?'✓':'!')+'</span><div class="small grow">'+esc(prereqText(q))+' en una serie <span class="muted num">(tu mejor: '+q.best+')</span></div></div>';}).join('')+'</div>'+(pr.every(function(q){return q.ok;})?'':'<p class="small muted" style="margin-top:6px">Puedes empezar igualmente: la primera fase se adapta a tu nivel con la progresión automática.</p>')+'</div>';}
  h+='<div class="label">Fases</div>';
  p.phases.forEach(function(ph,i){
    var cur=active&&pi.up.phase===i;
    h+='<details class="card flat"'+(cur?' open':'')+'><summary class="row" style="cursor:pointer"><span class="ix" style="flex:none;width:28px;height:28px;border-radius:50%;background:'+(cur?'var(--accent)':'var(--surface-2)')+';color:'+(cur?'var(--on-accent)':'inherit')+';display:grid;place-items:center;font-weight:700">'+(i+1)+'</span><span class="grow"><b>'+esc(ph.name)+'</b><br><span class="small muted">'+plural(ph.weeks,'semana','semanas')+'</span></span></summary><p class="small" style="margin-top:8px">'+esc(ph.desc)+'</p>';
    ph.sessions.forEach(function(se){h+=(ph.sessions.length>1?'<p class="small" style="margin-top:6px"><b>'+esc(se.name)+'</b></p>':'')+'<ol class="small muted" style="margin:6px 0 0;padding-left:20px">'+se.items.map(function(it){return '<li><button class="btn ghost" style="min-height:0;padding:2px 0;font-weight:500;text-align:left" data-ex="'+esc(it.slug)+'">'+esc(exName(it.slug))+'</button> <span class="num">('+itemTarget(it)+', desc. '+it.rest+' s)</span></li>';}).join('')+'</ol>';});
    if(!active&&i>0)h+='<button class="btn sm ghost" data-act="start-plan" data-id="'+p.id+'" data-phase="'+i+'" style="align-self:flex-start;margin-top:6px">Empezar en esta fase</button>';
    h+='</details>';
  });
  h+='<p class="small muted">Las semanas son orientativas. Dentro de cada sesión la app ajusta repeticiones, segundos y descansos según cómo te salga.</p>';
  h+=active?'<button class="btn danger" data-act="quit-plan">Dejar el programa</button>':'<button class="btn primary big" data-act="start-plan" data-id="'+p.id+'">Empezar programa</button>';
  h+='</div>';
  modal(h,{label:p.name});
}
var GROUPS=['Todos','Fuerza','Habilidades','Hipertrofia','Resistencia','Cardio','Movilidad'];
function chProgress(c){
  var steps=c.steps.map(function(st){var b=bestSingle(st[0]);return {slug:st[0],goal:st[1],best:b,ok:b>=st[1]};});
  var cur=-1;for(var i=0;i<steps.length;i++)if(!steps[i].ok){cur=i;break;}
  return {steps:steps,cur:cur,done:steps.filter(function(s){return s.ok;}).length};
}
function chStepLabel(st){var sec=exMeasure(st.slug)==='seconds';return exName(st.slug)+': '+st.goal+(sec?' s':(st.goal===1?' repetición':' repeticiones'))+' en una serie';}
/* ====== Rutinas EVO: escaleras de ejercicios que suben o bajan solas ====== */
function evoById(id){return EVO.filter(function(e){return e.id===id;})[0];}
function desById(id){return DESAFIOS.filter(function(d){return d.id===id;})[0];}
function evoPlace(e,mode){
  return e.slots.map(function(sl){
    var n=sl.ladder.length;
    if(mode==='p')return 0;if(mode==='i')return Math.floor(n/3);if(mode==='a')return Math.floor(2*n/3);
    var idx=0;sl.ladder.forEach(function(slug,i){if(bestSingle(slug)>=exLimits(slug).start)idx=i;});return idx;
  });
}
function evoItems(e,st){
  return e.slots.map(function(sl,k){
    var slug=sl.ladder[Math.min(st.idx[k]||0,sl.ladder.length-1)],it=newItem(slug);it.sets=sl.sets;it.rest=sl.rest;it.slot=k;
    var pr=prescription(it);it.target=pr.target;it.prest=pr.rest;it.pload=pr.load;it.phase=pr.phase;return it;
  });
}
function evoChooseLevel(id){
  var e=evoById(id);if(!e)return;
  var auto=evoPlace(e,'auto');
  var h='<div class="sh"><h3 class="grow">'+esc(e.name)+' · nivel inicial</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb"><p class="small muted">Elige dónde empiezas. Después la rutina se ajusta sola tras cada entreno.</p>';
  [['auto','Según mis marcas',auto],['p','Principiante',evoPlace(e,'p')],['i','Intermedio',evoPlace(e,'i')],['a','Avanzado',evoPlace(e,'a')]].forEach(function(o){
    h+='<button class="exrow" data-act="evo-level" data-id="'+id+'" data-mode="'+o[0]+'"><span class="grow"><span class="t">'+o[1]+'</span><br><span class="small muted">'+esc(e.slots.map(function(sl,k){return exName(sl.ladder[o[2][k]]);}).join(' · '))+'</span></span></button>';
  });
  modal(h+'</div>',{label:'Nivel inicial'});
}
function evoStartWorkout(id){
  var e=evoById(id),st=S.state.evo[id];if(!e)return;if(!st){evoChooseLevel(id);return;}
  if(S.open){toast('Ya tienes un entreno en curso.');openSession();return;}
  S.open={id:uid(''),templateId:null,evo:id,name:'EVO · '+e.name,startedAt:Date.now(),items:evoItems(e,st),sets:[],restEndAt:0,restTotal:0};
  saveOpen();S.ui.activeIx=0;S.ui.draft=null;openSession();
}
function evoAfter(o,res){
  var e=evoById(o.evo),st=S.state.evo[o.evo];if(!e||!st)return;st.n=(st.n||0)+1;st.last=Date.now();
  res.forEach(function(r){
    var it=o.items.filter(function(x){return x.slug===r.slug;})[0];if(!it||it.slot==null)return;
    var k=it.slot,lad=e.slots[k].ladder,i=st.idx[k]||0,p=S.state.prog[r.slug];
    if(r.kind==='master'&&i<lad.length-1){st.idx[k]=i+1;r.evo=true;r.txt+=' La rutina te sube a: '+exName(lad[i+1])+'.';}
    else if(r.kind==='master'){r.evo=true;r.txt+=' Estás en el último nivel de este hueco.';}
    else if(r.kind==='down'&&i>0&&p&&p.target&&p.target.every(function(v){return v<=rangeOf(it).min;})){st.idx[k]=i-1;r.evo=true;r.txt+=' La rutina te baja a: '+exName(lad[i-1])+' para consolidar.';}
  });
}
function secEvo(){
  var h='<section class="stack"><p class="small muted">Cada rutina tiene huecos con una escalera de ejercicios. Cuando dominas uno, la rutina te sube al siguiente; si te atascas, te baja uno. No hay que planificar nada.</p>';
  EVO.slice().sort(function(x,y){return (S.state.evo[y.id]?1:0)-(S.state.evo[x.id]?1:0);}).forEach(function(e){
    var st=S.state.evo[e.id];
    h+='<article class="card'+(st?' accent':'')+'"><div class="row"><div class="grow"><h3>'+esc(e.name)+'</h3><p class="small'+(st?'':' muted')+'">'+esc(e.level)+' · '+plural(e.slots.length,'ejercicio','ejercicios')+' · '+esc(e.desc)+'</p></div>'+(st?'<span class="badge num">'+(st.n||0)+'<small> ses.</small></span>':'')+'</div>';
    if(st){h+='<div class="stack" style="gap:6px">'+e.slots.map(function(sl,k){var i=st.idx[k]||0;return '<div class="row small"><span class="grow"><b>'+esc(sl.label)+':</b> '+esc(exName(sl.ladder[i]))+'</span><span class="num" aria-label="peldaño '+(i+1)+' de '+sl.ladder.length+'">'+(i+1)+'/'+sl.ladder.length+'</span></div>';}).join('')+'</div>';}
    h+='<div class="row wrap"><button class="btn sm '+(st?'primary':'')+'" data-act="evo-start" data-id="'+e.id+'">'+(st?'Entrenar':'Empezar')+'</button>'+(st?'<button class="btn sm ghost" data-act="evo-reset" data-id="'+e.id+'">Reiniciar nivel</button>':'')+'</div></article>';
  });
  return h+'</section>';
}
/* ====== Desafíos de 21 días ====== */
function desDay(d,day){
  if(d.restDays.indexOf(day)>=0)return {rest:true,label:'Movilidad (descanso activo)',items:MOB};
  var k=0;for(var i=1;i<day;i++)if(d.restDays.indexOf(i)<0)k++;
  var wk=Math.min(3,Math.ceil(day/7)),m=[1,1.2,1.4][wk-1],b=d.blocks[k%d.blocks.length];
  return {rest:false,label:'Semana '+wk,items:b.map(function(x){
    var sec=x[2].slice(-1)==='s',v=parseInt(x[2],10),nv=sec?Math.round(v*m/5)*5:Math.round(v*m);
    return [x[0],x[1]+(wk===3?1:0),(nv||v)+(sec?'s':''),x[3]];
  })};
}
function desItems(dd){
  return dd.items.map(function(x){var sec=x[2].slice(-1)==='s',v=parseInt(x[2],10),it={slug:x[0],sets:x[1],rest:x[3]};if(sec)it.seconds=v;else{it.repsMin=v;it.repsMax=v;}var t=[];for(var i=0;i<it.sets;i++)t.push(v);it.target=t;it.prest=x[3];it.pload=0;return it;});
}
function desStart(id){
  var d=desById(id);if(!d)return;var st=S.state.des[id];if(!st){st=S.state.des[id]={startedAt:Date.now(),done:[]};saveState();}
  var day=st.done.length+1;if(day>21){toast('Desafío completado');return;}
  if(S.open){toast('Ya tienes un entreno en curso.');openSession();return;}
  var dd=desDay(d,day);
  S.open={id:uid(''),templateId:null,des:id,desDayN:day,name:d.name+' · día '+day,startedAt:Date.now(),items:desItems(dd),sets:[],restEndAt:0,restTotal:0};
  saveOpen();S.ui.activeIx=0;S.ui.draft=null;openSession();
}
function desCalendar(d,st){
  var done=st?st.done.length:0,h='<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px" role="img" aria-label="'+done+' de 21 días hechos">';
  for(var i=1;i<=21;i++){var ok=i<=done,cur=i===done+1&&!!st,rest=d.restDays.indexOf(i)>=0;
    h+='<span class="small num" style="aspect-ratio:1;display:grid;place-items:center;border-radius:8px;font-weight:700;'+(ok?'background:var(--ok);color:var(--surface)':cur?'border:2px solid var(--accent);color:var(--accent)':'background:var(--surface-2);color:var(--muted)')+'">'+(ok?'✓':rest?'~':i)+'</span>';}
  return h+'</div>';
}
function secDesafios(){
  var h='<section class="stack"><p class="small muted">21 días seguidos para crear el hábito. Cada semana sube el volumen; los días marcados con ~ son de movilidad. Si un día no puedes, retómalo al siguiente: el desafío sigue donde lo dejaste.</p>';
  DESAFIOS.slice().sort(function(x,y){return (S.state.des[y.id]?1:0)-(S.state.des[x.id]?1:0);}).forEach(function(d){
    var st=S.state.des[d.id],done=st?st.done.length:0,day=done+1;
    h+='<article class="card"><div class="row"><div class="grow"><h3>'+esc(d.name)+'</h3><p class="small muted">'+esc(d.level)+' · '+esc(d.desc)+'</p></div><span class="badge num">'+done+'<small>/21</small></span></div>';
    if(st){h+=desCalendar(d,st);if(day<=21){var dd=desDay(d,day);h+='<p class="small"><b>Día '+day+'</b> · '+esc(dd.label)+': '+esc(dd.items.map(function(x){return exName(x[0])+' '+x[1]+'×'+x[2];}).join(', '))+'</p>';}}
    h+='<div class="row wrap">'+(day<=21?'<button class="btn sm '+(st?'primary':'')+'" data-act="des-start" data-id="'+d.id+'">'+(st?'Hacer día '+day:'Empezar desafío')+'</button>':'<span class="small" style="color:var(--ok);font-weight:700">¡Completado!</span>')+(st?'<button class="btn sm ghost" data-act="des-reset" data-id="'+d.id+'">Reiniciar</button>':'')+'</div></article>';
  });
  return h+'</section>';
}
var PTABS=[['programas','Programas'],['evo','EVO'],['desafios','Desafíos'],['metas','Metas']];

var PT3=[['plan','Mi plan'],['mapa','Mapa'],['progs','Programas'],['programas','Clásicos']];
function viewPlanes(){
  var pt=S.ui.ptab0=S.ui.ptab||(M3.planActivo()?'plan':'mapa'),cl=PTABS.some(function(t){return t[0]===pt;}),h='<div class="cab-a"><header class="top"><h1>'+(pt==='mapa'?'Mapa':pt==='progs'?'Programas':cl?'Clásicos':'Mi plan')+'</h1></header>';
  h+='<div class="seg3 ancho pt3" role="group" aria-label="Planificación">'+PT3.map(function(t){var on=pt===t[0]||cl&&t[0]==='programas';return '<button aria-pressed="'+on+'" data-ptab="'+t[0]+'">'+t[1]+'</button>';}).join('')+'</div></div>';
  if(pt==='plan')return h+MP.plan();
  if(pt==='mapa')return h+MP.mapa();
  if(pt==='progs')return h+MP.progs();
  h+='<p class="small muted">Todo lo de las versiones anteriores: '+PLANS.length+' programas por fases, '+EVO.length+' rutinas EVO, '+DESAFIOS.length+' desafíos y '+CHALLENGES.length+' metas.</p><div class="chips" role="group" aria-label="Clásicos">'+PTABS.map(function(t){return '<button class="chip" aria-pressed="'+(pt===t[0])+'" data-ptab="'+t[0]+'">'+t[1]+'</button>';}).join('')+'</div>';
  if(pt==='evo')return h+secEvo();
  if(pt==='desafios')return h+secDesafios();
  var pi=planInfo();
  if(pt==='programas'){
  if(pi)h+='<section class="card accent" aria-label="Tu programa">'+planCardHTML(pi,true)+'<button class="btn sm ghost" data-act="open-program" data-id="'+pi.p.id+'" style="align-self:flex-start;color:inherit">Ver todas las fases</button></section>';
  h+='<section class="stack"><h2>Programas</h2><div class="chips" role="group" aria-label="Tipo de programa">'+GROUPS.map(function(g){return '<button class="chip" aria-pressed="'+((S.ui.group||'Todos')===g)+'" data-group="'+g+'">'+g+'</button>';}).join('')+'</div>';
  PLANS.filter(function(p){return !S.ui.group||S.ui.group==='Todos'||p.group===S.ui.group;}).forEach(function(p){
    var pr=prereqStatus(p),ok=pr.filter(function(q){return q.ok;}).length,active=pi&&pi.p.id===p.id;
    h+='<button class="exrow" data-act="open-program" data-id="'+p.id+'"><span class="grow"><span class="t">'+esc(p.name)+(active?' · <span style="color:var(--accent)">en curso</span>':'')+'</span><br><span class="small muted num">'+esc(p.level)+' · '+totalWeeks(p)+' sem · '+p.perWeek+'×/sem · '+p.phases.length+(p.phases.length===1?' fase':' fases')+(pr.length?' · requisitos '+ok+'/'+pr.length:'')+'</span></span><span aria-hidden="true">›</span></button>';
  });
  h+='</section>';return h;}
  h+='<section class="stack"><h2>Metas de habilidad</h2><p class="small muted">Cuentan tus mejores series sin goma de asistencia, de cualquier entreno. Usa «Probar ahora» para registrar un intento.</p>';
  CHALLENGES.forEach(function(c){
    var pr=chProgress(c),on=S.state.challenges.indexOf(c.id)>=0;
    h+='<article class="card"><div class="row"><div class="grow"><h3>'+esc(c.name)+'</h3><p class="small muted">'+esc(c.desc)+'</p></div><span class="badge num">'+pr.done+'<small>/'+pr.steps.length+'</small></span></div>';
    h+='<div class="stack" style="gap:8px">'+pr.steps.map(function(st,i){var cls=st.ok?'ok':(i===pr.cur?'cur':'');return '<div class="step '+cls+'"><span class="dot">'+(st.ok?'✓':(i+1))+'</span><div class="grow small"><div>'+esc(chStepLabel(st))+'</div>'+(i===pr.cur?'<div class="muted num">Tu mejor marca: '+st.best+(exMeasure(st.slug)==='seconds'?' s':'')+'</div>':'')+'</div></div>';}).join('')+'</div>';
    h+='<div class="row wrap">'+(pr.cur>=0?'<button class="btn sm primary" data-act="test" data-slug="'+esc(pr.steps[pr.cur].slug)+'">Probar ahora</button><button class="btn sm" data-ex="'+esc(pr.steps[pr.cur].slug)+'">Ver ejercicio</button>':'<span class="small" style="color:var(--ok);font-weight:700">Reto superado</span>')+'<button class="btn sm '+(on?'soft':'ghost')+'" data-act="toggle-ch" data-id="'+c.id+'" aria-pressed="'+on+'">'+(on?'En Hoy ✓':'Mostrar en Hoy')+'</button></div></article>';
  });
  h+='</section>';
  return h;
}
function startTest(slug){
  if(S.open){toast('Termina o descarta primero el entreno en curso.');openSession();return;}
  var it=newItem(slug);it.sets=1;it.rest=0;it.b='max';
  S.open={id:uid(''),templateId:null,test:true,name:'Prueba · '+exName(slug),startedAt:Date.now(),items:[it],sets:[],restEndAt:0,restTotal:0};
  it.target=[bestSingle(slug)||rangeOf(it).min];it.prest=0;
  saveOpen();S.ui.activeIx=0;S.ui.draft=null;openSession();
}
function showSummary(res,w,ix0){
  KPV.ui.ultimo={w:w,res:res};
  var h='<div class="sh"><h3 class="grow">Entreno guardado</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb">';
  h+='<p class="muted small num">'+esc(w.name)+' · '+plural((w.sets||[]).length,'serie','series')+' · '+Math.max(1,Math.round((w.endedAt-w.startedAt)/60000))+' min</p>';
  if((w.sets||[]).length)h+=KPV.resumenCab(Object.assign({},w,{_ix0:ix0}),res);
  if(!res.length)h+='<p>Intento registrado. Lo verás en tus metas y en la ficha del ejercicio.</p>';
  res.forEach(function(r){
    var icon=r.kind==='pr'?'🏆':r.kind==='test'?'⏱':r.kind==='up'?'↑':r.kind==='down'?'↓':r.kind==='master'?'★':'=';
    if(r.des){h+='<div class="card accent"><p><b>'+esc(r.txt)+'</b></p></div>';return;}
    h+='<div class="card flat'+(r.kind==='pr'?' oro':'')+'"><div class="row"><span class="badge" aria-hidden="true">'+icon+'</span><b class="grow">'+esc(exName(r.slug))+'</b></div><p class="small">'+esc(r.txt)+'</p>';
    if(r.kind==='master'&&!r.evo){
      var nx=nextHarder(r.slug,2),tid=w.templateId;
      h+='<div class="stack" style="gap:8px">'+nx.map(function(x){return '<button class="btn sm soft" data-act="swap" data-from="'+esc(r.slug)+'" data-to="'+esc(x.slug)+'" data-tpl="'+esc(tid||'')+'">Pasar a '+esc(x.name)+' ('+fmtD(x.difficulty)+')</button>';}).join('')+(exMeasure(r.slug)==='reps'?'<button class="btn sm" data-act="add-load" data-slug="'+esc(r.slug)+'">Seguir con +2,5 kg de lastre</button>':'')+'</div>';
    }
    h+='</div>';
  });
  h+='<div class="row wrap"><button class="btn grow" data-kv="comparte">Compartir</button><button class="btn primary grow" data-close="1">Hecho</button></div></div>';
  modal(h,{label:'Resumen del entreno'});KPV.celebra(res);
}

/* ====== Sonido, vibración, pantalla ====== */
function unlockAudio(){unlockSpeech();try{if(!audioCtx){var C=window.AudioContext||window.webkitAudioContext;if(C)audioCtx=new C();}if(audioCtx&&audioCtx.state==='suspended')audioCtx.resume();}catch(e){}}
function tone(f,d,v){try{unlockAudio();if(!audioCtx)return;var o=audioCtx.createOscillator(),g=audioCtx.createGain();o.frequency.value=f;g.gain.value=v||0.14;o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+(d||0.12));}catch(e){}}
function vib(p){var n=nplug('Nativo');if(n){nsafe(n.vibra({patron:[].concat(p)}));return;}try{if(navigator.vibrate)navigator.vibrate(p);}catch(e){}}
/* Campana de boxeo: parciales inarmónicos que se apagan solos */
function campana(cuando,v){
  if(!audioCtx)return;var t=audioCtx.currentTime+(cuando||0),g=audioCtx.createGain();g.gain.value=v||.22;g.connect(audioCtx.destination);
  [[740,1,1.5],[1184,.62,1.1],[1776,.42,.8],[2368,.26,.55],[3330,.16,.35]].forEach(function(p){var o=audioCtx.createOscillator(),e=audioCtx.createGain();o.frequency.value=p[0];o.type='sine';e.gain.setValueAtTime(p[1]*.5,t);e.gain.exponentialRampToValueAtTime(.0008,t+p[2]);o.connect(e);e.connect(g);o.start(t);o.stop(t+p[2]+.05);});
}
function fanfarria(){try{unlockAudio();campana(0);campana(.22);campana(.44,.3);}catch(e){}}
function beep(){
  try{
    if(audioCtx)campana(0,.26);
  }catch(e){}
  vib([200,100,200]);
}

/* ====== Voz guía y app nativa ======
   En la web usa la voz del navegador; en la APK, el motor de voz de Android, que baja la música mientras habla. */
var NATIVE=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform()),NPL={};
function nplug(n){if(!NATIVE)return null;try{return NPL[n]||(NPL[n]=window.Capacitor.registerPlugin(n));}catch(e){return null;}}
function nsafe(pr){try{if(pr&&pr.catch)pr.catch(function(){});}catch(e){}}
var voiceES=null,speechReady=false,hablando=null;
function pickVoice(){try{var vs=speechSynthesis.getVoices()||[];voiceES=vs.find(function(v){return /^es[-_]ES/i.test(v.lang);})||vs.find(function(v){return /^es/i.test(v.lang);})||null;}catch(e){}}
/* Pedir la lista de voces para la página hasta que contesta el sistema: nunca al arrancar, y en iPhone solo cuando va a hablar */
if('speechSynthesis' in window){try{speechSynthesis.onvoiceschanged=function(){voiceES=null;};}catch(e){}if(!(window.KPWeb&&KPWeb.iOS))setTimeout(pickVoice,2500);}
function voiceOn(){return !!(S.state&&S.state.voice!==false);}
/* En iPhone la voz y el audio solo se desbloquean dentro de un toque. Cómo convive con la música lo decide js/web.js */
var WEB=!NATIVE&&window.KPWeb||null,AQUI=WEB?WEB.aqui:'este móvil';
function unlockSpeech(){
  if(WEB)WEB.sesionAudio();
  if(speechReady||NATIVE||WEB&&WEB.calla()||!('speechSynthesis' in window))return;
  try{var u=new SpeechSynthesisUtterance(' ');u.volume=0;u.lang='es-ES';speechSynthesis.speak(u);speechReady=true;}catch(e){}
}
function say(t,force){
  if(!t||(!force&&!voiceOn()))return;if(!force&&WEB&&WEB.calla())return;
  var vp=nplug('Voz');if(vp){nsafe(vp.speak({text:t,flush:true,rate:1.05}));return;}
  if(!('speechSynthesis' in window))return;
  try{var ss=window.speechSynthesis,u=new SpeechSynthesisUtterance(t);u.lang='es-ES';if(!voiceES)pickVoice();if(voiceES)u.voice=voiceES;u.rate=1.05;
    if(ss.paused)ss.resume();
    /* Solo se corta una frase de verdad. La primera no: en iPhone, Safari se queda esperando a que el sistema cargue la voz, y cancelarla la perdería */
    var corta=hablando&&(ss.speaking||ss.pending);hablando=u;u.onend=u.onerror=function(){if(hablando===u)hablando=null;};if(force)speechReady=true;
    if(corta){ss.cancel();setTimeout(function(){ss.speak(u);},60);}else ss.speak(u);}catch(e){}
}
function hush(){var vp=nplug('Voz');if(vp)nsafe(vp.stop());try{if('speechSynthesis' in window&&hablando&&(speechSynthesis.speaking||speechSynthesis.pending)){hablando=null;speechSynthesis.cancel();}}catch(e){}}
/* En Android el descanso también vive fuera de la app: cuenta atrás en la notificación y aviso exacto al terminar */
var ultAviso='';
function avisoNativo(){
  var n=nplug('Nativo');if(!n&&!WEB)return;var o=S.open,f=o&&o.restEndAt>Date.now()?o.restEndAt:0,k=f?[f,S.ui.activeIx,o.sets.length,voiceOn()].join('|'):'';if(k===ultAviso)return;ultAviso=k;
  if(!f){if(n)nsafe(n.cancelaDescanso());else WEB.descanso(null);return;}
  var it=o.items[S.ui.activeIx]||{},d=setsDone(S.ui.activeIx).length,sec=exMeasure(it.slug)==='seconds',tg=(it.target&&it.target.length)?it.target[Math.min(d,it.target.length-1)]:(it.seconds||it.repsMax||8);
  if(!n){WEB.descanso({fin:f,texto:'Después: '+spoken(it.slug)+(it.b&&it.b!=='max'?'':', serie '+(d+1)+' de '+it.sets)});return;}
  nsafe(n.descanso({fin:f,total:(o.restTotal||60)*1000,texto:'Después: '+spoken(it.slug),finTitulo:'¡Vamos! '+spoken(it.slug),finTexto:it.b&&it.b!=='max'&&it.k?it.k.o:'Serie '+(d+1)+' de '+it.sets+' · '+(sec?tg+' segundos':plural(tg,'repetición','repeticiones')),voz:voiceOn()?'¡Vamos! '+(FO.activo()?FO.dice(S.ui.activeIx):sayTarget(S.ui.activeIx)):''}));
}
/* Al volver a la app: si has alargado el descanso desde la notificación, se recoge aquí */
function recogeDescanso(){
  var n=nplug('Nativo');if(!n||!S.open)return;
  n.descansoActual().then(function(r){var o=S.open;if(!o||!r||!r.movido||!(r.fin>Date.now()))return;o.restEndAt=r.fin;o.restTotal=Math.round(r.total/1000)||o.restTotal;o._r10=false;ultAviso='';saveOpen();if(S.ui.session)renderSession();}).catch(function(){});
}
/* La primera vez que entrenas en Android 13 o más hay que pedir permiso para avisar */
function pideAvisos(){
  var n=nplug('Nativo');if(!n||S.state.aj.avisos)return;
  n.estadoAvisos().then(function(r){if(r&&r.ok){return;}S.state.aj.avisos=1;saveState();ask('¿Te aviso al acabar el descanso?','Así puedes cambiar de canción o bloquear el móvil sin estar pendiente del reloj.','Sí, avísame',false).then(function(ok){if(ok)nsafe(n.pideAvisos());});}).catch(function(){});
}
/* Lo que toca según el plan del entrenador */
function tituloHoy(){try{var p=M3.planActivo();if(!p)return '';var t=M3.toca(p);if(t.hoy)return M3.deHoy().titulo;var s=M3.sesion(p,t.letra,p.sem,{pos:t.pos}).titulo;return t.en===1?'Mañana: '+s:t.en==null?s:'El '+M3.DS[(new Date().getDay()+t.en)%7]+': '+s;}catch(e){return '';}}
/* Datos para el widget de la pantalla de inicio */
function widget(){
  var n=nplug('Nativo');if(!n||!S.state)return;clearTimeout(widget.t);widget.t=setTimeout(function(){
    var ws=startOfWeek(Date.now()),dias=[0,0,0,0,0,0,0],set={};S.workouts.forEach(function(w){if(!w.level)set[dateKey(w.startedAt)]=1;});
    for(var i=0;i<7;i++)if(set[dateKey(ws+i*864e5+3600e3*3)])dias[i]=1;
    var r=0,d=new Date();d.setHours(12,0,0,0);if(!set[dateKey(d.getTime())])d.setDate(d.getDate()-1);while(set[dateKey(d.getTime())]){r++;d.setDate(d.getDate()-1);}
    var c=todayCandidates()[0],x=window.KPCoach.indice(K);
    P3.recordatorios();
    nsafe(n.widget({lunes:ws,dias:dias.join(''),racha:r,indice:x.total,rango:x.total?x.rango:'',titulo:S.open?S.open.name:tituloHoy()||(c?c.title:(window.KPCoach.diario(K)||{}).titulo||'Elige tu entreno')}));
  },1200);
}
/* Nombre para decir en voz alta: sin el inglés entre paréntesis y con «o» en vez de la barra */
function spoken(slug){return KPEvo.NOM[slug]||exName(slug).replace(/\s*\([^)]*\)/g,'').replace(/\s*\/\s*/g,' o ').trim();}
/* Lo que toca ahora: ejercicio, serie y objetivo */
function sayTarget(ix){
  var o=S.open;if(!o||!o.items[ix])return '';var it=o.items[ix],done=setsDone(ix).length,sec=exMeasure(it.slug)==='seconds';
  var tg=(it.target&&it.target.length)?it.target[Math.min(done,it.target.length-1)]:(sec?(it.seconds||30):(it.repsMax||it.repsMin||8));
  return spoken(it.slug)+'. Serie '+(done+1)+' de '+it.sets+'. '+(sec?tg+' segundos':tg+(tg===1?' repetición':' repeticiones'))+'.';
}
function takeWake(){var vp=nplug('Voz');if(vp)nsafe(vp.keepAwake({on:true}));try{if(navigator.wakeLock&&navigator.wakeLock.request){navigator.wakeLock.request('screen').then(function(l){wakeLock=l;},function(){});}}catch(e){}}
function dropWake(){var vp=nplug('Voz');if(vp)nsafe(vp.keepAwake({on:false}));try{if(wakeLock){wakeLock.release();wakeLock=null;}}catch(e){}}
function toast(msg){var h=$('toast-host');h.innerHTML='<div class="toast" role="status">'+esc(msg)+'</div>';clearTimeout(toast.t);toast.t=setTimeout(function(){h.innerHTML='';},2600);}

/* ====== Ventanas (sin alert/confirm) ====== */
function modal(html,opts){
  opts=opts||{};
  if(opts.lado&&PT.acopla(opts.lado,html,opts.id))return;
  var host=$('modal'),sobre=!host.innerHTML&&document.querySelector('.es3');host.onclick=null;host.oninput=null; /* abierta desde una pantalla 3D: va por encima de ella */
  host.innerHTML='<div class="scrim'+(sobre?' sobre':'')+(opts.center?' mid':'')+(opts.lado&&PT.lateral(opts.lado)?' lateral':'')+(opts.cl?' '+opts.cl:'')+'" data-scrim="1"><div class="sheet'+(opts.center?' center':'')+'" role="dialog" aria-modal="true" aria-label="'+esc(opts.label||'Ventana')+'">'+html+'</div></div>';
  var first=host.querySelector('[data-autofocus]');if(first)try{first.focus();}catch(e){}
  if(window.KPVistas)window.KPVistas.vivo(host);
}
function closeModal(){$('modal').innerHTML='';}
/* Cerrar «como si» se pulsara Cancelar: contesta que no a las preguntas y suelta los buscadores */
function cierraVentana(){var m=$('modal'),b=m.querySelector('[data-ask="0"]');if(b){b.click();return;}m.onclick=null;m.oninput=null;closeModal();}
function salEditor(){
  var ed=S.ui.editor;if(!ed)return;syncEditorFields();
  if(JSON.stringify(ed.t)===ed.orig){S.ui.editor=null;renderEditor();return;}
  ask('¿Salir sin guardar?','Los cambios de esta sesión se perderán.','Salir',true).then(function(ok){if(ok){S.ui.editor=null;renderEditor();}});
}
/* Un paso atrás. Devuelve false cuando ya no queda nada que cerrar */
function atras(solo){
  if(document.querySelector('#modal>.sobre')){cierraVentana();return true;}
  var e3=document.querySelectorAll('.es3');if(e3.length){e3[e3.length-1]._cierra();return true;} /* estudio 3D, serie, reto y novedades: van por encima de todo */
  if(P3.atras())return true;var lg=!$('modal').innerHTML&&document.querySelector('.login [data-act]');if(lg){lg.click();return true;}
  if($('modal').innerHTML){cierraVentana();return true;}
  if(window.KPCamara&&window.KPCamara.abierta()){window.KPCamara.cierra();return true;}
  if(S.ui.editor){salEditor();return true;}
  if(S.ui.espejo){PT.cierraEspejo();return true;}
  if(S.ui.session){closeSession();return true;}
  if(!solo&&location.hash&&location.hash!=='#hoy'){location.hash='#hoy';return true;}
  return false;
}
/* En la web, el gesto o el botón de atrás del móvil cierra lo que haya abierto en vez de sacarte de la app:
   cada ventana, y cada paso de la entrevista, tiene su entrada en el historial del navegador */
function capas(){
  var n=0,I=P3._i(),m=$('modal').innerHTML;if(m)n++;if(m&&I&&document.querySelector('.pleno .en-top'))n+=I.i;
  if(window.KPCamara&&window.KPCamara.abierta())n++;if(S.ui.editor)n++;if(S.ui.espejo)n++;if(S.ui.session)n++;if(document.querySelector('.login'))n++;return n+document.querySelectorAll('.es3').length;
}
function historial(){
  var tm=0,vuelta=false,prof=0;
  function hay(){return history.state&&history.state.kp||0;}
  function mira(){
    clearTimeout(tm);if(vuelta)return;var n=capas(),k=hay();
    try{while(k<n)history.pushState({kp:++k},'');if(k>n){vuelta=true;setTimeout(function(){vuelta=false;},700);history.go(n-k);}}catch(e){vuelta=false;}
    prof=n;
  }
  function luego(){clearTimeout(tm);tm=setTimeout(mira,40);}
  window.addEventListener('popstate',function(){
    if(vuelta){vuelta=false;luego();return;}
    for(var i=Math.min(8,prof-hay());i>0;i--)atras(true);prof=Math.min(prof,capas());luego();
  });
  var o=new MutationObserver(luego);['modal','overlay','main'].forEach(function(id){o.observe($(id),{childList:true,attributes:true,attributeFilter:['hidden']});});o.observe(document.body,{childList:true});luego();
}
function ask(title,msg,okLabel,danger){
  return new Promise(function(res){
    modal('<div class="sb"><h3>'+esc(title)+'</h3><p class="muted">'+esc(msg)+'</p><div class="row"><button class="btn grow" data-ask="0">Cancelar</button><button class="btn grow '+(danger?'danger':'primary')+'" data-ask="1" data-autofocus>'+esc(okLabel)+'</button></div></div>',{center:true,label:title});
    $('modal').onclick=function(e){var b=e.target.closest('[data-ask]');if(b){$('modal').onclick=null;closeModal();res(b.getAttribute('data-ask')==='1');}else if(e.target.getAttribute&&e.target.getAttribute('data-scrim')){$('modal').onclick=null;closeModal();res(false);}};
  });
}

/* ====== Vista: Hoy ====== */
function plural(n,a,b){return n+' '+(n===1?a:b);}
function todayCandidates(){
  var out=[],today=dateKey(Date.now()),pi=planInfo();
  if(pi&&pi.next&&!(pi.ready&&pi.last))out.push({kind:'Programa',label:pi.p.name+' · fase '+(pi.up.phase+1)+' · semana '+pi.week+' de '+pi.ph.weeks,title:pi.next.name,items:pi.next.items,act:'start',id:pi.next.id,pi:pi});
  DESAFIOS.forEach(function(d){var st=S.state.des[d.id];if(!st||st.done.length>=21)return;var dn=st.doneAt||{},doneToday=Object.keys(dn).some(function(k){return dateKey(dn[k])===today;});if(doneToday)return;var day=st.done.length+1,dd=desDay(d,day);out.push({kind:'Desafío',label:d.name+' · día '+day+' de 21',title:dd.rest?'Movilidad (descanso activo)':'Día '+day,items:desItems(dd),act:'des-start',id:d.id});});
  EVO.filter(function(e){return S.state.evo[e.id];}).sort(function(a,b){return (S.state.evo[b.id].last||0)-(S.state.evo[a.id].last||0);}).forEach(function(e){var st=S.state.evo[e.id];out.push({kind:'EVO',label:plural(st.n||0,'sesión','sesiones')+' hechas',title:'EVO · '+e.name,items:evoItems(e,st),act:'evo-start',id:e.id});});
  if(!out.length&&S.state.templates.length&&!S.state.onboarded&&!S.workouts.length){var t=S.state.templates[0];out.push({kind:'Sesión',label:'Una de tus sesiones',title:t.name,items:t.items,act:'start',id:t.id});}
  return out;
}
function weekStrip(){
  var ws=startOfWeek(Date.now()),days={},today=dateKey(Date.now()),h='',n=0;
  S.workouts.forEach(function(w){if(!w.level)days[dateKey(w.startedAt)]=(days[dateKey(w.startedAt)]||0)+1;});
  var L=['L','M','X','J','V','S','D'];
  for(var i=0;i<7;i++){var k=dateKey(ws+i*864e5+3600e3),on=!!days[k],isT=k===today;if(on)n++;
    h+='<div style="display:flex;flex-direction:column;align-items:center;gap:4px"><span class="small muted">'+L[i]+'</span><span role="img" aria-label="'+['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'][i]+(on?', entrenado':isT?', hoy':', sin entreno')+'" style="width:34px;height:34px;border-radius:3px;display:grid;place-items:center;font-weight:700;'+(on?'background:var(--accent);color:var(--on-accent)':'background:var(--surface-2)')+(isT?';outline:2px solid var(--accent);outline-offset:2px':'')+'">'+(on?'✓':'')+'</span></div>';}
  var streak=0,d=new Date();d.setHours(12,0,0,0);if(!days[dateKey(d.getTime())])d.setDate(d.getDate()-1);
  while(days[dateKey(d.getTime())]){streak++;d.setDate(d.getDate()-1);}
  return '<section class="card flat" aria-label="Tu semana"><div class="row wrap" style="gap:2px 12px"><b style="flex:1 0 auto">Tu semana</b><span class="small muted num">'+plural(n,'día entrenado','días entrenados')+(streak>1?' · racha de '+streak+' días':'')+'</span></div><div style="display:grid;grid-template-columns:repeat(7,1fr)">'+h+'</div></section>';
}
function heroItems(items){
  var list=items.slice(0,6).map(function(it){return '<li class="row" style="gap:8px"><span class="grow">'+esc(exName(it.slug))+'</span><span class="num small" style="white-space:nowrap">'+itemTarget(it)+'</span></li>';}).join('');
  return '<ul style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px">'+list+'</ul>'+(items.length>6?'<p class="small">y '+(items.length-6)+' más</p>':'');
}
function viewHoy(){
  var now=new Date(),h='',z=[],pon=function(c,x){z.push([c,x]);},today=dateKey(Date.now());
  var MOTTOS=['Nadie va a hacer tus series por ti.','Disciplina antes que motivación.','Una repetición más que la última vez.','La barra no se mueve sola.','Fuerte no se nace: se entrena.','Hoy cuenta. Mañana también.','Menos excusas, más dominadas.','El progreso se gana serie a serie.','Sin prisa, pero sin pausa.','Tu único rival es el de la semana pasada.'];
  var dayN=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
  pon('c','<div class="cab-a"><header class="top"><p class="sub">'+esc(now.toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'}))+'</p><h1>Hoy</h1></header><p class="quote">'+esc(MOTTOS[dayN%MOTTOS.length])+'</p></div>');
  pon('c',novedadBanner()+(WEB&&WEB.aviso()||storageBanner())+RT.tarjeta());
  var cands=todayCandidates(),done=S.workouts.filter(function(w){return dateKey(w.startedAt)===today&&!w.level;});
  if(S.open){
    var n=S.open.sets.length;
    h+='<section class="card accent" aria-label="Entreno en curso"><div class="label" style="color:inherit;opacity:.85">Entreno en curso</div><h2>'+esc(S.open.name)+'</h2><p class="small num">'+plural(n,'serie registrada','series registradas')+' · empezó a las '+new Date(S.open.startedAt).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})+'</p>'+(PT.remoto()&&PT.es('lat')?'<p class="small">Lo llevas en otro dispositivo. Aquí puedes verlo en grande mientras entrenas.</p><button class="btn primary big" data-pt="espejo">Verlo en grande aquí</button><button class="btn" data-act="resume">Seguir en esta pantalla</button>':'<button class="btn primary big" data-act="resume">Continuar entreno</button>')+'<button class="btn sm ghost" data-act="discard-open" style="align-self:flex-start;color:inherit">Descartar</button></section>';
  }else if(M3.planActivo()||M3.ent().fin){h+=P3.hoy();
  }else if(!S.state.onboarded&&!S.workouts.length){h+=P3.invita();
  }else if(done.length){
    var w=done[0],mins=w.endedAt?Math.round((w.endedAt-w.startedAt)/60000):0;
    h+='<section class="card accent" aria-label="Entreno de hoy"><div class="label" style="color:inherit;opacity:.85">Entreno de hoy</div><p class="hero-kicker">Hecho <span style="color:var(--ok)">✓</span></p><p class="small num">'+esc(w.name)+' · '+(w.act?'otro deporte':plural((w.sets||[]).length,'serie','series'))+(mins?' · '+mins+' min':'')+(done.length>1?' · y '+plural(done.length-1,'entreno más','entrenos más'):'')+'</p><p class="small">Descansa y come bien: la mejora llega en la recuperación.</p></section>';
  }else if(cands.length){
    var c=cands[0];
    h+='<section class="card accent" aria-label="Entreno de hoy"><div class="row"><div class="label grow" style="color:inherit;opacity:.85">Entreno de hoy · '+esc(c.kind)+'</div><span class="small num">~'+estMinutes({items:c.items})+' min</span></div><div><h2>'+esc(c.title)+'</h2><p class="small">'+esc(c.label)+'</p></div>';
    h+=heroItems(c.items)+recoveryWarning(c.items)+'<button class="btn primary big" data-act="'+c.act+'" data-id="'+esc(c.id)+'">Empezar entreno</button></section>';
  }
  var piR=planInfo();
  if(piR&&piR.ready)h+='<section class="card" aria-label="Fase completada"><b>'+(piR.last?'Has terminado la última fase de «'+esc(piR.p.name)+'»':'Fase '+(piR.up.phase+1)+' de «'+esc(piR.p.name)+'» completada')+'</b><p class="small muted">'+(piR.last?'Puedes repetirla o dar el programa por terminado.':'Si los ejercicios te salen con soltura, pasa a la siguiente; si no, repítela.')+'</p><div class="row wrap">'+(piR.last?'':'<button class="btn sm primary" data-act="next-phase">Pasar a la fase '+(piR.up.phase+2)+'</button>')+'<button class="btn sm" data-act="repeat-phase">Repetir fase</button>'+(piR.last?'<button class="btn sm danger" data-act="quit-plan">Terminar programa</button>':'')+'</div></section>';
  var v3=M3.planActivo(),hero=!S.open&&!done.length&&!cands.length;
  if(!v3&&!M3.ent().fin&&!S.open&&(S.state.onboarded||S.workouts.length))h+=S.state.aj.libre?P3.invitaMini():P3.invita();
  if(!S.open&&(v3?S.ui.verCoach:S.state.onboarded||S.workouts.length))h+=KPV.coachCard(v3?true:hero);
  pon(0,h);h='';
  pon(1,weekStrip()+KPV.cuerpoMini()+KPV.indiceMini());
  var onb=!S.open&&!S.state.onboarded&&!S.workouts.length;
  var rest=S.open||done.length||onb?cands:cands.slice(1);
  h+='<section class="stack"><h2>También puedes</h2><div class="stack" style="gap:8px">';
  if(v3&&!S.open&&!S.ui.verCoach)h+='<div class="exrow" style="cursor:default"><span class="grow"><span class="t">Algo distinto hoy</span><br><span class="small muted">Un entreno suelto, fuera del plan, según lo que tengas descansado</span></span><button class="btn sm soft" data-act="ver-coach">Ver</button></div>';
  var tc=testCandidate();
  if(tc)h+='<div class="exrow" style="cursor:default"><span class="grow"><span class="t">Test de máximo: '+esc(exName(tc))+'</span><br><span class="small muted">Hace más de 4 semanas sin medirlo. Una serie al máximo con buena técnica y la app recalibra tus objetivos.</span></span><button class="btn sm soft" data-act="test" data-slug="'+esc(tc)+'">Hacer test</button></div>';
  rest.forEach(function(c){h+='<div class="exrow" style="cursor:default"><span class="grow"><span class="t">'+esc(c.title)+'</span><br><span class="small muted">'+esc(c.kind)+' · '+esc(c.label)+'</span></span><button class="btn sm soft" data-act="'+c.act+'" data-id="'+esc(c.id)+'">Empezar</button></div>';});
  h+='<div class="exrow nb-ya" style="cursor:default"><span class="grow"><span class="t">Combos en 3D</span><br><span class="small muted">Encadena elementos o hazlos delante de la cámara: reconoce cada uno</span></span><button class="btn sm soft" data-cbo="">Abrir</button></div>';
  h+='<div class="exrow nb-ya" style="cursor:default"><span class="grow"><span class="t">Contar con la cámara</span><br><span class="small muted">Haz una serie y la IA cuenta, mide el recorrido y te corrige</span></span><button class="btn sm soft" data-act="cam-elige">Abrir</button></div>';
  h+='<div class="exrow nb-ya" style="cursor:default"><span class="grow"><span class="t">Retar a un amigo</span><br><span class="small muted">Le mandas un enlace con tu marca. La cámara le cuenta a él, sin instalar nada</span></span><button class="btn sm soft" data-rt="elige">Retar</button></div>';
  h+='<div class="exrow nb-ya" style="cursor:default"><span class="grow"><span class="t">Apuntar otro deporte</span><br><span class="small muted">Boxeo, fútbol, correr… cuenta para la racha y la recuperación</span></span><button class="btn sm soft" data-kv="act">Apuntar</button></div>';
  h+='<div class="exrow nb-ya" style="cursor:default"><span class="grow"><span class="t">Entreno rápido</span><br><span class="small muted">Dime tiempo, material y objetivo: series, EMOM o AMRAP</span></span><button class="btn sm soft" data-act="quick">Crear</button></div>';
  h+='<a class="exrow nb-ya" href="#sesiones" style="text-decoration:none;color:inherit"><span class="grow"><span class="t">Tus sesiones</span><br><span class="small muted">'+plural(S.state.templates.length,'sesión guardada','sesiones guardadas')+'</span></span><span aria-hidden="true">›</span></a>';
  if(!planInfo()&&!v3)h+='<a class="exrow" href="#planes" style="text-decoration:none;color:inherit"><span class="grow"><span class="t">Mapa de evolución</span><br><span class="small muted">'+M3.E.PROGS.length+' programas y el camino hasta cada uno</span></span><span aria-hidden="true">›</span></a>';
  h+='</div></section>';
  pon(1,h);if(!onb){pon(0,KPV.logrosCard(4));pon(1,KPV.avisosHTML());}
  return PT.cols(z,'c-hoy');
}
function storageBanner(){
  if(Store.mode==='cloud'&&Store.cloudOk)return '';
  if(Store.mode==='cloud'&&!Store.cloudOk)return '<div class="banner warn" role="status">No se ha podido guardar en tu cuenta ('+esc(Store.cloudMsg)+'). Tus datos se guardan solo en este navegador. Se reintentará en el siguiente cambio.</div>';
  if(S.ui.hideBanner)return '';
  if(Store.fbAvailable()&&Store.mode!=='cloud')return '<div class="banner row" role="status" style="gap:8px"><span class="grow small">Guardado solo en '+AQUI+'.</span><button class="btn sm soft" data-act="login-open">Guardar en la nube</button><button class="btn sm ghost" data-act="hide-banner" aria-label="Ocultar aviso" style="min-height:32px">✕</button></div>';
  return '<div class="banner row" role="status" style="gap:8px"><span class="grow small">Guardado solo en este '+(NATIVE?'móvil':'navegador')+'. <a href="#perfil">Haz una copia</a> de vez en cuando.</span><button class="btn sm ghost" data-act="hide-banner" aria-label="Ocultar aviso" style="min-height:32px">✕</button></div>';
}

/* ====== 1. Prueba de nivel ====== */
var LEVEL_TESTS=[
 ['dominadas-pronas-clasicas-pull-ups','Dominadas pronas','Barbilla por encima de la barra, brazos estirados abajo.'],
 ['remo-australiano-neutro','Remo australiano','Barra a la altura de la cadera, cuerpo recto.'],
 ['fondos-en-barras-paralelas-libres','Fondos en paralelas','Hombro a la altura del codo abajo.'],
 ['flexiones-estandar-neutras-en-suelo','Flexiones','Pecho casi al suelo, cuerpo recto.'],
 ['sentadillas-libres-de-peso-corporal','Sentadillas','Muslos paralelos al suelo.'],
 ['sentadilla-pistola-pistol-squat','Pistol squat (por pierna)','Sin apoyo; 0 si no te sale.'],
 ['elevacion-de-piernas-estiradas-colgado-en-barra','Elevaciones de piernas colgado','Piernas rectas hasta 90 grados.'],
 ['l-sit-en-suelo-paralelas','L-sit (segundos)','Piernas rectas y paralelas al suelo.'],
 ['hold-de-handstand-contra-la-pared-cara-a-la-pared','Pino cara a la pared (segundos)','Cuerpo recto, hombros abiertos.'],
 ['tuck-front-lever','Tuck front lever (segundos)','Opcional: si no lo haces, 0.'],
 ['tuck-planche-en-suelo-paralelas','Tuck planche (segundos)','Opcional.'],
 ['muscle-up-estricto-en-barra','Muscle-ups estrictos','Opcional.']
];
function openLevelTest(){
  var h='<div class="sh"><h3 class="grow">Prueba de nivel</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb"><p class="small">Pon tu máximo en <b>una sola serie</b> con buena técnica y sin goma. Si no lo sabes, pon una estimación honesta; si no te sale, deja 0. Con esto la app elige tus ejercicios desde el primer día.</p><p class="small muted">No hace falta hacerlo todo hoy: puedes rellenar lo que sepas y repetir la prueba cuando quieras.</p>';
  LEVEL_TESTS.forEach(function(t,i){var b=bestSingle(t[0]);h+='<div class="field"><label for="lt-'+i+'">'+esc(t[1])+'</label><div class="row" style="gap:8px"><input class="input" style="max-width:110px" id="lt-'+i+'" inputmode="numeric" placeholder="0" value="'+(b||'')+'"><span class="small muted grow">'+esc(t[2])+'</span></div></div>';});
  h+='<button class="btn primary big" data-act="lt-save">Guardar mi nivel</button></div>';
  modal(h,{label:'Prueba de nivel'});
}
function saveLevelTest(){
  var now=Date.now(),sets=[],items=[];
  LEVEL_TESTS.forEach(function(t,i){var v=parseInt(($('lt-'+i)||{}).value,10);if(!(v>0))return;if(v<=bestSingle(t[0]))return;var sec=exMeasure(t[0])==='seconds',k=items.length;items.push({slug:t[0],sets:1,rest:0});var s={ix:k,slug:t[0],n:1,load:0,at:now,feel:'x'};if(sec)s.seconds=v;else s.reps=v;sets.push(s);});
  S.state.onboarded=true;saveState();closeModal();
  if(!sets.length){render();toast('Nivel guardado');return;}
  var w={id:uid(''),templateId:null,name:'Prueba de nivel',startedAt:now,endedAt:now,date:dateKey(now),effort:null,notes:'',items:items,sets:sets,test:true,level:true};
  S.workouts.push(w);sortWorkouts();saveWorkout(w);render();toast('Nivel guardado: '+plural(sets.length,'marca','marcas'));
}
/* ====== 2. Corregir datos ====== */
function openSetEdit(wid,si){
  var w=S.workouts.filter(function(x){return x.id===wid;})[0];if(!w)return;var s=w.sets[si];if(!s)return;var sec=s.seconds!=null&&!s.reps;
  var h='<div class="sh"><h3 class="grow">Corregir serie</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb"><p class="small muted">'+esc(exName(s.slug))+' · '+esc(fmtDate(w.startedAt))+'</p>';
  h+='<div class="two"><div class="field"><label for="se-v">'+(sec?'Segundos':'Repeticiones')+'</label><input class="input" id="se-v" inputmode="numeric" value="'+(sec?s.seconds:s.reps)+'"></div><div class="field"><label for="se-l">Lastre (kg)</label><input class="input" id="se-l" inputmode="decimal" value="'+fmtN(s.load||0)+'"></div></div>';
  h+='<div class="row wrap"><button class="btn primary grow" data-act="se-save" data-id="'+esc(wid)+'" data-i="'+si+'">Guardar</button><button class="btn danger" data-act="se-del" data-id="'+esc(wid)+'" data-i="'+si+'">Borrar serie</button></div><p class="small muted">Tus récords, habilidades y metas se recalculan solos. El objetivo de la progresión no cambia: si hace falta, ajústalo en la ficha del ejercicio.</p></div>';
  modal(h,{label:'Corregir serie'});
}
function openTargetEdit(slug){
  var p=S.state.prog[slug]||{},sec=exMeasure(slug)==='seconds';
  var h='<div class="sh"><h3 class="grow">Ajustar objetivo</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb"><p class="small muted">'+esc(exName(slug))+'. La app seguirá progresando a partir de lo que pongas.</p>';
  h+='<div class="field"><label for="te-t">'+(sec?'Segundos':'Repeticiones')+' por serie, separados por comas</label><input class="input" id="te-t" value="'+esc((p.target||[]).join(', '))+'" placeholder="'+(sec?'20, 20, 20':'8, 8, 7')+'"></div>';
  h+='<div class="field"><span class="label">Fase</span><div class="chips">'+[1,2,3].map(function(f){return '<button class="chip" data-tef="'+f+'" aria-pressed="'+((p.phase||1)===f)+'">'+faseDe(slug,f)+'</button>';}).join('')+'</div></div>';
  h+='<div class="two"><div class="field"><label for="te-r">Descanso en fase 2 (s)</label><input class="input" id="te-r" inputmode="numeric" value="'+(p.rest||'')+'" placeholder="el de la sesión"></div><div class="field"><label for="te-l">Lastre (kg)</label><input class="input" id="te-l" inputmode="decimal" value="'+fmtN(p.load||0)+'"></div></div>';
  h+='<div class="row wrap"><button class="btn primary grow" data-act="te-save" data-slug="'+esc(slug)+'">Guardar</button>'+(S.state.prog[slug]?'<button class="btn danger" data-act="te-reset" data-slug="'+esc(slug)+'">Empezar de cero</button>':'')+'</div></div>';
  S.ui.tePhase=p.phase||1;modal(h,{label:'Ajustar objetivo'});
}
/* ====== 3. Revisión del catálogo ====== */
function applyRev(){
  var rv=S.state.rev||{};
  EX.forEach(function(e){if(e.d0==null){e.d0=e.difficulty;e.r0=e.reviewed;}var r=rv[e.slug];e.difficulty=r&&r.d!=null?r.d:e.d0;e.reviewed=r?!!(r.ok||r.hide)||e.r0:e.r0;e.hidden=!!(r&&r.hide);});
}
function revQueue(){var c=CATS.map(function(x){return x[0];});var sk=S.ui.revSkipped||{};return EX.filter(function(e){return !e.reviewed&&!e.hidden&&!sk[e.slug];}).sort(function(a,b){return c.indexOf(a.category)-c.indexOf(b.category)||a.difficulty-b.difficulty;});}
function openReview(){
  var q=revQueue(),tot=EX.filter(function(e){return !e.r0;}).length,done=EX.filter(function(e){return !e.r0&&(e.reviewed||e.hidden);}).length;
  var force=S.ui.revForce&&EXMAP[S.ui.revForce];
  if(!q.length&&!force){modal('<div class="sb"><h3>Catálogo revisado</h3><p class="muted">'+(S.ui.revSkipped&&Object.keys(S.ui.revSkipped).length?'Has saltado '+plural(Object.keys(S.ui.revSkipped).length,'ejercicio','ejercicios')+': volverán a salir la próxima vez.':'No quedan ejercicios sin revisar.')+'</p><button class="btn primary" data-close="1">Cerrar</button></div>',{center:true,label:'Revisión'});return;}
  var e=force||q[0],d=S.ui.revD!=null&&S.ui.revSlug===e.slug?S.ui.revD:e.difficulty;S.ui.revSlug=e.slug;S.ui.revD=d;
  var refs=EX.filter(function(x){return x.r0&&!x.hidden&&x.category===e.category&&Math.abs(x.difficulty-d)<=0.75;}).sort(function(a,b){return Math.abs(a.difficulty-d)-Math.abs(b.difficulty-d);}).slice(0,4);
  var h='<div class="sh"><h3 class="grow">Revisar catálogo</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb">';
  h+='<div class="pbar" aria-hidden="true"><i style="width:'+Math.round(done/tot*100)+'%"></i></div><p class="small muted num">'+done+' de '+tot+' revisados · '+esc(catLabel(e.category))+'</p>';
  h+='<h2 style="font-size:1.4rem">'+esc(e.name)+'</h2>';
  h+='<div class="row" style="justify-content:center;gap:16px"><button class="btn" data-act="rev-d" data-v="-0.5" aria-label="Más fácil">− 0,5</button><span class="badge num" style="font-size:2rem;padding:4px 16px">'+fmtD(d)+'<small>/10</small></span><button class="btn" data-act="rev-d" data-v="0.5" aria-label="Más difícil">+ 0,5</button></div>';
  h+='<p class="small" style="text-align:center">'+bandOf(d)+(d!==e.d0?' · antes '+fmtD(e.d0):'')+'</p>';
  if(refs.length)h+='<div><div class="label">Para comparar (tu lista)</div><div class="stack" style="gap:4px;margin-top:6px">'+refs.map(function(x){return '<div class="row small"><span class="grow">'+esc(x.name)+'</span><b class="num">'+fmtD(x.difficulty)+'</b></div>';}).join('')+'</div></div>';
  h+='<button class="btn primary big" data-act="rev-ok">'+(d!==e.d0?'Guardar nivel '+fmtD(d):'El nivel es correcto')+'</button>';
  h+=(force?'<div class="row wrap"><button class="btn danger grow" data-act="rev-hide">Ocultar este ejercicio</button></div></div>':'<div class="row wrap"><button class="btn grow" data-act="rev-skip">Saltar</button><button class="btn danger grow" data-act="rev-hide">Ocultar (no lo quiero)</button></div><p class="small muted">Ocultar lo quita de listas y sugerencias; puedes recuperarlo desde Perfil · Datos.</p></div>');
  modal(h,{label:'Revisar catálogo'});
}

/* ====== Vista: Ejercicios ====== */
function viewEjercicios(){
  var h='<div class="cab-a"><header class="top"><h1>Ejercicios</h1><p class="sub" style="text-transform:none">Tu catálogo de '+EX.length+' ejercicios</p></header>',bus='<div class="field"><label for="q">Buscar</label><input class="input" id="q" type="search" placeholder="Nombre, por ejemplo «dominada»" autocomplete="off" value="'+esc(S.ui.q)+'"></div>';
  h+=PT.es('dos')?bus+'</div><div class="stack">':'</div><div class="stack">'+bus;
  h+='<div class="chips" id="catchips" role="group" aria-label="Categoría">'+chipsCat()+'</div>';
  h+='<div class="chips" id="bandchips" role="group" aria-label="Dificultad">'+chipsBand()+'</div>';
  var nUn=EX.filter(function(e){return !e.reviewed&&!e.hidden;}).length;
  if(nUn)h+='<div class="banner row" style="gap:8px"><span class="grow small"><b>'+nUn+'</b> ejercicios sin revisar (vienen de Kinetic, su nivel lo calculó un programa). No se usan en sugerencias.</span><button class="btn sm primary" data-act="review">Revisar</button></div><button class="chip" data-act="only-unrev" aria-pressed="'+!!S.ui.onlyUnrev+'" style="align-self:flex-start">Ver solo sin revisar</button>';
  h+='<p class="small muted" id="excount" role="status"></p><div class="stack rejilla" id="exlist"></div></div>';
  return h;
}
function chipsCat(){var h='<button class="chip" aria-pressed="'+(S.ui.cat==='todas')+'" data-cat="todas">Todas</button>';CATS.forEach(function(c){h+='<button class="chip" aria-pressed="'+(S.ui.cat===c[0])+'" data-cat="'+c[0]+'">'+c[1]+'</button>';});return h;}
function chipsBand(){var h='';BANDS.forEach(function(b){h+='<button class="chip" aria-pressed="'+(S.ui.band===b[0])+'" data-band="'+b[0]+'">'+b[1]+'</button>';});return h;}
function filterEx(q,cat,band){
  var nq=norm(q.trim()),b=BANDS.filter(function(x){return x[0]===band;})[0]||BANDS[0];
  return EX.filter(function(e){
    if(e.hidden)return false;
    if(S.ui.onlyUnrev&&e.reviewed)return false;
    if(cat!=='todas'&&e.category!==cat)return false;
    if(e.difficulty<b[2]||e.difficulty>b[3])return false;
    if(nq&&e._n.indexOf(nq)===-1)return false;
    return true;
  }).sort(function(a,b){return a.difficulty-b.difficulty||a.name.localeCompare(b.name,'es');});
}
function exRows(list,attr){
  if(!list.length)return '<div class="empty">Ningún ejercicio coincide. Prueba con otra palabra o quita un filtro.</div>';
  return list.map(function(e){
    return '<button class="exrow" '+attr+'="'+esc(e.slug)+'">'+KPV.th(e.slug)+'<span class="grow"><span class="t">'+esc(e.name)+'</span><br><span class="small muted">'+esc(catLabel(e.category))+' · '+bandOf(e.difficulty)+(e.measure==='seconds'?' · isométrico':'')+(e.reviewed?'':' · sin revisar')+(KPV.camDe(e.slug)?' · <span class="cam-t">cámara</span>':'')+'</span></span><span class="badge num">'+fmtD(e.difficulty)+'<small>/10</small></span></button>';
  }).join('');
}
function refreshExList(){
  var list=filterEx(S.ui.q,S.ui.cat,S.ui.band),box=$('exlist');if(!box)return;
  box.innerHTML=exRows(list,'data-ex');KPV.vivo(box);
  $('excount').textContent=list.length+(list.length===1?' ejercicio':' ejercicios');
  var c=$('catchips'),b=$('bandchips');if(c)c.innerHTML=chipsCat();if(b)b.innerHTML=chipsBand();PT.marca();
}
var ICAM='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 7h3l2-2h6l2 2h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.4" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
function openExDetail(slug){
  slug=EXMAP[slug]&&EXMAP[slug].slug;var e=EXMAP[slug];if(!e)return;
  var best=bestsFor(slug),hist=historyFor(slug,5),h='';
  h+='<div class="sh"><h3 class="grow">'+esc(e.name)+'</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb">';
  h+=KPV.fichaCab(slug);
  h+='<div class="row"><span class="badge num">'+fmtD(e.difficulty)+'<small>/10</small></span><span class="muted">'+esc(catLabel(e.category))+' · '+bandOf(e.difficulty)+' · '+esc(equipOf(slug))+'</span></div>';
  h+='<div class="meter" aria-hidden="true">';for(var i=1;i<=10;i++)h+='<i class="'+(i<=Math.round(e.difficulty)?'on':'')+'"></i>';h+='</div>';
  if(e.como)h+='<div><div class="label">Cómo se hace</div><p>'+esc(e.como)+'</p></div>';
  h+=KPV.fichaPal(slug)+CB.deFicha(slug)+KPV.fichaMus(slug);
  var fm=e.fam>=0?FAMS[e.fam]:null;
  if(fm){
    if(fm.seg)h+='<div class="banner warn" role="note"><b>Precaución:</b> '+esc(fm.seg)+'</div>';
    h+='<div><div class="label">Claves de técnica</div><ul class="small" style="margin:6px 0 0;padding-left:20px">'+fm.tec.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul></div>';
    h+='<div><div class="label">Errores comunes</div><ul class="small" style="margin:6px 0 0;padding-left:20px">'+fm.err.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul></div>';
    if(e.descriptor)h+='<p class="small"><b>Enfoque:</b> '+esc(e.descriptor)+'</p>';
  }else if(e.descriptor)h+='<p class="small"><b>Enfoque:</b> '+esc(e.descriptor)+'</p>';
  h+='<p class="small muted">Se registra en '+(e.measure==='seconds'?'segundos (ejercicio isométrico).':'repeticiones.')+'</p>';
  if(e.tags&&e.tags.length)h+='<div class="setchips">'+e.tags.map(function(t){return '<span class="setchip">'+esc(t)+'</span>';}).join('')+'</div>';
  h+='<div><div class="label">Tus marcas</div>';
  if(best.any){h+='<p class="num"><b>'+(e.measure==='seconds'?best.seconds+' s':best.reps+' repeticiones')+'</b>'+(best.load?' · lastre máx. '+fmtN(best.load)+' kg':'')+'</p>';}
  else h+='<p class="muted">Todavía no lo has entrenado.</p>';
  h+='</div>';
  h+='<section class="se3-fi" data-sh="'+esc(slug)+'" hidden></section>';
  if(hist.length){h+='<div><div class="label">Últimas veces</div><div class="stack" style="gap:8px">'+hist.map(function(x){return '<div class="small"><b>'+esc(fmtDate(x.w.startedAt))+'</b> · <span class="num">'+x.sets.map(setText).join(', ')+'</span></div>';}).join('')+'</div></div>';}
  var pg=S.state.prog[slug];
  if(pg){h+='<div class="card flat"><div class="row"><div class="label grow">Tu progresión</div><span class="phase p'+pg.phase+'">'+faseDe(slug,pg.phase||1)+'</span></div><p class="small num">Próximo objetivo: '+(pg.target||[]).join(' · ')+(e.measure==='seconds'?' s':' rep')+(pg.phase>=2&&pg.rest?' · descanso '+pg.rest+' s':'')+(pg.load?' · lastre '+fmtN(pg.load)+' kg':'')+'</p><p class="small muted">'+pg.sessions+' '+(pg.sessions===1?'sesión':'sesiones')+' registradas</p></div>';}
  else{var Lx=exLimits(slug);h+='<p class="small muted">Rango de partida sugerido: '+Lx.start+'–'+Lx.mastery+(e.measure==='seconds'?' s':' repeticiones')+'. La app sube el objetivo sola cuando cumples.</p>';}
  h+=chartFor(slug)+KPV.fichaPred(slug)+KPV.fichaCam(slug);
  var hx=nextHarder(slug,3),ez=nextEasier(slug,3);
  if(ez.length||hx.length){h+='<div class="two"><div><div class="label">Más fácil</div><div class="stack" style="gap:6px;margin-top:6px">'+(ez.map(function(x){return '<button class="btn sm" style="justify-content:flex-start;text-align:left;height:auto;padding:6px 10px" data-ex="'+esc(x.slug)+'">'+esc(x.name)+' · '+fmtD(x.difficulty)+'</button>';}).join('')||'<span class="small muted">—</span>')+'</div></div><div><div class="label">Siguiente nivel</div><div class="stack" style="gap:6px;margin-top:6px">'+(hx.map(function(x){return '<button class="btn sm" style="justify-content:flex-start;text-align:left;height:auto;padding:6px 10px" data-ex="'+esc(x.slug)+'">'+esc(x.name)+' · '+fmtD(x.difficulty)+'</button>';}).join('')||'<span class="small muted">—</span>')+'</div></div></div>';}
  if(!e.reviewed)h+='<p class="small muted">Ejercicio añadido del catálogo de Kinetic: su nivel se calculó automáticamente y aún no lo has revisado.</p>';
  else if(e.claude&&!(S.state.rev&&S.state.rev[slug]))h+='<p class="small muted">Del catálogo de Kinetic. Nivel estimado por Claude con tu escala; si no te cuadra, cámbialo en <button class="btn ghost" style="min-height:0;padding:0;font-size:inherit" data-act="rev-one" data-slug="'+esc(slug)+'">ajustar nivel</button>.</p>';
  h+='<button class="btn sm ghost" data-act="te-open" data-slug="'+esc(slug)+'" style="align-self:flex-start">Ajustar objetivo a mano</button>';
  h+='<div class="row wrap"><button class="btn primary grow" data-addto="'+esc(slug)+'">Añadir a una sesión</button><button class="btn grow" data-act="test" data-slug="'+esc(slug)+'">Probar ahora</button></div>'+(KPV.camDe(slug)?'<button class="btn cam-b" data-act="test-cam" data-slug="'+esc(slug)+'">'+ICAM+' Hacerlo con la cámara</button>':'')+(bestSingle(slug)?'<button class="btn sm ghost" data-rt="lanza" data-slug="'+esc(slug)+'" data-n="'+bestSingle(slug)+'">Retar a un amigo con tus '+bestSingle(slug)+(e.measure==='seconds'?' s':'')+'</button>':'')+'</div>';
  modal(h,{label:e.name,lado:'ej',id:slug});
}
function chooseTemplate(slug){
  var ts=S.state.templates;
  if(!ts.length){toast('Primero crea una sesión en la pestaña Sesiones');return;}
  var h='<div class="sh"><h3 class="grow">Añadir a…</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb">'+ts.map(function(t){return '<button class="exrow" data-addtpl="'+esc(t.id)+'" data-slug="'+esc(slug)+'"><span class="grow t">'+esc(t.name)+'</span><span class="small muted">'+plural(t.items.length,'ejercicio','ejercicios')+'</span></button>';}).join('')+'</div>';
  modal(h,{label:'Elegir sesión'});
}
function newItem(slug){
  var sec=exMeasure(slug)==='seconds';
  var L=exLimits(slug);
  return sec?{slug:slug,sets:3,seconds:L.start,rest:60}:{slug:slug,sets:3,repsMin:L.start,repsMax:Math.max(L.start+4,Math.min(L.mastery,L.start*2)),rest:90};
}

/* ====== Vista: Sesiones (lista y editor) ====== */
function viewSesiones(){
  var h='<div class="cab-a"><header class="top"><h1>Sesiones</h1><p class="sub" style="text-transform:none">Arma tus propias rutinas con tu catálogo</p></header>';
  h+='<div class="row wrap"><button class="btn primary grow" data-act="new-template">Nueva sesión</button><button class="btn grow" data-act="quick">Entreno rápido</button><button class="btn grow" data-act="quick" data-fmt="emom">EMOM / AMRAP</button></div></div><div class="stack rejilla">';
  if(!S.state.templates.length)h+='<div class="card empty">Todavía no hay sesiones.</div>';
  S.state.templates.forEach(function(t){
    h+='<article class="card"><div><h3>'+esc(t.name)+'</h3><p class="muted small num">'+plural(t.items.length,'ejercicio','ejercicios')+' · '+plural(totalSets(t),'serie','series')+' · ~'+estMinutes(t)+' min</p>'+(t.notes?'<p class="small" style="margin-top:4px">'+esc(t.notes)+'</p>':'')+'</div>';
    h+='<ol class="small muted" style="margin:0;padding-left:20px">'+t.items.map(function(it){return '<li>'+esc(exName(it.slug))+' <span class="num">('+itemTarget(it)+')</span></li>';}).join('')+'</ol>';
    h+='<div class="row wrap"><button class="btn sm primary" data-act="start" data-id="'+esc(t.id)+'">Empezar</button><button class="btn sm" data-act="edit-template" data-id="'+esc(t.id)+'">Editar</button><button class="btn sm" data-act="dup-template" data-id="'+esc(t.id)+'">Duplicar</button><button class="btn sm danger" data-act="del-template" data-id="'+esc(t.id)+'">Eliminar</button></div></article>';
  });
  h+='</div>';
  return h;
}
function openEditor(t){
  S.ui.editor=t?{isNew:false,t:clone(t)}:{isNew:true,t:{id:uid('t-'),name:'',notes:'',items:[]}};S.ui.editor.t.notes=S.ui.editor.t.notes||'';S.ui.editor.orig=JSON.stringify(S.ui.editor.t);
  renderEditor();
}
function renderEditor(){
  var ed=S.ui.editor,ov=$('overlay');
  if(!ed){if(!S.ui.session)ov.hidden=true;return;}
  var t=ed.t,h='<div class="bar"><button class="btn sm ghost" data-ed="cancel">Cancelar</button><h3 class="grow" style="text-align:center">'+(ed.isNew?'Nueva sesión':'Editar sesión')+'</h3><button class="btn sm primary" data-ed="save">Guardar</button></div><div class="body">';
  h+='<div class="field"><label for="ed-name">Nombre</label><input class="input" id="ed-name" value="'+esc(t.name)+'" placeholder="Por ejemplo: Empuje B" maxlength="60"></div>';
  h+='<div class="field"><label for="ed-notes">Notas (opcional)</label><input class="input" id="ed-notes" value="'+esc(t.notes||'')+'" maxlength="140"></div>';
  h+='<h3>Ejercicios</h3>';
  if(!t.items.length)h+='<div class="card empty">Añade al menos un ejercicio.</div>';
  t.items.forEach(function(it,i){
    var sec=exMeasure(it.slug)==='seconds';
    h+='<div class="card"><div class="row"><div class="grow"><b>'+esc(exName(it.slug))+'</b></div><button class="btn sm ghost" data-ed="up" data-i="'+i+'" aria-label="Subir"'+(i===0?' disabled':'')+'>↑</button><button class="btn sm ghost" data-ed="down" data-i="'+i+'" aria-label="Bajar"'+(i===t.items.length-1?' disabled':'')+'>↓</button><button class="btn sm danger" data-ed="rm" data-i="'+i+'" aria-label="Quitar">Quitar</button></div>';
    h+='<div class="two">'+edStep(i,'sets','Series',it.sets,1,1)+edStep(i,'rest','Descanso (s)',it.rest,15,0)+'</div>';
    if(sec)h+='<div class="two">'+edStep(i,'seconds','Segundos',it.seconds||30,5,1)+'<div></div></div>';
    else h+='<div class="two">'+edStep(i,'repsMin','Repeticiones mín.',it.repsMin||it.repsMax||8,1,1)+edStep(i,'repsMax','Repeticiones máx.',it.repsMax||it.repsMin||12,1,1)+'</div>';
    h+='</div>';
    if(i<t.items.length-1){var un=it.ss&&t.items[i+1].ss===it.ss;h+='<button class="btn sm '+(un?'soft':'ghost')+' une" data-ed="ss" data-i="'+i+'" aria-pressed="'+!!un+'">'+(un?'⛓ Superserie · tocar para separar':'+ Unir en superserie con el siguiente')+'</button>';}
  });
  h+='<button class="btn" data-ed="add">Añadir ejercicio</button><p class="small muted" id="ed-msg" role="alert"></p></div>';
  ov.hidden=false;ov.className='overlay';ov.innerHTML=h;
}
function edStep(i,f,label,val,step,min){
  return '<div class="field"><span class="label">'+label+'</span><div class="stepper"><button data-ed="step" data-i="'+i+'" data-f="'+f+'" data-d="-'+step+'" data-min="'+min+'" aria-label="Menos '+label+'">−</button><input inputmode="numeric" id="edi-'+i+'-'+f+'" data-ei="'+i+'" data-ef="'+f+'" value="'+val+'" aria-label="'+label+'"><button data-ed="step" data-i="'+i+'" data-f="'+f+'" data-d="'+step+'" data-min="'+min+'" aria-label="Más '+label+'">+</button></div></div>';
}
function syncEditorFields(){
  var ed=S.ui.editor;if(!ed)return;
  var n=$('ed-name'),o=$('ed-notes');
  if(n)ed.t.name=n.value;if(o)ed.t.notes=o.value;
}
function openPicker(onPick){
  var pk={q:'',cat:'todas'};
  function body(){
    var list=filterEx(pk.q,pk.cat,'todos').slice(0,80);
    return exRows(list,'data-pick')+(filterEx(pk.q,pk.cat,'todos').length>80?'<p class="small muted">Hay más resultados: escribe para acotar.</p>':'');
  }
  var h='<div class="sh"><h3 class="grow">Elegir ejercicio</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb"><input class="input" id="pk-q" type="search" placeholder="Buscar ejercicio" aria-label="Buscar ejercicio" autocomplete="off" data-autofocus><div class="chips" id="pk-cats" role="group" aria-label="Categoría"></div><div class="stack" id="pk-list"></div></div>';
  modal(h,{label:'Elegir ejercicio'});
  function paintCats(){var c='<button class="chip" aria-pressed="'+(pk.cat==='todas')+'" data-pkcat="todas">Todas</button>';CATS.forEach(function(x){c+='<button class="chip" aria-pressed="'+(pk.cat===x[0])+'" data-pkcat="'+x[0]+'">'+x[1]+'</button>';});$('pk-cats').innerHTML=c;}
  function lista(){$('pk-list').innerHTML=body();KPV.vivo($('pk-list'));}
  paintCats();lista();
  var m=$('modal');
  m.oninput=function(e){if(e.target.id==='pk-q'){pk.q=e.target.value;lista();}};
  m.onclick=function(e){
    var t=e.target;
    if(t.getAttribute('data-scrim')||t.closest('[data-close]')){m.onclick=null;m.oninput=null;closeModal();return;}
    var c=t.closest('[data-pkcat]');if(c){pk.cat=c.getAttribute('data-pkcat');paintCats();lista();return;}
    var p=t.closest('[data-pick]');if(p){m.onclick=null;m.oninput=null;closeModal();onPick(p.getAttribute('data-pick'));}
  };
}

/* ====== Vista: Perfil ====== */
/* ====== Recuperación por grupo muscular ====== */
var GROUPS_M=['Empuje','Tirón','Piernas','Core'];
function groupsOf(slug){
  var e=EXMAP[slug];if(!e)return [];var c=e.category,s=slug;
  if(c==='empuje'||c==='hombros')return ['Empuje'];
  if(c==='tiron'||c==='freestyle')return ['Tirón'];
  if(c==='piernas')return ['Piernas'];
  if(c==='core')return /bandera/.test(s)?['Core','Tirón']:['Core'];
  if(c==='estaticos'){if(/lever|suspension|colgado|cross|maltese/.test(s))return ['Tirón','Core'];if(/planche|support|crow|frog/.test(s))return ['Empuje','Core'];return ['Core'];}
  if(c==='kettlebell'){if(/thruster/.test(s))return ['Piernas','Empuje'];if(/press/.test(s))return ['Empuje'];if(/remo|curl/.test(s))return ['Tirón'];if(/turkish/.test(s))return ['Core'];return ['Piernas'];}
  return [];
}
function recovery(){ /* media de los músculos de cada grupo, con el mismo cálculo que el mapa muscular */
  var r=window.KPCuerpo.recupera(S.workouts),G=window.KPCuerpo.GRUPO,out={};
  GROUPS_M.forEach(function(g){var l=G[g].map(function(m){return r[m].pct;});out[g]={pct:l.reduce(function(a,x){return a+x;},0)/l.length};});
  return out;
}
function recoveryWarning(items){
  var rec=recovery(),gs={};items.forEach(function(it){groupsOf(it.slug).forEach(function(g){gs[g]=1;});});
  var low=Object.keys(gs).filter(function(g){return rec[g]&&rec[g].pct<0.6;});
  if(!low.length)return '';
  return '<p class="small" role="note"><b>Ojo:</b> '+esc(low.map(function(g){return g+' ('+Math.round(rec[g].pct*100)+'% recuperado)';}).join(', '))+'. Puedes entrenar, pero quizá rindas menos; otra opción es elegir algo de otro grupo.</p>';
}
/* ====== Tests de máximo ====== */
function lastTestFor(slug){for(var i=0;i<S.workouts.length;i++){var w=S.workouts[i];if(w.test&&(w.sets||[]).some(function(s){return s.slug===slug;}))return w.startedAt;}return 0;}
function testCandidate(){
  var ks=Object.keys(S.state.prog).filter(function(k){var p=S.state.prog[k];return EXMAP[k]&&(p.sessions||0)>=4&&Date.now()-lastTestFor(k)>28*864e5&&Date.now()-(p.last||0)<14*864e5;});
  ks.sort(function(a,b){return (S.state.prog[b].sessions||0)-(S.state.prog[a].sessions||0);});
  return ks[0]||null;
}
function applyTest(slug,v){
  var p=S.state.prog[slug],sec=exMeasure(slug)==='seconds',base=sec?Math.floor(v*0.7/5)*5:Math.floor(v*0.7),u=sec?' s':'';
  var r={slug:slug,kind:'test',txt:'Test de máximo: '+v+(sec?' s':' repeticiones')+'.'};
  if(p&&p.target&&p.target.length&&(p.phase||1)===1){
    var old=p.target.slice();p.target=p.target.map(function(x){return Math.max(x,base);});
    Object.keys(p.ctx||{}).forEach(function(k){var c=p.ctx[k],mx=parseInt(k.split('-')[1],10)||base;if((c.phase||1)===1&&c.target)c.target=c.target.map(function(x){return Math.max(x,Math.min(mx,base));});});
    if(p.target.join()!==old.join())r.txt+=' Tu objetivo sube a '+p.target.join(' · ')+u+' (70 % de tu máximo, sin pasar del rango de la sesión).';
    else r.txt+=' Tu objetivo actual ya está a buen nivel.';
  }
  if(p){p.testMax=v;p.lastTest=Date.now();}
  return r;
}
/* ====== Récords ====== */
function prBefore(){var m={};S.workouts.forEach(function(w){(w.sets||[]).forEach(function(s){if((s.load||0)<0||s.parc)return;var v=s.seconds||s.reps||0;if(v>(m[s.slug]||0))m[s.slug]=v;});});return m;}
function recordsList(){
  var m={};
  S.workouts.forEach(function(w){(w.sets||[]).forEach(function(s){
    var r=m[s.slug]||(m[s.slug]={slug:s.slug,best:0,bestT:0,load:0,loadReps:0,loadT:0,n:0});r.n++;
    var v=s.seconds||s.reps||0;
    if((s.load||0)>=0&&!s.parc&&v>r.best){r.best=v;r.bestT=w.startedAt;}
    if((s.load||0)>r.load){r.load=s.load;r.loadReps=v;r.loadT=w.startedAt;}
  });});
  return Object.keys(m).map(function(k){return m[k];}).sort(function(a,b){return Math.max(b.bestT,b.loadT)-Math.max(a.bestT,a.loadT);});
}
/* ====== Mapa de habilidades ====== */
var SKILLS=[
 ['Tirón',[['dominadas-negativas-bajada-controlada',5,'5 negativas'],['dominadas-pronas-clasicas-pull-ups',1,'Primera dominada'],['dominadas-pronas-clasicas-pull-ups',10,'10 dominadas'],['dominadas-al-pecho-chest-to-bar',5,'5 al pecho'],['muscle-up-con-kipping-en-barra',1,'Primer muscle-up'],['muscle-up-estricto-en-barra',1,'Muscle-up estricto'],['dominadas-arqueras-archer-pull-ups',5,'5 arqueras'],['dominada-a-una-mano-limpia-one-arm-pull-up-oap',1,'Dominada a una mano']]],
 ['Empuje',[['flexiones-estandar-neutras-en-suelo',10,'10 flexiones'],['fondos-en-barras-paralelas-libres',1,'Primer fondo'],['flexiones-estandar-neutras-en-suelo',30,'30 flexiones'],['fondos-en-barras-paralelas-libres',15,'15 fondos'],['flexiones-arqueadas-archer-push-ups',5,'5 arqueras'],['flexiones-de-pino-asistidas-en-pared-wall-hspu',5,'5 HSPU en pared'],['flexiones-a-una-mano',1,'Flexión a una mano'],['flexiones-de-pino-libre-handstand-push-up-hspu',1,'HSPU libre']]],
 ['Piernas',[['sentadillas-libres-de-peso-corporal',30,'30 sentadillas'],['sentadilla-bulgara',12,'12 búlgaras'],['sentadilla-asistida-a-una-pierna',8,'8 asistidas a una pierna'],['sentadilla-pistola-pistol-squat',1,'Primera pistol'],['sentadilla-pistola-pistol-squat',5,'5 pistol'],['curl-nordico-completo-concentrico-y-excentrico',1,'Nórdico completo']]],
 ['Estáticos',[['hollow-body-hold-posicion-de-barco',30,'Hollow 30 s'],['l-sit-en-suelo-paralelas',15,'L-sit 15 s'],['pino-libre-handstand-hold',30,'Pino libre 30 s'],['tuck-front-lever',10,'Tuck front lever 10 s'],['tuck-planche-en-suelo-paralelas',10,'Tuck planche 10 s'],['back-lever-completo',5,'Back lever 5 s'],['bandera-humana-tuck-tuck-human-flag',5,'Bandera tuck 5 s'],['front-lever-completo-full-front-lever',3,'Front lever 3 s'],['straddle-planche-en-suelo-paralelas',3,'Straddle planche 3 s']]],
];
/* ====== Calendario ====== */
function calendarCard(){
  var off=S.ui.calM||0,base=new Date();base.setDate(1);base.setHours(12,0,0,0);base.setMonth(base.getMonth()+off);
  var y=base.getFullYear(),mo=base.getMonth(),first=(new Date(y,mo,1).getDay()+6)%7,dim=new Date(y,mo+1,0).getDate(),days={},today=dateKey(Date.now()),n=0;
  S.workouts.forEach(function(w){if(!w.level)days[dateKey(w.startedAt)]=1;});
  var h='<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center">'+['L','M','X','J','V','S','D'].map(function(d){return '<span class="small muted">'+d+'</span>';}).join('');
  for(var i=0;i<first;i++)h+='<span></span>';
  for(var d=1;d<=dim;d++){var k=y+'-'+pad2(mo+1)+'-'+pad2(d),on=!!days[k];if(on)n++;
    h+='<span class="small num" style="aspect-ratio:1;display:grid;place-items:center;border-radius:3px;'+(on?'background:var(--accent);color:var(--on-accent);font-weight:700':'')+(k===today?';outline:2px solid var(--accent)':'')+'">'+d+'</span>';}
  h+='</div>';
  var wk=0,ws=startOfWeek(Date.now()),has=function(s){return S.workouts.some(function(w){return !w.level&&w.startedAt>=s&&w.startedAt<s+7*864e5;});};
  if(!has(ws))ws-=7*864e5;while(has(ws)){wk++;ws-=7*864e5;}
  var title=base.toLocaleDateString('es-ES',{month:'long',year:'numeric'});title=title.charAt(0).toUpperCase()+title.slice(1);
  return '<section class="card"><div class="row"><button class="btn sm ghost" data-cal="-1" aria-label="Mes anterior">‹</button><h3 class="grow" style="text-align:center">'+esc(title)+'</h3><button class="btn sm ghost" data-cal="1" aria-label="Mes siguiente"'+(off>=0?' disabled':'')+'>›</button></div>'+h+'<p class="small muted num">'+plural(n,'día entrenado','días entrenados')+' este mes · '+(wk?plural(wk,'semana seguida','semanas seguidas')+' entrenando':'sin racha semanal activa')+'</p></section>';
}
/* ====== Peso corporal ====== */
function bodyCard(){
  var b=(S.state.body||[]).slice().sort(function(a,c){return a.t-c.t;}),h='<section class="card"><h3>Peso corporal</h3>';
  h+='<div class="row"><input class="input grow" id="bw" inputmode="decimal" placeholder="Por ejemplo 72,5" aria-label="Peso en kilos"><button class="btn primary" data-act="bw-add">Guardar</button></div>';
  if(b.length>=2){
    var pts=b.slice(-20),W=320,H=110,P=24,vs=pts.map(function(p){return p.kg;}),mx=Math.max.apply(null,vs),mn=Math.min.apply(null,vs);if(mx===mn){mx+=0.5;mn-=0.5;}
    var x=function(i){return P+i*(W-2*P)/(pts.length-1);},yy=function(v){return H-P-(v-mn)/(mx-mn)*(H-2*P);};
    h+='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Evolución del peso: '+vs.map(fmtN).join(', ')+' kg"><path d="'+pts.map(function(p,i){return (i?'L':'M')+x(i).toFixed(1)+' '+yy(p.kg).toFixed(1);}).join(' ')+'" fill="none" stroke="var(--accent)" stroke-width="2.5"/>'+pts.map(function(p,i){return '<circle cx="'+x(i).toFixed(1)+'" cy="'+yy(p.kg).toFixed(1)+'" r="3" fill="var(--accent)"/>';}).join('')+'<text x="'+P+'" y="12" font-size="11" fill="var(--muted)">'+fmtN(mx)+' kg</text><text x="'+P+'" y="'+(H-4)+'" font-size="11" fill="var(--muted)">'+fmtN(mn)+' kg</text></svg>';
    var d=b[b.length-1].kg-b[0].kg;h+='<p class="small muted num">'+(d===0?'Sin cambios':(d>0?'+':'')+fmtN(Math.round(d*10)/10)+' kg')+' desde el '+esc(fmtDate(b[0].t))+'</p>';
  }
  if(b.length)h+='<div class="stack" style="gap:4px">'+b.slice(-5).reverse().map(function(p){return '<div class="row small"><span class="grow">'+esc(fmtDate(p.t))+'</span><b class="num">'+fmtN(p.kg)+' kg</b><button class="btn sm ghost" style="min-height:28px" data-act="bw-del" data-id="'+p.t+'" aria-label="Borrar registro">✕</button></div>';}).join('')+'</div>';
  else h+='<p class="small muted">Apunta tu peso una vez por semana, a la misma hora, para ver la tendencia.</p>';
  return h+'</section>';
}
var PFTABS=[['resumen','Resumen'],['cuerpo','Cuerpo'],['records','Récords'],['historial','Historial'],['datos','Ajustes']];

function viewPerfil(){
  var h='<div class="cab-a"><header class="top"><h1>Perfil</h1><p class="sub" style="text-transform:none">Tu progreso y tus datos</p></header>',z;
  var pt=S.ui.pftab||'resumen';
  h+='<div class="chips tira" role="group" aria-label="Secciones del perfil">'+PFTABS.map(function(t){return '<button class="chip" aria-pressed="'+(pt===t[0])+'" data-pftab="'+t[0]+'">'+t[1]+'</button>';}).join('')+'</div></div>';
  if(pt==='records'){
    h+='<section class="card" data-sh="" hidden></section>'+KPV.camino();var rl=recordsList();
    h+='<section class="stack"><h2>Récords por ejercicio</h2>';
    if(!rl.length)h+='<div class="card empty">Aún no hay récords: entrena y aparecerán aquí.</div>';
    h+='<div class="stack rejilla">';
    rl.forEach(function(r){var sec=exMeasure(r.slug)==='seconds';h+='<button class="exrow" data-ex="'+esc(r.slug)+'">'+KPV.th(r.slug)+'<span class="grow"><span class="t">'+esc(exName(r.slug))+'</span><br><span class="small muted num">'+(r.best?'Mejor serie: '+r.best+(sec?' s':' rep')+' ('+esc(fmtDate(r.bestT))+')':'')+(r.load>0?' · lastre máx. '+fmtN(r.load)+' kg × '+r.loadReps:'')+'</span></span><span class="badge num">'+r.best+'<small>'+(sec?' s':'')+'</small></span></button>';});
    return h+'</div></section>';
  }
  if(pt==='cuerpo')return h+PT.cols([[0,KPV.cuerpoCard()],[1,bodyCard()]],'c-cuerpo');
  if(pt==='datos'){
    setTimeout(estadoMovil,0);return h+'<div class="masa">'+ajustesCard()+movilCard()+(WEB?WEB.tarjetas():'')+PT.tarjeta()+'<section class="card"><h3>Voz guía</h3><p class="small muted">Durante el entreno te dice el ejercicio, la serie, el objetivo y cuándo termina el descanso.'+(NATIVE?' En la app de Android baja la música mientras habla.':' El navegador usa la voz de tu dispositivo.')+'</p><label class="row small" style="gap:10px"><input type="checkbox" data-act="voice-toggle"'+(voiceOn()?' checked':'')+' style="width:22px;height:22px"> Activar la voz</label><button class="btn sm" data-act="voice-test" style="align-self:flex-start">Probar la voz</button></section>'+accountCard()+'<section class="card"><h3>Dónde se guardan tus datos</h3><p class="small">'+(Store.mode==='cloud'?(Store.cloudOk?(Store.provider==='firebase'?'En la nube, en tu cuenta de Kinetic Pro (privados para ti), con una copia en '+AQUI+' para usarla sin conexión.':'En tu cuenta de Claude, privados para ti, con una copia en este navegador.'):(Store.provider==='firebase'?'Se intentó guardar en la nube y falló (':'Se intentó guardar en tu cuenta de Claude y falló (')+''+esc(Store.cloudMsg)+'). Ahora mismo solo hay copia en este navegador.'):(NATIVE?'Solo en esta app. Si la desinstalas o cambias de móvil se pierden':'Solo en este navegador. Si lo borras o cambias de móvil se pierden')+', así que exporta una copia de vez en cuando.')+'</p><div class="row wrap"><button class="btn sm" data-act="export">Exportar copia</button><button class="btn sm" data-act="import">Importar copia</button></div></section>'+(function(){var nh=EX.filter(function(e){return e.hidden;}).length,nu=EX.filter(function(e){return !e.reviewed&&!e.hidden;}).length,nr=EX.filter(function(e){return !e.r0&&e.reviewed&&!e.hidden;}).length;
    return '<section class="card"><h3>Tu nivel</h3><p class="small muted">Repite la prueba cuando hayas mejorado o si la app te propone ejercicios demasiado fáciles o difíciles. Solo guarda las marcas que superen las que ya tienes.</p><button class="btn sm primary" data-act="lt-open" style="align-self:flex-start">Hacer la prueba de nivel</button></section>'+(nu||nh?'<section class="card"><h3>Catálogo</h3><p class="small num">'+nr+' revisados por ti · '+nu+' sin revisar · '+nh+' ocultos</p><div class="row wrap">'+(nu?'<button class="btn sm" data-act="review">Revisar catálogo</button>':'')+(nh?'<button class="btn sm" data-act="unhide-all">Recuperar ocultos</button>':'')+'</div></section>':'');})()+'</div>';
  }
  var now=Date.now(),wk=startOfWeek(now),ws=S.workouts;
  if(pt==='resumen'){
  z=[[0,KPV.indiceCard()],[1,KPV.logrosCard(4)]];
  var week=ws.filter(function(w){return w.startedAt>=wk;}).length;
  var m30=ws.filter(function(w){return w.startedAt>=now-30*864e5;}).length;
  var sets=ws.reduce(function(a,w){return a+(w.sets||[]).length;},0);
  z.push([0,'<section class="kpis"><div class="card kpi"><b class="num">'+ws.length+'</b><span class="small muted">entrenos en total</span></div><div class="card kpi"><b class="num">'+week+'</b><span class="small muted">esta semana</span></div><div class="card kpi"><b class="num">'+m30+'</b><span class="small muted">últimos 30 días</span></div><div class="card kpi"><b class="num">'+sets+'</b><span class="small muted">series registradas</span></div></section>']);
  var counts=[],i;
  for(i=7;i>=0;i--){var s0=wk-i*7*864e5,e0=s0+7*864e5;counts.push({s:s0,n:ws.filter(function(w){return w.startedAt>=s0&&w.startedAt<e0;}).length});}
  var mx=Math.max.apply(null,counts.map(function(c){return c.n;}).concat([1]));
  z.push([0,'<section class="card"><h3>Entrenos por semana</h3><div class="bars" role="img" aria-label="Entrenos por semana en las últimas 8 semanas: '+counts.map(function(c){return c.n;}).join(', ')+'">'+counts.map(function(c){return '<div class="col"><span class="small num">'+c.n+'</span><div class="b'+(c.n?'':' zero')+'" style="height:'+(c.n?Math.max(8,Math.round(c.n/mx*64)):3)+'px"></div></div>';}).join('')+'</div><div class="bars" style="height:auto;margin-top:-4px" aria-hidden="true">'+counts.map(function(c){var d=new Date(c.s);return '<span class="small muted" style="text-align:center">'+d.getDate()+'/'+(d.getMonth()+1)+'</span>';}).join('')+'</div></section>']);
  z.push([1,calendarCard()],[1,KPV.avisosHTML()]);
  return h+PT.cols(z,'ig');}
  h+='<section class="stack"><h2>Historial</h2>';
  if(!ws.length)h+='<div class="card empty">Cuando termines tu primer entreno aparecerá aquí.</div>';
  h+='<div class="stack rejilla">';ws.forEach(function(w){
    var mins=w.endedAt?Math.round((w.endedAt-w.startedAt)/60000):0,open=S.ui.openHist===w.id;
    h+='<article class="card"><button class="exrow" style="border:0;padding:0" data-hist="'+esc(w.id)+'" aria-expanded="'+open+'"><span class="grow"><span class="t">'+esc(w.name)+'</span><br><span class="small muted num">'+esc(fmtDate(w.startedAt))+(w.act?'':' · '+(w.sets||[]).length+' series')+(mins?' · '+mins+' min':'')+'</span></span>'+(w.effort?'<span class="badge num">'+w.effort+'<small>/10</small></span>':'')+'</button>';
    if(open){
      var items=w.items||[];
      h+='<div class="stack" style="gap:8px">';
      items.forEach(function(it,ix){var ss=(w.sets||[]).filter(function(s){return s.ix===ix;});if(!ss.length)return;h+='<div><b class="small">'+esc(it.b==='rut'?(M3.rutina(it.rut)||{}).n:exName(it.slug))+'</b><div class="setchips" style="margin-top:4px">'+ss.map(function(s){return '<button class="setchip num" style="border:0;cursor:pointer" data-act="se-edit" data-id="'+esc(w.id)+'" data-i="'+w.sets.indexOf(s)+'" aria-label="Corregir serie: '+esc(setText(s))+'">'+esc(setText(s))+' ✎</button>';}).join('')+'</div></div>';});
      if((w.sets||[]).length)h+='<p class="small muted">Toca una serie para corregirla.</p>';
      if(w.notes)h+='<p class="small">'+esc(w.notes)+'</p>';
      h+='<button class="btn sm danger" data-act="del-workout" data-id="'+esc(w.id)+'">Eliminar este entreno</button></div>';
    }
    h+='</article>';
  });
  h+='</div></section>';
  return h;
}
function ajustesCard(){
  var f=S.state.aj.cuerpo==='f';
  return '<section class="card"><h3>Tu silueta</h3><p class="small muted">La del mapa muscular y la tarjeta para compartir.</p><div class="chips"><button class="chip" data-kv="sexo" data-v="m" aria-pressed="'+!f+'">Hombre</button><button class="chip" data-kv="sexo" data-v="f" aria-pressed="'+f+'">Mujer</button></div><p class="small muted">Las figuras de los ejercicios. Si tu móvil va justo, las planas gastan menos.</p><div class="chips"><button class="chip" data-act="fig" data-v="3d" aria-pressed="'+(S.state.aj.fig!=='2d')+'">En 3D</button><button class="chip" data-act="fig" data-v="2d" aria-pressed="'+(S.state.aj.fig==='2d')+'">Planas</button></div></section>'+(M3.planActivo()?'<section class="card"><h3>Tu entrenador</h3><p class="small muted">Días, minutos, material, molestias, segundo objetivo y cómo se ve el entreno.</p><button class="btn sm primary" data-e3="aj-plan" style="align-self:flex-start">Ajustes del plan</button></section>':'<section class="card"><h3>Tu entrenador</h3><p class="small muted">Un programa con números calculados para ti.</p><button class="btn sm primary" data-e3="entrevista" style="align-self:flex-start">Hacer la entrevista</button></section>')+'<section class="card"><h3>Entrenos sueltos y otros deportes</h3><p class="small muted">Objetivo de los entrenos fuera del plan y los días que haces boxeo, fútbol, correr… Tu entrenador los tiene en cuenta.</p><button class="btn sm" data-kv="coach-aj" style="align-self:flex-start">Ajustar</button></section>';
}
/* Peso y altura: con ellos se calculan las fuerzas del 3D */
function pideMedidas(cb){
  S.ui.medCb=cb||null;modal('<div class="sh"><h3 class="grow">Tus medidas</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb"><p class="small muted">Con ellas la app calcula cuánta fuerza hace cada articulación en cada postura.</p><div class="two"><div class="field"><label for="me-kg">Peso (kg)</label><input class="input num" id="me-kg" inputmode="decimal" value="'+fmtN(M3.peso())+'"></div><div class="field"><label for="me-cm">Altura (cm)</label><input class="input num" id="me-cm" inputmode="numeric" value="'+(S.state.aj.alt||(S.state.aj.cuerpo==='f'?166:178))+'"></div></div><button class="btn primary" data-act="med-ok">Guardar</button></div>',{label:'Tus medidas',center:true,cl:'sobre'});
}
/* Solo en Android: avisos con la app cerrada y widget */
function movilCard(){
  if(!NATIVE)return '';
  return '<section class="card" id="aj-movil"><h3>En tu móvil</h3><div class="row" style="align-items:flex-start"><span class="grow"><b>Aviso al acabar el descanso</b><br><span class="small muted">Con la app cerrada o el móvil bloqueado: cuenta atrás, campana y voz.</span></span><button class="btn sm" data-act="avisos-on" id="aj-avisos">Activar</button></div><div class="row" style="align-items:flex-start"><span class="grow"><b>Widget</b><br><span class="small muted" id="aj-widget-t">Qué toca hoy, tu semana y tu racha en la pantalla de inicio.</span></span><button class="btn sm" data-act="pon-widget" id="aj-widget">Poner</button></div></section>';
}
function estadoMovil(){
  var n=nplug('Nativo');if(!n||!$('aj-movil'))return;
  n.estadoAvisos().then(function(r){var b=$('aj-avisos');if(b){b.disabled=!!r.ok;b.textContent=r.ok?'Activado':'Activar';}}).catch(function(){});
  n.estadoWidget().then(function(r){var b=$('aj-widget');if(!b)return;b.disabled=!!r.puesto;b.textContent=r.puesto?'Puesto':'Poner';if(!r.puesto&&!r.puede){b.hidden=true;$('aj-widget-t').textContent='Mantén pulsada la pantalla de inicio, toca «Widgets» y busca Kinetic Pro.';}}).catch(function(){});
}
/* ====== Versión nueva de la app de Android ====== */
function novedadBanner(){
  var v=S.ui.nueva;if(!v)return '';
  return '<div class="banner row oro" role="status" style="gap:8px"><span class="grow small"><b>Hay una versión nueva</b> ('+esc(v.n)+').</span><a class="btn sm primary" href="'+esc(v.u)+'" target="_blank" rel="noopener">Descargar</a></div>';
}
function miraNovedad(){
  var ap=nplug('App');if(!ap)return;var u=Store.lsGet('novedad')||{};
  ap.getInfo().then(function(i){var yo=parseInt(i.build,10)||0,pon=function(d){if(d&&d.b>yo){S.ui.nueva=d;repinta();}};
    if(u.t&&Date.now()-u.t<8*3600e3){pon(u.d);return;}
    return fetch('https://api.github.com/repos/Guillermoaf1997/kinetic-pro/releases/latest').then(function(r){return r.ok?r.json():null;}).then(function(j){if(!j)return;var b=parseInt(String(j.tag_name||'').replace(/\D+/g,''),10)||0,a=(j.assets||[]).filter(function(x){return /\.apk$/.test(x.name);})[0],d=a?{b:b,n:String(j.name||'').slice(0,40),u:a.browser_download_url}:null;Store.lsSet('novedad',{t:Date.now(),d:d});pon(d);});
  }).catch(function(){});
}
function textoCopia(){return JSON.stringify({app:'mi-calistenia',v:1,exportedAt:new Date().toISOString(),state:S.state,workouts:S.workouts});}
function doExport(){
  doExport.txt=textoCopia();
  modal('<div class="sh"><h3 class="grow">Exportar copia</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb"><p class="small muted">Un archivo con todo: sesiones, progresión, '+plural(S.workouts.length,'entreno','entrenos')+' y ajustes. Guárdalo en tu nube o mándatelo.</p><button class="btn primary big" data-act="file-export">Guardar el archivo</button><button class="btn sm ghost" data-act="copy-export" style="align-self:flex-start">Copiar como texto</button><p class="small muted" id="exp-msg" role="status"></p></div>',{label:'Exportar copia'});
}
function saveExport(){
  var nom='kinetic-pro-'+dateKey(Date.now())+'.json',n=nplug('Nativo');
  if(n){var b=new Uint8Array(new TextEncoder().encode(doExport.txt)),t='';for(var i=0;i<b.length;i+=8192)t+=String.fromCharCode.apply(null,b.subarray(i,i+8192));n.comparte({nombre:nom,mime:'application/json',datos:btoa(t),texto:''}).catch(function(){$('exp-msg').textContent='No se pudo crear el archivo.';});}
  else{KPV.descarga(new Blob([doExport.txt],{type:'application/json'}),nom);$('exp-msg').textContent='Archivo descargado: '+nom;}
}
function doImportDialog(){
  modal('<div class="sh"><h3 class="grow">Importar copia</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb"><p class="small muted">Las sesiones y la progresión pasan a ser las de la copia. Los entrenos se suman a los que ya tienes, sin repetirse.</p><label class="btn primary big">Elegir archivo<input type="file" id="imp-file" accept=".json,application/json,text/plain" hidden></label><details class="small muted"><summary>Pegar como texto</summary><textarea class="input" id="imp-txt" aria-label="Texto de la copia" placeholder="Pega la copia aquí" style="margin-top:8px"></textarea><button class="btn sm" data-act="do-import" style="margin-top:8px">Importar texto</button></details><p class="small" id="imp-msg" role="alert"></p></div>',{label:'Importar copia'});
  $('imp-file').onchange=function(){var f=this.files[0];if(!f)return;f.text().then(importa);};
}
function importa(txt){
  var r=applyImport(txt),m=$('imp-msg');
  if(typeof r==='string'){if(m){m.textContent=r;m.style.color='var(--danger)';}}
  else{closeModal();render();toast('Copia importada: '+plural(r.added,'entreno nuevo','entrenos nuevos'));}
}
/* Copia soltada con el ratón sobre la página, o pegada al estrenar la app instalada en el iPhone */
function importaPreguntando(txt){
  ask('¿Importar esta copia?','Las sesiones y la progresión pasan a ser las de la copia. Los entrenos se suman a los que ya tienes.','Importar',false).then(function(ok){if(!ok)return;var r=applyImport(txt);if(typeof r==='string'){toast(r);return;}render();toast('Copia importada: '+plural(r.added,'entreno nuevo','entrenos nuevos'));});
}
function pegaDatos(){
  var mal=function(m){toast(m);};
  try{navigator.clipboard.readText().then(function(t){var d;try{d=JSON.parse(t);}catch(e){}if(!d||d.app!=='mi-calistenia'){mal('No hay datos copiados. En Safari: Instalar, «Copiar mis datos»');return;}Store.lsSet('localOnly',true);if(!iniciado)arranca({state:null,open:null,workouts:[]});var r=applyImport(t);if(typeof r==='string'){mal(r);return;}Store.lsSet('visto3',1);Store.lsSet('visto4',1);render();toast('Aquí está todo lo que habías hecho');},function(){mal('Toca «Pegar» cuando el iPhone te lo pregunte');});}catch(e){mal('Este navegador no deja pegar desde aquí');}
}
function applyImport(txt){
  var d;try{d=JSON.parse(txt);}catch(e){return 'El texto no es una copia válida (no se puede leer).';}
  if(!d||d.app!=='mi-calistenia'||!d.state||!Array.isArray(d.state.templates)||!Array.isArray(d.workouts))return 'El texto no parece una copia de esta app.';
  /* La copia manda en lo que trae; lo demás se conserva. Los entrenos se suman */
  var n=sanitizeState(d.state);n.m=S.state.m||{};n.m=clone(n.m);S.state=n;saveState();
  var have={};S.workouts.forEach(function(w){have[w.id]=1;});var added=0;
  d.workouts.forEach(function(w){if(w&&w.id&&!have[w.id]&&Array.isArray(w.sets)){delete S.state.m['w:'+w.id];S.workouts.push(w);saveWorkout(w);added++;}});saveState();
  sortWorkouts();return {ok:true,added:added};
}
function migratePlan(up){
  if(!up||!up.id||!up.tpl)return null;
  if(up.phase==null){var p=planById(up.id);if(!p)return null;var t={};(p.legacyOrder||[]).forEach(function(k,i){if(up.tpl[k])t['0-'+i]=up.tpl[k];});up={id:up.id,startedAt:up.startedAt||Date.now(),phase:0,phaseStartedAt:up.startedAt||Date.now(),doneInPhase:up.done||0,done:up.done||0,tpl:t};}
  return up;
}
/* 0 es un descanso válido (circuitos, superseries); solo se pone 90 s si no hay dato */
function descanso(v){var n=parseInt(v,10);return isFinite(n)?Math.max(0,n):90;}
function sanitizeState(st){
  var out={v:2,updatedAt:st.updatedAt||0,m:(st.m&&typeof st.m==='object')?st.m:{},aj:(st.aj&&typeof st.aj==='object')?st.aj:{},templates:[],prog:(st.prog&&typeof st.prog==='object')?st.prog:{},plan:migratePlan(st.plan),evo:(st.evo&&typeof st.evo==='object')?st.evo:{},des:(st.des&&typeof st.des==='object')?st.des:{},rev:(st.rev&&typeof st.rev==='object')?st.rev:{},ent:(st.ent&&typeof st.ent==='object')?st.ent:{},onboarded:!!st.onboarded,equip:Array.isArray(st.equip)?st.equip.filter(function(x){return EQUIP.indexOf(x)>=0;}):null,body:Array.isArray(st.body)?st.body.filter(function(x){return x&&x.t&&x.kg;}):[],challenges:Array.isArray(st.challenges)?st.challenges.filter(function(x){return typeof x==='string';}):[],voice:st.voice!==false};
  (st.templates||[]).forEach(function(t){
    if(!t||!t.id)return;
    out.templates.push({id:String(t.id),name:String(t.name||'Sesión'),notes:String(t.notes||''),planId:t.planId||undefined,planKey:t.planKey||undefined,items:(t.items||[]).filter(function(it){return it&&it.slug;}).map(function(it){
      return {slug:String(it.slug),sets:Math.max(1,parseInt(it.sets,10)||3),repsMin:it.repsMin?parseInt(it.repsMin,10):undefined,repsMax:it.repsMax?parseInt(it.repsMax,10):undefined,seconds:it.seconds?parseInt(it.seconds,10):undefined,rest:descanso(it.rest),ss:it.ss?String(it.ss):undefined};
    })});
  });
  return out;
}

/* ====== Sesión de entreno ====== */
function startWorkout(tid){
  var t=S.state.templates.filter(function(x){return x.id===tid;})[0];if(!t)return;
  if(S.open){toast('Ya tienes un entreno en curso. Reanúdalo o descártalo.');openSession();return;}
  if(!t.items.length){toast('Esta sesión no tiene ejercicios. Edítala primero.');return;}
  var items=clone(t.items).map(prepara);
  S.open={id:uid(''),templateId:t.id,name:t.name,startedAt:Date.now(),items:items,sets:[],restEndAt:0,restTotal:0};
  saveOpen();S.ui.activeIx=0;S.ui.draft=null;openSession();unlockAudio();
  say('Empezamos: '+t.name+'. '+sayTarget(0));
}
function completo(i){var it=S.open.items[i];return !!it.fin||setsDone(i).length+((S.open.fallos||{})[i]||0)>=it.sets;}
function firstPending(){
  if(!S.open)return 0;if(S.open.bl&&S.open.items[S.open.bl.ix])return S.open.bl.ix;
  for(var i=0;i<S.open.items.length;i++)if(!completo(i))return i;
  return Math.min(S.ui.activeIx,S.open.items.length-1);
}
function openSession(){
  if(!S.open)return;
  S.ui.session=true;S.ui.activeIx=firstPending();S.ui.draft=null;
  if(S.open.ax!==S.ui.activeIx||S.open.dev!==miDev())saveOpen();takeWake();renderSession();pideAvisos();if(WEB)WEB.antes();dentro(true);
}
function closeSession(){hush();dentro(false);S.ui.hold=null;S.ui.session=false;S.ui.draft=null;dropWake();$('overlay').hidden=true;$('overlay').innerHTML='';render();}
/* El sistema cierra las apps que dejas un rato (el iPhone, las web en cuanto cambias de canción). Si estabas entrenando hace un momento,
   al volver sigues dentro del entreno, no en Hoy. En una pestaña nueva del navegador, no: puede que la abras para otra cosa */
function dentro(si){
  try{if(si)sessionStorage.setItem('cal1.dentro','1');else sessionStorage.removeItem('cal1.dentro');}catch(e){}
  if(si)Store.lsSet('dentro',Date.now());else Store.lsDel('dentro');
}
function retoma(){
  var t=+Store.lsGet('dentro')||0,o=S.open,yo=NATIVE||WEB&&WEB.instalada();try{yo=yo||sessionStorage.getItem('cal1.dentro');}catch(e){}
  if(!yo||!t)return;dentro(false);
  if(!o||o.dev!==miDev()||Date.now()-Math.max(t,o.updatedAt||0)>18e5||/[?&]ir=/.test(location.search))return;
  try{openSession();}catch(e){closeSession();return;}
  dentro(false);setTimeout(function(){if(S.ui.session)dentro(true);},5000); /* si fallara al abrir, la próxima vez se entra por Hoy */
  if(!WEB)return;if(o.restEndAt>Date.now())toast('Toca la pantalla y vuelve la campana');
  var f=function(){['touchend','click'].forEach(function(k){document.removeEventListener(k,f,true);});if(S.ui.session)suenaOtraVez();};
  ['touchend','click'].forEach(function(k){document.addEventListener(k,f,true);});
}
/* Los navegadores no dejan sonar nada hasta que tocas: con el primer toque vuelven la campana y el descanso de la pantalla de bloqueo */
function suenaOtraVez(){unlockAudio();if(WEB){ultAviso='';avisoNativo();}}
function draftFor(ix){
  var d=S.ui.draft;if(d&&d.ix===ix)return d;
  var it=S.open.items[ix],sec=exMeasure(it.slug)==='seconds';
  var mine=setsDone(ix),last=mine[mine.length-1];
  if(!it.target){var pr=prescription(it);it.target=pr.target;it.prest=pr.rest;it.pload=pr.load;it.phase=pr.phase;}
  var tg=it.target[Math.min(mine.length,it.target.length-1)];
  d={ix:ix,reps:sec?0:tg,seconds:sec?tg:0,load:last?(last.load||0):(it.pload||0)};
  if(!sec&&!d.reps)d.reps=it.repsMax||10;
  S.ui.draft=d;return d;
}
/* ====== Material, nivel y alternativas ====== */
var EQUIP=['Suelo','Barra','Paralelas','Anillas','Banco','Kettlebell','Rueda abdominal','Cuerda','Barra olímpica'];
/* El material va guardado en cada ejercicio (data/ejercicios.js) */
function equipOf(slug){var e=EXMAP[slug];return (e&&e.equipment)||'Suelo';}
function equipOk(slug,eq){return eq.indexOf(equipOf(slug))>=0;}
function levelPick(lad,eq){
  var ok=lad.filter(function(s){return EXMAP[s]&&!EXMAP[s].hidden&&equipOk(s,eq);});if(!ok.length)return null;
  var pick=ok[0];ok.forEach(function(s){if(bestSingle(s)>=exLimits(s).start)pick=s;});
  var i=ok.indexOf(pick);if(bestSingle(pick)>=exLimits(pick).mastery&&i<ok.length-1)pick=ok[i+1];
  return pick;
}
function alternatives(slug){
  var e=EXMAP[slug];if(!e)return {easy:[],same:[],hard:[]};
  var pool=EX.filter(function(x){return x.slug!==slug&&!x.hidden&&(x.reviewed||S.ui.swapAll)&&x.category===e.category&&x.measure===e.measure&&Math.abs(x.difficulty-e.difficulty)<=2;});
  var fam=pool.filter(function(x){return x.fam===e.fam&&e.fam>=0;});if(fam.length>=4)pool=fam;
  var by=function(a,b){return (b.reviewed-a.reviewed)||Math.abs(a.difficulty-e.difficulty)-Math.abs(b.difficulty-e.difficulty);};
  return {easy:pool.filter(function(x){return x.difficulty<e.difficulty-0.4;}).sort(by).slice(0,4),same:pool.filter(function(x){return Math.abs(x.difficulty-e.difficulty)<=0.4;}).sort(by).slice(0,4),hard:pool.filter(function(x){return x.difficulty>e.difficulty+0.4;}).sort(by).slice(0,4)};
}
function openSwap(ix){
  var it=S.open.items[ix],al=alternatives(it.slug),done=setsDone(ix).length;
  var row=function(x){return '<button class="exrow" data-ss="swap-to" data-slug="'+esc(x.slug)+'"><span class="grow"><span class="t">'+esc(x.name)+'</span><br><span class="small muted">'+esc(equipOf(x.slug))+(x.reviewed?'':' · sin revisar')+'</span></span><span class="badge num">'+fmtD(x.difficulty)+'</span></button>';};
  var sec=function(t,l){return l.length?'<div class="label">'+t+'</div><div class="stack" style="gap:6px">'+l.map(row).join('')+'</div>':'';};
  var h='<div class="sh"><h3 class="grow">Cambiar ejercicio</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb"><p class="small muted">En lugar de <b>'+esc(exName(it.slug))+'</b> ('+fmtD(EXMAP[it.slug].difficulty)+')'+(done?'. Ya llevas '+plural(done,'serie','series')+': esas se quedan y el resto se hace con el nuevo.':'.')+'</p>'+sec('Más fácil',al.easy)+sec('Mismo nivel',al.same)+sec('Más difícil',al.hard);
  if(S.open.templateId)h+='<label class="row small" style="gap:8px"><input type="checkbox" id="swap-tpl"> Cambiarlo también en la sesión guardada</label>';
  h+='<div class="row wrap"><button class="btn sm ghost" data-ss="swap-unrev">'+(S.ui.swapAll?'Solo revisados':'Incluir sin revisar')+'</button><button class="btn sm ghost" data-ss="swap-any">Buscar en todo el catálogo</button></div></div>';
  S.ui.swapIx=ix;modal(h,{label:'Cambiar ejercicio'});
}
/* Lo hecho hasta ahora, contando intentos fallados */
function hechos(o){var n=o.sets.length;Object.keys(o.fallos||{}).forEach(function(k){n+=o.fallos[k]||0;});return n;}
/* Cambio de ejercicio que aún se puede deshacer: el nuevo no tiene ninguna serie y la lista sigue igual */
function cambioPend(){var o=S.open,c=o&&o.camb;return c&&c.h===hechos(o)&&c.li===o.items.length&&o.items[c.ni]&&o.items[c.ni].slug===c.a?c:null;}
function deshazCambio(){
  var c=cambioPend(),o=S.open;if(!c)return false;var v=JSON.parse(c.antes);
  o.items=v.items;o.fallos=v.fallos;o.hx=v.hx;o.ult=v.ult;o.sets.forEach(function(s,i){if(v.six[i]!=null)s.ix=v.six[i];});
  if(v.tpl){var tp=S.state.templates.filter(function(t){return t.id===o.templateId;})[0];if(tp){tp.items=v.tpl;saveState();}}
  if(v.camb)o.camb=v.camb;else delete o.camb;['fallos','hx','ult'].forEach(function(k){if(o[k]==null)delete o[k];});
  o.bl=null;o.restEndAt=0;S.ui.draft=null;S.ui.hold=null;S.ui.acaba=false;S.ui.activeIx=c.ix;saveOpen();renderSession();toast('De vuelta a '+spoken(c.de));return true;
}
function botonVolver(){var c=cambioPend();return c&&S.ui.activeIx===c.ni?'<button class="btn sm" data-ss="swap-undo" style="align-self:center">Volver a '+esc(spoken(c.de))+'</button>':'';}
function doSwap(slug){
  var o=S.open,ix=S.ui.swapIx,it=o.items[ix],done=setsDone(ix).length,keepTpl=$('swap-tpl')&&$('swap-tpl').checked;closeModal();if(!it||slug===it.slug)return;
  var tp0=keepTpl&&o.templateId?S.state.templates.filter(function(t){return t.id===o.templateId;})[0]:null,previo=cambioPend();
  var antes=JSON.stringify({items:o.items,fallos:o.fallos,hx:o.hx,ult:o.ult,six:o.sets.map(function(s){return s.ix;}),tpl:tp0&&tp0.items,camb:previo});
  var ni=newItem(slug);ni.sets=Math.max(1,it.sets-done);ni.rest=it.rest;
  var pr=prescription(ni);ni.target=pr.target;ni.prest=pr.rest;ni.pload=pr.load;ni.phase=pr.phase;
  if(it.ss)ni.ss=it.ss;
  if(done){it.sets=done;it.cam=1;o.items.splice(ix+1,0,ni);S.ui.activeIx=ix+1;o.sets.forEach(function(x){if(x.ix>ix)x.ix++;});
    ['fallos','hx'].forEach(function(k){if(!o[k])return;var r={};Object.keys(o[k]).forEach(function(j){r[+j>ix?+j+1:j]=o[k][j];});o[k]=r;});if(o.ult>ix)o.ult++;}
  else{o.items[ix]=ni;S.ui.activeIx=ix;['fallos','hx'].forEach(function(k){if(o[k])delete o[k][ix];});if(o.ult===ix)delete o.ult;}
  o.bl=null;o.camb={h:hechos(o),li:o.items.length,ni:S.ui.activeIx,a:slug,de:it.slug,ix:ix,antes:antes};
  if(keepTpl&&o.templateId){var tp=S.state.templates.filter(function(t){return t.id===o.templateId;})[0];if(tp)tp.items.forEach(function(x){if(x.slug===it.slug){var n2=newItem(slug);x.slug=slug;if(n2.seconds){x.seconds=n2.seconds;delete x.repsMin;delete x.repsMax;}else{x.repsMin=n2.repsMin;x.repsMax=n2.repsMax;delete x.seconds;}}});saveState();}
  S.ui.draft=null;saveOpen();renderSession();toast('Cambiado por '+exName(slug));
}
/* ====== Entreno rápido ====== */
var FOCUS={'Cuerpo completo':['push','pull','squat','dips','abext','row','lunge','vpush'],'Empuje':['push','dips','vpush','pplanche','tri','abext'],'Tirón':['pull','row','curl','abhang','scap','oapecc'],'Piernas':['squat','lunge','ham','glute','calf','abfloor'],'Core':['abext','abhang','abfloor','lateral','lsit','post'],'Cardio':['cardio1','cardio2','cardio3','abfloor','cardio1']};
function genQuick(q){
  var used={},items=[],lads=FOCUS[q.focus]||FOCUS['Cuerpo completo'],budget=(q.fmt==='series'?q.min:Math.max(q.min,30))*60,spent=0,fast=q.min<=20;
  for(var round=0;round<2&&spent<budget;round++){
    for(var i=0;i<lads.length&&spent<budget;i++){
      var lad=LADDERS[lads[i]];if(!lad)continue;var s=levelPick(lad,q.eq);if(!s||used[s])continue;used[s]=1;
      var it=newItem(s);it.sets=(q.min>=30&&items.length<2)?4:3;it.rest=fast?45:(EXMAP[s].difficulty>=6?120:75);
      var work=exMeasure(s)==='seconds'?(it.seconds||30):40,cost=it.sets*(work+it.rest);
      if(spent+cost>budget*1.15&&items.length>=2)continue;spent+=cost;items.push(it);
    }
  }
  if(q.fmt!=='series'){
    items=items.slice(0,q.fmt==='emom'?Math.min(4,Math.max(2,items.length)):Math.min(5,items.length));
    items.forEach(function(it){var b=bestSingle(it.slug),sec=exMeasure(it.slug)==='seconds',L=exLimits(it.slug),f=q.fmt==='emom'?0.55:0.5;
      var v=b?Math.max(sec?10:2,Math.round(b*f)):Math.max(sec?10:2,Math.round(L.start*(q.fmt==='emom'?0.8:0.7)));if(sec){v=Math.min(v,40);it.seconds=v;}else{it.repsMin=v;it.repsMax=v;}it.sets=1;it.rest=0;});
  }
  return items;
}
function quickTarget(it){return exMeasure(it.slug)==='seconds'?(it.seconds||20)+' s':(it.repsMax||it.repsMin||8)+' rep';}
function openQuick(preset){
  var q=S.ui.quick||(S.ui.quick={min:20,eq:(S.state.equip&&S.state.equip.length)?S.state.equip.slice():['Suelo','Barra','Paralelas'],focus:'Cuerpo completo',fmt:'series'});
  if(preset)q.fmt=preset;
  q.items=genQuick(q);
  var ch=function(key,vals,lab,multi){return '<div class="field"><span class="label">'+lab+'</span><div class="chips">'+vals.map(function(v){var on=multi?q[key].indexOf(v)>=0:q[key]===v;return '<button class="chip" data-q="'+key+'" data-v="'+esc(String(v))+'" aria-pressed="'+on+'">'+esc(key==='min'?v+' min':key==='fmt'?{series:'Series',emom:'EMOM',amrap:'AMRAP'}[v]:v)+'</button>';}).join('')+'</div></div>';};
  var h='<div class="sh"><h3 class="grow">Entreno rápido</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb">';
  h+=ch('min',[10,15,20,30,45],'Tiempo')+ch('eq',EQUIP,'Material disponible',true)+ch('focus',Object.keys(FOCUS),'Qué quieres entrenar')+ch('fmt',['series','emom','amrap'],'Formato');
  h+='<p class="small muted">'+({series:'Series normales con descanso y progresión automática.',emom:'EMOM: al empezar cada minuto haces el ejercicio que toca y descansas lo que sobre. Rotan en orden.',amrap:'AMRAP: tantas rondas del circuito como puedas en el tiempo marcado, sin descanso fijo.'})[q.fmt]+' Ejercicios elegidos según tus marcas.</p>';
  if(!q.items.length)h+='<div class="banner warn">Con ese material no encuentro ejercicios para este objetivo. Marca más material.</div>';
  else h+='<div class="card flat"><ol class="small" style="margin:0;padding-left:20px;display:flex;flex-direction:column;gap:6px">'+q.items.map(function(it){return '<li><button class="btn ghost" style="min-height:0;padding:0;text-align:left;font-weight:500" data-ex="'+esc(it.slug)+'">'+esc(exName(it.slug))+'</button> <span class="num muted">'+(q.fmt==='series'?itemTarget(it)+' · desc. '+it.rest+' s':quickTarget(it))+'</span></li>';}).join('')+'</ol></div>';
  if(q.items.length)h+='<div class="row wrap"><button class="btn primary grow" data-act="quick-go">Empezar</button>'+(q.fmt==='series'?'<button class="btn" data-act="quick-save">Guardar como sesión</button>':'')+'</div>';
  modal(h+'</div>',{label:'Entreno rápido'});
}
function quickGo(){
  var q=S.ui.quick;if(!q||!q.items.length)return;if(S.open){toast('Termina primero el entreno en curso.');return;}
  S.state.equip=q.eq.slice();saveState();closeModal();
  var nm=(q.fmt==='series'?'Rápido':q.fmt.toUpperCase())+' · '+q.focus+' · '+q.min+' min',items=clone(q.items);
  if(q.fmt==='series')items.forEach(function(it){var pr=prescription(it);it.target=pr.target;it.prest=pr.rest;it.pload=pr.load;it.phase=pr.phase;});
  else items.forEach(function(it){var v=exMeasure(it.slug)==='seconds'?it.seconds:it.repsMax;it.target=[v];it.prest=0;it.pload=0;});
  S.open={id:uid(''),templateId:null,name:nm,startedAt:Date.now(),items:items,sets:[],restEndAt:0,restTotal:0};
  if(q.fmt!=='series'){S.open.mode=q.fmt;S.open.minutes=q.min;S.open.tStart=null;S.open.rounds=0;S.open.partial=0;S.open.fail={};S.open.logged=0;}
  saveOpen();S.ui.activeIx=0;S.ui.draft=null;openSession();
}
/* ====== EMOM y AMRAP ====== */
function timedState(o){
  if(!o.tStart)return {phase:'ready'};var now=Date.now();
  if(now<o.tStart)return {phase:'count',c:Math.ceil((o.tStart-now)/1000)};
  var el=(now-o.tStart)/1000,tot=o.minutes*60;
  if(el>=tot)return {phase:'end',el:tot};
  return {phase:'run',el:el,left:tot-el,min:Math.floor(el/60),secInMin:el%60};
}
function emomLog(o,upto){
  while(o.logged<upto&&o.logged<o.minutes){var m=o.logged,k=m%o.items.length,it=o.items[k];
    if(!o.fail[m]){var s={ix:k,slug:it.slug,n:setsDone(k).length+1,load:0,at:o.tStart+(m+1)*60000,minute:m};if(exMeasure(it.slug)==='seconds')s.seconds=it.target[0];else s.reps=it.target[0];o.sets.push(s);}
    o.logged++;}
}
function renderTimed(o){
  var st=timedState(o),h='<div class="body" id="ss-body">',em=o.mode==='emom';
  h+='<section class="card accent" aria-label="Temporizador"><div class="label">'+(em?'EMOM · '+o.minutes+' min':'AMRAP · '+o.minutes+' min')+'</div>';
  if(st.phase==='ready'){h+='<p class="small">'+(em?'Cada minuto: haz el ejercicio que toca y descansa el resto. Si no llegas, marca «Fallé este minuto».':'Haz rondas completas del circuito sin parar. Pulsa «Ronda hecha» al acabar cada una.')+'</p><button class="btn primary big" data-ss="timed-start">▶ Empezar (cuenta atrás 5 s)</button>';}
  else if(st.phase==='end'){h+='<div class="hold-t num" style="color:var(--ok)">FIN</div><p class="small num">'+(em?(o.minutes-Object.keys(o.fail).length)+' de '+o.minutes+' minutos completados':plural(o.rounds,'ronda','rondas')+(o.partial?' + '+o.partial+' rep':''))+'</p>'+(em?'':'<div class="field"><span class="label">Repeticiones de la ronda a medias (opcional)</span><input class="input" id="amrap-partial" inputmode="numeric" value="'+(o.partial||'')+'"></div>')+'<button class="btn primary big" data-ss="finish">Guardar entreno</button>';}
  else{
    h+='<div class="hold-t num" id="tm-big">'+(st.phase==='count'?st.c:'0:00')+'</div><div class="hold-goal" id="tm-sub">'+(st.phase==='count'?'Preparado':'')+'</div><div class="pbar" style="height:10px"><i id="tm-bar" style="width:0%"></i></div>';
    if(em)h+='<div class="hold" style="margin-top:8px"><div class="label">Este minuto</div><div id="tm-ex" style="font-family:var(--font-label);font-size:1.3rem;text-transform:uppercase"></div></div><button class="btn sm" data-ss="emom-fail" id="tm-fail">Fallé este minuto</button>';
    else h+='<div class="kpi" style="align-items:center"><b class="num" id="tm-rounds">'+o.rounds+'</b><span class="small muted">rondas</span></div><button class="btn primary big" data-ss="amrap-round">+ Ronda hecha</button><button class="btn sm ghost" data-ss="amrap-undo" style="align-self:flex-start">Deshacer ronda</button>';
  }
  h+='</section><section class="card flat"><div class="label">'+(em?'Rotación':'Circuito')+'</div><ol class="small" style="margin:0;padding-left:20px;display:flex;flex-direction:column;gap:4px">'+o.items.map(function(it){return '<li>'+KPV.th(it.slug)+'<span class="circ">'+esc(exName(it.slug))+' · <b class="num">'+(exMeasure(it.slug)==='seconds'?it.target[0]+' s':it.target[0]+' rep')+'</b></span></li>';}).join('')+'</ol></section>';
  if(st.phase!=='end')h+='<button class="btn" data-ss="finish">Terminar antes de tiempo</button>';
  h+='<button class="btn ghost" data-ss="discard" style="color:var(--danger)">Descartar entreno</button></div>';
  return h;
}
function tickTimed(o){
  var st=timedState(o),big=$('tm-big'),sub=$('tm-sub'),bar=$('tm-bar');
  if(st.phase==='count'){if(big)big.textContent=st.c;if(st.c!==o._c){o._c=st.c;tone(660,0.09);}return;}
  if(st.phase==='end'){if(!o._ended){o._ended=true;say(o.mode==='emom'?'Fin del EMOM. ¡Buen trabajo!':'¡Tiempo! Fin del AMRAP.');if(o.mode==='emom')emomLog(o,o.minutes);saveOpen();tone(880,0.2);setTimeout(function(){tone(1174,0.4);},220);vib([200,100,200]);renderSession();}return;}
  if(st.phase!=='run')return;
  if(!o._go){o._go=true;tone(1046,0.3,0.18);vib(80);if(o.mode!=='emom')say('¡Vamos! AMRAP de '+o.minutes+' minutos.');}
  if(o.mode==='emom'){
    var rem=60-st.secInMin;if(big)big.textContent=Math.ceil(rem);if(sub)sub.textContent='Minuto '+(st.min+1)+' de '+o.minutes;if(bar)bar.style.width=(st.secInMin/60*100)+'%';
    var it=o.items[st.min%o.items.length],ex=$('tm-ex');if(ex)ex.textContent=exName(it.slug)+' × '+(exMeasure(it.slug)==='seconds'?it.target[0]+' s':it.target[0]);
    var fb=$('tm-fail');if(fb)fb.setAttribute('aria-pressed',!!o.fail[st.min]);
    if(st.min>o.logged){emomLog(o,st.min);saveOpen();}
    if(st.min!==o._m){o._m=st.min;if(st.min>0){tone(1046,0.25,0.18);vib(80);}say('Minuto '+(st.min+1)+': '+spoken(it.slug)+', '+(exMeasure(it.slug)==='seconds'?it.target[0]+' segundos':it.target[0]+' repeticiones'));}
    var c=Math.ceil(rem);if(c<=3&&c!==o._cc){o._cc=c;tone(660,0.08);}
  }else{
    if(big)big.textContent=fmtClock(st.left);if(sub)sub.textContent='Quedan';if(bar)bar.style.width=(st.el/(o.minutes*60)*100)+'%';
    var mm=Math.floor(st.el/60);if(mm!==o._m){o._m=mm;if(mm>0)tone(880,0.1);var tot=o.minutes;if(mm>0&&tot>=6&&mm===Math.floor(tot/2))say('Mitad del tiempo');else if(mm>0&&mm===tot-1)say('Último minuto');}
  }
}

function renderSession(){
  if(!S.ui.session||!S.open){return;}
  if(FO.activo()){FO.pinta();return;}
  var o=S.open,ov=$('overlay'),h='';
  h+='<div class="bar"><button class="btn sm ghost" data-ss="back" aria-label="Salir sin terminar">← Salir</button><div class="grow" style="text-align:center"><h3>'+esc(o.name)+'</h3></div><span class="num muted" id="elapsed" aria-label="Tiempo transcurrido">0:00</span></div><div class="body" id="ss-body">';
  if(o.mode){ov.hidden=false;ov.className='overlay';ov.innerHTML=h+renderTimed(o);KPV.vivo(ov);tickSession();return;}
  var rem=o.restEndAt?Math.ceil((o.restEndAt-Date.now())/1000):0;
  /* avance: un trozo por serie */
  h+='<div class="avance" role="img" aria-label="'+o.sets.length+' series hechas">'+o.items.map(function(it,ix){var d=setsDone(ix).length,x='';for(var i=0;i<Math.max(it.sets,d);i++)x+='<i class="'+(i<d?'ok':ix===S.ui.activeIx&&i===d?'ya':'')+'"></i>';return '<span>'+x+'</span>';}).join('')+'</div>';
  if(rem>0){
    var ai=o.items[S.ui.activeIx],ad=setsDone(S.ui.activeIx).length,as=exMeasure(ai.slug)==='seconds',at=(ai.target&&ai.target.length)?ai.target[Math.min(ad,ai.target.length-1)]:(ai.seconds||ai.repsMax||8);
    h+='<section class="card accent descansa" aria-label="Descanso"><div class="row"><span class="aro-c gr"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="aro-b" stroke-width="8"/><circle cx="60" cy="60" r="52" class="aro-v" id="rest-aro" stroke-width="8" stroke-dasharray="326.7" stroke-dashoffset="0" transform="rotate(-90 60 60)"/></svg><b class="timer" id="rest-time">'+fmtClock(rem)+'</b></span><div class="grow"><div class="label">Después</div><b>'+esc(spoken(ai.slug))+'</b><p class="small muted num">Serie '+(ad+1)+' de '+ai.sets+' · '+at+(as?' s':' rep')+'</p></div>'+KPV.th(ai.slug,'g')+'</div><div class="row"><button class="btn sm grow" data-ss="rest-" aria-label="Quitar 15 segundos">−15</button><button class="btn sm grow" data-ss="rest+" aria-label="Añadir 15 segundos">+15</button><button class="btn sm primary grow" data-ss="rest-skip">Saltar</button></div></section>';
  }
  o.items.forEach(function(it,ix){
    var done=setsDone(ix),complete=completo(ix),active=ix===S.ui.activeIx,sec=exMeasure(it.slug)==='seconds';
    h+='<section class="ex'+(active?' active':'')+(complete?' done':'')+'"><button class="hd" data-ss="open" data-ix="'+ix+'" aria-expanded="'+active+'"><span class="ix">'+(complete?'✓':(ix+1))+'</span><span class="grow"><b>'+esc(exName(it.slug))+'</b>'+(it.ss?' <span class="tag">Superserie</span>':'')+'<br><span class="small muted num">'+esc(progLine(it))+' · hechas '+done.length+'/'+it.sets+'</span>'+(it.phase&&!o.test&&!o.des?' <span class="phase p'+it.phase+'">'+faseDe(it.slug,it.phase)+'</span>':'')+'</span></button>';
    if(active&&it.b&&it.b!=='max'){h+='<div class="bd"><p class="small muted">'+esc(it.k&&it.k.o||'')+'. Este bloque se hace a pantalla completa, con su reloj.</p><button class="btn primary" data-fo="foco1" data-v="'+ix+'">Abrir el bloque</button></div>';}
    else if(active){
      var d=draftFor(ix),hist=lastSetsFor(it.slug);
      h+='<div class="bd">';
      var fg=KPV.figura(it.slug,2.1),cm=KPV.camDe(it.slug)&&!S.ui.hold;
      if(fg&&!(S.ui.hold&&S.ui.hold.ix===ix))h+='<div class="fig ch" data-ex="'+esc(it.slug)+'" role="button" aria-label="Ver la ficha del ejercicio">'+fg+'</div>';
      if(cm)h+='<button class="btn cam-b" data-ss="camara">'+ICAM+' '+(sec?'Cronometrar':'Contar')+' con la cámara</button>';
      if(!o.test)h+='<button class="btn sm ghost" data-ss="swap" style="align-self:flex-start;min-height:32px;padding:0">⇄ Cambiar ejercicio</button>'+botonVolver();
      if(hist)h+='<p class="small muted">Última vez ('+esc(fmtDate(hist.w.startedAt))+'): <span class="num">'+hist.sets.map(setText).join(' · ')+'</span></p>';
      if(done.length)h+='<div class="setchips">'+done.map(function(s,i){return '<span class="setchip num">'+(i+1)+'ª · '+esc(setText(s))+(s.cam?' <i class="cam-t">'+(s.cam.p?s.cam.p+' %':s.cam.l!=null?s.cam.l+' s limpios':'◉')+'</i>':'')+'</span>';}).join('')+'</div>';
      var tgt=(it.target&&it.target.length)?it.target[Math.min(done.length,it.target.length-1)]:(it.seconds||30);
      if(sec&&S.ui.hold&&S.ui.hold.ix===ix){
        h+='<div class="hold" role="timer" aria-live="off"><div class="label" id="hold-lbl">Preparado</div><div class="hold-t num" id="hold-t">3</div><div class="hold-goal small num">Objetivo '+tgt+' s'+(hist?' · mejor serie: '+bestSingle(it.slug)+' s':'')+'</div><div class="pbar" style="height:10px"><i id="hold-bar" style="width:0%"></i></div></div>';
        h+='<button class="btn primary big" data-ss="hold-stop">Parar y guardar</button><button class="btn sm ghost" data-ss="hold-cancel" style="align-self:flex-start">Cancelar intento</button>';
      }else if(sec&&!S.ui.manualHold){
        h+='<div class="field"><span class="label">Lastre (kg) · negativo si usas goma</span><div class="stepper"><button data-ss="step" data-f="load" data-d="-2.5" aria-label="Menos lastre">−</button><input id="in-load" inputmode="decimal" value="'+fmtN(d.load)+'" data-df="load" aria-label="Lastre en kilos, negativo si usas goma"><button data-ss="step" data-f="load" data-d="2.5" aria-label="Más lastre">+</button></div></div>';
        if(!o.test){var fl0=d.feel||'j';h+='<div class="field"><span class="label">¿Cómo ha ido la serie?</span><div class="row" role="group" aria-label="Sensación de la serie" style="gap:6px">'+[['f','Fácil'],['j','Justa'],['x','Al fallo']].map(function(f){return '<button class="chip grow" data-ss="feel" data-v="'+f[0]+'" aria-pressed="'+(fl0===f[0])+'">'+f[1]+'</button>';}).join('')+'</div></div>';}
        h+='<button class="btn primary big" data-ss="hold-start">▶ Empezar · objetivo '+tgt+' s</button>';
        h+='<p class="small muted">Cuenta atrás de 3 s, aviso al llegar al objetivo. Para cuando pierdas la forma: se guarda el tiempo real. Serie '+(done.length+1)+' de '+it.sets+'.</p>';
        h+='<div class="row wrap">'+(done.length?'<button class="btn sm ghost" data-ss="undo">Deshacer la última serie</button>':'')+'<button class="btn sm ghost" data-ss="manual-hold">Introducir segundos a mano</button></div>';
      }else{
      h+='<div class="two"><div class="field"><span class="label">'+(sec?'Segundos':'Repeticiones')+'</span><div class="stepper"><button data-ss="step" data-f="'+(sec?'seconds':'reps')+'" data-d="-'+(sec?5:1)+'" aria-label="Menos">−</button><input id="in-main" inputmode="numeric" value="'+(sec?d.seconds:d.reps)+'" data-df="'+(sec?'seconds':'reps')+'" aria-label="'+(sec?'Segundos':'Repeticiones')+'"><button data-ss="step" data-f="'+(sec?'seconds':'reps')+'" data-d="'+(sec?5:1)+'" aria-label="Más">+</button></div></div>';
        h+='<div class="field"><span class="label">Lastre (kg)</span><div class="stepper"><button data-ss="step" data-f="load" data-d="-2.5" aria-label="Menos lastre">−</button><input id="in-load" inputmode="decimal" value="'+fmtN(d.load)+'" data-df="load" aria-label="Lastre en kilos, negativo si usas goma"><button data-ss="step" data-f="load" data-d="2.5" aria-label="Más lastre">+</button></div></div></div>';
        h+='<p class="small muted">Con goma de asistencia, pon el lastre en negativo.</p>';
        if(!o.test){var fl=d.feel||'j';h+='<div class="field"><span class="label">¿Cómo ha ido la serie?</span><div class="row" role="group" aria-label="Sensación de la serie" style="gap:6px">'+[['f','Fácil'],['j','Justa'],['x','Al fallo']].map(function(f){return '<button class="chip grow" data-ss="feel" data-v="'+f[0]+'" aria-pressed="'+(fl===f[0])+'">'+f[1]+'</button>';}).join('')+'</div></div>';}
        h+='<button class="btn primary big" data-ss="log">'+(done.length>=it.sets?'Añadir serie extra':'Registrar serie '+(done.length+1)+' de '+it.sets)+'</button>';
        if(done.length)h+='<button class="btn sm ghost" data-ss="undo" style="align-self:flex-start">Deshacer la última serie</button>';
        if(sec)h+='<button class="btn sm ghost" data-ss="timer-hold" style="align-self:flex-start">Usar el cronómetro</button>';
      }
      h+='</div>';
    }
    h+='</section>';
  });
  h+='<button class="btn" data-ss="add">Añadir ejercicio a esta sesión</button><div class="row"><button class="btn primary grow" data-ss="finish">Terminar entreno</button></div><button class="btn ghost" data-ss="discard" style="color:var(--danger)">Descartar entreno</button></div>';
  var sc=$('ss-body'),y=sc&&renderSession.id===o.id?sc.scrollTop:0;renderSession.id=o.id;
  ov.hidden=false;ov.className='overlay';ov.innerHTML=h;$('ss-body').scrollTop=y;KPV.vivo(ov);
  avisoNativo();tickSession();
}
function tickSession(){
  if(!S.ui.session||!S.open)return;
  var el=$('elapsed');if(el)el.textContent=fmtClock((Date.now()-S.open.startedAt)/1000);
  var o=S.open,hd=S.ui.hold;
  if(o.mode){tickTimed(o);return;}
  if(o.bl||o.calT!=null)FO.tic();
  if(hd){
    var now=Date.now(),te=$('hold-t'),lb=$('hold-lbl'),bar=$('hold-bar');
    if(now<hd.go){var c=Math.ceil((hd.go-now)/1000);if(c!==hd.lastC){hd.lastC=c;tone(660,0.09);}if(te)te.textContent=c;if(lb)lb.textContent='Preparado';}
    else{
      if(!hd.started){hd.started=true;tone(1046,0.3,0.18);vib(80);say('¡Aguanta!');}
      var el2=(now-hd.go)/1000;if(te)te.textContent=Math.floor(el2);if(lb)lb.textContent=el2>=hd.target?'¡Objetivo superado! Aguanta si mantienes la forma':'Aguanta';
      if(bar)bar.style.width=Math.min(100,el2/hd.target*100)+'%';
      if(el2>=hd.target&&!hd.reached){hd.reached=true;say('Objetivo conseguido');tone(880,0.14);setTimeout(function(){tone(1174,0.25);},160);vib([100,60,120]);var hw=document.querySelector('.hold');if(hw)hw.classList.add('ok');}
    }
  }
  if(o.restEndAt){
    var rem=Math.ceil((o.restEndAt-Date.now())/1000);
    if(rem>0){var rt=$('rest-time');if(rt)rt.textContent=fmtClock(rem);var ra=$('rest-aro');if(ra)ra.setAttribute('stroke-dashoffset',(326.7*(1-Math.min(1,(o.restEndAt-Date.now())/1000/Math.max(1,o.restTotal||rem)))).toFixed(1));if(rem===10&&!o._r10&&(o.restTotal||0)>=25){o._r10=true;say('Diez segundos');}}
    else{ /* con la app en segundo plano avisa Android; y si el descanso acabó hace rato, ya no hace falta sonar */
      var calla=(NATIVE&&document.hidden)||Date.now()-o.restEndAt>4000,sonaba=WEB&&WEB.suena();o.restEndAt=0;ultAviso='';saveOpen();if(!calla){if(WEB&&sonaba)vib([200,100,200]);else beep();say('¡Vamos! '+(FO.activo()?FO.dice(S.ui.activeIx):sayTarget(S.ui.activeIx)));}renderSession();}
  }
}
setInterval(tickSession,100);
function readMainInputs(){
  var m=$('in-main'),l=$('in-load'),d=S.ui.draft;if(!d)return;
  if(m){var f=m.getAttribute('data-df');d[f]=Math.max(0,parseInt(m.value,10)||0);}
  if(l)d.load=num(l.value,0);
}
/* Qué toca después de una serie. En una superserie se alterna con la pareja y solo se descansa al cerrar la ronda */
function siguienteTras(ix){
  var o=S.open,it=o.items[ix];
  if(it.ss){
    var g=o.items.map(function(x,i){return x.ss===it.ss?i:-1;}).filter(function(i){return i>=0&&!completo(i);});
    if(g.length){var mn=Math.min.apply(null,g.map(function(i){return setsDone(i).length;})),c=g.filter(function(i){return setsDone(i).length===mn;}),nx=c.filter(function(i){return i>ix;})[0];if(nx!=null)return {ix:nx,sigue:true};return {ix:c[0],sigue:false};}
  }
  return {ix:completo(ix)?firstPending():ix,sigue:false};
}
/* Después de guardar una serie: descanso, ejercicio siguiente o final. rs0 fija el descanso en los bloques especiales */
function avanza(ix,rs0){
  var o=S.open,it=o.items[ix],foco=FO.activo();S.ui.draft=S.ui.draft&&S.ui.draft.ix===ix?S.ui.draft:null;
  if(o.items.every(function(x,i){return completo(i);})){o.restEndAt=0;S.ui.extra=false;if(!foco)toast('Sesión completa. Pulsa «Terminar entreno».');say('Sesión completa. ¡Buen trabajo!');}
  else{var sg=siguienteTras(ix),rs=rs0!=null?rs0:it.prest!=null?it.prest:(it.rest||0);if(sg.sigue)rs=Math.min(rs,15);o.restEndAt=rs?Date.now()+rs*1000:0;o.restTotal=rs;o._r10=false;if(sg.ix!==ix){S.ui.activeIx=sg.ix;S.ui.draft=null;S.ui.extra=false;}
    var a=o.items[S.ui.activeIx];if(rs)say((rs0!=null&&it.b?'':'Descansa '+rs+' segundos. ')+'Después: '+spoken(a.slug)+'.');else say(foco?FO.dice(S.ui.activeIx):sayTarget(S.ui.activeIx));}
  saveOpen();renderSession();
}
function logSet(deCamara){
  unlockAudio();if(!deCamara)readMainInputs();
  var o=S.open,ix=S.ui.activeIx,it=o.items[ix],d=draftFor(ix),sec=exMeasure(it.slug)==='seconds';
  var val=sec?d.seconds:d.reps;
  if(!val){toast(sec?'Pon los segundos que has aguantado':'Pon las repeticiones que has hecho');return;}
  var n=setsDone(ix).length+1,s={ix:ix,slug:it.slug,n:n,load:d.load||0,at:Date.now(),feel:d.feel||'j'};
  if(sec)s.seconds=val;else s.reps=val;if(d.cam)s.cam=d.cam;
  var rec=!o.test&&s.load>=0&&bestSingle(s.slug);
  var keepFeel=FO.activo()?null:d.feel;o.sets.push(s);o.ult=ix;S.ui.draft=null;if(keepFeel)draftFor(ix).feel=keepFeel;
  if(rec&&val>rec){vib([50,40,50,40,160]);if(!deCamara){toast('¡Récord! '+val+(sec?' s':' repeticiones'));fanfarria();}}else vib(25);
  avanza(ix);
}
function finishDialog(){
  readMainInputs();if(FO.activo()){S.ui.acaba=true;S.open.restEndAt=0;renderSession();return;}
  if(S.open.mode){var o=S.open,pi=$('amrap-partial');if(pi)o.partial=Math.max(0,parseInt(pi.value,10)||0);var st=timedState(o);if(o.mode==='emom'&&st.phase==='run')emomLog(o,st.min);
    if(!o.sets.length){modal('<div class="sb"><h3>Aún no hay nada registrado</h3><p class="muted">Haz al menos un minuto o una ronda, o descarta el entreno.</p><button class="btn primary" data-close="1">Entendido</button></div>',{center:true,label:'Sin series'});return;}}
  if(S.open.test&&S.open.sets.length){saveFinish(null,'');return;}
  if(!S.open.sets.length){modal('<div class="sb"><h3>Aún no has registrado ninguna serie</h3><p class="muted">Registra al menos una serie para guardar el entreno, o descártalo.</p><button class="btn primary" data-close="1">Entendido</button></div>',{center:true,label:'Sin series'});return;}
  modal('<div class="sh"><h3 class="grow">Terminar entreno</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb"><div class="field"><label for="eff">Esfuerzo percibido: <b id="eff-v" class="num">6</b>/10</label><input type="range" id="eff" min="1" max="10" step="1" value="6"></div><div class="field"><label for="fin-notes">Notas (opcional)</label><textarea class="input" id="fin-notes" maxlength="400" placeholder="Cómo te has sentido, qué mejorar…"></textarea></div><button class="btn primary big" data-ss="save-finish">Guardar entreno</button></div>',{label:'Terminar entreno'});
}
function saveFinish(eff,notes){
  var o=S.open;$('toast-host').innerHTML='';
  var w={id:o.id,templateId:o.templateId,name:o.name,startedAt:o.startedAt,endedAt:Date.now(),date:dateKey(o.startedAt),effort:eff,notes:notes,items:o.items,sets:o.sets,test:!!o.test};
  var res=[],prev=prBefore();
  if(o.test){var ts=o.sets[o.sets.length-1];if(ts)res.push(applyTest(ts.slug,ts.seconds||ts.reps||0));}
  if(o.mode){w.mode=o.mode;w.minutes=o.minutes;if(o.mode==='amrap'){w.rounds=o.rounds;w.partial=o.partial;}res.push({slug:o.items[0].slug,kind:'same',des:true,txt:o.mode==='emom'?'EMOM de '+o.minutes+' min: '+(o.minutes-Object.keys(o.fail).length)+' de '+o.minutes+' minutos completados.':'AMRAP de '+o.minutes+' min: '+plural(o.rounds,'ronda','rondas')+(o.partial?' + '+o.partial+' repeticiones':'')+'.'});}
  if(!o.test&&!o.des&&!o.mode)o.items.forEach(function(it,ix){if(it.k)return;var ss=o.sets.filter(function(s){return s.ix===ix;});if(ss.length)res.push(evaluateItem(it,ss,eff||6));});
  if(o.evo){evoAfter(o,res);w.evo=o.evo;}
  if(o.des){var dst=S.state.des[o.des];if(dst&&dst.done.indexOf(o.desDayN)<0){dst.done.push(o.desDayN);dst.doneAt=dst.doneAt||{};dst.doneAt[o.desDayN]=Date.now();}w.des=o.des;res.push({slug:o.items[0].slug,kind:'same',txt:'Día '+o.desDayN+' de 21 completado'+(dst&&dst.done.length>=21?'. ¡Desafío terminado!':'.'),des:true});}
  var up=S.state.plan;
  if(up&&!o.test){var vals=Object.keys(up.tpl).map(function(k){return up.tpl[k];});if(vals.indexOf(o.templateId)>=0){up.done=(up.done||0)+1;up.doneInPhase=(up.doneInPhase||0)+1;w.planId=up.id;w.planPhase=up.phase;}}
  if(o.carr){w.carr=o.carr;res.push({slug:o.items.filter(function(x){return x.b==='rut';})[0].slug,kind:o.carr.mj&&o.carr.antes?'master':'test',evo:1,k3:1,txt:M3.rutina(o.carr.rut).n+' en '+fmtClock(o.carr.t)+(o.carr.antes?o.carr.mj?', '+fmtClock(o.carr.antes-o.carr.t)+' menos que tu marca.':'. Tu marca sigue en '+fmtClock(o.carr.antes)+'.':'. Ya tienes fantasma al que perseguir.')});}
  if(o.ent)res=res.concat(M3.evalua(o,w));w.items=M3.poda(w.items);if(o.suelta)w.suelta=o.suelta;
  saveState();
  var prs={};o.sets.forEach(function(s){if((s.load||0)<0||s.parc)return;var v=s.seconds||s.reps||0;if(v>(prev[s.slug]||0)&&prev[s.slug]&&v>(prs[s.slug]||0))prs[s.slug]=v;});
  Object.keys(prs).forEach(function(k){res.unshift({slug:k,kind:'pr',v:prs[k],txt:'Nuevo récord: '+prs[k]+(exMeasure(k)==='seconds'?' s':' repeticiones')+' en una serie (antes '+prev[k]+').'});});
  w._ix0=window.KPCoach.indice(K);
  if(o.coach)w.coach=true;var ix0=w._ix0,rev=null,cie=w.ent&&w.ent.cierra;delete w._ix0;if(w.ent){w.ent.r=res.slice(0,6).map(function(r){return [r.slug,r.kind,r.txt];});delete w.ent.cierra;}S.workouts.push(w);sortWorkouts();saveWorkout(w);
  if(cie&&M3.planActivo())rev=M3.cierraSemana(M3.planActivo());if(o.ent&&M3.ent().hoy){delete M3.ent().hoy;saveState();}
  S.open=null;saveOpen();closeModal();
  S.ui.session=false;dropWake();$('overlay').hidden=true;$('overlay').innerHTML='';
  render();if(o.ent||o.suelta){KPV.ui.ultimo={w:w,res:res};P3.resumen(w,res,ix0,rev);}else showSummary(res,w,ix0);
}

/* ====== Puente con los módulos (vistas, coach y cámara) ====== */
var K={listo:function(){return iniciado;},estrena:estrena,apuntaPrueba:apuntaPrueba,S:S,EX:EX,estadoNuevo:estadoNuevo,conCuenta:function(){return Store.mode==='cloud'&&Store.user?Store.user.email||Store.user.name||'tu cuenta':'';},copiaTodo:textoCopia,pegaDatos:pegaDatos,importaPreguntando:importaPreguntando,empiezaDeCero:empiezaDeCero,entrar:function(){fuera(true);Store.lista.then(renderLogin);},irA:function(d){irA(d);},
  salta:function(){if(S.open){S.open.restEndAt=0;saveOpen();if(S.ui.session)renderSession();}},alarga:function(s){var o=S.open;if(!o||!(o.restEndAt>Date.now()))return;o.restEndAt=Math.max(Date.now()+1000,o.restEndAt+s*1000);if(s>0)o.restTotal=(o.restTotal||0)+s;saveOpen();tickSession();},EXMAP:EXMAP,LADDERS:LADDERS,EQUIP:EQUIP,SKILLS:SKILLS,NATIVE:NATIVE,esc:esc,$:$,modal:modal,closeModal:closeModal,ask:ask,toast:toast,plural:plural,fmtN:fmtN,fmtD:fmtD,uid:uid,dateKey:dateKey,
  exName:exName,exMeasure:exMeasure,exLimits:exLimits,bestSingle:bestSingle,newItem:newItem,levelPick:levelPick,itemTarget:itemTarget,chById:chById,chProgress:chProgress,chStepLabel:chStepLabel,spoken:spoken,
  saveState:saveState,saveWorkout:saveWorkout,sortWorkouts:sortWorkouts,render:function(){render();},say:say,tone:tone,vib:vib,fanfarria:fanfarria,unlockAudio:unlockAudio,takeWake:takeWake,dropWake:dropWake,nplug:nplug,nsafe:nsafe,empiezaCoach:empiezaCoach,ficha:openExDetail,pideMedidas:pideMedidas,clock:fmtClock,fmtDate:fmtDate,
  dev:miDev,guarda:function(k,v){Store.lsSet(k,v);},guardado:function(k){return Store.lsGet(k);},timedState:timedState,campana:function(){campana(0,.26);},abre:abreSesion,deshazCambio:deshazCambio,cambioPend:cambioPend,botonVolver:botonVolver,openSession:openSession,closeSession:closeSession,renderSession:renderSession,saveOpen:saveOpen,setsDone:setsDone,completo:completo,avanza:avanza,draftFor:draftFor,firstPending:firstPending,lastSetsFor:lastSetsFor,leeInputs:readMainInputs,saveFinish:saveFinish,sayTarget:sayTarget,avisoNativo:avisoNativo,tick:tickSession,
  guardaNivel:function(w){S.workouts.push(w);sortWorkouts();saveWorkout(w);},borraNivel:function(id){if(S.workouts.some(function(w){return w.id===id;}))dropWorkout(id);}};
var RT=window.KPRetos;RT.inicia(K);var CB=window.KPCombos;CB.inicia(K);window.KPRA.inicia(K);
var PT=window.KPPantalla,KPV=window.KPVistas,M3=window.KPMotor,P3=window.KPEntrenador,MP=window.KPMapa,FO=window.KPFoco;PT.inicia(K);KPV.inicia(K);window.KPVisor.inicia(K);window.KPSerie.inicia(K);window.KPCamara.inicia(K);M3.inicia(K);P3.inicia(K);MP.inicia(K);FO.inicia(K);if(WEB)WEB.inicia(K);if(!NATIVE)historial();

/* Sesión del entrenador: los números ya vienen puestos */
function abreSesion(o,tit){
  S.open=Object.assign({id:uid(''),templateId:null,startedAt:Date.now(),sets:[],restEndAt:0,restTotal:0},o);
  saveOpen();S.ui.activeIx=0;S.ui.draft=null;S.ui.acaba=S.ui.extra=false;S.ui.eff=null;unlockAudio();openSession();say('Empezamos: '+tit+'. '+(FO.activo()&&S.open.cal&&S.open.cal.length?'Primero, a calentar.':FO.dice(0)));
}

/* Entreno propuesto por el coach */
function empiezaCoach(r){
  if(S.open){toast('Termina primero el entreno en curso.');openSession();return;}
  if(!r||!r.items.length)return;var items=clone(r.items);items.forEach(prepara);
  S.open={id:uid(''),templateId:null,coach:true,name:'Coach · '+r.titulo,startedAt:Date.now(),items:items,sets:[],restEndAt:0,restTotal:0};
  saveOpen();S.ui.activeIx=0;S.ui.draft=null;openSession();unlockAudio();say('Empezamos: '+r.titulo+'. '+sayTarget(0));
}
/* Abre la cámara para el ejercicio activo y registra la serie al terminar */
function abreCamara(ix){
  var o=S.open;if(!o||!o.items[ix])return;var it=o.items[ix],tp=KPV.camDe(it.slug);if(!tp)return;var n=setsDone(ix).length;S.ui.activeIx=ix;S.ui.hold=null;o.restEndAt=0;saveOpen();
  window.KPCamara.abre({slug:it.slug,tipo:tp,meta:(it.target&&it.target.length)?it.target[Math.min(n,it.target.length-1)]:0,serie:'Serie '+(n+1)+' de '+Math.max(it.sets,n+1),marca:bestSingle(it.slug),
    fin:function(r){if(!S.open)return;S.ui.activeIx=ix;var d=draftFor(ix);if(r.seg)d.seconds=r.valor;else d.reps=r.valor;d.cam=r.seg?(r.jz?{s:1,l:r.jz.limpio,g:r.jz.media}:{s:1}):{p:r.prof,m:r.medias||0,r:r.ritmo};var se3=r.seg?null:window.KPSerie.sensacion(window.KPSerie.ultima(it.slug));if(se3)d.cam.v=Math.round(se3.cae*100);logSet(true);if(!r.seg&&S.open&&S.open.sets.length)window.KPSerie.anota(it.slug,S.open.sets[S.open.sets.length-1].load);
      if(r.seg&&r.jz&&S.open){var uj=S.open.sets[S.open.sets.length-1],pj=r.jz.peor,mal=pj&&pj.g>15;if(uj&&uj.slug===it.slug&&r.valor>=4&&r.jz.limpio<r.valor*.5){uj.feel='x';uj.vel=1;saveOpen();} /* con la línea rota más de la mitad del tiempo, el plan no sube */
        if(!(S.state.aj.cam||{}).muda)say(mal?plural(r.jz.limpio,'segundo limpio','segundos limpios')+' de '+r.valor+'. Lo peor, '+({tr:'la línea',ca:'la cadera',ro:'las rodillas',co:'los codos'})[pj.q]+': '+pj.g+' grados.':'Línea limpia.');}
      if(se3&&S.open){var us=S.open.sets[S.open.sets.length-1];if(us&&us.slug===it.slug){us.feel=se3.f;us.vel=1;saveOpen();}if(KPV.camDe&&!(S.state.aj.cam||{}).muda)say(se3.cae<.1?'Casi no has frenado. Te quedaban cuatro o más.':'Has frenado un '+Math.round(se3.cae*100)+' por ciento. Te quedaban '+se3.res.replace(/\d/g,function(x){return ['cero','una','dos','tres','cuatro'][+x]||x;})+'.');}
      toast((r.seg?r.valor+' s guardados'+(r.jz?' · '+r.jz.limpio+'\u00a0s limpios':''):plural(r.valor,'repetición guardada','repeticiones guardadas'))+(r.seg?'':' · recorrido '+r.prof+'\u00a0%'+(r.medias?' · '+plural(r.medias,'media','medias'):'')));},
    cierra:function(){if(S.ui.session)renderSession();}});
}
function prepara(it){var pr=prescription(it);it.target=pr.target;it.prest=pr.rest;it.pload=pr.load;it.phase=pr.phase;return it;}

/* ====== Render principal y rutas ====== */
function render(){
  var tabs=document.querySelectorAll('.tab');
  tabs.forEach(function(a){if(a.getAttribute('data-tab')===S.ui.tab)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  var m=$('main'),h='';
  if(S.ui.tab==='hoy')h=viewHoy();
  else if(S.ui.tab==='ejercicios')h=viewEjercicios();
  else if(S.ui.tab==='sesiones')h=viewSesiones();
  else if(S.ui.tab==='planes')h=viewPlanes();
  else h=viewPerfil();
  m.innerHTML=h;
  if(S.ui.tab==='ejercicios')refreshExList();
  PT.tras();KPV.vivo(m);KPV.centraCamino(m);if($('mp-v'))MP.monta();
  var ta=m.querySelector('.chips.tira [aria-pressed=true]');if(ta){var tl=ta.parentNode;tl.scrollLeft=ta.offsetLeft-tl.offsetLeft-(tl.clientWidth-ta.offsetWidth)/2;}
}
function route(){
  if(!S.state)return; /* todavía cargando o en la pantalla de entrar */
  var t=(location.hash||'').replace('#','');
  if(['hoy','ejercicios','planes','sesiones','perfil'].indexOf(t)===-1)t='hoy';
  if(S.ui.tab!==t&&$('modal').querySelector('.lateral'))closeModal();
  S.ui.tab=t;render();$('main').scrollTop=0;if(!NATIVE)document.title={hoy:'Hoy',ejercicios:'Ejercicios',planes:'Planes',sesiones:'Sesiones',perfil:'Perfil'}[t]+' · Kinetic Pro';
}
window.addEventListener('hashchange',route);
/* Cambia el tamaño: al girar la tablet, al plegar el móvil o al estirar la ventana */
if(window.KPTam)window.KPTam.al=function(){
  if(!S.state||!iniciado)return;
  if(S.ui.editor)return;if(S.ui.espejo)PT.alCambiar();else if(S.ui.session)renderSession();else if(!$('modal').innerHTML)render();else repinta();
};
/* Red de seguridad: si una acción falla en pleno entreno, la pantalla se pone al día con lo guardado en vez de quedarse parada */
window.addEventListener('error',function(ev){
  if(!ev.error||!S.ui.session||!S.open||Date.now()-(recompone.t||0)<1500)return;recompone.t=Date.now();setTimeout(recompone,0);
});
function recompone(){if(!S.ui.session||!S.open)return;try{S.ui.draft=null;renderSession();toast('Algo ha fallado, pero tus series están guardadas');}catch(e){closeSession();toast('Algo ha fallado. Reanuda el entreno: tus series están guardadas');}}
/* Repinta sin molestar: nunca mientras escribes, con una ventana abierta o entrenando */
function repinta(){
  if(!S.state||!iniciado)return;var a=document.activeElement;
  if(S.ui.espejo)return;
  if(S.ui.session||S.ui.editor||$('modal').innerHTML||(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)&&$('main').contains(a))){clearTimeout(repinta.t);repinta.t=setTimeout(repinta,2500);return;}
  render();
}
Store.onStatus=function(){if(S.ui.tab==='hoy'||S.ui.tab==='perfil')repinta();};
Store.onRemoto=function(){PT.alCambiar();if(!S.ui.espejo)repinta();};

/* ====== Eventos ====== */
document.addEventListener('input',function(e){
  var t=e.target;
  if(t.id==='q'){S.ui.q=t.value;refreshExList();}
  else if(t.id==='eff'){var v=$('eff-v');if(v)v.textContent=t.value;}
  else if(t.hasAttribute&&t.hasAttribute('data-df')){readMainInputs();}
  else if(t.hasAttribute&&t.hasAttribute('data-ei')){
    var ed=S.ui.editor;if(!ed)return;var it=ed.t.items[parseInt(t.getAttribute('data-ei'),10)],f=t.getAttribute('data-ef');
    var v2=parseInt(t.value,10);if(it&&isFinite(v2))it[f]=Math.max(f==='rest'?0:1,v2);
  }
});
/* En Android, si dejas el dedo medio segundo en un botón, el navegador lo toma por pulsación larga y no hace nada al soltar.
   Entrenando se aprieta así: al levantar el dedo sobre el mismo botón, vale como un toque */
(function(){
  var b=null,t=0,dedo=false,q=function(e){return e.target.closest&&e.target.closest('button');};
  document.addEventListener('pointerdown',function(e){dedo=e.pointerType==='touch';b=null;},true);
  document.addEventListener('contextmenu',function(e){var x=q(e);b=null;if(!dedo||!x||x.disabled||x.hasAttribute('data-st'))return;e.preventDefault();b=x;},true);
  document.addEventListener('click',function(){t=performance.now();},true);
  document.addEventListener('pointerup',function(e){var x=b,h=performance.now();b=null;if(!x||q(e)!==x)return;setTimeout(function(){if(t<h&&x.isConnected&&!x.disabled)x.click();},40);},true);
  document.addEventListener('pointercancel',function(){b=null;},true);
})();
document.addEventListener('click',function(e){
  var t=e.target,el;
  if(t.getAttribute&&t.getAttribute('data-scrim')&&!$('modal').onclick){closeModal();return;}
  if((el=t.closest('[data-close]'))){closeModal();return;}
  if((el=t.closest('[data-tef]'))){S.ui.tePhase=parseInt(el.getAttribute('data-tef'),10);el.parentNode.querySelectorAll('[data-tef]').forEach(function(b){b.setAttribute('aria-pressed',b===el);});return;}
  if((el=t.closest('[data-q]'))){var qk=el.getAttribute('data-q'),qv=el.getAttribute('data-v'),q=S.ui.quick;if(qk==='eq'){var ii=q.eq.indexOf(qv);if(ii>=0)q.eq.splice(ii,1);else q.eq.push(qv);}else q[qk]=qk==='min'?parseInt(qv,10):qv;openQuick();return;}
  if((el=t.closest('[data-pftab]'))){S.ui.pftab=el.getAttribute('data-pftab');render();return;}
  if((el=t.closest('[data-cal]'))){S.ui.calM=Math.min(0,(S.ui.calM||0)+parseInt(el.getAttribute('data-cal'),10));render();return;}
  if((el=t.closest('[data-ptab-go]'))){S.ui.ptab=el.getAttribute('data-ptab-go');closeModal();if(location.hash==='#planes'){render();$('main').scrollTop=0;}else location.hash='#planes';return;}
  if((el=t.closest('[data-ptab]'))){S.ui.ptab=el.getAttribute('data-ptab');render();$('main').scrollTop=0;return;}
  if((el=t.closest('[data-group]'))){S.ui.group=el.getAttribute('data-group');render();return;}
  if((el=t.closest('[data-cat]'))){S.ui.cat=el.getAttribute('data-cat');refreshExList();return;}
  if((el=t.closest('[data-band]'))){S.ui.band=el.getAttribute('data-band');refreshExList();return;}
  if((el=t.closest('[data-ex]'))){openExDetail(el.getAttribute('data-ex'));return;}
  if((el=t.closest('[data-addto]'))){closeModal();chooseTemplate(el.getAttribute('data-addto'));return;}
  if((el=t.closest('[data-addtpl]'))){
    var tp=S.state.templates.filter(function(x){return x.id===el.getAttribute('data-addtpl');})[0];
    if(tp){tp.items.push(newItem(el.getAttribute('data-slug')));saveState();closeModal();toast('Añadido a «'+tp.name+'»');}
    return;
  }
  if((el=t.closest('[data-hist]'))){var id=el.getAttribute('data-hist');S.ui.openHist=S.ui.openHist===id?null:id;render();return;}
  if((el=t.closest('[data-ed]'))){editorAction(el);return;}
  if((el=t.closest('[data-ss]'))){sessionAction(el);return;}
  if((el=t.closest('[data-e3]'))){P3.accion(el.getAttribute('data-e3'),el);return;}
  if((el=t.closest('[data-mp]'))){MP.accion(el.getAttribute('data-mp'),el);return;}
  if((el=t.closest('[data-fo]'))){FO.accion(el.getAttribute('data-fo'),el);return;}
  if((el=t.closest('[data-kv]'))){KPV.accion(el.getAttribute('data-kv'),el);return;}
  if((el=t.closest('[data-act]'))){mainAction(el);return;}
});
function mainAction(el){
  var a=el.getAttribute('data-act'),id=el.getAttribute('data-id');
  if(a==='start'){startWorkout(id);}
  else if(a==='voice-toggle'){S.state.voice=el.checked;saveState();if(el.checked){unlockAudio();say('Voz activada',true);}else hush();}
  else if(a==='estreno-cam'){closeModal();eligeCamara();}
  else if(a==='avisos-on'){var nv=nplug('Nativo');if(nv)nv.pideAvisos().then(estadoMovil).catch(function(){});}
  else if(a==='pon-widget'){var nw=nplug('Nativo');if(nw)nw.ponWidget().then(function(r){if(!r.ok)toast('Tu pantalla de inicio no deja ponerlo desde aquí');setTimeout(estadoMovil,1500);}).catch(function(){});}
  else if(a==='voice-test'){unlockAudio();beep();say('Hola. Soy la voz de tus entrenos. ¡Vamos a por ello!',true);}
  else if(a==='resume'){openSession();suenaOtraVez();}
  else if(a==='discard-open'){ask('¿Descartar el entreno en curso?','Se borrarán las series que has registrado en él.','Descartar',true).then(function(ok){if(ok){S.open=null;saveOpen();render();toast('Entreno descartado');}});}
  else if(a==='new-template'){openEditor(null);}
  else if(a==='edit-template'){openEditor(S.state.templates.filter(function(x){return x.id===id;})[0]);}
  else if(a==='dup-template'){var s=S.state.templates.filter(function(x){return x.id===id;})[0];if(s){var c=clone(s);c.id=uid('t-');c.name=s.name+' (copia)';S.state.templates.push(c);saveState();render();toast('Sesión duplicada');}}
  else if(a==='del-template'){var tt=S.state.templates.filter(function(x){return x.id===id;})[0];if(tt)ask('¿Eliminar «'+tt.name+'»?','Los entrenos que ya hiciste con ella se conservan en tu historial.','Eliminar',true).then(function(ok){if(ok){S.state.templates=S.state.templates.filter(function(x){return x.id!==id;});saveState();render();}});}
  else if(a==='del-workout'){ask('¿Eliminar este entreno?','Se quitará de tu historial y de tus marcas.','Eliminar',true).then(function(ok){if(ok){dropWorkout(id);S.ui.openHist=null;render();}});}
  else if(a==='start-plan'){var ph=parseInt(el.getAttribute('data-phase'),10)||0,go=function(){closeModal();startPlan(id,ph);render();toast('Programa activado: lo verás en Hoy');};if(S.state.plan)ask('¿Cambiar de programa?','Se deja el programa actual. Tu historial y tu progresión se conservan.','Cambiar',false).then(function(ok){if(ok)go();});else go();}
  else if(a==='quit-plan'){closeModal();ask('¿Dejar el programa?','Sus sesiones se quedan en Sesiones y tu historial no se borra.','Dejar',true).then(function(ok){if(ok){S.state.plan=null;saveState();render();}});}
  else if(a==='open-program'){openProgram(id);}
  else if(a==='med-ok'){var mk=num($('me-kg').value,NaN),mc=Math.round(num($('me-cm').value,NaN));if(!(mk>20&&mk<300)){toast('Pon un peso válido en kilos');return;}if(!(mc>=120&&mc<=230)){toast('Pon la altura en centímetros, por ejemplo 175');return;}
    if(Math.abs(mk-M3.peso())>.05){S.state.body=S.state.body||[];S.state.body.push({t:Date.now(),kg:Math.round(mk*10)/10});}S.state.aj.alt=mc;saveState();closeModal();if(S.ui.medCb)S.ui.medCb();S.ui.medCb=null;}
  else if(a==='fig'){S.state.aj.fig=el.getAttribute('data-v');saveState();if(S.state.aj.fig==='2d')window.KPVisor.apaga();else window.KPVisor.enciende().then(function(ok){if(!ok)toast('Este aparato no puede mostrar el 3D');});render();}
  else if(a==='bw-add'){var kg=num($('bw').value,NaN);if(!(kg>20&&kg<300)){toast('Pon un peso válido en kilos');return;}S.state.body=S.state.body||[];S.state.body.push({t:Date.now(),kg:Math.round(kg*10)/10});saveState();render();toast('Peso guardado');}
  else if(a==='bw-del'){var tt=parseInt(id,10);S.state.body=(S.state.body||[]).filter(function(x){return x.t!==tt;});saveState();render();}
  else if(a==='quick'){openQuick(el.getAttribute('data-fmt'));}
  else if(a==='quick-go'){quickGo();}
  else if(a==='quick-save'){var q=S.ui.quick;var t={id:uid('t-'),name:'Rápido · '+q.focus+' · '+q.min+' min',notes:'Generado con Entreno rápido',items:clone(q.items)};S.state.templates.push(t);saveState();closeModal();render();toast('Sesión guardada');}
  else if(a==='lt-open'){openLevelTest();}
  else if(/^login-(google|email|new|reset|skip|ver|inicio|portada|vuelve)$/.test(a)){loginAction(a);}
  else if(a==='login-open'){closeModal();Store.lista.then(renderLogin);}
  else if(a==='sin-esperar'){arranca({state:null,open:null,workouts:[]});}
  else if(a==='logout'){ask('¿Cerrar sesión?','Tus datos siguen en la nube. En '+AQUI+' se borrará la copia local hasta que vuelvas a entrar. Las series en 3D solo se guardan aquí: esas se borran del todo.','Cerrar sesión',true).then(function(ok){if(ok){toast('Guardando y cerrando sesión…');Store.signOut().then(function(){location.reload();});}});}
  else if(a==='lt-skip'){S.state.onboarded=true;S.state.aj.libre=1;saveState();render();}
  else if(a==='ver-coach'){S.ui.verCoach=true;render();}
  else if(a==='lt-save'){saveLevelTest();}
  else if(a==='se-edit'){openSetEdit(id,parseInt(el.getAttribute('data-i'),10));}
  else if(a==='se-save'||a==='se-del'){var w=S.workouts.filter(function(x){return x.id===id;})[0],si=parseInt(el.getAttribute('data-i'),10);if(!w)return;
    if(a==='se-del'){w.sets.splice(si,1);}else{var sv=w.sets[si],v=parseInt($('se-v').value,10);if(!(v>=0)){toast('Pon un número válido');return;}if(sv.seconds!=null&&!sv.reps)sv.seconds=v;else sv.reps=v;sv.load=num($('se-l').value,0);sv.edited=true;}
    if(!w.sets.length)dropWorkout(id);else saveWorkout(w);closeModal();render();toast(a==='se-del'?'Serie borrada':'Serie corregida');}
  else if(a==='te-open'){closeModal();openTargetEdit(el.getAttribute('data-slug'));}
  else if(a==='te-save'){var sl=el.getAttribute('data-slug'),arr=($('te-t').value||'').split(/[,;\s]+/).map(function(x){return parseInt(x,10);}).filter(function(x){return x>0;});
    var pg=S.state.prog[sl]||(S.state.prog[sl]={phase:1,fails:0,sessions:0,load:0,best:0});if(arr.length)pg.target=arr;pg.phase=S.ui.tePhase||1;var rr=parseInt($('te-r').value,10);pg.rest=rr>0?rr:null;pg.load=num($('te-l').value,0);pg.fails=0;pg.ctx={};pg.man=true;saveState();closeModal();toast('Objetivo ajustado');openExDetail(sl);}
  else if(a==='te-reset'){var sl2=el.getAttribute('data-slug');delete S.state.prog[sl2];saveState();closeModal();toast('Progresión reiniciada');openExDetail(sl2);}
  else if(a==='rev-one'){S.ui.revForce=el.getAttribute('data-slug');S.ui.revD=null;closeModal();openReview();}
  else if(a==='review'){S.ui.revD=null;openReview();}
  else if(a==='only-unrev'){S.ui.onlyUnrev=!S.ui.onlyUnrev;render();}
  else if(a==='rev-d'){S.ui.revD=Math.max(1,Math.min(10,Math.round(((S.ui.revD||5)+parseFloat(el.getAttribute('data-v')))*2)/2));openReview();}
  else if(a==='rev-ok'||a==='rev-hide'){S.state.rev=S.state.rev||{};var rs=S.ui.revSlug;S.state.rev[rs]=a==='rev-hide'?{hide:true}:{ok:true,d:S.ui.revD};S.ui.revD=null;saveState();applyRev();if(S.ui.revForce){var fs=S.ui.revForce;S.ui.revForce=null;closeModal();toast(a==='rev-hide'?'Ejercicio oculto':'Nivel guardado');if(a!=='rev-hide')openExDetail(fs);else render();}else openReview();}
  else if(a==='rev-skip'){S.ui.revSkipped=S.ui.revSkipped||{};S.ui.revSkipped[S.ui.revSlug]=1;S.ui.revD=null;openReview();}
  else if(a==='unhide-all'){var rv=S.state.rev||{};Object.keys(rv).forEach(function(k){if(rv[k].hide)delete rv[k];});saveState();applyRev();render();toast('Ejercicios recuperados');}
  else if(a==='hide-banner'){S.ui.hideBanner=true;render();}
  else if(a==='evo-start'){evoStartWorkout(id);}
  else if(a==='evo-level'){var ev=evoById(id);S.state.evo[id]={idx:evoPlace(ev,el.getAttribute('data-mode')),n:0,startedAt:Date.now()};saveState();closeModal();evoStartWorkout(id);}
  else if(a==='evo-reset'){ask('¿Reiniciar esta rutina EVO?','Volverás a elegir el nivel inicial. Tu historial no se borra.','Reiniciar',true).then(function(ok){if(ok){delete S.state.evo[id];saveState();render();}});}
  else if(a==='des-start'){desStart(id);}
  else if(a==='des-reset'){ask('¿Reiniciar el desafío?','Vuelves al día 1. Tu historial no se borra.','Reiniciar',true).then(function(ok){if(ok){delete S.state.des[id];saveState();render();}});}
  else if(a==='next-phase'){var cur=planInfo();setPhase(cur.up.phase+1);render();toast('Fase '+(cur.up.phase+1)+': '+cur.p.phases[cur.up.phase].name);}
  else if(a==='repeat-phase'){setPhase(planInfo().up.phase);render();toast('Fase reiniciada');}
  else if(a==='toggle-ch'){var ix=S.state.challenges.indexOf(id);if(ix>=0)S.state.challenges.splice(ix,1);else S.state.challenges.push(id);saveState();render();}
  else if(a==='test'){closeModal();startTest(el.getAttribute('data-slug'));}
  else if(a==='cam-elige'){eligeCamara();}
  else if(a==='test-cam'){var sc=el.getAttribute('data-slug');if(S.open){toast('Termina o descarta primero el entreno en curso.');openSession();return;}closeModal();startTest(sc);abreCamara(0);}
  else if(a==='swap'){
    var from=el.getAttribute('data-from'),to=el.getAttribute('data-to'),tid=el.getAttribute('data-tpl'),tp=S.state.templates.filter(function(x){return x.id===tid;})[0];
    if(tp){tp.items.forEach(function(it){if(it.slug===from){var ni=newItem(to);it.slug=to;it.sets=it.sets||3;if(ni.seconds){it.seconds=ni.seconds;delete it.repsMin;delete it.repsMax;}else{it.repsMin=ni.repsMin;it.repsMax=ni.repsMax;delete it.seconds;}}});saveState();el.disabled=true;el.textContent='Cambiado en «'+tp.name+'»';render();}
    else toast('Añádelo desde su ficha en Ejercicios');
  }
  else if(a==='add-load'){var sl=el.getAttribute('data-slug'),pg=S.state.prog[sl];if(pg){pg.load=Math.round(((pg.load||0)+2.5)*10)/10;pg.phase=1;pg.rest=null;pg.fails=0;pg.target=null;pg.ctx={};delete pg.man;saveState();el.disabled=true;el.textContent='Lastre: '+fmtN(pg.load)+' kg desde el inicio del rango';}}
  else if(a==='export'){doExport();}
  else if(a==='import'){doImportDialog();}
  else if(a==='copy-export'){
    var msg=$('exp-msg');
    try{navigator.clipboard.writeText(doExport.txt).then(function(){msg.textContent='Copiado.';},function(){msg.textContent='No se pudo copiar. Selecciona el texto de arriba y cópialo a mano.';});}catch(err){msg.textContent='No se pudo copiar. Selecciona el texto de arriba y cópialo a mano.';}
  }
  else if(a==='file-export'){saveExport();}
  else if(a==='do-import'){importa($('imp-txt').value);}
}
/* Una superserie necesita al menos dos ejercicios seguidos */
function limpiaSS(l){l.forEach(function(x,i){if(x.ss&&!((l[i-1]&&l[i-1].ss===x.ss)||(l[i+1]&&l[i+1].ss===x.ss)))delete x.ss;});}
function editorAction(el){
  var a=el.getAttribute('data-ed'),ed=S.ui.editor;if(!ed)return;
  syncEditorFields();
  var i=parseInt(el.getAttribute('data-i'),10),t=ed.t;
  if(a==='cancel'){salEditor();}
  else if(a==='add'){openPicker(function(slug){syncEditorFields();t.items.push(newItem(slug));renderEditor();});}
  else if(a==='rm'){t.items.splice(i,1);limpiaSS(t.items);renderEditor();}
  else if(a==='ss'){var p1=t.items[i],p2=t.items[i+1];if(p1.ss&&p1.ss===p2.ss){delete p2.ss;t.items.slice(i+2).forEach(function(x){if(x.ss===p1.ss)delete x.ss;});}else{var gs=p1.ss||uid('s');p1.ss=gs;p2.ss=gs;}limpiaSS(t.items);renderEditor();}
  else if(a==='up'&&i>0){var x=t.items[i];t.items[i]=t.items[i-1];t.items[i-1]=x;limpiaSS(t.items);renderEditor();}
  else if(a==='down'&&i<t.items.length-1){var y=t.items[i];t.items[i]=t.items[i+1];t.items[i+1]=y;limpiaSS(t.items);renderEditor();}
  else if(a==='step'){
    var f=el.getAttribute('data-f'),d=parseFloat(el.getAttribute('data-d')),mn=parseInt(el.getAttribute('data-min'),10),it=t.items[i];
    var cur=it[f]!=null?it[f]:(f==='seconds'?30:f==='rest'?90:8);
    it[f]=Math.max(mn,cur+d);
    if(f==='repsMin'&&it.repsMax&&it.repsMin>it.repsMax)it.repsMax=it.repsMin;
    if(f==='repsMax'&&it.repsMin&&it.repsMax<it.repsMin)it.repsMin=it.repsMax;
    renderEditor();
  }
  else if(a==='save'){
    var msg=$('ed-msg');
    if(!t.name.trim()){msg.textContent='Ponle un nombre a la sesión.';msg.style.color='var(--danger)';$('ed-name').focus();return;}
    if(!t.items.length){msg.textContent='Añade al menos un ejercicio.';msg.style.color='var(--danger)';return;}
    t.name=t.name.trim();
    var idx=-1;S.state.templates.forEach(function(x,k){if(x.id===t.id)idx=k;});
    if(idx>=0)S.state.templates[idx]=t;else S.state.templates.push(t);
    saveState();S.ui.editor=null;renderEditor();render();toast('Sesión guardada');
  }
}
function sessionAction(el){
  var a=el.getAttribute('data-ss');if(!S.open&&a!=='back')return;
  if(a==='back'){closeSession();return;}
  readMainInputs();
  if(a==='open'){S.ui.hold=null;S.ui.activeIx=parseInt(el.getAttribute('data-ix'),10);S.ui.draft=null;saveOpen();renderSession();}
  else if(a==='step'){
    var f=el.getAttribute('data-f'),d=parseFloat(el.getAttribute('data-d')),dr=draftFor(S.ui.activeIx);
    if(f==='load')dr.load=Math.round((dr.load+d)*100)/100;else dr[f]=Math.max(0,dr[f]+d);
    var inp=f==='load'?$('in-load'):$('in-main');if(inp)inp.value=f==='load'?fmtN(dr.load):dr[f];
    var fd=f==='load'&&$('fo-dis');if(fd)fd.innerHTML=P3.discos(dr.load,S.open.items[S.ui.activeIx].slug===M3.X.SQB);
  }
  else if(a==='camara'){abreCamara(S.ui.activeIx);}
  else if(a==='swap'){openSwap(S.ui.activeIx);}
  else if(a==='swap-undo'){deshazCambio();}
  else if(a==='swap-unrev'){S.ui.swapAll=!S.ui.swapAll;closeModal();openSwap(S.ui.swapIx);}
  else if(a==='swap-to'){doSwap(el.getAttribute('data-slug'));}
  else if(a==='swap-any'){var six=S.ui.swapIx;closeModal();openPicker(function(slug){S.ui.swapIx=six;doSwap(slug);});}
  else if(a==='timed-start'){unlockAudio();S.open.tStart=Date.now()+5000;takeWake();saveOpen();renderSession();}
  else if(a==='emom-fail'){var stt=timedState(S.open);if(stt.phase==='run'){if(S.open.fail[stt.min])delete S.open.fail[stt.min];else S.open.fail[stt.min]=true;saveOpen();tickSession();}}
  else if(a==='amrap-round'){var oo=S.open;oo.rounds++;oo.items.forEach(function(it,k){var s2={ix:k,slug:it.slug,n:setsDone(k).length+1,load:0,at:Date.now(),round:oo.rounds};if(exMeasure(it.slug)==='seconds')s2.seconds=it.target[0];else s2.reps=it.target[0];oo.sets.push(s2);});tone(880,0.1);saveOpen();var rr=$('tm-rounds');if(rr)rr.textContent=oo.rounds;}
  else if(a==='amrap-undo'){var o2=S.open;if(o2.rounds>0){var r0=o2.rounds;o2.sets=o2.sets.filter(function(x){return x.round!==r0;});o2.rounds--;saveOpen();var r2=$('tm-rounds');if(r2)r2.textContent=o2.rounds;}}
  else if(a==='hold-start'){unlockAudio();var it0=S.open.items[S.ui.activeIx],dn=setsDone(S.ui.activeIx).length;S.open.restEndAt=0;S.ui.hold={ix:S.ui.activeIx,go:Date.now()+3000,target:(it0.target&&it0.target.length)?it0.target[Math.min(dn,it0.target.length-1)]:(it0.seconds||30)};takeWake();saveOpen();renderSession();var hw=document.querySelector('.hold');if(hw&&hw.scrollIntoView)hw.scrollIntoView({block:'center'});}
  else if(a==='hold-stop'){var hd=S.ui.hold;S.ui.hold=null;if(!hd||Date.now()<hd.go){renderSession();return;}var secs=Math.max(1,Math.round((Date.now()-hd.go)/1000));var dd=draftFor(hd.ix);dd.seconds=secs;logSet();}
  else if(a==='hold-cancel'){S.ui.hold=null;saveOpen();renderSession();}
  else if(a==='manual-hold'){S.ui.manualHold=true;renderSession();}
  else if(a==='timer-hold'){S.ui.manualHold=false;renderSession();}
  else if(a==='feel'){draftFor(S.ui.activeIx).feel=el.getAttribute('data-v');renderSession();}
  else if(a==='log'){logSet();}
  else if(a==='undo'){
    var ix=S.ui.activeIx,last=-1;S.open.sets.forEach(function(s,k){if(s.ix===ix)last=k;});
    if(last<0&&deshazCambio())return;
    if(last>=0){S.open.sets.splice(last,1);S.open.restEndAt=0;S.ui.draft=null;saveOpen();renderSession();}
  }
  else if(a==='rest-skip'){S.open.restEndAt=0;saveOpen();renderSession();}
  else if(a==='rest+'){S.open.restEndAt+=15000;S.open.restTotal=(S.open.restTotal||0)+15;saveOpen();tickSession();}
  else if(a==='rest-'){S.open.restEndAt=Math.max(Date.now()+1000,S.open.restEndAt-15000);saveOpen();tickSession();}
  else if(a==='add'){openPicker(function(slug){var na=newItem(slug);if(FO.activo())prepara(na);S.open.items.push(na);S.ui.activeIx=S.open.items.length-1;S.ui.draft=null;S.ui.acaba=S.ui.extra=false;S.open.restEndAt=0;S.open.bl=null;saveOpen();renderSession();});}
  else if(a==='finish'){finishDialog();}
  else if(a==='save-finish'){saveFinish(parseInt($('eff').value,10)||null,($('fin-notes').value||'').trim());}
  else if(a==='discard'){ask('¿Descartar este entreno?','Se borrarán las series registradas.','Descartar',true).then(function(ok){if(ok){S.open=null;saveOpen();closeSession();toast('Entreno descartado');}});}
}
document.addEventListener('keydown',function(e){if(e.key!=='Escape')return;var a=document.activeElement;if(a&&a.id==='q'&&!$('modal').innerHTML){a.blur();return;}atras(true);});
document.addEventListener('visibilitychange',function(){if(document.hidden){if(S.ui.session)dentro(true);return;}if(S.ui.session||S.ui.espejo)takeWake();recogeDescanso();if(NATIVE)setTimeout(recogeDescanso,1500);estadoMovil();}); /* dos veces: con el móvil apurado, el toque de «+15 s» puede llegar después que la app */

/* ====== Cuenta (Firebase, solo en la versión instalable) ====== */
var AUTH_ERR={'auth/invalid-credential':'Correo o contraseña incorrectos.','auth/wrong-password':'Correo o contraseña incorrectos.','auth/user-not-found':'No hay ninguna cuenta con ese correo.','auth/email-already-in-use':'Ya existe una cuenta con ese correo: usa «Entrar».','auth/weak-password':'La contraseña debe tener al menos 6 caracteres.','auth/invalid-email':'El correo no es válido.','auth/popup-closed-by-user':'Has cerrado la ventana de Google antes de terminar.','auth/popup-blocked':'El navegador bloqueó la ventana de Google. Prueba con correo y contraseña.','auth/operation-not-supported-in-this-environment':'Este móvil no permite la ventana de Google dentro de la app. Usa correo y contraseña, o entra con Google desde el navegador.','auth/network-request-failed':'Sin conexión. Necesitas internet para entrar la primera vez.','auth/unauthorized-domain':'Este dominio no está autorizado en Firebase (Authentication › Configuración › Dominios autorizados).','auth/too-many-requests':'Demasiados intentos. Espera unos minutos.','auth/missing-email':'Escribe tu correo.'};
function authMsg(e){return AUTH_ERR[e&&e.code]||('No se pudo completar ('+((e&&e.code)||'error')+').');}
/* Antes de entrar: sin barra de secciones ni paneles */
function fuera(si){S.ui.fuera=si;$('app').classList.toggle('fuera',si);var tb=document.querySelector('.tabbar');if(tb)tb.hidden=si;if(si){$('lado').hidden=true;$('app').setAttribute('data-v','fuera');}}
/* Primera vez en la app instalada (en la web, eso lo hace la portada) */
function bienvenida(){
  fuera(true);var pega=WEB&&WEB.iOS&&WEB.instalada();
  $('main').innerHTML='<div class="bien3"><div class="bien3-f">'+KPV.figura('dominadas-pronas-clasicas-pull-ups',1.15)+'</div><div class="bien3-t"><h1>Tu entrenador de calistenia</h1><p>Dos minutos de preguntas y sales con tu plan: cada serie, repetición y kilo hasta lo que quieras sacar.</p><button class="btn primary big" data-act="login-skip">Empezar</button><button class="btn big" data-act="login-ver">Ya tengo cuenta</button>'+(pega?'<button class="btn ghost" data-wb="pega">Traer lo que hice en Safari</button>':'')+'<p class="small muted">Gratis y sin cuenta. Si luego quieres tenerlo en varios dispositivos, la creas en Perfil.</p></div></div>';
  KPV.vivo($('main'));
}
function renderLogin(){
  fuera(true);var gg=!NATIVE&&!(WEB&&WEB.iOS&&WEB.instalada()),vuelve=S.state?'login-vuelve':WEB&&!WEB.instalada()?'login-portada':'login-inicio';
  var h='<div class="bien3 login"><div class="bien3-t"><button class="btn sm ghost" data-act="'+vuelve+'" style="align-self:flex-start;padding-left:0">← Volver</button><h1>Tu cuenta</h1><p>Lo mismo en el móvil, la tablet y el ordenador, y nada que perder si cambias de aparato.</p>';
  /* En la app de Android y en la instalada en iPhone, el botón de Google no puede devolver la sesión: solo correo */
  h+=gg?'<button class="btn primary big" data-act="login-google">Entrar con Google</button><div class="label" style="text-align:center">o con correo</div>':'';
  h+='<div class="field"><label for="lg-email">Correo</label><input class="input" id="lg-email" type="email" autocomplete="email" inputmode="email"></div>';
  h+='<div class="field"><label for="lg-pass">Contraseña</label><input class="input" id="lg-pass" type="password" autocomplete="current-password"></div>';
  h+='<div class="row wrap"><button class="btn grow'+(gg?'':' primary')+'" data-act="login-email">Entrar</button><button class="btn grow" data-act="login-new">Crear cuenta</button></div>';
  h+='<p class="small" id="lg-msg" role="alert"></p><button class="btn sm ghost" data-act="login-reset" style="align-self:flex-start;padding-left:0">He olvidado la contraseña</button>'+(gg?'':'<p class="small muted">¿Entrabas con Google? Escribe ese correo y toca «He olvidado la contraseña»: te llega un enlace para ponerle una. Tus datos siguen ahí.</p>');
  h+='<p class="small muted">Cada persona entra con su cuenta y solo ve lo suyo. Funciona sin cobertura y se pone al día al volver la conexión.</p>'+(S.state?'':'<button class="btn sm ghost" data-act="login-skip" style="align-self:flex-start;padding-left:0">Seguir sin cuenta (solo en este dispositivo)</button>')+'</div></div>';
  $('main').innerHTML=h;$('main').scrollTop=0;
}
function loginDone(){var m=$('lg-msg');if(m){m.style.color='var(--ok)';m.textContent='Entrando…';}setTimeout(function(){location.reload();},400);}
function loginFail(e){var m=$('lg-msg');if(m){m.style.color='var(--danger)';m.textContent=authMsg(e);}}
function loginAction(a){
  if(a==='login-skip'){empiezaDeCero();return;}
  if(a==='login-ver'){Store.lista.then(renderLogin);return;}if(a==='login-inicio'){bienvenida();return;}
  if(a==='login-portada'){fuera(false);S.ui.fuera=true;WEB.vuelve();return;}if(a==='login-vuelve'){fuera(false);route();return;}
  var fb=Store.fb;if(!fb){loginFail({code:'auth/network-request-failed'});return;}var F=fb.F,em=($('lg-email')||{}).value,pw=($('lg-pass')||{}).value;em=(em||'').trim();
  if(a==='login-google'){F.signInWithPopup(fb.auth,new F.GoogleAuthProvider()).then(loginDone,loginFail);}
  else if(a==='login-email'){if(!em||!pw){loginFail({code:!em?'auth/missing-email':'auth/invalid-credential'});return;}F.signInWithEmailAndPassword(fb.auth,em,pw).then(loginDone,loginFail);}
  else if(a==='login-new'){if(!em){loginFail({code:'auth/missing-email'});return;}F.createUserWithEmailAndPassword(fb.auth,em,pw||'').then(loginDone,loginFail);}
  else if(a==='login-reset'){if(!em){loginFail({code:'auth/missing-email'});return;}F.sendPasswordResetEmail(fb.auth,em).then(function(){var m=$('lg-msg');m.style.color='var(--ok)';m.textContent='Te hemos enviado un correo para cambiar la contraseña (mira también en spam).';},loginFail);}
}
function accountCard(){
  if(Store.provider==='claude'||!Store.fbAvailable())return '';
  if(Store.provider==='firebase'&&Store.user){var u=Store.user;return '<section class="card"><h3>Tu cuenta</h3><p class="small">Sesión iniciada como <b>'+esc(u.email||u.name||'usuario')+'</b>. Tu progreso se guarda en la nube y se sincroniza solo, también si entrenas sin cobertura.</p><button class="btn sm danger" data-act="logout" style="align-self:flex-start">Cerrar sesión</button></section>';}
  return '<section class="card"><h3>Tu cuenta</h3><p class="small">Ahora mismo tus datos están solo en '+AQUI+'. Entra con una cuenta para guardarlos en la nube: lo que ya tienes se sube a tu cuenta.</p><button class="btn sm primary" data-act="login-open" style="align-self:flex-start">Entrar o crear cuenta</button></section>';
}

/* ====== Arranque ====== */
/* Botón atrás de Android: cierra ventanas, sale del entreno sin perderlo o sale de la app */
if(NATIVE)document.documentElement.classList.add('nat');
if(NATIVE){var appPl=nplug('App');if(appPl)nsafe(appPl.addListener('backButton',function(){if(!atras())nsafe(appPl.minimizeApp());}));}
/* Accesos directos del icono, del widget y de la notificación: kinetic://hoy, kinetic://rapido, kinetic://camara, kinetic://sesion */
function irA(u){
  var d=String(u||'').replace(/^kinetic:\/\//,'').replace(/\W/g,'');if(!d||!S.state||!iniciado)return;
  if($('modal').innerHTML)cierraVentana();
  if(d==='salta'&&S.open){S.open.restEndAt=0;saveOpen();if(S.ui.session)renderSession();}
  if(d==='sesion'||d==='salta'||(S.open&&d==='hoy')){if(S.open&&!S.ui.session)openSession();return;}
  if(S.ui.session)closeSession();if(d==='mapa'){S.ui.ptab='mapa';if(location.hash==='#planes')render();else location.hash='#planes';return;}
  location.hash='#hoy';
  if(d==='rapido')openQuick();else if(d==='camara')eligeCamara();
}
function enlaces(){
  var ap=nplug('App');if(!ap||enlaces.ya)return;enlaces.ya=1;
  nsafe(ap.addListener('appUrlOpen',function(d){irA(d&&d.url);}));
  nsafe(ap.getLaunchUrl().then(function(d){if(d&&d.url)irA(d.url);}));
}
function eligeCamara(){
  if(S.open){toast('Termina primero el entreno en curso.');openSession();return;}
  var l=['flexiones-estandar-neutras-en-suelo','dominadas-pronas-clasicas-pull-ups','fondos-en-barras-paralelas-libres','sentadillas-libres-de-peso-corporal','remo-australiano-neutro','elevacion-de-piernas-estiradas-colgado-en-barra','plancha-frontal-sobre-antebrazos','l-sit-en-suelo-paralelas'].filter(function(x){return EXMAP[x]&&KPV.camDe(x);});
  modal('<div class="sh"><h3 class="grow">¿Qué cuento?</h3><button class="btn sm ghost" data-close="1">Cerrar</button></div><div class="sb"><p class="small muted">Se guarda como prueba de máximo. Cualquier otro ejercicio: desde su ficha.</p><div class="stack" style="gap:8px">'+(window.KPCombos&&window.KPCombos.camara()&&window.KPVisor.hay()?'<button class="exrow" data-cb-hazlo="1">'+KPV.th('front-lever-completo-full-front-lever')+'<span class="grow"><span class="t">Un combo entero</span><br><span class="small muted">Reconozco cada elemento y sus segundos</span></span><span aria-hidden="true">›</span></button>':'')+l.map(function(x){return '<button class="exrow" data-act="test-cam" data-slug="'+esc(x)+'">'+KPV.th(x)+'<span class="grow t">'+esc(exName(x))+'</span><span class="small muted num">'+(bestSingle(x)||'—')+'</span></button>';}).join('')+'</div></div>',{label:'Contar con la cámara'});
  var hz=$('modal').querySelector('[data-cb-hazlo]');if(hz)hz.onclick=function(){window.KPCombos.hazlo();};
}
/* Versión nueva de la web ya descargada: se aplica sola en cuanto no molesta */
window.KPRecarga=function(){if(S.ui.session||S.ui.espejo||S.ui.editor||$('modal').innerHTML||window.KPCamara.abierta()){setTimeout(window.KPRecarga,4000);return;}location.reload();};
var iniciado=false;
function estadoNuevo(){return {v:2,updatedAt:0,m:{},aj:{},prog:{},plan:null,evo:{},des:{},rev:{},ent:{},body:[],challenges:['primera-dominada','cincuenta-flexiones'],templates:DEFAULT_TEMPLATES.map(function(t){return {id:uid('t-'),name:t.name,notes:t.notes||'',items:clone(t.items)};})};}
/* Estrenar la app: sin cuenta y directo a la entrevista. La meta y las dominadas vienen de la portada */
function empiezaDeCero(meta,dom){Store.lsSet('localOnly',true);S.workouts=[];S.open=null;arranca({state:null,open:null,workouts:[]});P3.entrevista(meta,dom);}
/* Entrar sin cuenta y sin entrevista: quien llega por un reto quiere hacerlo ya. Devuelve false si aún se esperan los datos de su cuenta */
function estrena(){if(iniciado)return true;if(Store.mode==='cloud'&&Store.user)return false;Store.lsSet('localOnly',true);S.workouts=[];S.open=null;arranca({state:null,open:null,workouts:[]});return iniciado;}
/* Una serie suelta al máximo (un reto): se guarda como prueba, con su récord y su efecto en los objetivos */
function apuntaPrueba(slug,v,nombre,extra,t0){
  var it=newItem(slug),sec=exMeasure(slug)==='seconds',antes=bestSingle(slug),s={ix:0,slug:slug,n:1,load:0,at:Date.now(),feel:'j'},w,k;it.sets=1;it.rest=0;it.b='max';if(sec)s.seconds=v;else s.reps=v;if(extra&&extra.cam)s.cam=extra.cam;
  w={id:uid(''),templateId:null,name:nombre,startedAt:t0||Date.now()-6e4,endedAt:Date.now(),date:dateKey(Date.now()),effort:null,notes:'',items:M3.poda([it]),sets:[s],test:true};for(k in extra)if(k!=='cam')w[k]=extra[k];
  applyTest(slug,v);saveState();S.workouts.push(w);sortWorkouts();saveWorkout(w);return {w:w,antes:antes,pr:antes>0&&v>antes};
}
function arranca(d){
  if(iniciado)return;iniciado=true;fuera(false);if(WEB)WEB.quita();setTimeout(miraNovedad,1500);
  S.state=d.state?sanitizeState(d.state):estadoNuevo();Store.lsSet('state',S.state);
  Store.sombra=KPSync.foto(S.state);
  S.workouts=(d.workouts||[]).filter(function(w){return w&&w.id&&Array.isArray(w.sets);});sortWorkouts();applyRev();
  S.open=d.open&&d.open.items&&d.open.sets?d.open:null;
  route();widget();recogeDescanso();enlaces();retoma();setTimeout(estreno,900);if(!NATIVE){var ir=/[?&]ir=(\w+)/.exec(location.search);if(ir){try{history.replaceState(null,'',location.pathname+location.hash);}catch(e){}setTimeout(function(){irA(ir[1]);},300);}}
  if(!S.open&&M3.planActivo())setTimeout(function(){if(!S.open&&!S.ui.session&&!$('modal').innerHTML){P3.alAbrir();if(!$('modal').innerHTML)render();}},400);
}
/* La primera vez que se abre la versión 4 con datos de antes: qué hay de nuevo. Una sola vez */
function estreno(){
  if(!Store.lsGet('visto4')&&!S.workouts.length)Store.lsSet('visto4',1); /* quien estrena la app no necesita que le cuente las novedades */
  if(Store.lsGet('visto4')||S.open||S.ui.session||$('modal').innerHTML||document.querySelector('.es3')||(location.hash&&location.hash!=='#hoy'))return;
  window.KPVisor.carga().then(function(ok){if(S.open||S.ui.session||$('modal').innerHTML||S.ui.tab!=='hoy')return;Store.lsSet('visto4',1);Store.lsSet('visto3',1);Store.lsSet('visto2',1);if(ok)window.KPSerie.novedades();});
}
function esperandoNube(){
  $('main').innerHTML='<div class="card"><h3>Aún no han llegado tus datos</h3><p class="muted">Parece que no hay conexión. En cuanto vuelva, aparecerán solos. Si quieres, empieza ya: lo que hagas se juntará con lo que tienes en la nube, sin perder nada.</p><button class="btn primary" data-act="sin-esperar">Empezar ya</button></div>';
}
/* Dos pestañas abiertas a la vez: lo que guarda una se junta en la otra, en vez de pisarse */
window.addEventListener('storage',function(e){
  if(!iniciado||!e.key||e.key.indexOf('cal1.')!==0||!e.newValue)return;var k=e.key.slice(5),m={};
  if(k!=='state'&&k!=='open'&&k.indexOf('w-')!==0)return;
  try{m[k]=JSON.parse(e.newValue);if(funde(m,false))Store.onRemoto();}catch(x){}
});
function boot(){
  if(!WEB)document.documentElement.classList.add('ya');KPSync.series(DEFAULT_TEMPLATES);
  var L=Store.local(),solo=Store.lsGet('localOnly'),ses=Store.lsGet('sesion')||Store.lsGet('owner'),rapido=!!L.state&&!!(solo||ses||!Store.fbAvailable());
  if(rapido)arranca(L);else{S.ui.fuera=true;if(!(WEB&&WEB.portada())){fuera(true);$('main').innerHTML='<div class="empty">Cargando tus datos…</div>';}}
  Store.lista=Store.init();Store.lista.then(function(){
    if(Store.ajena){iniciado=false;L={state:null,open:null,workouts:[]};S.open=null;S.workouts=[];}
    if(Store.mode==='cloud'){
      if(!iniciado){if(WEB&&WEB.puesto()){WEB.quita();fuera(true);$('main').innerHTML='<div class="empty">Cargando tus datos…</div>';}setTimeout(function(){if(!iniciado)esperandoNube();},9000);}
      Store.escucha(function(m,srv){
        if(!iniciado){ /* primera vez en este móvil: solo se abre cuando se sabe de verdad qué hay en la nube */
          if(!srv&&!m.state&&!L.state)return;
          arranca(L.state?L:{state:m.state?m.state:null,open:null,workouts:[]});funde(m,srv);sortWorkouts();render();return;
        }
        if(funde(m,srv))Store.onRemoto();
      });
      return;
    }
    if(!iniciado&&!L.state)L=Store.local(); /* mientras se comprobaba la cuenta, otra pestaña puede haber guardado algo */
    if(!iniciado&&(WEB&&WEB.puesto()||S.ui.fuera&&document.querySelector('.login')))return; /* portada o entrada a la vista: decide quien mira */
    if(!iniciado&&!L.state&&!Store.lsGet('localOnly')&&(Store.needLogin||WEB)){bienvenida();return;}
    if(iniciado)Store.onStatus();else arranca(L);
  }).catch(function(e){
    if(!iniciado)$('main').innerHTML='<div class="card"><h3>No se pudo iniciar</h3><p class="muted">'+esc(e&&e.message||e)+'</p></div>';
  });
}
boot();
})();
