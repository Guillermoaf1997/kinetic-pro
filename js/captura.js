/* Kinetic Pro 4 · tu serie en 3D.
   Mientras la cámara cuenta, se guardan los 33 puntos del cuerpo (nunca la imagen). Al acabar se limpian, se colocan en la barra o en el suelo
   con la física (el centro de masas tiene que quedar en la vertical del apoyo) y el atleta repite tu serie: se puede girar, frenar, comparar
   con la técnica ideal y compartir en vídeo. Todo ocurre en el móvil. */
(function(raiz){
'use strict';
var M=Math,nodo=typeof module!=='undefined'&&module.exports,K3,S3,X,F,C,V;
function usa(o){F=o.F;K3=o.K3;S3=o.S3;X=o.X;C=o.C;V=K3.V;}
var FPS=30;
/* ---------- Grabar ---------- */
var rec=null;
function empieza(o){rec={slug:o.slug,cod:o.cod,tipo:o.tipo,f:[],t:Date.now()};return rec;}
function graba(f,p){
  if(!rec||!f.w||!f.l)return;if(rec.f.length>3600)rec.f.splice(0,300);var a=new Float32Array(132),i;
  for(i=0;i<33;i++){a[i*4]=f.w[i].x;a[i*4+1]=-f.w[i].y;a[i*4+2]=-f.w[i].z;a[i*4+3]=f.l[i].v;}rec.f.push({t:f.t,a:a,p:p==null?1:p});rec.ar=f.ar;
}
/* Velocidad de la repetición que acaba de contar: lo que tarda en pasar la zona central del tramo que cuesta. No son metros: sirve para comparar
   unas repeticiones con otras mientras dura la serie (los metros por segundo salen al acabar, con la serie ya limpia) */
function viva(z,sube){
  if(!rec||!z||rec.f.length<8)return 0;var f=rec.f,n=f.length,a=n-1,i,pk,lo=9,x,y,t1,t2;while(a>0&&f[a].t>z.t-z.dur-60)a--;pk=a;for(i=a;i<n;i++)if(f[i].p>f[pk].p)pk=i;
  function cruce(k,c){var A=f[k],B=f[k+1];return !B||B.p===A.p?A.t:A.t+(B.t-A.t)*M.max(0,M.min(1,(c-A.p)/(B.p-A.p)));}
  if(sube){for(i=a;i<=pk;i++)lo=M.min(lo,f[i].p);x=lo+(f[pk].p-lo)*.2;y=lo+(f[pk].p-lo)*.8;for(i=pk;i>a&&f[i].p>x;i--);t1=cruce(i,x);while(i<pk-1&&f[i+1].p<y)i++;t2=cruce(i,y);}
  else{for(i=pk;i<n;i++)lo=M.min(lo,f[i].p);x=lo+(f[pk].p-lo)*.2;y=lo+(f[pk].p-lo)*.8;for(i=n-1;i>pk&&f[i].p<y;i--);t1=cruce(i,y);while(i<n-2&&f[i+1].p>x)i++;t2=cruce(i,x);}
  var dt=(t2-t1)/1000;return dt>.05&&f[pk].p-lo>.25?(f[pk].p-lo)*.6/dt:0;
}
/* ---------- Limpiar ---------- */
/* Paso bajo sin retraso: el mismo filtro hacia delante y hacia atrás */
function suave(x,fc,fs){
  var n=x.length,c=M.tan(M.PI*fc/fs/.802),q=M.SQRT2,a0=1+q*c+c*c,b0=c*c/a0,a1=2*(c*c-1)/a0,a2=(1-q*c+c*c)/a0;
  function pasa(y){var o=new Float32Array(n),x1=y[0],x2=y[0],y1=y[0],y2=y[0];for(var i=0;i<n;i++){var v=b0*y[i]+2*b0*x1+b0*x2-a1*y1-a2*y2;x2=x1;x1=y[i];y2=y1;y1=v;o[i]=v;}return o;}
  if(n<8)return x;return pasa(pasa(x).reverse()).reverse();
}
/* Puntos tapados: se pasa por encima del hueco con los fotogramas buenos de alrededor */
function series(f,t0,t1){
  var n=M.max(2,M.round((t1-t0)/1000*FPS)+1),o=[],vis=[],j,k,c,i;
  for(j=0;j<33;j++){var b=f.filter(function(q){return q.a[j*4+3]>.35;}),med=0;f.forEach(function(q){med+=q.a[j*4+3]/f.length;});vis.push(med);if(b.length<f.length*.3)b=f;
    for(c=0;c<3;c++){var x=new Float32Array(n);i=0;for(k=0;k<n;k++){var t=t0+k*1000/FPS;while(i<b.length-2&&b[i+1].t<t)i++;var A=b[i],B=b[M.min(i+1,b.length-1)],u=B.t>A.t?M.max(0,M.min(1,(t-A.t)/(B.t-A.t))):0;x[k]=A.a[j*4+c]+(B.a[j*4+c]-A.a[j*4+c])*u;}o.push(suave(x,c===2?3:5.2,FPS));}}
  return {n:n,x:o,vis:vis,p:function(j,k){return [o[j*3][k],o[j*3+1][k],o[j*3+2][k]];}};
}
function mitad(a,b){return [(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];}
function mediana(l){var s=l.slice().sort(function(a,b){return a-b;});return s[s.length>>1];}
function medio3(l){return [0,1,2].map(function(c){return mediana(l.map(function(p){return p[c];}));});}
function media3(l){var s=[0,0,0];l.forEach(function(p){s=V.sum(s,p);});return V.por(s,1/M.max(1,l.length));}
/* Giro que lleva el vector a sobre b, como función */
function lleva(a,b,tope){a=V.uni(a);b=V.uni(b);var e=V.cru(a,b),s=V.lar(e),g=M.atan2(s,V.esc(a,b));if(s<1e-5)return function(p){return p;};e=V.por(e,1/s);if(tope)g=M.min(g,tope);return function(p){return V.gira(p,e,g);};}
/* ---------- Reconstruir ----------
   r = {slug, cod, tipo, f, rep, t0, t1, seg}. Devuelve la toma lista para verla */
function procesa(r){
  if(!r||!r.f||r.f.length<12)return null;
  var x=F.parte(r.cod),id=x[0],par=x[1],P0=S3.pose(id,par,0),L=F.H.L,t0=M.max(r.f[0].t,r.t0),t1=M.min(r.f[r.f.length-1].t,r.t1);if(t1-t0<700)return null;
  var s=series(r.f.filter(function(q){return q.t>=t0-400&&q.t<=t1+400;}),t0,t1),n=s.n,k,w=P0.w;
  var ap=X.apoyos(P0),man=ap.some(function(a){return a.q==='mano';}),pie=ap.some(function(a){return a.q==='pie'||a.q==='rodilla';}),sime=!P0.brz||!(P0.brz.L.una||P0.brz.R.una),pier=!/^(zn|pt|cos|sub|mc|ska|pat|tij)$/.test(id);
  var vi=s.vis,VL=[13,15,25,27].map(function(j){return vi[j];}),VR=[14,16,26,28].map(function(j){return vi[j];});
  /* ejes del cuerpo y direcciones de cada hueso, fotograma a fotograma */
  var fr=[];
  for(k=0;k<n;k++){
    var p=function(j){return s.p(j,k);},H=mitad(p(23),p(24)),S=mitad(p(11),p(12)),up=V.uni(V.res(S,H)),la=V.uni(V.sum(V.uni(V.res(p(11),p(12))),V.uni(V.res(p(23),p(24)))));la=V.uni(V.mas(la,up,-V.esc(la,up)));
    var q={up:up,la:la,fo:V.cru(la,up)},or=mitad(p(7),p(8)),na=p(0);
    q.cu=V.uni(V.res(or,S));q.cf=V.uni(V.res(na,or));
    [['L',0],['R',1]].forEach(function(z){var a=z[1],u=z[0];q['b'+u]=V.uni(V.res(p(13+a),p(11+a)));q['a'+u]=V.uni(V.res(p(15+a),p(13+a)));q['m'+u]=V.uni(V.res(p(25+a),p(23+a)));q['e'+u]=V.uni(V.res(p(27+a),p(25+a)));q['p'+u]=V.uni(V.res(p(31+a),p(27+a)));});
    fr.push(q);
  }
  /* en los movimientos simétricos, el lado que se ve bien ayuda al que queda tapado */
  function refleja(v,q){return V.mas(v,q.la,-2*V.esc(v,q.la));}
  function mezcla(c,ia,si){if(!si)return;var a=VL[ia],b=VR[ia],wl=a*a*a+.02,wr=b*b*b+.02;fr.forEach(function(q){var l=q[c+'L'],r_=q[c+'R'],ll=V.uni(V.sum(V.por(l,wl),V.por(refleja(r_,q),wr))),kl=M.max(0,M.min(1,(.92-a)/.3)),kr=M.max(0,M.min(1,(.92-b)/.3));q[c+'L']=V.uni(V.mez(l,ll,.25+.75*kl));q[c+'R']=V.uni(V.mez(r_,refleja(ll,q),.25+.75*kr));});}
  mezcla('b',0,sime);mezcla('a',1,sime);mezcla('m',2,pier);mezcla('e',3,pier);mezcla('p',3,pier);
  /* huesos con medidas fijas, colgando de la cadera */
  function arma(q){
    var P={pel:[0,0,0],up:q.up,izq:q.la,fro:q.fo},ho=V.por(q.up,L.to);
    ['L','R'].forEach(function(u){var g=u==='L'?1:-1;P['sh'+u]=V.mas(ho,q.la,g*S3.SH);P['hip'+u]=V.por(q.la,g*S3.HI);P['el'+u]=V.mas(P['sh'+u],q['b'+u],L.br);P['wr'+u]=V.mas(P['el'+u],q['a'+u],L.an);P['kn'+u]=V.mas(P['hip'+u],q['m'+u],L.mu);P['an'+u]=V.mas(P['kn'+u],q['e'+u],L.es);P['toe'+u]=V.mas(P['an'+u],q['p'+u],.15);});
    P.nb=V.mas(ho,q.up,.113);P.cup=V.uni(V.mez(q.up,q.cu,.6));P.cfr=V.uni(V.mas(q.cf,P.cup,-V.esc(q.cf,P.cup)));P.cab=V.sum(P.nb,V.por(V.uni(V.mez(q.up,P.cup,.75)),.098));P.hdL=q.aL;P.hdR=q.aR;return P;
  }
  var PTS=['pel','nb','cab','shL','shR','elL','elR','wrL','wrR','hipL','hipR','knL','knR','anL','anR','toeL','toeR'],EJE=['up','la','fo','cu','cf','bL','bR','aL','aR','mL','mR','eL','eR','pL','pR'],ojo=[0,0,1],PP;
  function gira(f){fr.forEach(function(q){EJE.forEach(function(m){q[m]=f(q[m]);});});ojo=f(ojo);}
  function mueve(P,d){PTS.forEach(function(m){P[m]=V.sum(P[m],d);});}
  var hm=function(P){return P0.brz.L.una?P.wrR:P0.brz.R.una?P.wrL:mitad(P.wrL,P.wrR);},am=function(P){return mitad(P.anL,P.anR);};
  var gr30=M.PI/6,hor=M.abs(P0.up[1])<.72;
  /* 1 · la vertical: la cámara casi nunca está recta. Manda la física */
  function vertical(tope){
    var ve=null,l=fr.map(arma);if(man&&!pie){var d=media3(l.map(function(P){return V.res(X.centro(P,0),hm(P));}));if(V.lar(d)>.12)ve=V.por(d,d[1]<0?-1:1);}else if(!man&&pie)ve=media3(l.map(function(P){return V.res(X.centro(P,0),am(P));}));
    if(ve&&V.esc(V.uni(ve),[0,1,0])>.6)gira(lleva(ve,[0,1,0],tope));
    var lat=V.uni(media3(fr.map(function(q){return q.la;})));if(M.abs(lat[1])<.5&&M.hypot(lat[0],lat[2])>.3)gira(lleva(lat,[lat[0],0,lat[2]],tope));
  }
  /* 2 · hacia dónde mira: igual que en la ficha del ejercicio */
  function rumbo(){
    var va=media3(fr.map(function(q){return hor?q.up:q.fo;})),vb=hor?P0.up:P0.fro;va[1]=0;vb=[vb[0],0,vb[2]];
    if(V.lar(va)>.15&&V.lar(vb)>.15){var an=M.atan2(V.uni(vb)[0],V.uni(vb)[2])-M.atan2(va[0],va[2]);gira(function(p){return V.gira(p,[0,1,0],an);});}
  }
  vertical(gr30);rumbo();
  /* La profundidad es lo que peor ve una sola cámara: en esa dirección pesa más la postura ideal del mismo punto del recorrido */
  var IDE=[],fa=new Float32Array(n),f0=r.f,ii=0;for(k=0;k<n;k++){var tt=t0+k*1000/FPS;while(ii<f0.length-2&&f0[ii+1].t<tt)ii++;fa[k]=r.seg?1:M.max(0,M.min(1,f0[ii].p==null?1:f0[ii].p));}fa=suave(fa,4,FPS);
  function ideal(t){var q=M.max(0,M.min(20,M.round(t*20)));if(!IDE[q]){var I=S3.pose(id,par,r.seg&&F.MOV[id].iso?.5:q/20),o={up:V.uni(V.res(I.nb,I.pel)),cu:I.cup,cf:I.cfr,la:I.izq};['L','R'].forEach(function(u){o['b'+u]=V.uni(V.res(I['el'+u],I['sh'+u]));o['a'+u]=V.uni(V.res(I['wr'+u],I['el'+u]));o['m'+u]=V.uni(V.res(I['kn'+u],I['hip'+u]));o['e'+u]=V.uni(V.res(I['an'+u],I['kn'+u]));o['p'+u]=V.uni(V.res(I['toe'+u],I['an'+u]));});IDE[q]=o;}return IDE[q];}
  fr.forEach(function(q,z){var I=ideal(fa[z]);['up','la','cu','cf','bL','bR','aL','aR','mL','mR','eL','eR','pL','pR'].forEach(function(m){if(P0.brz[m.charAt(1)]&&P0.brz[m.charAt(1)].una&&/^[ab]/.test(m))return;var d=q[m],ka=/^(up|m|e)/.test(m)?.72:/^(b|a)/.test(m)?.5:.45;q[m]=V.uni(V.mas(d,ojo,ka*(V.esc(I[m],ojo)-V.esc(d,ojo))));});q.la=V.uni(V.mas(q.la,q.up,-V.esc(q.la,q.up)));q.fo=V.cru(q.la,q.up);});
  vertical(M.PI/9);rumbo();PP=fr.map(arma);
  /* 3 · apoyos en su sitio */
  var ref=man?mitad(P0.wrL,P0.wrR):mitad(P0.anL,P0.anR),gm=P0.g;
  if(man){ref[0]=0;
    if(pie&&P0.mat.some(function(e){return e[0]==='suelo';})&&!P0.fija){ /* manos y pies en el suelo: la línea que los une es horizontal */
      var l1=medio3(PP.map(function(P){return V.res(am(P),hm(P));})),l0=V.res(mitad(P0.anL,P0.anR),ref),plano=[0,l1[1],l1[2]],ob=[0,l0[1],l0[2]];if(V.lar(plano)>.4){gira(lleva(plano,ob,.7));PP=fr.map(arma);}}
    gm=sime&&(w||vi[15]>.8&&vi[16]>.8)?M.max(.12,M.min(.5,mediana(PP.map(function(P){return M.abs(V.esc(V.res(P.wrL,P.wrR),P.izq))/2;})))):P0.g;
    PP.forEach(function(P){mueve(P,V.res(ref,hm(P)));});
  }else{PP.forEach(function(P){mueve(P,V.res(ref,am(P)));});}
  var brz=P0.brz,Wf={},Af={};
  if(man)['L','R'].forEach(function(u){var g=u==='L'?1:-1;Wf[u]=sime?[g*gm*(P0.izq[0]<0?-1:1),ref[1],ref[2]]:P0['wr'+u].slice();});
  if(pie)['L','R'].forEach(function(u){Af[u]=medio3(PP.map(function(P){return P['an'+u];}));var g=(u==='L'?1:-1)*(P0.izq[0]<0?-1:1);if(pier&&!w&&Af[u][0]*g<.06)Af[u][0]=g*M.max(.06,M.abs(P0['an'+u][0]));if(P0.mat.some(function(e){return e[0]==='suelo';})&&pier)Af[u][1]=P0['an'+u][1];});
  PP.forEach(function(P){
    if(man){ /* si los hombros quedan demasiado lejos del agarre, se acerca el cuerpo, no se estira el brazo */
      for(var it=0;it<3;it++){var e=[0,0,0],c=0;['L','R'].forEach(function(u){if(brz[u].una)return;var v=V.res(Wf[u],P['sh'+u]),l=V.lar(v);c++;if(l>.548)e=V.sum(e,V.por(v,(l-.548)/l));});if(c&&V.lar(e)>.0005)mueve(P,V.por(e,1/c));else break;}
      ['L','R'].forEach(function(u){if(brz[u].una)return;P['el'+u]=S3.dobla(P['sh'+u],Wf[u],L.br,L.an,P['el'+u],V.por(P.fro,-1),0);P['wr'+u]=Wf[u].slice();});}
    if(pie)['L','R'].forEach(function(u){if(!pier)return;var A=V.mez(P['an'+u],Af[u],man?.85:1),td=V.res(P['toe'+u],P['an'+u]),h=P['hip'+u],l=V.lar(V.res(A,h));if(l>.8485)A=V.mas(h,V.uni(V.res(A,h)),.8485);P['kn'+u]=S3.dobla(h,A,L.mu,L.es,P['kn'+u],P.fro,0);P['an'+u]=A;P['toe'+u]=V.sum(A,man?V.mez(td,V.res(P0['toe'+u],P0['an'+u]),.8):V.por(V.uni([td[0],M.min(-.03,td[1]),M.abs(td[2])]),.15));});
  });
  var to={v:1,slug:r.slug,cod:r.cod,tipo:r.tipo,seg:!!r.seg,t:r.t||Date.now(),n:n,g:gm,d:null,rep:[],sim:sime&&VL[0]>.7&&VR[0]>.7&&VL[1]>.6&&VR[1]>.6};
  to.d=guardaP(PP);
  (r.rep||[]).forEach(function(z){function ix(t){return M.max(0,M.min(n-1,M.round((t-t0)/1000*FPS)));}var ini=ix(z.t-z.dur),pico=ix(z.t-z.dur+z.baja),fin=ix(z.t+(z.vuelta||0));to.rep.push({a:ini,b:pico,c:M.max(pico+2,fin),p:z.p});});
  mide(to);return to;
}
/* ---------- Guardar compacto: milímetros en enteros de 16 bits ---------- */
var CAM=['pel','nb','cab','shL','shR','elL','elR','wrL','wrR','hipL','hipR','knL','knR','anL','anR','toeL','toeR'],DI=['up','izq','cup','cfr'],TAM=(CAM.length+DI.length)*3;
function guardaP(PP){var d=new Int16Array(PP.length*TAM),i=0;PP.forEach(function(P){CAM.forEach(function(m){for(var c=0;c<3;c++)d[i++]=M.round(P[m][c]*8000);});DI.forEach(function(m){for(var c=0;c<3;c++)d[i++]=M.round(P[m][c]*30000);});});return d;}
/* Postura de la toma en el fotograma x (admite decimales) */
function poseDe(to,x){
  x=M.max(0,M.min(to.n-1,x));var i=M.floor(x),u=x-i,j=M.min(to.n-1,i+1),A=i*TAM,B=j*TAM,d=to.d,P={},k=0;
  CAM.forEach(function(m){P[m]=[0,1,2].map(function(c){return (d[A+k+c]+(d[B+k+c]-d[A+k+c])*u)/8000;});k+=3;});DI.forEach(function(m){P[m]=V.uni([0,1,2].map(function(c){return d[A+k+c]+(d[B+k+c]-d[A+k+c])*u;}));k+=3;});
  var r=base(to);P.izq=V.uni(V.mas(P.izq,P.up,-V.esc(P.izq,P.up)));P.fro=V.cru(P.izq,P.up);P.pup=P.cdir=P.up;P.cfr=V.uni(V.mas(P.cfr,P.cup,-V.esc(P.cfr,P.cup)));P.mat=r.P0.mat;P.g=to.g;P.w=r.P0.w;P.ag=r.P0.ag;P.su=0;P.dat=r.P0.dat;P.brz={L:{},R:{}};
  ['L','R'].forEach(function(s){P.brz[s]={una:r.P0.brz[s].una,d:V.uni(V.res(P['wr'+s],P['el'+s]))};if(r.P0.ag==='s'||r.P0.ag==='p')P.brz[s].d=r.P0.brz[s].d;P['eb'+s]=V.por(P.izq,-1);});
  S3.manos(P,P.brz,P.ag,P.izq,P.fro,P.up);P.fija=r.P0.fija;
  if(r.P0.fija){if(!to._b)to._b={L:S3.puno(P,'L'),R:S3.puno(P,'R')};P.barra=to._b;for(var q=0;q<2;q++){['L','R'].forEach(function(s){if(!P.brz[s].una)S3.alcanza(P,s,P.barra[s]);});S3.manos(P,P.brz,P.ag,P.izq,P.fro,P.up);}}
  return P;
}
function base(to){if(!to._r){var x=F.parte(to.cod);to._r={id:x[0],par:x[1],P0:S3.pose(x[0],x[1],0)};}return to._r;}
/* ---------- Medir ---------- */
function altura(to,i){return to.d[i*TAM+4]/8000;} /* base del cuello */
function punto(to,m,i){var k=CAM.indexOf(m)*3,a=i*TAM+k;return [to.d[a]/8000,to.d[a+1]/8000,to.d[a+2]/8000];}
function angulo(a,b,c){return M.acos(M.max(-1,M.min(1,V.esc(V.uni(V.res(a,b)),V.uni(V.res(c,b))))))*180/M.PI;}
function mide(to){
  var sube=/^(dominada|dominada1|remo|curl|muscleup|piernas|rodillas|puente|abdominal|prensa|tijera)$/.test(to.tipo),cad=/^(puente)$/.test(to.tipo),H=function(i){return cad?to.d[i*TAM+1]/8000:altura(to,i);};
  to.rep.forEach(function(z,q){
    /* el tramo que cuesta: de abajo a arriba. Se busca el punto más bajo y el más alto alrededor de la repetición */
    var i,lo=z.a,hi=z.b,sg=to.rep[q+1];
    if(sube){var tope=M.max(z.c,sg?M.min(sg.a,z.b+26):M.min(to.n-1,z.b+22));for(i=z.a;i<=tope;i++){if(H(i)>H(hi))hi=i;}lo=z.a;for(i=M.max(0,z.a-8);i<=hi;i++)if(H(i)<=H(lo)+.002)lo=i;}
    else{var fin=sg?M.max(z.c,sg.a):M.min(to.n-1,z.c+12);lo=z.b;for(i=z.a;i<=z.c;i++)if(H(i)<H(lo))lo=i;hi=lo;for(i=lo;i<=fin;i++)if(H(i)>H(hi)+.002)hi=i;}
    var r0=H(lo),R=H(hi)-r0;if(R<.03){z.v=0;z.rom=R;return;}
    var a=lo,b=hi;while(a<hi&&H(a)<r0+R*.06)a++;while(b>a&&H(b)>r0+R*.94)b--;
    z.i=lo;z.j=hi;z.rom=R;z.ts=(hi-lo)/FPS;z.v=b>a?(H(b)-H(a))/((b-a)/FPS):0;
  });
  var vs=to.rep.filter(function(z){return z.v>.02;}),m={};
  if(vs.length){m.mejor=M.max.apply(null,vs.slice(0,M.max(1,M.ceil(vs.length*.6))).map(function(z){return z.v;}));m.ult=vs[vs.length-1].v;m.cae=vs.length>2?M.max(0,1-m.ult/m.mejor):0;m.rom=vs.reduce(function(a,z){return a+z.rom;},0)/vs.length;
    m.corta=0;vs.forEach(function(z){if(z.rom<m.rom*.86&&(!m.corta||z.rom<to.rep[m.corta-1].rom))m.corta=to.rep.indexOf(z)+1;});}
  if(to.sim){var d=0,c=0,e=0;to.rep.forEach(function(z){var i=sube?(z.j||z.b):(z.i||z.b);d+=angulo(punto(to,'shL',i),punto(to,'elL',i),punto(to,'wrL',i))-angulo(punto(to,'shR',i),punto(to,'elR',i),punto(to,'wrR',i));e+=punto(to,'shL',i)[1]-punto(to,'shR',i)[1];c++;});if(c){m.asim=d/c;m.hom=e/c;}}
  if(to.seg){ /* posturas: inclinación del cuerpo y fuerza real que has pedido */
    var P=poseDe(to,to.n*.5),k=mitad(P.anL,P.anR),h=mitad(P.shL,P.shR),c_=P.pel;m.inc=M.asin(M.max(-1,M.min(1,(k[1]-h[1])/M.max(.1,V.lar(V.res(k,h))))))*180/M.PI;m.cad=180-angulo(h,c_,k);}
  to.m=m;return m;
}
/* Repeticiones que quedaban, por lo que has frenado. Orientativo: cada persona frena a su manera */
function reserva(cae){return cae<.10?'4 o más':cae<.20?'3 o 4':cae<.30?'2 o 3':cae<.45?'1 o 2':'0 o 1';}
/* Perfil de carga y velocidad en dominadas: con dos cargas distintas, la recta dice con cuánto subirías solo una vez.
   El último kilo se mueve a 0,20 ± 0,05 m/s (Sánchez-Moreno y otros, 2017, 52 hombres): de ahí sale la horquilla. l = [{kg, pc, v, t}] */
var VMAX=.20,VDUDA=.065; /* .05 de unas personas a otras y lo que baila la cámara */
function perfil(l){
  var g={},q=[];l.forEach(function(x){if(!(x.v>.05)||x.kg<0)return;var k=M.round(x.kg*2)/2;if(!g[k]||x.v>g[k].v)g[k]={kg:k,tot:x.pc+k,pc:x.pc,v:x.v,t:x.t};});for(var k in g)q.push(g[k]);q.sort(function(a,b){return a.kg-b.kg;});
  var o={pts:q,falta:null};if(!q.length)return null;if(q.length<2||q[q.length-1].tot-q[0].tot<7.5){o.falta=q.length<2?'otra':'lejos';return o;}
  var n=q.length,mx=0,mv=0,xx=0,xy=0;q.forEach(function(p){mx+=p.tot/n;mv+=p.v/n;});q.forEach(function(p){xx+=(p.tot-mx)*(p.tot-mx);xy+=(p.tot-mx)*(p.v-mv);});var b=xy/xx,a=mv-b*mx;
  if(!(b<-.002)){o.falta='raro';return o;}var pc=q.reduce(function(u,p){return p.t>u.t?p:u;},q[0]).pc;function en(v){return (v-a)/b-pc;}
  o.a=a;o.b=b;o.pc=pc;o.rm=en(VMAX);o.lo=en(VMAX+VDUDA);o.hi=en(VMAX-VDUDA);if(o.rm>pc*1.3||o.rm<q[q.length-1].kg-4){o.falta='raro';}return o;
}
/* Parte de la serie que se ve: desde justo antes de la primera repetición hasta justo después de la última */
function corta(rec_,cont,seg){
  if(!rec_||rec_.f.length<12)return null;var r=Object.assign({},rec_);
  if(seg){r.seg=1;r.t0=cont.t0;r.t1=(cont.tMal||rec_.f[rec_.f.length-1].t);r.rep=[];}
  else{var l=cont.rep;if(!l.length)return null;r.rep=l;r.t0=l[0].t-l[0].dur-500;r.t1=l[l.length-1].t+M.max(l[l.length-1].vuelta||0,600)+500;}
  return r;
}
/* La postura ideal vista desde el lado bueno, en la imagen: x hacia los pies (tumbado) o hacia delante (de pie), y hacia abajo. Es lo que compara el juez */
function ideal(cod){
  var x=F.parte(cod),d=F.MOV[x[0]];if(!d)return null;var P=S3.pose(x[0],x[1],d.iso?.5:1),tum=M.abs(P.up[1])<.72,h=tum?V.por(P.up,-1):P.fro,e=[h[0],0,h[2]];if(V.lar(e)<.2)return null;e=V.uni(e);
  function q(p){return [V.esc(p,e),-p[1]];}function an(a,b,c){var u=[a[0]-b[0],a[1]-b[1]],v=[c[0]-b[0],c[1]-b[1]];return M.acos(M.max(-1,M.min(1,(u[0]*v[0]+u[1]*v[1])/M.max(1e-6,M.hypot(u[0],u[1])*M.hypot(v[0],v[1])))))*180/M.PI;}
  function di(a,b){var u=[b[0]-a[0],b[1]-a[1]],l=M.hypot(u[0],u[1])||1;return [u[0]/l,u[1]/l];}
  var H=q(mitad(P.shL,P.shR)),C_=q(mitad(P.hipL,P.hipR)),o={tum:tum,fre:M.abs(V.esc(P.izq,[0,1,0]))>.7,tr:M.atan2(C_[1]-H[1],M.abs(C_[0]-H[0]))*180/M.PI,ca:[],ro:[],co:[],t:di(H,C_),m:[],e:[]};
  ['L','R'].forEach(function(s){var sh=q(P['sh'+s]),hi=q(P['hip'+s]),kn=q(P['kn'+s]),a=q(P['an'+s]);o.ca.push(an(sh,hi,kn));o.ro.push(an(hi,kn,a));o.co.push(an(sh,q(P['el'+s]),q(P['wr'+s])));o.m.push(di(hi,kn));o.e.push(di(kn,a));});
  if(x[0]==='bl')o.co=[0,0]; /* con los brazos detrás de la espalda la cámara no ve bien los codos: ahí no se juzgan */
  return o;
}
/* Una serie de ejemplo, para enseñar qué se ve: repeticiones cada vez más lentas con la técnica de la ficha */
function muestra(cod,tipo,du){
  var x=F.parte(cod),PP=[],rep=[],i,k;function mete(t,n,jit){for(k=0;k<n;k++){var u=typeof t==='function'?t(k/n):t,P=S3.pose(x[0],x[1],u);PP.push(P);}}
  function s_(u){return u*u*(3-2*u);}mete(0,14);
  du.forEach(function(d,j){var a=PP.length,n=M.round(d*FPS),tope=1-.05*M.max(0,j-du.length+2);mete(function(u){return s_(u)*tope;},n);var b=PP.length;mete(tope,4);mete(function(u){return (1-s_(u))*tope;},30);rep.push({a:a,b:b,c:PP.length-1,p:tope});mete(0,7+j);});
  var P0=PP[0],to={v:1,slug:'dominadas-pronas-clasicas-pull-ups',cod:cod,tipo:tipo,seg:false,t:Date.now(),n:PP.length,g:P0.g,d:guardaP(PP),rep:rep,sim:true,ej:1};mide(to);return to;
}
var API={ideal:ideal,viva:viva,perfil:perfil,VMAX:VMAX,muestra:muestra,guardaP:guardaP,usa:usa,empieza:empieza,graba:graba,corta:corta,procesa:procesa,poseDe:poseDe,base:base,mide:mide,reserva:reserva,punto:punto,altura:altura,mitad:mitad,angulo:angulo,FPS:FPS,TAM:TAM,rec:function(){return rec;},olvida:function(){rec=null;}};
if(nodo)module.exports=API;else{raiz.KPCaptura=API;usa({F:raiz.KPFigura,K3:raiz.KP3D,S3:raiz.KPPose,X:raiz.KPFisica,C:raiz.KPContador});}
})(typeof window!=='undefined'?window:this);
