/* Kinetic Pro · fusión de datos entre dispositivos.
   Cada cosa que guardas (una sesión, la progresión de un ejercicio, tu peso...) lleva su propia fecha de cambio en «m».
   Al juntar dos copias gana, cosa por cosa, el cambio más reciente; lo borrado deja una marca para que no reaparezca.
   Así un móvil nuevo o sin conexión nunca puede machacar lo que ya tenías en la nube. */
(function(raiz){
'use strict';
var MAPAS={prog:'p',evo:'e',des:'d',rev:'r',aj:'s',ent:'x'},SUELTOS=['onboarded','equip','voice'];
var DEF=[]; /* sesiones de ejemplo que trae la app: si nadie las ha tocado no cuentan como tuyas */
function firma(t){return JSON.stringify([t.name,(t.items||[]).map(function(i){return [i.slug,i.sets,i.repsMin||0,i.repsMax||0,i.seconds||0,i.rest||0];})]);}
function deSerie(t){return !t.planId&&DEF.indexOf(firma(t))>=0;}
function listar(st){ /* clave -> valor de todo lo que se fusiona por separado */
  var o={};if(!st)return o;
  (st.templates||[]).forEach(function(t){if(t&&t.id)o['t:'+t.id]=t;});
  Object.keys(MAPAS).forEach(function(k){var x=st[k]||{};Object.keys(x).forEach(function(i){if(x[i]!==undefined&&x[i]!==null)o[MAPAS[k]+':'+i]=x[i];});});
  (st.body||[]).forEach(function(b){if(b&&b.t)o['b:'+b.t]=b;});
  (st.challenges||[]).forEach(function(c){o['c:'+c]=1;});
  if(st.plan)o.plan=st.plan;
  SUELTOS.forEach(function(k){if(st[k]!==undefined&&st[k]!==null)o['o:'+k]=st[k];});
  return o;
}
/* Fecha de un dato antiguo que todavía no la lleva */
function antigua(k,v){
  var c=k.charAt(0);
  if(c==='p'&&k!=='plan')return v.last||v.lastTest||1;
  if(c==='e')return v.last||v.startedAt||1;
  if(c==='d'){var m=v.startedAt||1;Object.keys(v.doneAt||{}).forEach(function(x){if(v.doneAt[x]>m)m=v.doneAt[x];});return m;}
  if(c==='b')return v.t;
  if(c==='x')return (v&&(v.t||v.ult||v.ini))||1;
  if(k==='plan')return Math.max(v.phaseStartedAt||1,v.startedAt||1);
  if(c==='t')return deSerie(v)?0:1;
  if(k==='o:onboarded'||k==='o:voice'||c==='c')return 0;
  return 1;
}
function foto(st){var o=listar(st),r={};Object.keys(o).forEach(function(k){r[k]=JSON.stringify(o[k]);});return r;}
/* Compara con la última foto y pone fecha a lo que ha cambiado o se ha borrado */
function sella(st,antes,ahora){
  st.m=st.m||{};var act=foto(st);antes=antes||{};
  Object.keys(act).forEach(function(k){if(act[k]!==antes[k])st.m[k]=ahora;});
  Object.keys(antes).forEach(function(k){if(act[k]===undefined)st.m[k]=ahora;});
  return act;
}
function peso(k,v){if(k==='plan')return v.done||0;if(k==='x:plan')return v.n||0;if(k.charAt(0)==='p')return v.sessions||0;if(k.charAt(0)==='d')return (v.done||[]).length;if(k.charAt(0)==='e')return v.n||0;return 0;}
/* a = este dispositivo, b = la nube */
function funde(a,b,ahora){
  if(!a)return b?copia(b):null;if(!b)return copia(a);
  var A=listar(a),B=listar(b),ma=a.m||{},mb=b.m||{},K={},r={},m={};
  function fecha(k,M,O){return M[k]!==undefined?M[k]:O[k]!==undefined?antigua(k,O[k]):-1;}
  [A,B,ma,mb].forEach(function(x){Object.keys(x).forEach(function(k){K[k]=1;});});
  var usadaB=Object.keys(K).some(function(k){return fecha(k,mb,B)>0;}),usadaA=Object.keys(K).some(function(k){return fecha(k,ma,A)>0;});
  var fb={};Object.keys(B).forEach(function(k){if(k.indexOf('t:')===0)fb[firma(B[k])]=1;});
  Object.keys(K).forEach(function(k){
    var ta=fecha(k,ma,A),tb=fecha(k,mb,B),ha=A[k]!==undefined,hb=B[k]!==undefined,v;
    if(ta>tb)v=ha?A[k]:undefined;else if(tb>ta)v=hb?B[k]:undefined;
    else v=ha&&hb?(peso(k,A[k])>peso(k,B[k])?A[k]:peso(k,B[k])>peso(k,A[k])?B[k]:(a.updatedAt||0)>(b.updatedAt||0)?A[k]:B[k]):ha?A[k]:hb?B[k]:undefined;
    /* sesiones de ejemplo sin tocar: no se duplican ni se añaden a una cuenta que ya tiene lo suyo */
    if(v!==undefined&&ta===0&&!hb&&k.indexOf('t:')===0&&(usadaB||fb[firma(v)]))v=undefined;
    if(v!==undefined&&ta===0&&!hb&&k.charAt(0)==='c'&&usadaB)v=undefined;
    var t=Math.max(ma[k]===undefined?-1:ma[k],mb[k]===undefined?-1:mb[k]);
    if(t>=0&&(v!==undefined||(ahora||t)-t<400*864e5))m[k]=t;
    if(v!==undefined)r[k]=v;
  });
  var o=copia(usadaA&&(a.updatedAt||0)>=(b.updatedAt||0)?a:b);
  /* el orden de las sesiones: el de la copia más reciente y, detrás, lo que solo tenía la otra */
  var ord=[];(o.templates||[]).concat(a.templates||[],b.templates||[]).forEach(function(t){if(t&&ord.indexOf('t:'+t.id)<0)ord.push('t:'+t.id);});
  o.templates=ord.filter(function(k){return r[k]!==undefined;}).map(function(k){return copia(r[k]);});
  Object.keys(MAPAS).forEach(function(g){o[g]={};});o.body=[];o.challenges=[];o.plan=null;SUELTOS.forEach(function(k){delete o[k];});
  Object.keys(r).forEach(function(k){
    var p=k.slice(2),c=k.slice(0,2);
    if(k==='plan')o.plan=copia(r[k]);else if(c==='b:')o.body.push(copia(r[k]));else if(c==='c:')o.challenges.push(p);else if(c==='o:')o[p]=copia(r[k]);
    else Object.keys(MAPAS).forEach(function(g){if(c===MAPAS[g]+':')o[g][p]=copia(r[k]);});
  });
  o.body.sort(function(x,y){return x.t-y.t;});
  o.m=m;o.updatedAt=Math.max(a.updatedAt||0,b.updatedAt||0);o.v=2;return o;
}
/* La versión 1 de la app guarda sin fechas y descarta lo que no conoce. Comparando con lo último que se vio en la nube
   se sabe qué ha cambiado de verdad ella y qué solo ha copiado tal cual lo tenía */
function comoVieja(k,v){return k.slice(0,2)==='t:'?JSON.stringify([v.name||'',v.notes||'',(v.items||[]).map(function(i){return [i.slug,i.sets,i.repsMin||0,i.repsMax||0,i.seconds||0,i.rest||90];})]):JSON.stringify(orden(v));}
function base(st){var o=listar(st),r={};Object.keys(o).forEach(function(k){if(k.slice(0,2)!=='s:')r[k]=comoVieja(k,o[k]);});return r;}
function deVieja(b,antes){
  if(!b||b.m||!antes)return b;var c=copia(b),F=base(b),t=b.updatedAt||1;c.m={};
  Object.keys(F).forEach(function(k){if(F[k]!==antes[k])c.m[k]=t;});
  Object.keys(antes).forEach(function(k){if(F[k]===undefined)c.m[k]=t;});
  return c;
}
function copia(x){return x===undefined?undefined:JSON.parse(JSON.stringify(x));}
function orden(x){if(Array.isArray(x))return x.map(orden);if(x&&typeof x==='object'){var o={};Object.keys(x).sort().forEach(function(k){if(x[k]!==undefined)o[k]=orden(x[k]);});return o;}return x;}
/* ¿Dicen lo mismo? (sin contar el orden de las claves ni la fecha general) */
function igual(a,b){if(!a||!b)return !a&&!b;var x=copia(a),y=copia(b);delete x.updatedAt;delete y.updatedAt;['rev','des','evo','prog','aj','ent','m'].forEach(function(k){x[k]=x[k]||{};y[k]=y[k]||{};});['body','challenges','templates'].forEach(function(k){x[k]=x[k]||[];y[k]=y[k]||[];});x.plan=x.plan||null;y.plan=y.plan||null;x.challenges=x.challenges.slice().sort();y.challenges=y.challenges.slice().sort();return JSON.stringify(orden(x))===JSON.stringify(orden(y));}
var API={base:base,deVieja:deVieja,funde:funde,sella:sella,foto:foto,igual:igual,borrado:function(st,k){return !!(st&&st.m&&st.m[k]!==undefined);},series:function(l){DEF=l.map(firma);}};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else raiz.KPSync=API;
})(typeof window!=='undefined'?window:this);
