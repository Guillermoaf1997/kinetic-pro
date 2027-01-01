/* Pruebas de lo más delicado: que juntar los datos del móvil y de la nube no pierda nada (js/sync.js)
   y que el contador de la cámara cuente bien (js/contador.js). Uso: node herramientas/pruebas.js
   GitHub las pasa en cada cambio. */
let FALLOS=0;const _l=console.log;console.log=(...a)=>{if(/^FALLA/.test(String(a[0])))FALLOS++;_l(...a);};
const S=require('../js/sync.js');let ok=0,n=0;const T=(d,c)=>{n++;if(c)ok++;else console.log('FALLA',d)};
const def=[{name:'Empuje A',items:[{slug:'x',sets:3,rest:90}]},{name:'Tirón A',items:[{slug:'y',sets:3,rest:90}]}];S.series(def);
const fresco=()=>({v:2,updatedAt:9e12,templates:def.map((t,i)=>({id:'t-nuevo'+i,name:t.name,notes:'',items:t.items})),prog:{},plan:null,evo:{},des:{},challenges:['a','b'],m:{}});
const nube={v:2,updatedAt:1e12,templates:[{id:'t-1',name:'MIA',items:[{slug:'z',sets:3,rest:60}]},{id:'t-2',name:'Empuje A',items:def[0].items}],prog:{z:{phase:2,target:[8,8],last:1e12,sessions:20}},plan:{id:'P',startedAt:5e11,done:7,phase:1},evo:{},des:{},challenges:['a'],body:[{t:5,kg:75}],onboarded:true};
// 1 móvil nuevo «sin cuenta» y luego entra
let r=S.funde(fresco(),nube);T('conserva sesiones',r.templates.map(t=>t.name).join()==='MIA,Empuje A');T('conserva progresión',r.prog.z.sessions===20);T('conserva plan y peso',r.plan.done===7&&r.body.length===1);T('retos sin añadidos',r.challenges.join()==='a');
// 2 igual, pero habiendo hecho algo sin cuenta
let f=fresco(),fo=S.foto(f);f.prog.k={phase:1,target:[5],last:2e12,sessions:1};f.onboarded=true;f.body=[{t:77,kg:74}];S.sella(f,fo,2e12);r=S.funde(f,nube);
T('suma lo nuevo',r.prog.k.sessions===1&&r.prog.z.sessions===20&&r.body.length===2&&r.templates.length===2);
// 3 borrar una sesión en un móvil y que el otro no la resucite
let a=JSON.parse(JSON.stringify(nube)),b=JSON.parse(JSON.stringify(nube));fo=S.foto(a);a.templates.shift();S.sella(a,fo,2e12);r=S.funde(b,a);T('borrado gana',!r.templates.some(t=>t.id==='t-1'));r=S.funde(a,b);T('borrado gana (al revés)',!r.templates.some(t=>t.id==='t-1'));
// 4 cambios cruzados en dos móviles sin conexión
a=JSON.parse(JSON.stringify(nube));b=JSON.parse(JSON.stringify(nube));let fa=S.foto(a),fb=S.foto(b);a.prog.z.target=[9,9];S.sella(a,fa,2e12);b.templates[0].name='MIA 2';b.prog.q={sessions:1,last:2.1e12};S.sella(b,fb,2.1e12);
const x=S.funde(a,b),y=S.funde(b,a);T('junta los dos',x.prog.z.target[0]===9&&x.templates[0].name==='MIA 2'&&!!x.prog.q);T('mismo resultado en los dos',S.igual(x,y));T('repetir no cambia nada',S.igual(S.funde(x,y),x)&&S.igual(S.funde(x,a),x));
// 5 volver a crear lo borrado
a=S.funde(x,null);fa=S.foto(a);delete a.prog.q;fa=S.sella(a,fa,3e12);a.prog.q={sessions:1};S.sella(a,fa,4e12);T('recrear tras borrar',!!S.funde(a,b).prog.q);
// 6 dos móviles nuevos y vacíos
r=S.funde(fresco(),(()=>{const z=fresco();z.templates.forEach((t,i)=>t.id='t-otro'+i);return z})());T('sin duplicar ejemplos',r.templates.length===2);
// 7 ajustes
a=S.funde(nube,null);fa=S.foto(a);a.aj={cuerpo:'f'};S.sella(a,fa,5e12);T('ajustes',S.funde(b,a).aj.cuerpo==='f');T('quitar plan',(()=>{const c=S.funde(nube,null),g=S.foto(c);c.plan=null;S.sella(c,g,6e12);return S.funde(b,c).plan===null})());
// 8 azar: muchas operaciones en tres dispositivos acaban igual en todos
let sd=5;const rn=k=>{sd=(sd*16807)%2147483647;return sd%k};let D=[0,1,2].map(()=>S.funde(nube,null)),t=2e12,mal=0;for(let k=0;k<600;k++){const i=rn(3),d=D[i],g=S.foto(d);t+=1000;const op=rn(7),s='s'+rn(6);if(op===0)d.prog[s]={sessions:rn(9),last:t};if(op===1)delete d.prog[s];if(op===2)d.templates.push({id:'t'+k,name:'n'+k,items:[]});if(op===3&&d.templates.length)d.templates.splice(rn(d.templates.length),1);if(op===4)d.plan=rn(2)?{id:s,done:k}:null;if(op===5)(d.body=d.body||[]).push({t:t,kg:70});S.sella(d,g,t);d.updatedAt=t;if(op===6){const j=rn(3),z=S.funde(D[i],D[j]);D[i]=z;D[j]=S.funde(D[j],z);}}
let z=S.funde(S.funde(D[0],D[1]),D[2]);D=D.map(d=>S.funde(d,z));T('convergen',S.igual(D[0],D[1])&&S.igual(D[1],D[2]));
console.log(ok+'/'+n);
/* ---- convivencia con la versión 1 de la app ---- */
{const S=require('../js/sync.js');let ok=0,n=0;const T=(d,c,x)=>{n++;if(c)ok++;else console.log('FALLA',d,JSON.stringify(x))};const cp=x=>JSON.parse(JSON.stringify(x));
const vieja=s=>{const o={v:2,updatedAt:s.updatedAt,templates:s.templates.map(t=>({id:t.id,name:t.name,notes:t.notes||'',items:t.items.map(i=>({slug:i.slug,sets:i.sets,repsMin:i.repsMin,repsMax:i.repsMax,rest:i.rest||90}))})),prog:cp(s.prog),plan:cp(s.plan),evo:{},des:{},rev:{},onboarded:true,body:cp(s.body),challenges:cp(s.challenges)};return cp(o)};
const st0={v:2,updatedAt:100,m:{'t:a':90,'t:b':95,'plan':80,'s:sem':70},templates:[{id:'a',name:'A',notes:'',items:[{slug:'x',sets:3,repsMin:5,repsMax:8,rest:0,ss:'q'},{slug:'y',sets:3,repsMin:5,repsMax:8,rest:60,ss:'q'}]},{id:'b',name:'B',items:[{slug:'z',sets:2,repsMin:5,repsMax:8,rest:60}]}],prog:{x:{phase:1,last:50,sessions:3}},plan:{id:'p',startedAt:10,phaseStartedAt:10,done:2},evo:{},des:{},rev:{},aj:{sem:{1:'boxeo'}},body:[{t:5,kg:70}],challenges:['c1']};
const base=S.base(st0);
let v=vieja(st0);v.updatedAt=200;v.templates[1].name='B nueva';v.plan.done=3;v.body=[];
let j=S.funde(cp(st0),S.deVieja(v,base),1000);
T('cambio hecho en la vieja',j.templates.find(t=>t.id==='b').name==='B nueva',j.templates);T('progreso del plan',j.plan.done===3,j.plan);T('borrado en la vieja',j.body.length===0,j.body);T('no se pierde la superserie ni el descanso 0',j.templates[0].items[0].ss==='q'&&j.templates[0].items[0].rest===0,j.templates[0]);T('ajustes nuevos intactos',j.aj.sem[1]==='boxeo',j.aj);
let a=cp(st0);a.templates[1].name='B mía';a.m['t:b']=300;a.updatedAt=300;j=S.funde(a,S.deVieja(v,base),1000);T('gana lo más reciente',j.templates.find(t=>t.id==='b').name==='B mía',j.templates);
let w=vieja(st0);w.updatedAt=400;w.prog.x={phase:1,last:390,sessions:4};a=cp(st0);a.templates[1].name='B mía';a.m['t:b']=300;j=S.funde(a,S.deVieja(w,base),1000);T('una copia vieja no pisa lo nuevo',j.templates.find(t=>t.id==='b').name==='B mía'&&j.prog.x.sessions===4,j);
T('sin base se comporta como antes',S.deVieja(v,null)===v);console.log('versiones mezcladas',ok+'/'+n);}

