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
if(FALLOS){console.error(FALLOS+' pruebas han fallado');process.exit(1);}
