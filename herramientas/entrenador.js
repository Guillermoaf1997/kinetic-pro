/* Pruebas del entrenador de la versión 3 (data/evoluciones.js y js/motor.js). Uso: node herramientas/entrenador.js
   1. El catálogo: ejercicios que existen, escaleras, semanas, días, requisitos y fuentes.
   2. El motor: los 50 programas enteros, semana a semana, con personas de tres niveles y con lo que pasa de verdad (días malos, poco tiempo, molestias, sin material).
   3. La sobrecarga: cumpliendo, todo tiene que acabar cada bloque por encima de como empezó.
   GitHub las pasa en cada cambio. */
const fs=require('fs'),vm=require('vm'),path=require('path');process.chdir(path.join(__dirname,'..'));global.window=global;
const carga=f=>vm.runInThisContext(fs.readFileSync(f,'utf8').replace(/^\s*(const|let) /gm,'var '),{filename:f});
['data/ejercicios.js','data/programas.js','data/evoluciones.js','data/patrones.js','data/cuerpo.js','js/cuerpo.js','js/coach.js'].forEach(carga);
if(!global.KPEvo)global.KPEvo=require('../data/evoluciones.js');global.KPVistas={hayFig:()=>true};carga('js/motor.js');
let fallos=0;const F=(...a)=>{if(++fallos<=30)console.log('FALLA',...a)};
const E=KPEvo,M=KPMotor,EXMAP={},app=fs.readFileSync('js/app.js','utf8');
/* El catálogo y los rangos se leen con las mismas líneas que usa js/app.js, para que no puedan desviarse */
global.norm=x=>x;vm.runInThisContext(/var EX=EXERCISES\.map\([\s\S]*?\);\n/.exec(app)[0]+/function exLimits\(slug\)\{[\s\S]*?\n\}/.exec(app)[0]);
global.EXMAP=EXMAP;global.EX.forEach(e=>EXMAP[e.slug]=e);Object.keys(ALIAS).forEach(k=>{if(EXMAP[ALIAS[k]])EXMAP[k]=EXMAP[ALIAS[k]]});

/* ---- catálogo ---- */
const es=s=>!!EXMAP[s],seg=s=>EXMAP[s].measure==='seconds';
for(const k in E.LAD){E.LAD[k].forEach(s=>es(s)||F('escalera',k,s));if(new Set(E.LAD[k].filter(es).map(seg)).size>1)F('mezcla repeticiones y segundos',k)}
for(const k in E.CAL)E.CAL[k].forEach(x=>es(x[0])||F('calentamiento',k,x[0]));E.RUTINAS.forEach(r=>r.e.forEach(x=>es(x[0])||F('rutina',r.id,x[0])));E.ELEM.forEach(x=>es(x[2])||F('elemento',x[2]));Object.keys(E.NOM).forEach(k=>es(k)||F('nombre corto',k));
const ids={},sitio={};
E.PROGS.forEach(p=>{
  if(ids[p.id])F('repetido',p.id);ids[p.id]=1;if(!M.modo(p.mo))F('modalidad',p.id);const q0=p.mo+p.pos;if(sitio[q0])F('mismo sitio en el mapa',p.id,sitio[q0]);sitio[q0]=p.id;
  if(p.bl.reduce((a,b)=>a+b[1],0)!==p.sem)F('semanas',p.id);if(!p.f||!p.f.length||p.f.some(f=>!E.FU[f]))F('fuentes',p.id);if(!es(p.foco))F('foco',p.id);if(!p.l||!p.para)F('textos',p.id);
  p.entra.concat(p.sale).forEach(q=>{const k=q[0];if(k==='kg'){es(q[1])||F('requisito',p.id,q)}else if(k==='var'){(E.LAD[q[1]]&&E.LAD[q[1]][q[2]])||F('requisito',p.id,q)}else if(!['rut','meet','combo'].includes(k)&&!es(k))F('requisito',p.id,k)});
  for(const d in p.dias)[].concat(p.dias[d]).forEach(s=>{if(s.length!==+d||[...s].some(x=>!p.ses[x]))F('días',p.id,d,s)});
  for(const k in p.ses)p.ses[k][1].forEach(([q,w,o])=>{if(!o)F('sin opciones',p.id,k,q);
    if(q==='acc')w.forEach(l=>LADDERS[l]||F('accesorio',p.id,k,l));else if(['fue','sos','sig','din'].includes(q))E.LAD[w]||F('escalera',p.id,k,w);else if(q==='mov')w.forEach(x=>es(x)||F('movilidad',p.id,x));
    else if(q!=='rut'&&w[0]!=='@'){if(!es(w))F('ejercicio',p.id,k,w);else if(['agu','int'].includes(q)!==seg(w))F('medida',p.id,k,q,w)}});
});
const n1=fallos;console.log('catálogo:',E.PROGS.length,'programas,',E.RUTINAS.length,'circuitos,',n1,'fallos');