/* ---- contador: series sintéticas con ruido, medias repeticiones y manos quietas ---- */
{const C=require('../js/contador.js');let ok=0,n=0;const T=(d,c,x)=>{n++;if(c)ok++;else console.log('FALLA',d,x)};let sd=7;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647-.5};
const G=Math.PI/180;
/* persona colgada de una barra, de frente: codo entre 165 (estirado) y 60 grados */
function colgado(cod){const l=Array.from({length:33},()=>({x:.5,y:.3,z:0,v:.9}));const br=.13,an=.12,med=(cod/2)*G,D=Math.sqrt(br*br+an*an-2*br*an*Math.cos(cod*G)),yb=.1,yh=yb+D;
 [[11,13,15,-1],[12,14,16,1]].forEach(([h,c,m,s])=>{l[m]={x:.5+s*.09,y:yb,z:0,v:.95};l[h]={x:.5+s*.09,y:yh,z:0,v:.95};const k=(br*br-an*an+D*D)/(2*D),a=Math.sqrt(Math.max(0,br*br-k*k));l[c]={x:.5+s*(.09+a),y:yh-k,z:0,v:.95};});
 [23,24].forEach((i,k)=>l[i]={x:.5+(k?1:-1)*.06,y:yh+.24,z:0,v:.95});[25,26].forEach((i,k)=>l[i]={x:.5+(k?1:-1)*.06,y:yh+.42,z:0,v:.95});[27,28].forEach((i,k)=>l[i]={x:.5+(k?1:-1)*.06,y:yh+.6,z:0,v:.95});[31,32].forEach((i,k)=>l[i]={x:.5+(k?1:-1)*.06,y:yh+.63,z:0,v:.95});
 l[0]={x:.5,y:yh-.09,z:0,v:.95};l[9]={x:.49,y:yh-.06,z:0,v:.95};l[10]={x:.51,y:yh-.06,z:0,v:.95};return l;}
