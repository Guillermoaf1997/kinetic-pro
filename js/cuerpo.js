/* Kinetic Pro · músculos: qué trabaja cada ejercicio, cuánto llevan esta semana y cómo están de recuperados */
(function(raiz){
'use strict';
var NOM={pec:'Pecho',hom:'Hombros',hop:'Hombro posterior',tri:'Tríceps',bic:'Bíceps',ant:'Antebrazos',dor:'Dorsales',tra:'Trapecio',ser:'Serrato',lum:'Lumbares',abd:'Abdomen',obl:'Oblicuos',glu:'Glúteos',cua:'Cuádriceps',isq:'Isquios',adu:'Aductores',gem:'Gemelos',tib:'Tibial'};
var ORDEN=['pec','hom','hop','tri','bic','ant','dor','tra','abd','obl','lum','glu','cua','isq','adu','gem'];
var PARTE={f:{chest:'pec',deltoids:'hom',biceps:'bic',triceps:'tri',forearm:'ant',trapezius:'tra',abs:'abd',obliques:'obl',quadriceps:'cua',adductors:'adu',tibialis:'tib',calves:'gem'},
 b:{deltoids:'hop',triceps:'tri',forearm:'ant',trapezius:'tra','upper-back':'dor','lower-back':'lum',gluteal:'glu',hamstring:'isq',adductors:'adu',calves:'gem'}};
var CAJA={m:{f:'0 0 724 1448',b:'724 0 724 1448'},f:{f:'-50 -40 734 1538',b:'756 0 774 1448'}};
/* Grupo grande de cada músculo (para los avisos y el coach) */
var GRUPO={Empuje:['pec','hom','tri'],'Tirón':['dor','bic','tra','hop'],Piernas:['cua','glu','isq','adu'],Core:['abd','obl','lum']};
var memo={};
/* «pec3 tri2» -> {pec:1, tri:.55}. 3 = principal, 2 = ayuda fuerte, 1 = ayuda ligera */
function pesos(txt){var o={};(txt||'').split(' ').forEach(function(x){var m=x.match(/^([a-z]+)(\d)$/);if(m)o[m[1]]={3:1,2:.55,1:.25}[m[2]];});return o;}
function clave(cod){cod=(cod||'').replace('~','').split('|')[0];var p=cod.split(':'),b=p[0],f=(p[1]||'').split(',');for(var i=0;i<f.length;i++){var k=b+':'+f[i].replace(/[\d.]+$/,'');if(raiz.MUSCULOS[k]!==undefined)return k;}return b;}
function de(slug){if(memo[slug])return memo[slug];slug=(raiz.ALIAS&&raiz.ALIAS[slug])||slug;var c=raiz.PATRON&&raiz.PATRON[slug];return memo[slug]=c?pesos(raiz.MUSCULOS[clave(c)]):{};}
/* Deportes: carga equivalente en series por hora de actividad */
var DEPORTE={boxeo:{n:'Boxeo',hom:4,ant:2,abd:3,obl:4,gem:4,cua:2,dor:2,tri:2},futbol:{n:'Fútbol',cua:5,isq:5,gem:5,adu:4,glu:4,abd:1},correr:{n:'Correr',cua:4,gem:5,isq:3,glu:3,tib:2},bici:{n:'Bici',cua:5,glu:3,gem:2,isq:1},natacion:{n:'Natación',dor:4,hom:4,tri:2,abd:2},pesas:{n:'Pesas',pec:3,dor:3,cua:3,hom:2},otro:{n:'Otro deporte',cua:2,gem:2,abd:1}};
/* Series por músculo de un entreno (o de una actividad) */
function carga(w){
  var o={},k;
  if(w.act){var d=DEPORTE[w.act]||DEPORTE.otro,h=Math.min(3,Math.max(.25,((w.endedAt||0)-w.startedAt)/3600e3||1))*({1:.6,2:1,3:1.35}[w.int||2]);for(k in d)if(k!=='n')o[k]=d[k]*h;return o;}
  (w.sets||[]).forEach(function(s){var m=de(s.slug);for(var x in m)o[x]=(o[x]||0)+m[x];});return o;
}
/* Series de los últimos «dias» por músculo */
function volumen(ws,dias,hasta){var t1=hasta||Date.now(),t0=t1-dias*864e5,o={};ws.forEach(function(w){if(w.level||w.startedAt<t0||w.startedAt>t1)return;var c=carga(w);for(var k in c)o[k]=(o[k]||0)+c[k];});return o;}
/* Recuperación 0-1. Un músculo necesita entre 24 y 72 h según las series que haya hecho */
function recupera(ws,ahora){
  var o={},t=ahora||Date.now();ORDEN.concat(['ser','tib']).forEach(function(k){o[k]={pct:1,horas:0,ult:0};});
  ws.forEach(function(w){if(w.level||t-w.startedAt>80*3600e3||w.startedAt>t)return;var c=carga(w),f=w.endedAt||w.startedAt;for(var k in c){if(!o[k]||c[k]<1)continue;
    var need=Math.min(72,24+4.2*c[k]),p=Math.min(1,Math.max(0,(t-f)/(need*3600e3)));if(p<o[k].pct)o[k]={pct:p,horas:Math.ceil(need-(t-f)/3600e3),ult:f};}});
  return o;
}
function mezcla(a,b,k){return a.map(function(v,i){return Math.round(v+(b[i]-v)*k);});}
function rgb(c){return 'rgb('+c.join(',')+')';}
/* Silueta. color(musculo) devuelve un color CSS o nada */
function svg(o){
  var s=(o.sexo==='f'?'f':'m'),v=o.vista||'f',D=raiz.CUERPO[s][v],M=PARTE[v],h='';
  Object.keys(D).forEach(function(p){var m=M[p],c=m&&o.color?o.color(m):null;
    h+='<g fill="'+(c||(p==='hair'?'#2a2725':m?'#38342f':'#4b463f'))+'"'+(m&&o.toca?' data-mus="'+m+'" style="cursor:pointer"':'')+(o.sel&&o.sel===m?' stroke="#EDE6D8" stroke-width="7"':'')+'>'+D[p].map(function(d){return '<path d="'+d+'"/>';}).join('')+'</g>';});
  return '<svg class="cuerpo" viewBox="'+CAJA[s][v]+'" role="img" aria-label="'+(o.txt||(v==='f'?'Músculos de frente':'Músculos de espaldas'))+'">'+h+'</svg>';
}
function colorRec(r){return function(m){var x=r[m];if(!x||x.pct>=1)return rgb([88,96,74]);return rgb(mezcla([235,67,50],[150,120,60],Math.max(0,x.pct)));};}
function colorVol(v,max){return function(m){var x=v[m]||0;if(x<.5)return null;return rgb(mezcla([72,60,38],[227,179,65],Math.min(1,x/max)));};}
function colorEj(slug){var m=de(slug);return function(k){var x=m[k]||0;return x>=1?'#EB4332':x>=.5?'#9c3a2f':x>0?'#5f322c':null;};}
raiz.KPCuerpo={NOM:NOM,ORDEN:ORDEN,GRUPO:GRUPO,DEPORTE:DEPORTE,de:de,carga:carga,volumen:volumen,recupera:recupera,svg:svg,colorRec:colorRec,colorVol:colorVol,colorEj:colorEj};
})(typeof window!=='undefined'?window:globalThis);