/* ---- motor ---- */
const X=M.X,DIA=864e5,S={state:{},workouts:[],open:null,ui:{}},pad=n=>(n<10?'0':'')+n;
const K={S,EX:global.EX,EXMAP,LADDERS,EQUIP:['Suelo','Barra','Paralelas','Anillas','Banco','Kettlebell','Rueda abdominal','Cuerda','Barra olímpica'],exName:s=>EXMAP[s]?EXMAP[s].name:s,exMeasure:s=>EXMAP[s]?EXMAP[s].measure:'reps',exLimits:global.exLimits,
  spoken:s=>E.NOM[s]||EXMAP[s].name,dateKey:t=>{const d=new Date(t);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())},saveState(){},clock:s=>Math.floor(s/60)+':'+pad(Math.round(s%60)),plural:(n,a,b)=>n+' '+(n===1?a:b),fmtN:n=>String(Math.round(n*100)/100).replace('.',','),fmtD:n=>String(n),
  bestSingle:s=>{let b=0;S.workouts.forEach(w=>w.sets.forEach(x=>{if(x.slug===s)b=Math.max(b,x.seconds||x.reps||0)}));return b}};
M.inicia(K);
const NIV={cero:{},medio:{DOM:7,FON:12,FLE:22,REM:14,SEN:35,HOL:35,EPC:7,PPA:20},alto:{DOM:17,FON:30,FLE:48,REM:22,SEN:60,HOL:70,EPC:15,PPA:60,PIN:15,MUE:3,HPI:6,PIS:4,LSI:18}};
let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,malo=/undefined|NaN|null|\[object/;let sesiones=0;
function persona(niv,sexo,kg,min){S.workouts=[];S.state={prog:{},aj:{},body:[{t:Date.now()-DIA,kg}],equip:['Suelo','Barra','Paralelas','Anillas','Banco','Barra olímpica','Rueda abdominal'],ent:{perfil:{sexo,kg,dias:[1,3,5],min}}};
  const sets=Object.keys(NIV[niv]).map((k,i)=>Object.assign({ix:i,slug:X[k],n:1,load:0,at:Date.now(),feel:'x'},seg(X[k])?{seconds:NIV[niv][k]}:{reps:NIV[niv][k]}));if(sets.length)S.workouts.push({id:'n',test:true,level:true,startedAt:Date.now(),endedAt:Date.now(),items:[],sets})}
function mira(et,s,min){sesiones++;if(!s.items.length)F(et,'sesión vacía');if(min&&s.min>min*1.15)F(et,'se pasa de tiempo',s.min,'de',min);
  s.items.forEach(it=>{if(it.target.length!==it.sets||it.target.some(x=>!(x>0)||x%1))F(et,it.slug,'objetivo',it.target,'series',it.sets);if(!(it.pload>=0)||!(it.rest>=0))F(et,it.slug,'carga o descanso');if(!it.k.pq||malo.test([it.k.pq,it.k.o,it.k.tag].join()))F(et,it.slug,'texto',it.k.pq,it.k.o,it.k.tag)});s.av.forEach(x=>malo.test(x)&&F(et,'aviso',x))}
E.PROGS.forEach(p=>['cero','medio','alto'].forEach((niv,j)=>{
  const dias=+Object.keys(p.dias)[j%Object.keys(p.dias).length],et=p.id+'/'+niv,min=[60,45,30][j];
  /* lo previsto: termina, no toca nada de verdad y la carga principal acaba por encima de donde empezó */
  persona(niv,j%2?'m':'h',j%2?60:78,60);const plan=M.nuevo(p.id,dias),antes=JSON.stringify([S.state,S.workouts.length]),sim=M.simula(plan);
  if(!sim.fin)F(et,'la previsión no llega al final');if(JSON.stringify([S.state,S.workouts.length])!==antes)F(et,'la previsión cambia los datos');const c=M.curva(plan,sim).w.filter(x=>!x.des&&!x.test);if(niv==='medio'&&p.id!=='res-rutina'&&c.length>1&&c[c.length-1].v<c[0].v*.82)F(et,'la carga prevista baja',c[0].v,'→',c[c.length-1].v);
  /* lo real: a veces se falla, a veces sobra, hay días con prisa, molestias o sin barra */
  persona(niv,j%2?'m':'h',j%2?60:78,min);S.state.ent.plan=M.nuevo(p.id,dias);let g=0;
  while(S.state.ent.plan&&g++<120){const pl=S.state.ent.plan,aj=[{},{},{ene:1},{min:20},{dolor:{codo:1}},{eq:['Suelo']},{ene:3},{dolor:{rodilla:2}}][Math.floor(rnd()*8)],s=M.deHoy(aj);mira(et+'/s'+pl.sem+s.letra,s,s.test||p.min===10||aj.min?0:min);
    const o={items:s.items,sets:[],fallos:{},ent:{id:pl.id,letra:s.letra,lv:s.lv,rm:s.rm,rk:s.rk,slv:s.slv,srm:s.srm,test:s.test,ene:aj.ene}},dia=rnd();
    s.items.forEach((it,ix)=>{if(it.b==='rut'){S.state.ent['rec:'+it.rut]={t:500,at:1};M.rutina(it.rut).e.forEach((y,i)=>o.sets.push({ix,slug:y[0],n:i+1,load:0,at:Date.now(),feel:'j',reps:y[1]}));return}for(let i=0;i<it.sets;i++){if((it.b==='int'||it.b==='rec')&&rnd()<.3){o.fallos[ix]=(o.fallos[ix]||0)+1;continue}const v=Math.max(1,Math.round(it.target[i]*(dia<.15?.6:dia>.9?1.2:rnd()<.12?.8:1)));o.sets.push(Object.assign({ix,slug:it.slug,n:i+1,load:it.pload||0,at:Date.now(),feel:it.b==='max'?'x':dia>.8?'f':rnd()<.1?'x':'j'},seg(it.slug)?{seconds:v}:{reps:v}))}});
    const w={id:'w'+g,name:s.titulo,startedAt:Date.now(),endedAt:Date.now()+s.min*6e4,effort:5+Math.floor(rnd()*5),items:o.items,sets:o.sets,u:Date.now()+g};M.evalua(o,w).forEach(r=>{if(!r.txt||malo.test(r.txt))F(et,'decisión',JSON.stringify(r))});S.workouts.unshift(w);
    if(w.ent&&w.ent.cierra){const r=M.cierraSemana(S.state.ent.plan);if(malo.test(r.x))F(et,'revisión',r.x)}}
  if(S.state.ent.plan)F(et,'no termina: semana',S.state.ent.plan.sem,'de',p.sem);
}));
console.log('motor:',sesiones,'sesiones con números,',fallos-n1,'fallos');

/* ---- sobrecarga: si cumples, cada ejercicio acaba el bloque por encima de como lo empezó ---- */
let tot=0,sube=0;
E.PROGS.forEach(p=>Object.keys(p.dias).forEach(d=>['cero','medio','alto'].forEach((niv,z)=>{
  persona(niv,z%2?'m':'h',z%2?60:78,60);const B={};
  S.state.equip=[['Suelo','Barra'],['Suelo','Barra','Paralelas','Banco'],['Suelo','Barra','Paralelas','Anillas','Banco','Barra olímpica','Rueda abdominal']][z];
  M.simula(M.nuevo(p.id,+d)).forEach(s=>{if(!s.test&&!s.des)s.items.forEach(it=>{const k=it.k;if(k.sus)F(p.id,'sustituto que no progresa',it.slug);if(it.b==='rut'||it.b==='rec'||k.q==='mov'||k.q==='sig'||it.b==='int'&&k.g>=k.tp)return;const id=s.b+s.letra+s.pos+k.key;(B[id]=B[id]||[]).push({s:it.slug,kg:it.pload||0,v:it.target.reduce((a,b)=>a+b,0),r:it.target[0],g:k.g||0})})});
  for(const id in B){const l=B[id],a=l[0],b=l[l.length-1];if(l.length<2)continue;tot++;if(b.s!==a.s||b.kg>a.kg||b.v>a.v||b.r>a.r||b.g>a.g)sube++}
})));
if(sube/tot<.98)F('sobrecarga: solo suben',sube,'de',tot);
console.log('sobrecarga:',(100*sube/tot).toFixed(1),'% de',tot,'ejercicios acaban su bloque por encima de como lo empezaron');
if(fallos)process.exit(1);