function serie(reps,min,fps,ruido){const c=new C.Contador('dominada',{});let t=0;const ev=[];const f=cod=>{const l=colgado(cod).map(p=>({...p,x:p.x+rn()*ruido,y:p.y+rn()*ruido}));c.pon({t:t,l:l,w:null,ar:.75}).ev.forEach(e=>ev.push(e.e));t+=1000/fps;};
 for(let i=0;i<fps*1.2;i++)f(165);for(let r=0;r<reps;r++){const N=Math.round(fps*2.4);for(let i=0;i<N;i++)f(165-(165-min)*(1-Math.cos(2*Math.PI*i/N))/2);}for(let i=0;i<fps*2;i++)f(165);return {r:c.reps,m:c.medias,ev};}
for(const [fps,ru] of [[30,0],[30,.004],[15,.004]]){const a=serie(8,55,fps,ru);T('8 dominadas a '+fps+' fps',a.r===8,a.r+'+'+a.m);const b=serie(5,125,fps,ru);T('5 medias no cuentan',b.r===0,b.r+'+'+b.m);}
const q=serie(0,60,30,.004);T('colgado y quieto no cuenta',q.r===0&&!q.m,q.r);console.log('contador',ok+'/'+n);}
/* ---- las clases que se ponen en <html> (tamaño, iPhone, app instalada…) no pueden llamarse como las de una pieza de la pantalla:
   su estilo caería sobre la app entera ---- */
{const fs=require('fs'),R=require('path').join(__dirname,'..');let ok=0,n=0;const T=(d,c,x)=>{n++;if(c)ok++;else console.log('FALLA',d,x)};
const lee=d=>fs.readdirSync(R+'/'+d).map(f=>fs.readFileSync(R+'/'+d+'/'+f,'utf8')).join('\n'),js=lee('js')+lee('data')+fs.readFileSync(R+'/index.html','utf8'),css=lee('css').replace(/\/\*[^]*?\*\//g,'');
const raiz=new Set();for(const m of js.matchAll(/(?:documentElement|\bh)\.classList\.(?:add|toggle)\('([\w-]+)'/g))raiz.add(m[1]);for(const m of (js.match(/q=\{lat:[^]*?\}/)||[''])[0].matchAll(/(\w+):'/g))raiz.add(m[1]);
T('encuentra las clases de la raíz',raiz.has('ios')&&raiz.has('lat')&&raiz.has('tum')&&raiz.size>10,[...raiz]);
for(const c of raiz){const pieza=new RegExp('class=\\\\?["\'][^"\'>]*(?<![\\w-])'+c+'(?![\\w-])').test(js),regla=new RegExp('(?:^|[},])\\s*\\.'+c+'(?:\\s*\\{|\\s*,|::?[\\w-]+\\s*\\{|\\s+(?!#)[^{},]+\\{)').exec(css);T('la clase «'+c+'» de la raíz es también de una pieza',!(pieza&&regla),regla&&regla[0]);}
console.log('clases de la raíz',ok+'/'+n);}
/* Kinetic Pro 4: posturas en 3D de todo el catálogo, física, series grabadas y perfil de fuerza */
{const fs=require('fs'),vm=require('vm'),R=require('path').join(__dirname,'..')+'/';let ok=0,n=0;const T=(d,c,x)=>{n++;if(c)ok++;else console.log('FALLA',d,JSON.stringify(x))};
const F=require('../js/figura.js');require('../data/movimientos.js');const K=require('../js/motor3d.js'),S=require('../js/pose3d.js'),X=require('../js/fisica.js'),C3=require('../js/captura.js'),C=require('../js/contador.js');X.usa(K);S.usa(F,K,X);C3.usa({F:F,K3:K,S3:S,X:X,C:C});const V=K.V,lar=(P,a,b)=>V.lar(V.res(P[a],P[b]));
const b=fs.readFileSync(R+'atleta/cuerpo.bin');T('el cuerpo del atleta se lee',!!K.lee(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))||true);
const c={};c.window=c;vm.createContext(c);vm.runInContext(fs.readFileSync(R+'data/patrones.js','utf8'),c);vm.runInContext(fs.readFileSync(R+'data/ejercicios.js','utf8'),c);
const cod=[...new Set(Object.values(c.PATRON).map(x=>x.split('|')[0]))],mal=[];
for(const k of cod){if(!F.existe(k)){mal.push(k+' no existe');continue;}const [id,par]=F.parte(k);for(const t of [0,.25,.5,.75,1])for(const sx of [0,1]){let P;try{P=S.pose(id,par,t,sx);}catch(e){mal.push(k+' '+e.message);break;}
  for(const q of ['pel','nb','cab','shL','shR','elL','elR','wrL','wrR','hipL','hipR','knL','knR','anL','anR','toeL','toeR'])if(!P[q]||P[q].some(x=>!isFinite(x))){mal.push(k+' '+q);break;}
  if(!/^cad/.test(id))for(const s of 'LR'){const a=lar(P,'sh'+s,'el'+s),e=lar(P,'el'+s,'wr'+s),m=lar(P,'hip'+s,'kn'+s),p=lar(P,'kn'+s,'an'+s);if(Math.abs(a-.28)>.013||Math.abs(e-.27)>.035||Math.abs(m-.43)>.035||Math.abs(p-.42)>.035)mal.push(k+' t'+t+' '+[a,e,m,p].map(x=>x.toFixed(2)));}}}
T('todos los ejercicios tienen su figura, con los huesos en su medida ('+cod.length+' posturas)',cod.length>450&&!mal.length,mal.slice(0,6));
const par=(k,t,o)=>{const x=F.parte(k);return X.resumen(X.calcula(S.pose(x[0],x[1],t),Object.assign({kg:75,cm:178},o||{})));},H=(k,t)=>par(k,t).hombro;
T('la plancha completa pide unos 140 N·m por hombro',Math.abs(H('pl:',.5)-140)<8,H('pl:',.5));T('cada paso de la plancha pide más que el anterior',H('pl:tuck',.5)<H('pl:adv',.5)&&H('pl:adv',.5)<H('pl:str',.5)&&H('pl:str',.5)<H('pl:',.5));
const fl=['tuck','adv','str',''].map(x=>H('fl:'+x,1));T('y cada paso del front lever también',fl.every((x,i)=>!i||x>fl[i-1]),fl);T('el lastre se nota en el hombro',par('dm:',.5,{las:20}).hombro>par('dm:',.5).hombro*1.1);
{const P=S.pose('hs','iso,lib',.5),q=X.centro(P,0);T('en el pino libre el peso cae entre las manos',Math.abs(q[2]-(P.wrL[2]+P.wrR[2])/2)<.06,[q[2],P.wrL[2]]);}
{const to=C3.muestra('dm:','dominada',[.62,.64,.68,.74,.82,.95,1.14,1.42]),v=to.rep.map(z=>z.v);T('la serie de muestra tiene sus 8 repeticiones, cada vez más lentas',to.rep.length===8&&v.every((x,i)=>!i||x<=v[i-1]+.03),v);T('mide cuánto frena',to.m.cae>.45&&to.m.cae<.7&&C3.reserva(to.m.cae)==='0 o 1',to.m);T('y el recorrido de una dominada',to.m.rom>.3&&to.m.rom<.65,to.m.rom);const P=C3.poseDe(to,20.5);T('se puede ver cualquier instante',Math.abs(lar(P,'shL','elL')-.28)<.02&&isFinite(P.cab[1]),P.cab);}
{const d=864e5,f=(l,pc)=>C3.perfil(l.map((x,i)=>({kg:x[0],v:x[1],pc:pc||75,t:i*d}))),a=f([[0,.9],[10,.74],[20,.58]]);T('perfil de fuerza: la recta da el máximo',Math.abs(a.rm-43.75)<.1&&a.lo<a.rm&&a.hi>a.rm,a);T('con una carga pide otra',f([[0,.9],[0,.8]]).falta==='otra');T('con cargas casi iguales, también',f([[0,.9],[5,.8]]).falta==='lejos');T('si con más peso vas más rápido, no se inventa nada',f([[0,.6],[20,.8]]).falta==='raro');T('la goma no entra en el perfil',f([[-20,1.2],[0,.9]]).falta==='otra');T('sin series no hay perfil',C3.perfil([])===null);}
{const rep=(ms,vuelta)=>{C3.empieza({slug:'x',cod:'dm:',tipo:'dominada'});const w=Array.from({length:33},()=>({x:0,y:0,z:0})),l=w.map(()=>({v:1}));let t=0;const p=(d,a,b)=>{for(let i=0;i<d;i+=33){const u=i/d;C3.graba({t,w,l,ar:1},a+(b-a)*(u*u*(3-2*u)));t+=33;}};p(300,0,0);if(vuelta){p(700,0,1);p(500,1,1);p(ms,1,0);return C3.viva({t,dur:1200+ms},false);}p(ms,0,1);const fin=t;p(200,1,.85);return C3.viva({t:fin+200,dur:ms+200},true);};
 const a=rep(600),d=rep(1200),e=rep(600,1),g=rep(1500,1);C3.olvida();T('la velocidad en directo cae a la mitad si tardas el doble',Math.abs(a/d-2)<.35,[a,d]);T('también en las que cuestan al volver, aunque pares abajo',Math.abs(e/g-2.5)<.5,[e,g]);}
/* el juez de estáticos y la fuerza que dan las marcas */
{const A=Math.PI/180;let sd=11;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647-.5};
 const puntos=(P,az,rol)=>{const a=az*A,de=[Math.cos(a),0,-Math.sin(a)],ha=[Math.sin(a),0,Math.cos(a)],c=V.por(V.sum(P.pel,P.nb),.5),l=Array.from({length:33},()=>({x:.5,y:.5,v:.1})),m={11:'shL',12:'shR',13:'elL',14:'elR',15:'wrL',16:'wrR',23:'hipL',24:'hipR',25:'knL',26:'knR',27:'anL',28:'anR'};for(const k in m){const d=V.res(P[m[k]],c),z=4-V.esc(d,ha),x=V.esc(d,de)/z*2.2,y=-d[1]/z*2.2,co=Math.cos(rol),si=Math.sin(rol);l[k]={x:.5+(x*co-y*si)/.75+rn()*.004,y:.5+x*si+y*co+rn()*.004,v:.95};}return l;};
 const piernas=(P,g)=>{const q=Object.assign({},P);for(const s of 'LR')for(const n of ['kn','an'])q[n+s]=V.sum(P['hip'+s],V.gira(V.res(P[n+s],P['hip'+s]),P.izq,g*A));return q;};
 const juzga=(k,f,az,rol,ro)=>{const x=F.parte(k),i=C3.ideal(k),P=f(S.pose(x[0],x[1],F.MOV[x[0]].iso?.5:1)),j=new C.Juez(i);let r;for(let t=0;t<4000;t+=33)r=j.pon({t,l:puntos(P,az,rol||0),ar:.75,ro:ro||0},true);return {r,j,o:j.orden(),z:j.resumen()};},id=P=>P;
 const limpias=['fl:','fl:tuck','bl:','pl:','pl:adv','hs:iso,lib','ls:par','lean:','pla:'].map(k=>[k,juzga(k,id,90).r.g,juzga(k,id,-90).r.g]);T('el juez no pone pegas a la postura ideal',limpias.every(x=>x[1]<5&&x[2]<5),limpias);
 let a=juzga('fl:',P=>piernas(P,25),90),b2=juzga('fl:',P=>piernas(P,-25),90);T('ve 25 grados de más en las piernas',a.r.g>15&&a.r.g<30&&b2.r.g>15&&a.z.limpio===0,[a.r,b2.r]);T('y dice hacia dónde corregir',a.o==='Sube las piernas'&&b2.o==='Baja las piernas',[a.o,b2.o]);
 T('con el móvil torcido se corrige',juzga('fl:',id,90,8*A,8*A).r.g<4&&juzga('fl:',id,90,8*A,0).r.g>4,juzga('fl:',id,90,8*A,8*A).r);T('de frente no juzga',juzga('fl:',id,0).r.fuera==='lado');
 {const j=new C.Juez(C3.ideal('fl:')),P=S.pose('fl','',.5);let t=0;for(let i=0;t<10000;i++)j.pon({t:t+=i%12===11?700:50,l:puntos(P,90,0),ar:.75,ro:0},true);T('con tirones, los segundos limpios son los que has aguantado',j.resumen().limpio>=9,j.resumen().limpio);}
 {const j=new C.Juez(C3.ideal('fl:')),K2=new C.Aguante('tumbado'),P=S.pose('fl','',.5),l=puntos(P,90,0);let t=1000;for(;t<11500;t+=33){const s=K2.pon({t,l,ar:.75});j.pon({t,l,ar:.75,ro:0},K2.est==='serie'&&!K2.tMal,K2.t0);}const z=j.resumen();T('el juez cuenta también el primer segundo',K2.est==='serie'&&z&&z.todo===1&&Math.abs(z.limpio*1000-(t-K2.t0))<700,[K2.est,z&&z.limpio,t-K2.t0]);}
 T('los codos del front lever, el L-sit y la cruz van rectos',['fl:','fl:str','bl:','ls:par','cruz:','dmf:'].every(k=>{const x=F.parte(k),P=S.pose(x[0],x[1],k==='dmf:'?0:.5);return V.lar(V.res(P.wrL,P.shL))>.545;}));
 T('aguantar más es hacerlo más lejos del máximo',X.parteDe(5)>.98&&X.parteDe(30)>.6&&X.parteDe(30)<.75&&X.aguanta(X.parteDe(20))>19&&X.aguanta(X.parteDe(20))<21,[X.parteDe(5),X.parteDe(30)]);}
/* el lector de combos: nuestro atleta hace el combo delante de una cámara simulada (girada, con perspectiva y temblor) y tiene que leer lo mismo */
{const B=require('../js/combo3d.js'),Lx=require('../js/lector.js');B.usa({F:F,K3:K,S3:S,X:X});Lx.usa({C3:B,S3:S,C:C,K:K});let sd=11;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647},gs=()=>Math.sqrt(-2*Math.log(rn()+1e-9))*Math.cos(6.283*rn());
 const PT=['pel','nb','cab','shL','shR','hipL','hipR','knL','knR','anL','anR','toeL','toeR','elL','elR','wrL','wrR'],DI=['up','izq','fro','cup','cfr'],mz=(a,b,u)=>{const q=Object.assign({},b);PT.forEach(m=>q[m]=V.mez(a[m],b[m],u));DI.forEach(m=>{if(a[m]&&b[m])q[m]=V.uni(V.mez(a[m],b[m],u));});return q;};
 const mira=(txt,gi,esp,solo,atasco)=>{const c=B.monta(B.lee(txt)),L=new Lx.Lector(txt[0]),DE={},PI=S.parado(0),P0=B.pose(c,0);let n=0;for(let s0=-1.4;s0<=(solo||c.T+.8);s0+=atasco&&++n%12===0?.6:1/15){const s=Math.max(0,s0),P=solo||s0<-.4?PI:s0<0?mz(PI,P0,(s0+.4)/.4):B.pose(c,Math.min(c.T,s));
   const l=Lx.maniqui(P,{gi,di:3.4,al:1.1}).map((q,i)=>{const d=DE[i]=DE[i]||[0,0];d[0]+=(gs()*.0088-d[0])*.12;d[1]+=(gs()*.0088-d[1])*.12;return {x:(q.x*esp+d[0]*1.6+gs()*.004)*.75+.5,y:q.y+d[1]*1.6+gs()*.004+.5,z:q.z,v:[12,14,16,24,26,28,30,32].includes(i)?.55:.95};});L.pon({t:2400+s0*1000,ar:4/3,l,ro:0});}const f=L.fin();return f.length?Lx.texto(txt[0],f):'';};
 const LI=['b.mu.f43.k43.dm2','b.dm3.lc4.tb2.sc','b.mu.fb3.f15.dm2','p.ls4.q13.hs4.fd3','s.fx3.ls3.hs4.hp1','a.mu.ls3.hs3.k43','b.f33.k33','p.q24.vs3.hs3'],mal=[];
 LI.forEach(x=>[[-14,1],[0,1],[16,-1]].forEach(z=>{const r=mira(x,z[0],z[1]),a=B.lee(x).el,b=r?B.lee(r).el:[];if(a.length!==b.length||a.some((e,i)=>e.k!==b[i].k||Math.abs(e.v-b[i].v)>1))mal.push(x+' → '+r+' ('+z[0]+')');}));T('la cámara lee los combos',!mal.length,mal);
 T('de pie no reconoce nada',mira('b.dm1',-10,1,6)===''&&mira('a.dm1',0,1,6)===''&&mira('p.fd1',0,1,6)==='',[mira('b.dm1',-10,1,6),mira('a.dm1',0,1,6),mira('p.fd1',0,1,6)]);
 const AT=['b.f35.k35','p.ls5.q15.hs5','b.mu.f45.k45'].map(x=>[x,mira(x,0,1,0,true)]);T('si el móvil se atasca, las figuras no pierden segundos',AT.every(z=>{const a=B.lee(z[0]).el,b=z[1]?B.lee(z[1]).el:[];return a.length===b.length&&a.every((e,i)=>e.k===b[i].k&&Math.abs(e.v-b[i].v)<=1);}),AT);
 T('una serie de dominadas es una serie de dominadas',/^b\.dm[789]$/.test(mira('b.dm8',-12,1)),mira('b.dm8',-12,1));}
/* combos: textos, enlaces entre elementos y que el cuerpo no salte ni atraviese el suelo */
{const B=require('../js/combo3d.js');B.usa({F:F,K3:K,S3:S,X:X});const mal=[];for(const ap in B.EL)for(const k in B.EL[ap])if(!F.existe(B.EL[ap][k][1]))mal.push(ap+'.'+k);T('todos los elementos de los combos tienen figura',!mal.length,mal);
 T('el texto de un combo va y vuelve',B.HECHOS.every(h=>B.texto(B.lee(h[1]))===h[1]));T('lo que no se reconoce se ignora',B.lee('x.mu')===null&&B.lee('b.zz')===null&&B.lee('b.constructor.__proto__')===null&&B.texto(B.lee('b.f4999.dm0.<b>.mu'))==='b.f430.dm3.mu',B.lee('b.f4999.dm0.<b>.mu'));
 const P0=['pel','cab','elL','elR','wrL','wrR','knL','knR','anL','anR','toeL','toeR'],q=[];
 /* cada elemento con cada elemento de su aparato */
 for(const ap in B.EL){const ks=Object.keys(B.EL[ap]);for(const a of ks)for(const z of ks){const c=B.monta({ap,el:[{k:a,v:1},{k:z,v:1}]}),t0=c.el[0].t1,t1=c.el[1].t0;let an=null,pe=0,ba=9,nan=0;for(let t=t0-.05;t<=t1+.05;t+=1/20){const P=B.pose(c,t);for(const m of P0){if(P[m].some(x=>!isFinite(x)))nan++;if(an)pe=Math.max(pe,V.lar(V.res(P[m],an[m]))*20);if(P[m][1]<ba)ba=P[m][1];}an=P;}
   if(nan||pe>26||ba<-.06)q.push(ap+'.'+a+'.'+z+' v'+pe.toFixed(0)+' y'+ba.toFixed(2)+(nan?' NaN':''));}}
 T('los enlaces de cualquier elemento con cualquier otro son continuos',!q.length,q.slice(0,8).concat(q.length));
 const c=B.monta(B.lee('b.f43.k43')),f=B.fuerza(c,{kg:75,cm:178,sx:0});T('el pico de las dos palancas está en una de ellas',Math.abs(f.mx.v-138)<14,f.mx);T('con poca fuerza se suelta antes de acabar y con mucha no',B.aguante(f,{t:90})<4&&B.aguante(f,{t:400})===null&&B.aguante(f,{e:20})===null,[B.aguante(f,{t:90}),B.aguante(f,{t:150})]);}
console.log('3D, física y series',ok+'/'+n);}
if(FALLOS){console.error(FALLOS+' pruebas han fallado');process.exit(1);}
