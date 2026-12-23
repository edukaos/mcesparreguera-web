// Web «Showroom»: todo sale de window.MC, que genera build.mjs con la hoja de coches y las fotos de Drive.
{
const {cfg:CFG,cars:C}=window.MC;
const $=s=>document.getElementById(s);
const th=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,".");
const eu=n=>th(n)+" €";
const kmf=k=>k==null?"Km a consultar":th(k)+" km";
const name=c=>c.m+" "+c.mo;
const by=id=>C.find(c=>c.id===id);
const esc=s=>String(s??"").replace(/[&<>"]/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[ch]));
const wa=t=>`https://wa.me/${CFG.wa}?text=${encodeURIComponent(t)}`;
const fichaUrl=c=>`${CFG.url}/#coche-${c.id}`;
const NOW_Y=new Date().getFullYear();
const newest=C.length?C.reduce((a,b)=>b.ord>a.ord?b:a):null;

/* fotos: {b: ruta sin "-ancho.webp", w:[anchos]} o {s: url} */
const purl=(im,w=800)=>!im?"img/sin-foto.svg":im.s||`${im.b}-${im.w.find(x=>x>=w)||im.w[im.w.length-1]}.webp`;
const pic=(im,w=800,sizes="100vw")=>!im?`src="img/sin-foto.svg"`:im.s?`src="${esc(im.s)}"`:`src="${purl(im,w)}" srcset="${im.w.map(x=>`${im.b}-${x}.webp ${x}w`).join(", ")}" sizes="${sizes}"`;

const IC={cal:'<svg class="i" viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',tel:'<svg class="i" viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',bell:'<svg class="i" viewBox="0 0 24 24"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',share:'<svg class="i" viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',pin:'<svg class="i" viewBox="0 0 24 24"><path d="M12 22s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>',heart:'<svg class="i" viewBox="0 0 24 24"><path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6C19 16.5 12 21 12 21z"/></svg>',
check:'<svg class="i" viewBox="0 0 24 24"><path d="M5 12l5 5L20 7"/></svg>',
wa:'<svg class="i" viewBox="0 0 24 24"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 1a4 4 0 0 1-2-2l1-1-1-2z"/></svg>',
play:'<svg class="i" viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>',
pause:'<svg class="i" viewBox="0 0 24 24"><path d="M8 4v16M16 4v16"/></svg>',
back:'<svg class="i" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>'};

/* precios para el buscador y el test */
const PR=C.map(c=>c.p),PMIN=PR.length?Math.floor(Math.min(...PR)/500)*500:0,PMAX=PR.length?Math.ceil(Math.max(...PR)/500)*500:10000;
const YMIN=C.length?Math.min(...C.map(c=>c.y||NOW_Y)):NOW_Y-10,YMAX=NOW_Y;
const ORDEN_TIPOS=["Berlina","SUV","Familiar","Monovolumen","Furgoneta","Coupé","Cabrio","Camper"];
const TIPOS=["Todos",...[...new Set(C.map(c=>c.c).filter(Boolean))].sort((a,b)=>((ORDEN_TIPOS.indexOf(a)+99)%99)-((ORDEN_TIPOS.indexOf(b)+99)%99))];

let st={pmax:PMAX,tipo:"Todos",sort:"new",onlyfav:false,fav:[],cmp:[],q:{uso:null,pres:null,cambio:null}};
try{const s=JSON.parse(localStorage.getItem("mcFav")||"{}");if(s.fav)st.fav=s.fav.filter(by);}catch(e){}
const save=()=>{try{localStorage.setItem("mcFav",JSON.stringify({fav:st.fav}))}catch(e){}};
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;

/* correos: se guardan en la pestaña «Clientes web» de la hoja (Apps Script) */
const MAIL=(()=>{try{return JSON.parse(localStorage.getItem("mcMail")||"null")}catch(e){return null}})()||{};
const saveMail=()=>{try{localStorage.setItem("mcMail",JSON.stringify(MAIL))}catch(e){}};
const cocheTxt=c=>c?`${name(c)} ${c.y||""} · ${eu(c.p)} (${c.id})`:"";
async function enviar(d,form){
  if(form&&form.elements.web&&form.elements.web.value)return true; // relleno por un robot
  if(!CFG.form)return false;
  try{await fetch(CFG.form,{method:"POST",mode:"no-cors",body:new URLSearchParams({...d,pagina:location.href.slice(0,200)})});return true}catch(e){return false}
}
const FALLO=`No hemos podido guardarlo ahora mismo. Escríbenos por WhatsApp al ${CFG.telf} y te apuntamos.`;
document.querySelectorAll("[id$=email]").forEach(i=>{if(MAIL.correo)i.value=MAIL.correo});

/* cabecera */
const hd=$("hd");
addEventListener("scroll",()=>hd.classList.toggle("solid",!$("vInicio").hidden?scrollY>60:true),{passive:true});

/* portada */
const HERO=(()=>{const con=C.filter(c=>c.ph.length);const d=con.filter(c=>c.dest);return (d.length?d:con).slice(0,5)})();
const hcap=c=>`${name(c)}${c.y?" "+c.y:""} · ${eu(c.p)}`;
$("slides").innerHTML=HERO.map((c,i)=>`<div class="sl${i?"":" on"}"><img ${pic(c.ph[0],1600)} alt="${esc(hcap(c))}" ${i?'loading="lazy"':'fetchpriority="high"'}></div>`).join("");
$("dots").innerHTML=HERO.length>1?HERO.map((c,i)=>`<button class="${i?"":"on"}" aria-label="Ver ${esc(hcap(c))}" data-i="${i}"></button>`).join(""):"";
let hi=0,ht;
const goSlide=i=>{if(!HERO.length)return;hi=i;[...$("slides").children].forEach((s,k)=>s.classList.toggle("on",k===i));[...$("dots").children].forEach((d,k)=>d.classList.toggle("on",k===i));$("capt").textContent=hcap(HERO[i]);};
const loop=()=>{clearInterval(ht);if(!reduce&&HERO.length>1)ht=setInterval(()=>goSlide((hi+1)%HERO.length),6500)};
$("dots").onclick=e=>{const b=e.target.closest("button");if(b){goSlide(+b.dataset.i);loop()}};
goSlide(0);loop();
$("capt").onclick=()=>{if(HERO[hi])location.hash="coche-"+HERO[hi].id};$("capt").style.cursor="pointer";
$("tick").innerHTML=Array(2).fill([`${C.length} coches en stock`,"Todas las fotos, de cerca","Nos encargamos del cambio de nombre","Garantía según condiciones de venta","Reserva tu prueba por WhatsApp",`${CFG.dir} · Esparreguera`].map(t=>`<span>${esc(t)}</span>`).join("")).join("");
$("tipos").innerHTML=TIPOS.map(t=>`<button type="button" class="chip" aria-pressed="${t===st.tipo}" data-t="${esc(t)}">${esc(t)}</button>`).join("");
$("tipos").onclick=e=>{const b=e.target.closest("button");if(!b)return;st.tipo=b.dataset.t;[...$("tipos").children].forEach(x=>x.setAttribute("aria-pressed",x===b));renderStock()};
Object.assign($("pmax"),{min:PMIN,max:PMAX,value:PMAX});
$("pmax").oninput=e=>{st.pmax=+e.target.value;renderStock()};
$("finder").onsubmit=e=>{e.preventDefault();if(st.onlyfav)setOnlyFav(false);$("stock").scrollIntoView()};

/* foto en grande */
function lbx(srcs,i,label){let d=$("lbx");if(!d){d=document.createElement("dialog");d.id="lbx";d.setAttribute("aria-label","Foto ampliada");
  d.innerHTML=`<div class="lbi"><img alt=""></div><button class="lbc" aria-label="Cerrar">✕</button><button class="lba l" aria-label="Foto anterior"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button><button class="lba r" aria-label="Foto siguiente"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button><span class="lbn"></span>`;document.body.appendChild(d);
  d.addEventListener("click",e=>{if(e.target===d||e.target.classList.contains("lbi"))d.close()});d.querySelector(".lbc").onclick=()=>d.close();
  d.addEventListener("keydown",e=>{if(e.key==="ArrowRight")d.go(1);if(e.key==="ArrowLeft")d.go(-1)});
  d.querySelector(".lba.l").onclick=()=>d.go(-1);d.querySelector(".lba.r").onclick=()=>d.go(1);
  let sx=null;d.addEventListener("pointerdown",e=>{sx=e.clientX});d.addEventListener("pointerup",e=>{if(sx!==null&&Math.abs(e.clientX-sx)>50)d.go(e.clientX<sx?1:-1);sx=null})}
 const im=d.querySelector("img"),nn=d.querySelector(".lbn");
 d.go=k=>{i=(i+k+srcs.length)%srcs.length;im.src=purl(srcs[i],1600);im.alt=label+", foto "+(i+1);nn.textContent=`${i+1} / ${srcs.length}`};
 d.go(0);if(!d.open)d.showModal()}
/* carrusel de fotos */
function flow(el,srcs,label,o={}){
  const N=srcs.length,AL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',AR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
  el.innerHTML=`<div class="cfx"><div class="stg" tabindex="0" role="region" aria-roledescription="carrusel" aria-label="Fotos de ${esc(label)}. Arrastra o usa las flechas.">
   <div class="rg">${srcs.map((s,i)=>`<div class="cc"><img ${pic(s,1024,"(max-width:560px) 80vw, (max-width:900px) 64vw, 50vw")} alt="${i?"":esc(label)}" draggable="false" ${i>2?'loading="lazy"':""}><div class="sd"></div></div>`).join("")}</div>
   <div class="hnd"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12"/><path d="M11 11.5v-2a1.5 1.5 0 0 1 3 0V12"/><path d="M14 10.5a1.5 1.5 0 0 1 3 0V12"/><path d="M17 11.5a1.5 1.5 0 0 1 3 0V16a6 6 0 0 1-6 6h-2a6 6 0 0 1-5-2.7L4.3 15a1.6 1.6 0 0 1 2.6-1.8L8 14.5"/></svg>Arrastra o toca para ampliar</div><button class="arr l" data-d="-1" aria-label="Foto anterior">${AL}</button><button class="arr r" data-d="1" aria-label="Foto siguiente">${AR}</button></div>
   <div class="cbar"><div class="dts" ${N>10?"hidden":""}>${srcs.map(()=>"<i></i>").join("")}</div><span class="cnt" aria-live="polite"></span></div>
   ${o.thumbs?`<div class="thb">${srcs.map((s,i)=>`<button data-i="${i}" aria-label="Foto ${i+1}"><img src="${purl(s,320)}" alt="" loading="lazy"></button>`).join("")}</div>`:""}</div>`;
  const root=el.firstElementChild,stg=root.querySelector(".stg"),cards=[...root.querySelectorAll(".cc")],dts=[...root.querySelectorAll(".dts i")],cnt=root.querySelector(".cnt"),hnd=root.querySelector(".hnd"),th=[...root.querySelectorAll(".thb button")];
  let pos=0,vel=0,target=null,drag=null,raf=0,W=600,cw=360,auto=o.auto&&!reduce,at=0,last=0,cur=-1;
  const size=()=>{W=stg.clientWidth;cw=Math.round(W*(W<560?.76:W<900?.62:.56));const ch=Math.round(cw*9/16);
    cards.forEach(c=>{c.style.width=cw+"px";c.style.height=ch+"px"});stg.style.height=Math.round(ch*1.1+14)+"px"};
  const rel=i=>{let r=((i-pos)%N+N)%N;if(r>N/2)r-=N;return r};
  const draw=()=>{cards.forEach((c,i)=>{const r=rel(i),a=Math.abs(r),sg=Math.sign(r),k=Math.min(a,1);
      const x=sg*(k*cw*.62+Math.max(0,a-1)*cw*.24),z=-k*cw*.3-Math.max(0,a-1)*cw*.1,ry=-sg*k*46,sc=1.1-.1*k;
      c.style.transform=`translate(-50%,-50%) translate3d(${x}px,0,${z}px) rotateY(${ry}deg) scale(${sc})`;
      c.style.opacity=a>2.6?0:1;c.style.zIndex=100-Math.round(a*10);c.lastChild.style.opacity=Math.min(.6,a*.3)});
    const n=((Math.round(pos)%N)+N)%N;if(n!==cur){cur=n;dts.forEach((d,i)=>d.classList.toggle("on",i===n));th.forEach((b,i)=>b.classList.toggle("on",i===n));cnt.textContent=`Foto ${n+1} de ${N}`;
      const tb=th[n];if(tb&&tb.parentNode.scrollWidth>tb.parentNode.clientWidth)tb.parentNode.scrollTo({left:tb.offsetLeft-tb.parentNode.clientWidth/2+42,behavior:"smooth"})}};
  const stopAuto=()=>{auto=false;hnd.style.opacity=0};
  const tick=t=>{const dt=last?Math.min(.05,(t-last)/1000):0;last=t;
    if(!drag){if(target!==null){pos+=(target-pos)*Math.min(1,dt*10);if(Math.abs(target-pos)<.002){pos=target;target=null}}
      else if(Math.abs(vel)>.004){pos+=vel;vel*=.9;if(Math.abs(vel)<.03){target=Math.round(pos+vel*3);vel=0}}
      else if(auto){at+=dt;if(at>2.4){at=0;target=Math.round(pos)+1}}}
    draw();raf=requestAnimationFrame(tick)};
  const go=d=>{stopAuto();vel=0;target=Math.round(target??pos)+d};
  stg.addEventListener("pointerdown",e=>{if(e.target.closest(".arr"))return;drag={sx:e.clientX,sy:e.clientY,x:e.clientX,p:pos,lx:e.clientX,t:performance.now()};target=null;vel=0;stg.setPointerCapture(e.pointerId);stg.classList.add("drag");stopAuto()});
  stg.addEventListener("pointermove",e=>{if(!drag)return;const now=performance.now(),u=cw*.62;pos=drag.p-(e.clientX-drag.x)/u;vel=-(e.clientX-drag.lx)/u/Math.max(1,now-drag.t)*16;drag.lx=e.clientX;drag.t=now});
  const up=e=>{if(!drag)return;const tap=e&&e.type==="pointerup"&&Math.abs(e.clientX-drag.sx)<6&&Math.abs(e.clientY-drag.sy)<6;if(tap){drag=null;stg.classList.remove("drag");const el=document.elementFromPoint(e.clientX,e.clientY);const k=cards.indexOf(el&&el.closest(".cc"));const i=k<0?((Math.round(pos)%N)+N)%N:k;if(Math.abs(rel(i))<.5)lbx(srcs,i,label);else target=Math.round(pos)+Math.round(rel(i));return}drag=null;stg.classList.remove("drag");if(reduce){vel=0;target=Math.round(pos)}else if(Math.abs(vel)<.004)target=Math.round(pos)};
  stg.addEventListener("pointerup",up);stg.addEventListener("pointercancel",up);
  stg.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();lbx(srcs,((Math.round(pos)%N)+N)%N,label)}if(e.key==="ArrowRight"){e.preventDefault();go(1)}if(e.key==="ArrowLeft"){e.preventDefault();go(-1)}});
  root.querySelectorAll(".arr").forEach(b=>b.onclick=()=>go(+b.dataset.d));
  th.forEach(b=>b.onclick=()=>{stopAuto();vel=0;const i=+b.dataset.i;target=Math.round(pos)+rel(i)});
  const ro=new ResizeObserver(()=>{size();draw()});ro.observe(stg);size();draw();raf=requestAnimationFrame(tick);
  const stop=()=>{cancelAnimationFrame(raf);ro.disconnect()};return stop;
}
const frames=c=>c.g.map(i=>c.ph[i]).filter(Boolean);
const G360=(()=>{const L=C.filter(c=>c.g.length>=5);return [...L.filter(c=>c.dest),...L.filter(c=>!c.dest)].slice(0,3)})();
let stopHome=null,homeCar=G360[0]?.id;
const renderHome360=()=>{if(!G360.length)return;stopHome&&stopHome();const c=by(homeCar);stopHome=flow($("homeViewer"),frames(c),name(c),{auto:1});
  $("scName").textContent=name(c)+(c.y?" "+c.y:"");$("scPrice").textContent=eu(c.p);
  $("g360cars").innerHTML=(G360.length>1?G360.map(x=>`<button class="chip" aria-pressed="${x.id===homeCar}" data-id="${x.id}">${esc(name(x))}</button>`).join(""):"")+`<a class="btn or" href="#coche-${c.id}">Ver ficha</a>`;};
$("g360cars").onclick=e=>{const b=e.target.closest("button");if(b){homeCar=b.dataset.id;renderHome360()}};
if(G360.length){$("giro").hidden=false;renderHome360()}

/* tarjetas */
const card=c=>{const f=st.fav.includes(c.id),k=st.cmp.includes(c.id);
  const badge=c.est==="reservado"?'<span class="badge r">Reservado</span>':newest&&c.id===newest.id?'<span class="badge">Recién llegado</span>':c.e==="ECO"||c.e==="0"?`<span class="badge g">Etiqueta ${c.e==="0"?"0 emisiones":"ECO"}</span>`:"";
  const sz="(max-width:700px) 92vw, (max-width:1100px) 46vw, 400px";
  return `<article class="card">
  <div class="ph"><img ${pic(c.ph[0],640,sz)} alt="${esc(name(c))}" loading="lazy">${c.ph[1]?`<img ${pic(c.ph[1],640,sz)} alt="" loading="lazy">`:""}
  ${badge}
  </div>
  <button class="fav" data-fav="${c.id}" aria-pressed="${f}" aria-label="Guardar ${esc(name(c))} en favoritos">${IC.heart}</button>
  <div class="bd"><h3><a href="#coche-${c.id}">${esc(name(c))}</a></h3>
  <div class="specs">${[c.y,kmf(c.km),c.f,c.t].filter(Boolean).map(x=>`<span>${esc(x)}</span>`).join("")}</div>
  <div class="prow"><span class="price">${eu(c.p)}</span>
  <label class="cmp"><input type="checkbox" data-cmp="${c.id}" ${k?"checked":""}> Comparar</label></div></div></article>`;};
const sorters={new:(a,b)=>b.ord-a.ord,pa:(a,b)=>a.p-b.p,pd:(a,b)=>b.p-a.p,km:(a,b)=>(a.km??1e9)-(b.km??1e9),y:(a,b)=>(b.y||0)-(a.y||0)};
const resv=(a,b)=>(a.est==="reservado")-(b.est==="reservado");
function fillRows(){const g=$("cards"),cs=[...g.querySelectorAll(".card")];cs.forEach(c=>c.classList.remove("wide"));const cols=getComputedStyle(g).gridTemplateColumns.split(" ").length;if(cols<2)return;let extra=(cols-cs.length%cols)%cols;for(let i=0;i<cs.length&&extra>0;i++){cs[i].classList.add("wide");extra--}}
addEventListener("resize",()=>fillRows());
const sinAc=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
function renderStock(){
  $("pout").textContent=st.pmax>=PMAX?"Sin límite":"hasta "+eu(st.pmax);
  const q=sinAc((st.fq||"").trim()),nm=c=>sinAc(name(c)+" "+c.v+" "+c.c);
  const base=C.filter(c=>c.p<=st.pmax&&(st.tipo==="Todos"||c.c===st.tipo)&&(!q||nm(c).includes(q))&&(!st.ff||c.f===st.ff)&&(!st.fy||(c.y||0)>=st.fy)&&(!st.fk||(c.km!=null&&c.km<=st.fk)));
  const chipsA=[q&&["fq","«"+st.fq+"»"],st.ff&&["ff",st.ff],st.fy&&["fy","Desde "+st.fy],st.fk&&["fk","Hasta "+th(st.fk)+" km"],st.tipo!=="Todos"&&["tipo",st.tipo],st.pmax<PMAX&&["pmax","Hasta "+eu(st.pmax)],st.onlyfav&&["onlyfav","Solo favoritos"]].filter(Boolean);
  $("actf").innerHTML=chipsA.length?chipsA.map(a=>`<button class="af" data-clr="${a[0]}">${esc(a[1])} <span aria-hidden="true">×</span></button>`).join("")+`<button class="af clr" data-clr="all"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>Quitar filtros</button>`:"";
  const L=base.filter(c=>!st.onlyfav||st.fav.includes(c.id)).sort((a,b)=>resv(a,b)||sorters[st.sort](a,b));
  $("fgo").textContent=`Ver ${base.length} ${base.length===1?"coche":"coches"}`;
  setTimeout(fillRows);$("count").innerHTML=st.onlyfav?`<em>${L.length}</em> ${L.length===1?"favorito":"favoritos"}`:`<em>${L.length}</em> ${L.length===1?"coche":"coches"} para ti`;
  $("cards").innerHTML=L.length?L.map(card).join("")+(L.length>6?`<button class="btn more6" id="more6">Ver los ${L.length} coches</button>`:""):st.onlyfav?`<div class="empty"><h3>Aún no tienes favoritos${base.length<C.length?" con estos filtros":""}</h3><p class="mut">Toca el corazón de cualquier coche para guardarlo aquí.</p><button class="btn or" type="button" id="offfav">Ver todos los coches</button></div>`:`<div class="empty"><h3>Ahora mismo no hay ninguno así</h3><p class="mut">Amplía el presupuesto o escríbenos: te avisamos cuando entre uno.</p><a class="btn wa" href="${wa("Hola, busco un coche "+(st.tipo!=="Todos"?st.tipo.toLowerCase()+" ":"")+(st.pmax<PMAX?"de hasta "+eu(st.pmax):"")+". ¿Me avisáis si entra alguno?")}">Avísame por WhatsApp</a></div>`;
}
$("ffuel").innerHTML=`<option value="">Combustible</option>`+[...new Set(C.map(c=>c.f).filter(Boolean))].sort().map(f=>`<option>${esc(f)}</option>`).join("");
$("fq").oninput=e=>{st.fq=e.target.value;renderStock()};
$("ffuel").onchange=e=>{st.ff=e.target.value;renderStock()};$("fyear").onchange=e=>{st.fy=+e.target.value;renderStock()};$("fkm").onchange=e=>{st.fk=+e.target.value;renderStock()};
$("actf").onclick=e=>{const b=e.target.closest("[data-clr]");if(!b)return;const k=b.dataset.clr,all=k==="all";
  if(all||k==="fq"){st.fq="";$("fq").value=""}if(all||k==="ff"){st.ff="";$("ffuel").value=""}if(all||k==="fy"){st.fy=0;$("fyear").value="0"}if(all||k==="fk"){st.fk=0;$("fkm").value="0"}
  if(all||k==="onlyfav"){st.onlyfav=false;$("onlyfav").setAttribute("aria-pressed",false)}
  if(all||k==="tipo"){st.tipo="Todos";document.querySelectorAll("#tipos .chip").forEach(x=>x.setAttribute("aria-pressed",x.dataset.t==="Todos"))}
  if(all||k==="pmax"){st.pmax=PMAX;$("pmax").value=PMAX;$("pmax").dispatchEvent(new Event("input"))}renderStock()};
const setOnlyFav=v=>{st.onlyfav=v;$("onlyfav").setAttribute("aria-pressed",v);renderStock()};
$("sort").onchange=e=>{st.sort=e.target.value;renderStock()};
$("onlyfav").onclick=()=>setOnlyFav(!st.onlyfav);
$("cards").addEventListener("click",e=>{if(e.target.id==="offfav")setOnlyFav(false)});
$("favnav").onclick=e=>{e.preventDefault();favPanel()};
let pendFav=null;
const doFav=id=>{const added=!st.fav.includes(id);st.fav=added?[...st.fav,id]:st.fav.filter(x=>x!==id);save();toast(added?"Guardado en favoritos":"Quitado de favoritos");
  document.querySelectorAll(`[data-fav="${id}"]`).forEach(x=>x.setAttribute("aria-pressed",st.fav.includes(id)));favUI();if(st.onlyfav)renderStock();return added};
$("fform").addEventListener("submit",async e=>{e.preventDefault();const correo=$("femail").value.trim(),nov=$("fok").checked;
  const id=pendFav;if(id&&!st.fav.includes(id))doFav(id);
  MAIL.correo=correo;MAIL.favs=true;MAIL.asked=true;saveMail();
  const ok=await enviar({tipo:"favoritos",correo,coche:cocheTxt(by(id)),detalles:"Favoritos: "+st.fav.join(", "),acepta_avisos:"sí",acepta_novedades:nov?"sí":"no",
    texto_aceptado:"Acepto que me escribáis sobre mis coches favoritos."+(nov?" También quiero recibir coches nuevos y novedades.":"")},e.target);
  if(ok){$("fdlg").close();pendFav=null}else $("fmsg").innerHTML=`<span class="err">${FALLO}</span>`});
$("fskip").onclick=()=>{MAIL.asked=true;saveMail();$("fdlg").close();pendFav&&doFav(pendFav);pendFav=null};
$("fx").onclick=()=>{$("fdlg").close();pendFav=null};
document.addEventListener("click",e=>{const b=e.target.closest("[data-fav]");if(!b)return;e.preventDefault();const id=b.dataset.fav;
  if(!MAIL.asked&&!st.fav.includes(id)){pendFav=id;$("fmsg").textContent="";$("fdlg").showModal();setTimeout(()=>$("femail").focus(),50);return}
  const added=doFav(id);
  if(MAIL.favs&&MAIL.correo)enviar({tipo:added?"favorito":"favorito quitado",correo:MAIL.correo,coche:cocheTxt(by(id)),detalles:"Favoritos: "+st.fav.join(", "),acepta_avisos:"sí"})});
document.addEventListener("change",e=>{const id=e.target.dataset&&e.target.dataset.cmp;if(!id)return;
  if(e.target.checked){if(st.cmp.length>=3){e.target.checked=false;return}st.cmp.push(id)}else st.cmp=st.cmp.filter(x=>x!==id);
  document.querySelectorAll(`[data-cmp="${id}"]`).forEach(x=>x.checked=st.cmp.includes(id));trayUI()});
const favUI=()=>{$("favc").hidden=!st.fav.length;$("favc").textContent=st.fav.length};
const trayUI=()=>{$("tray").classList.toggle("on",st.cmp.length>0);$("trayt").textContent=st.cmp.length<2?"Elige otro para comparar":`${st.cmp.length} coches`;
  $("trayi").innerHTML=st.cmp.map(id=>`<img src="${purl(by(id).ph[0],320)}" alt="${esc(name(by(id)))}">`).join("");$("cmpgo").disabled=st.cmp.length<2;$("cmpgo").style.opacity=st.cmp.length<2?.5:1};
$("cmpgo").onclick=()=>{const L=st.cmp.map(by);
  const best=(f,lo)=>{const vals=L.map(f).filter(v=>v!=null);const b=lo?Math.min(...vals):Math.max(...vals);return v=>v===b&&L.length>1};
  const rows=[["Precio",c=>c.p,eu,best(c=>c.p,1)],["Año",c=>c.y,v=>v??"Consultar",best(c=>c.y)],["Kilómetros",c=>c.km,kmf,best(c=>c.km,1)],["Potencia",c=>c.cv,v=>v?v+" cv":"Consultar",best(c=>c.cv)],["Combustible",c=>c.f,v=>v||"Consultar",()=>0],["Cambio",c=>c.t,v=>v||"Consultar",()=>0],["Carrocería",c=>c.c,v=>v||"Consultar",()=>0],["Etiqueta",c=>c.e,v=>v||"Consultar",()=>0]];
  if(L.some(c=>c.consT))rows.push(["Consumo",c=>c.consT,v=>v||"Consultar",()=>0]);
  if(L.some(c=>c.l))rows.push(["Maletero",c=>c.l,v=>v?th(v)+" l":"Consultar",best(c=>c.l)]);
  $("cmpt").innerHTML=`<table><tr><th></th>${L.map(c=>`<td class="ct"><img src="${purl(c.ph[0],320)}" alt=""><b>${esc(name(c))}</b><br><a href="#coche-${c.id}">Ver ficha</a></td>`).join("")}</tr>
  ${rows.map(r=>`<tr><th>${r[0]}</th>${L.map(c=>{const v=r[1](c);return `<td class="${v!=null&&r[3](v)?"best":""}">${esc(r[2](v))}</td>`}).join("")}</tr>`).join("")}</table>
  <p class="note" style="padding:0 22px 18px">En azul, el mejor dato de cada fila.</p>`;
  $("dlg").showModal()};
$("dlgx").onclick=()=>$("dlg").close();
$("dlg").addEventListener("click",e=>{if(e.target===$("dlg"))$("dlg").close()});
$("cmpt").addEventListener("click",e=>{if(e.target.closest("a"))$("dlg").close()});

/* test: tres preguntas */
const USES=[["ciudad","Ciudad y diario","Fácil de aparcar, gasta poco","ciudad","--w:200%;--x:64%"],["familia","Familia y viajes","Sitio y maletero","familia","--w:185%;--x:62%"],["trabajo","Trabajo y carga","Furgonetas y carga","trabajo","--w:190%;--x:66%"],["aventura","Escapadas y campo","Camper, 4x4 y caminos","escapadas","--w:150%;--x:60%"],["placer","Darme un gusto","Potencia y estilo","gusto","--w:210%;--x:66%;--y:-2%"]];
const QMIN=PMIN,QMAX=PMAX+500,QSTEP=500;
const Q1=QMIN+(PMAX-QMIN)/3,Q2=QMIN+(PMAX-QMIN)*2/3;
const tierOf=v=>v>=QMAX?["#2f3c45","Sin límite"]:v<=Q1?["#7db6f0","Económico"]:v<=Q2?["#2a72c4","Equilibrado"]:["#0d56a5","Más completo"];
let qs=0,qdir="";
function renderQ(){
  [0,1,2].forEach(i=>$("pg"+i).classList.toggle("on",i<qs||(qs===3)));
  $("pgt").textContent=qs<3?`${qs+1} de 3`:"Listo";
  const back=qs>0?`<button class="lnk" data-act="back">← Atrás</button>`:"";
  let h="";
  if(qs===0){h=`<div class="qh"><h3>¿Para qué lo vas a usar sobre todo?</h3><button class="lnk" data-act="skip">Me da igual</button></div>
    <div class="uses">${USES.map(u=>`<button class="uc" data-use="${u[0]}" aria-pressed="${st.q.uso===u[0]}"><span class="scn" style="${u[4]}"><img class="bg" src="img/quiz/fondo-${u[3]}.webp" alt=""><span class="mv"><span class="sh"></span><img class="car" src="img/quiz/coche-${u[3]}.webp" alt=""></span></span><span class="t"><b>${u[1]}</b><small>${u[2]}</small></span></button>`).join("")}</div>`}
  if(qs===1){const v=st.q.pres&&st.q.pres<99999?st.q.pres:Math.round((QMIN+PMAX)/2/QSTEP)*QSTEP;
    const mid=n=>eu(Math.round(n/500)*500);
    h=`<div class="qh">${back}<h3>¿Hasta cuánto quieres gastar?</h3><button class="lnk" data-act="any">Me da igual</button></div>
    <div class="budget" id="bud"><div><div class="bnum" id="bnum"></div><span class="btier" id="btier"></span>
    <div class="brange"><input type="range" id="qpres" min="${QMIN}" max="${QMAX}" step="${QSTEP}" value="${v}" aria-label="Presupuesto"></div>
    <div class="bticks"><span>${eu(QMIN)}</span><span>${mid(Q1)}</span><span>${mid(Q2)}</span><span>Sin límite</span></div></div>
    <div class="bcars"><div class="bcount" id="bcount"></div><div class="bthumbs" id="bthumbs"></div><button class="btn or" data-act="next" style="justify-self:start">Siguiente</button></div></div>`}
  if(qs===2){h=`<div class="qh">${back}<h3>¿Cambio manual o automático?</h3><button class="lnk" data-act="anyg">Me da igual</button></div>
    <div class="gears">${["Manual","Automático"].map((g,i)=>`<button class="gc" data-gear="${g}"><span class="gim"><img src="img/quiz/palanca-${i?"automatico":"manual"}.webp" alt=""></span><span class="t"><b>${g}</b><small>${i?"Más cómodo en ciudad y atascos":"El de toda la vida, tú controlas"}</small></span></button>`).join("")}</div>`}
  if(qs===3&&C.length){const L=C.filter(c=>c.est!=="reservado").map(c=>[c,score(c)]).sort((a,b)=>b[1]-a[1]).slice(0,3),[w]=L[0]||[C[0]];
    const q=st.q,U=USES.find(u=>u[0]===q.uso);
    h=`<div class="qh">${back}<h3>Tu coche ideal es…</h3><button class="lnk" data-act="reset">Empezar de nuevo</button></div>
    <div class="win"><a class="wtop" href="#coche-${w.id}"><img ${pic(w.ph[0],1024,"(max-width:860px) 92vw, 60vw")} alt="${esc(name(w))}"><span class="pct"><span id="pctn">0</span>%<small>encaje</small></span><span class="crown">El que mejor te encaja</span>
    <div class="wb"><div><div class="mut">${[w.y,kmf(w.km),w.t].filter(Boolean).join(" · ")}</div><h3>${esc(name(w))}</h3></div><span class="price" style="color:var(--acc)">${eu(w.p)}</span></div></a>
    <div class="wside"><div class="wsum">Has dicho: <b>${U?U[1]:"cualquier uso"}</b>, <b>${q.pres&&q.pres<99999?"hasta "+eu(q.pres):"sin límite de precio"}</b> y <b>${q.cambio&&q.cambio!=="x"?"cambio "+q.cambio.toLowerCase():"cualquier cambio"}</b>.</div>
    ${L.slice(1).map(([c,s])=>`<a class="rc" href="#coche-${c.id}"><img src="${purl(c.ph[0],320)}" alt=""><div><b>${esc(name(c))}</b><div class="mut" style="font-size:14px">${c.y||""} · ${eu(c.p)}</div></div><div class="match">${s}%<small>encaje</small></div></a>`).join("")}
    <a class="btn wa" href="${wa("Hola, he hecho el test de la web y me sale el "+name(w)+(w.y?" de "+w.y:"")+". ¿Podría verlo?")}">Preguntar por el ${esc(w.mo)} por WhatsApp</a></div></div>`;
  }
  $("stage").innerHTML=`<div class="qn ${qdir}">${h}</div>`;
  if(qs===1)budUI();
  if(qs===3&&C.length){const target=Math.max(...C.filter(c=>c.est!=="reservado").map(score),5);let t0;const el=$("pctn");
    const run=t=>{t0??=t;const k=Math.min(1,(t-t0)/900);el.textContent=Math.round(target*(1-(1-k)**3));if(k<1)requestAnimationFrame(run)};reduce?el.textContent=target:requestAnimationFrame(run)}
}
function budUI(){const r=$("qpres"),v=+r.value,any=v>=QMAX,[col,lab]=tierOf(v);
  $("bud").style.setProperty("--tier",col);
  $("bnum").textContent=any?"Sin límite":eu(v);$("btier").textContent=lab;
  const L=C.filter(c=>any||c.p<=v).filter(c=>!st.q.uso||c.tags.includes(st.q.uso));
  const U=USES.find(u=>u[0]===st.q.uso);
  $("bcount").innerHTML=`<em>${L.length}</em> ${L.length===1?"coche":"coches"}${U?" para "+U[1].toLowerCase():""} ${any?"":"hasta "+eu(v)}`;
  $("bthumbs").innerHTML=L.slice(0,7).map(c=>`<img src="${purl(c.ph[0],320)}" alt="${esc(name(c))}">`).join("")+(L.length>7?`<span>+${L.length-7}</span>`:"")+(L.length?"":`<span style="grid-column:1/-1;aspect-ratio:auto;padding:18px">Sube un poco el presupuesto</span>`)}
const go=(n,d)=>{qs=n;qdir=d<0?"back":"";renderQ();if(innerWidth<900)$("test").scrollIntoView({behavior:reduce?"auto":"smooth"})};
$("stage").addEventListener("click",e=>{const u=e.target.closest("[data-use]"),g=e.target.closest("[data-gear]"),a=e.target.closest("[data-act]");
  if(u){st.q.uso=u.dataset.use;go(1,1)}
  else if(g){st.q.cambio=g.dataset.gear;go(3,1)}
  else if(a){const k=a.dataset.act;
    if(k==="back")go(qs-1,-1);
    if(k==="skip"){st.q.uso=null;go(1,1)}
    if(k==="next"){const v=+$("qpres").value;st.q.pres=v>=QMAX?99999:v;go(2,1)}
    if(k==="any"){st.q.pres=99999;go(2,1)}
    if(k==="anyg"){st.q.cambio="x";go(3,1)}
    if(k==="reset"){st.q={uso:null,pres:null,cambio:null};go(0,-1)}}});
$("stage").addEventListener("input",e=>{if(e.target.id==="qpres")budUI()});
function score(c){let s=0,q=st.q;
  s+=q.uso?(c.tags.includes(q.uso)?40:0):20;
  s+=q.pres?(c.p<=q.pres?30-Math.min(10,(q.pres-c.p)/q.pres*25):-20):15;
  s+=q.cambio&&q.cambio!=="x"?(c.t===q.cambio?15:0):12;
  s+=((c.y||YMIN)-YMIN)/Math.max(1,YMAX-YMIN)*15;return Math.max(5,Math.min(98,Math.round(s)))}

/* ¿Cabe lo mío? (litros de la columna «maletero» de la hoja) */
const SH=(p,a="")=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${a}>${p}</svg>`;
const ITEMS=[
 ["carrito","Carrito de bebé",130,0,'<circle cx="7" cy="19" r="2"/><circle cx="17" cy="19" r="2"/><path d="M3 4h3l2 9h10l2-6H7"/>'],
 ["compra","Compra semanal",60,0,'<path d="M5 8h14l-1.5 12h-11z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'],
 ["maletas","2 maletas grandes",180,0,'<rect x="6" y="7" width="12" height="13" rx="2"/><path d="M9 7V4h6v3M9 20v1M15 20v1"/>'],
 ["perro","Perro grande (jaula)",220,0,'<path d="M4 20V10l4-4 3 3h5l4 4v7"/><path d="M8 20v-5h8v5"/>'],
 ["bici","Bici de adulto",300,1,'<circle cx="6" cy="16" r="4"/><circle cx="18" cy="16" r="4"/><path d="M6 16l4-8h5l3 8M10 8h-2M13 8l-3 8"/>'],
 ["golf","Palos de golf",130,1,'<path d="M12 21V3l6 3-6 3"/><path d="M8 21h8"/>'],
 ["silla","Silla de ruedas plegada",140,0,'<circle cx="10" cy="17" r="4"/><path d="M10 4v9h6l2 6M10 9h6"/>'],
 ["obra","Material de obra",1500,1,'<rect x="3" y="12" width="18" height="8"/><path d="M6 12V8h12v4M3 16h18"/>']];
let FITSEL=["carrito","compra"],FITALL=false;
const FITC=C.filter(c=>c.l);
const SCALE=Math.max(1300,...FITC.map(c=>c.L||c.l));
const fitOf=c=>{const l=c.l,L=c.L||c.l,sel=ITEMS.filter(i=>FITSEL.includes(i[0])),need=sel.reduce((a,i)=>a+i[2],0),long=sel.some(i=>i[3]);
  const v=!sel.length?"":need<=l&&(!long||l>=1000)?"y":need<=L&&(L>l||!long)?"m":"n";return {l,L,sel,need,v}};
const gauge=(lab,cap,need)=>{const pc=Math.round(need/cap*100),w=Math.min(100,pc);return `<div class="gz"><div class="gzh"><span>${lab}</span><b>${th(cap)} l</b></div><div class="gzb"><i class="${pc>100?"over":pc>85?"tight":""}" style="width:${w}%"></i></div><small>${pc>100?`Faltan ${th(need-cap)} l`:`Usarías el ${pc} %`}</small></div>`};
const VD={y:["y","Cabe","✓"],m:["m","Abatiendo asientos","↺"],n:["n","No cabe","✕"]};
const fitRow=(c,link=true)=>{const f=fitOf(c),v=VD[f.v],tag=link?`a href="#coche-${c.id}"`:"div";
  return `<${tag} class="fcard ${f.v||"e"}"><div class="fh"><span><b>${esc(name(c))}</b><small>${[c.c,c.y].filter(Boolean).join(" · ")}</small></span>${v?`<span class="pill2 ${v[0]}">${v[2]} ${v[1]}</span>`:""}</div>
  ${f.sel.length?`<div class="fis">${f.sel.map(i=>`<span title="${i[1]}">${SH(i[4])}</span>`).join("")}<em>${th(f.need)} l en total</em></div>`:`<p class="mut" style="margin:0;font-size:14px">Marca arriba lo que llevas.</p>`}
  ${gauge("Maletero",f.l,f.need)}${f.L>f.l&&f.v!=="y"?gauge("Con asientos abatidos",f.L,f.need):""}
  </${link?"a":"div"}>`};

/* silueta con el maletero llenándose */
const SIL={
 small:{n:"Coche pequeño",body:"M18 86 L20 66 Q24 56 44 52 L84 32 Q98 25 150 25 L182 27 Q196 29 214 46 L250 54 Q270 58 272 72 L272 86 Z",win:"M90 36 Q100 31 146 31 L176 33 Q186 35 198 47 L92 49 Z",tr:[22,38,58,48],w:[64,226]},
 mid:{n:"Coche mediano",body:"M14 86 L16 62 Q22 54 52 50 L92 30 Q108 23 164 23 L198 25 Q214 28 232 46 L270 54 Q290 58 292 72 L292 86 Z",win:"M98 34 Q110 29 160 29 L192 31 Q204 34 216 47 L98 49 Z",tr:[18,40,64,46],w:[66,244]},
 big:{n:"Furgoneta o camper",body:"M10 86 L10 30 Q10 18 24 18 L204 18 Q220 18 232 34 L262 52 Q284 58 286 72 L286 86 Z",win:"M150 26 L204 26 Q214 26 222 36 L236 50 L150 50 Z",tr:[16,26,128,58],w:[60,236]}};
const sizeOf=c=>/furgoneta|camper|monovolumen/i.test(c.c)?"big":(/berlina/i.test(c.c)&&(c.cv||0)<=100&&c.l<=400)?"small":"mid";
const needSize=need=>need<=330?"small":need<=600?"mid":"big";
function silOf(c){const f=fitOf(c),k=sizeOf(c),S=SIL[k],[x,y,w,h]=S.tr,pc=f.l?Math.min(1,f.need/f.l):0,fh=h*pc,col=f.v==="y"?"#5fd08a":f.v==="m"?"#f4dc95":"#f0a69d";
  const need=needSize(f.need),lab={small:"un coche pequeño",mid:"un coche mediano",big:"una furgoneta o un coche grande"}[need];
  const icons=f.sel.slice(0,4).map((it,i)=>`<g transform="translate(${x+6+(i%2)*((w-12)/2)} ${y+h-22-Math.floor(i/2)*20}) scale(.75)" color="#0a0f13">${it[4].replace(/<(path|rect|circle)/g,'<$1 fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"')}</g>`).join("");
  return `<svg viewBox="0 0 300 108" aria-hidden="true"><defs><clipPath id="tc"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/></clipPath></defs>
   <ellipse cx="150" cy="100" rx="140" ry="6" fill="rgba(0,0,0,.45)"/>
   <path d="${S.body}" fill="#2a3640" stroke="#4d5e6b" stroke-width="1.5"/><path d="${S.win}" fill="#1a232b"/>
   <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="rgba(255,255,255,.04)" stroke="${col}" stroke-width="1.5" stroke-dasharray="4 3"/>
   <g clip-path="url(#tc)"><rect class="sfill" x="${x}" y="${y+h-fh}" width="${w}" height="${fh}" fill="${col}" opacity=".85"/>${pc>0?icons:""}</g>
   ${S.w.map(cx=>`<circle cx="${cx}" cy="86" r="15" fill="#11181e" stroke="#5d6e7b" stroke-width="3"/><circle cx="${cx}" cy="86" r="5" fill="#5d6e7b"/>`).join("")}
  </svg><div class="silt"><span><b>${S.n}</b> · ${th(f.l)} l de maletero</span><span>${f.sel.length?`Para lo que llevas te vale ${lab}.`:"Marca qué llevas para ver cómo se llena."}</span></div>`}
function renderFit(){
  $("fitc").innerHTML=ITEMS.map(i=>`<button class="chip" aria-pressed="${FITSEL.includes(i[0])}" data-it="${i[0]}">${SH(i[4])}${i[1]}</button>`).join("");
  const ord={y:0,m:1,n:2,"":3};
  const FL=[...FITC].sort((a,b)=>ord[fitOf(a).v]-ord[fitOf(b).v]||a.l-b.l),nOk=FL.filter(c=>fitOf(c).v==="y").length;
  $("fitl").innerHTML=(FITALL?FL:FL.slice(0,3)).map(c=>fitRow(c)).join("");
  $("fitmore").hidden=FL.length<=3;$("fitmore").innerHTML=FITALL?"Ver menos":`Ver los ${FL.length} coches${FITSEL.length?` · ${nOk} ${nOk===1?"cabe":"caben"} sin abatir`:""}`;
  const fb=$("fitBox");if(fb){const c=by(fb.dataset.id);fb.querySelector(".frw").innerHTML=fitRow(c,false);$("sil").innerHTML=silOf(c);fb.querySelector(".fsel").textContent=FITSEL.length?ITEMS.filter(i=>FITSEL.includes(i[0])).map(i=>i[1].toLowerCase()).join(", "):"nada marcado"}}
$("fitmore").onclick=()=>{FITALL=!FITALL;renderFit();if(!FITALL)$("cabe").scrollIntoView({behavior:"smooth"})};
$("fitc").onclick=e=>{const b=e.target.closest("[data-it]");if(!b)return;const k=b.dataset.it;FITSEL=FITSEL.includes(k)?FITSEL.filter(x=>x!==k):[...FITSEL,k];renderFit()};
if(FITC.length)$("cabe").hidden=false;
else{const a=document.querySelector('footer a[href="#cabe"]');if(a){if(a.nextElementSibling?.tagName==="BR")a.nextElementSibling.remove();a.remove()}}

/* ficha */
const DAYS=["dom","lun","mar","mié","jue","vie","sáb"];
const MESES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
let stopF=null;
function ficha(id){const c=by(id);if(!c){location.hash="stock";return}
  stopF&&stopF();stopF=null;
  // una sola galería: primero la vuelta al coche en orden de giro y luego el resto (interior, maletero…)
  const vuelta=c.g.length>=5?frames(c):[];
  const fotos=c.ph.length?[...vuelta,...c.ph.filter(f=>!vuelta.includes(f))]:[null];
  const sims=C.filter(x=>x.id!==c.id).sort((a,b)=>Math.abs(a.p-c.p)-Math.abs(b.p-c.p)).slice(0,4);
  const kv=[["Año",c.y],["Kilómetros",c.km==null?"Consultar":th(c.km)],["Potencia",c.cv?c.cv+" cv":null],["Combustible",c.f],["Cambio",c.t],["Etiqueta",c.e||"Consultar"],["Carrocería",c.c],["Consumo",c.consT]].filter(x=>x[1]!=null&&x[1]!=="");
  $("vFicha").innerHTML=`${c.ph.length?`<div class="fbg" aria-hidden="true"><img ${pic(c.ph[c.p1||0],1600,"100vw")} alt="" class="on"></div>`:""}<section class="band ficha"><div class="wrap">
  <a class="back" href="#stock">${IC.back} Todos los coches</a>
  <div class="fg"><div>
    <div id="fv"></div>
    ${textos(c)}
  </div>
  <aside class="side">
    <div><div class="mut">${esc(c.v)}</div><h1>${esc(name(c))}</h1>${c.est==="reservado"?'<span class="badge r" style="position:static;display:inline-block;margin-top:10px">Reservado</span>':""}</div>
    <div class="price">${eu(c.p)}</div>
    <div class="kv">${kv.map((x,i)=>`<div style="grid-column:span ${kvSpan(kv.length,i)}"><small>${x[0]}</small><b>${esc(x[1])}</b></div>`).join("")}</div>
    <ul class="ok"><li>${IC.check}Nos encargamos del cambio de nombre</li><li>${IC.check}Garantía según condiciones de venta</li><li>${IC.check}Transporte a casa: se presupuesta aparte</li></ul>
    <div class="acts">
      <button class="vidc" data-video="${c.id}"><span class="vbg" style="background-image:url(&quot;${purl(c.ph[c.ph.length>2?2:c.ph.length>1?1:0],640)}&quot;)"></span><span class="vplay">${IC.play}</span><span class="vt"><b>Enséñamelo en vídeo</b><small>Te lo grabamos o lo vemos juntos por videollamada</small></span><span class="vgo">›</span></button>
      <div class="tiles">
        <button class="tile a-fav" data-fav="${c.id}" aria-pressed="${st.fav.includes(c.id)}"><span class="tic">${IC.heart}</span><span class="tlab">Guardar</span></button>
        <button class="tile a-al" data-alert="${c.id}" aria-pressed="${!!ALERTS[c.id]}"><span class="tic">${IC.bell}</span><span class="tlab">${ALERTS[c.id]?"Avisaré":"Avísame"}</span></button>
        <button class="tile a-sh" data-share="${c.id}"><span class="tic">${IC.share}</span><span class="tlab">Compartir</span></button>
        <a class="tile a-tel" href="tel:+34${CFG.tel}"><span class="tic">${IC.tel}</span><span class="tlab">Llamar</span></a>
      </div>
    </div>
    <details class="bookd" id="bookd"><summary><span class="bic">${IC.cal}</span><span class="bst"><b>Reserva tu visita o prueba</b><small id="bsum">Elige día y hora</small></span><span class="chev" aria-hidden="true"></span></summary><div class="book">
      <div class="cal" id="cal"></div>
      <div><span class="lbl2" id="slotlbl"></span><div class="slots" id="slots"></div></div>
      <input type="text" id="bname" placeholder="Tu nombre" autocomplete="given-name">
      <div class="msg" id="bmsg"></div>
      <div class="row2"><a class="btn wa" id="bgo" href="#" target="_blank" rel="noopener">${IC.wa} Enviar por WhatsApp</a></div>
      <span class="note">Se abre WhatsApp con el mensaje escrito y te confirmamos la hora.</span>
    </div></details>
  </aside></div>
  ${extras(c)}
  ${sims.length?`<h2 style="margin:64px 0 20px;font-size:clamp(26px,3vw,36px)">Parecidos de precio</h2>
  <div class="sim">${sims.map(card).join("")}</div>`:""}
  </div></section>
  <div class="mbar"><span class="mpi"><small>${esc(name(c))}</small><span class="price">${eu(c.p)}</span></span><button class="mfav" data-fav="${c.id}" aria-pressed="${st.fav.includes(c.id)}" aria-label="Guardar en favoritos">${IC.heart}</button><a class="btn wa" href="${wa("Hola, me interesa el "+name(c)+(c.y?" de "+c.y:"")+" ("+eu(c.p)+"). ¿Sigue disponible?")}">${IC.wa} WhatsApp</a></div>`;
  agenda(c);
  stopF=flow($("fv"),fotos,name(c));
  initExtras(c);
}

/* datos de la ficha en filas completas (4 + 3, 4 + 4, 3 + 2…): nada suelto */
const kvSpan=(n,i)=>{const R=Math.ceil(n/4),b=Math.floor(n/R),x=n%R;let k=0;for(let r=0;r<R;r++){const sz=b+(r<x?1:0);if(i<k+sz)return 12/sz;k+=sz}return 12};

/* descripción, equipamiento y comentarios de la hoja */
const textos=c=>`${c.desc?`<p class="mut desc" style="margin:26px 0 0;white-space:pre-line">${esc(c.desc)}</p>`:""}
    ${c.eq.length?`<details class="eqd"${c.eq.length<=12||matchMedia("(min-width:901px)").matches?" open":""}><summary><span><b>Equipamiento</b><small>${c.eq.length} ${c.eq.length===1?"extra":"extras"} destacados</small></span><span class="chev" aria-hidden="true"></span></summary><ul class="eql">${c.eq.map(e=>`<li>${IC.check}${esc(e)}</li>`).join("")}</ul></details>`:""}
    ${c.com?`<details class="eqd"><summary><span><b>Comentarios del vendedor</b><small>Lo que te contaríamos en persona</small></span><span class="chev" aria-hidden="true"></span></summary><p class="eqc">${esc(c.com)}</p></details>`:""}`;

/* reserva de visita: calendario con los días y horas de config */
function agenda(c){
  const today=new Date();today.setHours(0,0,0,0);
  let cm=new Date(today.getFullYear(),today.getMonth(),1),sel=null,bs=null;
  const pad=n=>String(n).padStart(2,"0");
  const slotsOf=d=>CFG.horas[d.getDay()]||[];
  const open=d=>d>today&&slotsOf(d).length&&!CFG.festivos.includes(pad(d.getMonth()+1)+"-"+pad(d.getDate()));
  const first=()=>{let d=new Date(today);for(let k=0;k<60;k++){d=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1);if(open(d))return d}return null};
  sel=first();if(sel)cm=new Date(sel.getFullYear(),sel.getMonth(),1);
  const cal=()=>{const y=cm.getFullYear(),m=cm.getMonth(),start=(new Date(y,m,1).getDay()+6)%7,dim=new Date(y,m+1,0).getDate();
    const canPrev=cm>new Date(today.getFullYear(),today.getMonth(),1);
    let h=`<div class="calh"><button class="x" data-m="-1" aria-label="Mes anterior" ${canPrev?"":"disabled"}>‹</button><b>${MESES[m]} ${y}</b><button class="x" data-m="1" aria-label="Mes siguiente">›</button></div><div class="calg">`+["L","M","X","J","V","S","D"].map(d=>`<span class="wd">${d}</span>`).join("")+"<span></span>".repeat(start);
    for(let i=1;i<=dim;i++){const d=new Date(y,m,i),o=open(d),on=sel&&d.getTime()===sel.getTime();
      h+=`<button class="cd${o?" ok":""}" ${o?"":"disabled"} aria-pressed="${!!on}" data-day="${i}" aria-label="${i} de ${MESES[m]}${o?"":", cerrado"}">${i}</button>`}
    $("cal").innerHTML=h+`</div><div class="leg"><span><i class="ok"></i>Abierto</span><span><i></i>Cerrado o pasado</span></div>`;
    $("slotlbl").textContent=sel?`Horas el ${DAYS[sel.getDay()]} ${sel.getDate()} de ${MESES[sel.getMonth()]}`:"Elige un día";
    $("slots").innerHTML=sel?slotsOf(sel).map(t=>`<button class="chip" aria-pressed="${t===bs}" data-s="${t}">${t}</button>`).join(""):"";msg()};
  const msg=()=>{const n=$("bname").value.trim();
    const t=sel?`Hola${n?", soy "+n:""}. Me gustaría ver y probar el ${name(c)}${c.y?" de "+c.y:""} (${eu(c.p)}) el ${DAYS[sel.getDay()]} ${sel.getDate()} de ${MESES[sel.getMonth()]}${bs?" a las "+bs:""}. ¿Os va bien?`:"Elige un día en el calendario.";
    $("bmsg").textContent=t;if($("bsum"))$("bsum").textContent=sel?`Primer día libre: ${DAYS[sel.getDay()]} ${sel.getDate()} de ${MESES[sel.getMonth()]}${bs?" a las "+bs:""}`:"Elige día y hora";$("bgo").href=wa(t)};
  $("cal").onclick=e=>{const m=e.target.closest("[data-m]"),d=e.target.closest("[data-day]");
    if(m&&!m.disabled){cm=new Date(cm.getFullYear(),cm.getMonth()+ +m.dataset.m,1);cal()}
    if(d){sel=new Date(cm.getFullYear(),cm.getMonth(),+d.dataset.day);bs=null;cal()}};
  $("slots").onclick=e=>{const b=e.target.closest("button");if(!b)return;bs=b.dataset.s;[...$("slots").children].forEach(x=>x.setAttribute("aria-pressed",x===b));msg()};
  $("bname").oninput=msg;cal();
}

/* sin sorpresas: daños (subcarpeta «daños» de Drive), historial, coste, maletero, ruta */
const ALERTS=(()=>{try{return JSON.parse(localStorage.getItem("mcAlerts")||"{}")}catch(e){return{}}})();
const FUEL={"Gasolina":[1.55,"l","€/l"],"Diésel":[1.50,"l","€/l"],"Diesel":[1.50,"l","€/l"],"GLP":[0.95,"l","€/l"],"Híbrido":[1.55,"l","€/l"],"Eléctrico":[0.25,"kWh","€/kWh"]};
const fuelOf=c=>FUEL[c.f]||(/el[eé]ctric/i.test(c.f||"")?FUEL["Eléctrico"]:/di[eé]sel/i.test(c.f||"")?FUEL["Diésel"]:FUEL["Gasolina"]);
const CARTOP=`<rect x="70" y="18" width="80" height="26" rx="8" fill="#0a0f13"/><rect x="400" y="18" width="80" height="26" rx="8" fill="#0a0f13"/><rect x="70" y="216" width="80" height="26" rx="8" fill="#0a0f13"/><rect x="400" y="216" width="80" height="26" rx="8" fill="#0a0f13"/>
<path d="M60 70 Q40 130 60 190 L110 222 Q300 236 470 222 Q560 205 568 130 Q560 55 470 38 Q300 24 110 38 Z" fill="#26333e" stroke="#4a5a67" stroke-width="2"/>
<path d="M175 62 Q300 52 360 62 L392 88 Q402 130 392 172 L360 198 Q300 208 175 198 L150 172 Q140 130 150 88 Z" fill="#1a242d" stroke="#4a5a67" stroke-width="1.5"/>
<path d="M392 88 Q440 96 452 130 Q440 164 392 172 Q402 130 392 88Z" fill="#33495c"/><path d="M150 88 Q118 96 108 130 Q118 164 150 172 Q140 130 150 88Z" fill="#33495c"/>
<path d="M418 46 l14 -14 M418 214 l14 14" stroke="#4a5a67" stroke-width="6" stroke-linecap="round"/>
<path d="M560 95 l6 0 M560 165 l6 0" stroke="#cfe3f5" stroke-width="6" stroke-linecap="round"/><path d="M56 95 l6 0 M56 165 l6 0" stroke="#c0453b" stroke-width="6" stroke-linecap="round"/>`;
const DGTL={"0":["#1f6fd1","0","Cero emisiones: entra en todas las zonas de bajas emisiones sin limitaciones."],
 "ECO":["linear-gradient(90deg,#1f6fd1 50%,#2e9b4f 50%)","ECO","Entra sin limitaciones en la ZBE de Barcelona y suele tener ventajas en zonas de aparcamiento regulado."],
 "C":["#2e9b4f","C","Entra sin problema en la ZBE Rondes de Barcelona y en las de los municipios de alrededor."],
 "B":["#e2b400","B","Hoy puede entrar en la ZBE de Barcelona, pero es la etiqueta con más riesgo de nuevas limitaciones."],
 "H":["#5d6e7b","H","Vehículo histórico: puede tener excepción para circular por la ZBE. Lo consultamos contigo."]};
function costUI(c){const km=+$("ckm").value,pr=+$("cpr").value,age=Math.max(0,NOW_Y-(c.y||NOW_Y));
  const fuel=km/100*c.cons*pr,seg=Math.round(26+(c.cv||100)*.13-(age>15?6:0)),mant=Math.round(14+age*1.1+km/1000*9),tot=fuel+seg+mant,mx=Math.max(fuel,seg,mant);
  $("ckml").textContent=th(km)+" km al mes";
  $("ctot").innerHTML=`${Math.round(tot)} <b>€/mes</b>`;
  $("cbars").innerHTML=[[c.f==="Eléctrico"?"Electricidad":"Combustible",fuel,""],["Seguro",seg,"b2"],["Mantenimiento",mant,"b3"]].map(b=>`<div class="bar"><span>${b[0]}</span><i class="${b[2]}" style="width:${b[1]/mx*100}%"></i><em>${Math.round(b[1])} €</em></div>`).join("")}
const TOWNS=[["Martorell",10,16,41.474,1.930],["Olesa",8,9,41.545,1.894],["Abrera",8,7,41.517,1.902],["Terrassa",25,24,41.563,2.009],["Sabadell",30,33,41.548,2.107],["Sant Cugat",25,27,41.473,2.084],["Igualada",25,30,41.579,1.617],["Manresa",30,33,41.725,1.826],["L'Hospitalet",30,36,41.359,2.100],["Barcelona",35,38,41.387,2.170]];
const MXY=(la,lo)=>[Math.max(16,Math.min(584,30+(lo-1.58)/.62*540)),Math.max(16,Math.min(204,205-(la-41.33)/.42*190))];
const HOME=[41.5372,1.8687];
const MAPS="https://www.google.com/maps/dir/?api=1&destination="+encodeURIComponent(`${CFG.dir}, ${CFG.cp} Esparreguera`);
function routeUI(t,min,km,la,lo){$("reta").innerHTML=`<b>${min}</b><span>min en coche desde ${esc(t)} · ${km} km aprox.</span>`;
  const [x,y]=MXY(la,lo),[dx,dy]=MXY(HOME[0],HOME[1]),mx=(x+dx)/2+(dy-y)*.25,my=(y+dy)/2-(dx-x)*.25-10;
  const P=$("rpath");P.setAttribute("d",`M${x} ${y} Q${mx} ${my} ${dx} ${dy}`);const L=P.getTotalLength();P.style.transition="none";P.style.strokeDasharray=L;P.style.strokeDashoffset=L;P.getBoundingClientRect();P.style.transition="stroke-dashoffset 1s cubic-bezier(.3,.7,.2,1)";P.style.strokeDashoffset=0;
  const o=$("rorg");o.style.transform=`translate(${x}px,${y}px)`;$("rlab").textContent=t;$("rlab").setAttribute("text-anchor",x>480?"end":x<120?"start":"middle");
  document.querySelectorAll("#rmapsv .tw").forEach(g=>g.classList.toggle("on",g.dataset.n===t))}

function extras(c){
  const lab=DGTL[c.e];
  const boxes=[];
  if(c.hist.length)boxes.push(`<div class="box"><span class="tag">Historial</span><h3>Su vida, año a año</h3>
      <ol class="tl">${c.hist.map(h=>`<li><span class="y">${esc(h[0])}</span><span class="d"></span><span><b>${esc(h[1])}</b>${h[2]?`<span>${esc(h[2])}</span>`:""}</span></li>`).join("")}</ol></div>`);
  if(c.cons||lab){const fu=fuelOf(c);boxes.push(`<div class="box cost"><span class="tag">${c.cons?"Coste real al mes":"Etiqueta DGT"}</span><h3>${c.cons?"¿Cuánto me va a costar?":"¿Por dónde puede circular?"}</h3>
      ${c.cons?`<div class="big" id="ctot"></div>
      <div><div class="rowk"><span>¿Cuánto conduces?</span><span id="ckml"></span></div><input type="range" id="ckm" min="300" max="3000" step="100" value="1000" aria-label="Kilómetros al mes"></div>
      <div class="bars" id="cbars"></div>
      <div class="rowk"><span>Consumo ${esc(String(c.cons).replace(".",","))} ${fu[1]}/100 km · ${esc(c.f||"")}</span><label>Precio <input type="number" id="cpr" step="0.01" min="0.05" max="3" value="${fu[0]}" style="width:70px;background:var(--soft);border:1px solid var(--line);color:inherit;border-radius:var(--r);padding:2px 6px"> ${fu[2]}</label></div>`:""}
      ${lab?`<div class="dgt"><span class="lab" style="background:${lab[0]}">${lab[1]}</span><p><b>Etiqueta DGT y zona de bajas emisiones.</b> ${lab[2]}</p></div>`:""}
      <p class="ex">${c.cons?"Orientativo: el seguro depende de tu edad y tu historial. ":""}Normas de la ZBE: consulta siempre la vigente.</p></div>`)}
  if(c.l)boxes.push(`<div class="box" id="fitBox" data-id="${c.id}"><span class="tag">¿Cabe lo mío?</span><h3>Su maletero, a escala</h3>
      <p class="mut" style="font-size:15px">Con lo que marcaste: <span class="fsel"></span>. <a href="#cabe" style="color:var(--acc)">Cambiar</a></p>
      <div class="frw"></div><div class="sil" id="sil"></div></div>`);
  boxes.push(`<div class="box rt"><span class="tag">Cómo llegar</span><h3>${esc(CFG.dir)} · Esparreguera</h3>
      <div class="rmap"><svg id="rmapsv" viewBox="0 0 600 220" aria-hidden="true">
        <path d="M0 214 Q180 200 330 216 T600 190" stroke="#16212a" stroke-width="40" fill="none"/>
        <path d="M60 150 Q220 150 330 168 T590 200" stroke="#1d2a35" stroke-width="5" fill="none"/><path d="M262 120 Q330 140 420 108" stroke="#1d2a35" stroke-width="4" fill="none"/>
        ${TOWNS.map(t=>{const [x,y]=MXY(t[3],t[4]);return `<g class="tw${t[1]<=10?" near":""}" data-n="${t[0]}"><circle cx="${x}" cy="${y}" r="3.5"/><text x="${x}" y="${y-9}" text-anchor="middle">${t[0]}</text></g>`}).join("")}
        <path id="rpath" d="M0 0" stroke="var(--ice)" stroke-width="3" fill="none" stroke-linecap="round"/>
        <g id="rorg" style="transition:transform .8s cubic-bezier(.3,.7,.2,1)"><circle r="14" fill="#fff" opacity=".18"/><circle r="7" fill="#fff"/><text id="rlab" y="-16" text-anchor="middle" class="rl"></text></g>
        ${(()=>{const [x,y]=MXY(HOME[0],HOME[1]);return `<g transform="translate(${x} ${y})"><circle r="22" fill="var(--or)" opacity=".22"><animate attributeName="r" values="14;26;14" dur="2.4s" repeatCount="indefinite"/></circle><circle r="9" fill="var(--or)" stroke="#fff" stroke-width="2"/><text y="30" text-anchor="middle" class="rl">${esc(CFG.nombre)}</text></g>`})()}
      </svg></div>
      <div class="eta" id="reta"></div>
      <div class="chips" id="rchips">${TOWNS.map((t,i)=>`<button class="chip" data-t="${i}" aria-pressed="${i===9}">${t[0]}</button>`).join("")}<button class="chip" id="rgeo">${IC.pin} Desde donde estoy</button></div>
      <a class="btn or" href="${MAPS}" target="_blank" rel="noopener">${IC.pin} Abrir la ruta en el mapa</a>
      <p class="ex">Tiempos aproximados sin tráfico.</p></div>`);
  const D=c.dmg;
  return `<div class="xt">
  <h2>Sin <b>sorpresas</b></h2>
  ${D.length?`<div class="box"><span class="tag">Mapa de daños</span><h3>Todo lo que tiene, a la vista</h3>
    <div class="dmg"><svg class="car" viewBox="0 0 600 260" role="group" aria-label="Coche visto desde arriba con sus detalles marcados">${CARTOP}
      ${D.map((d,i)=>`<g class="pin" role="button" tabindex="0" aria-pressed="${i===0}" data-d="${i}" aria-label="${esc(d.t)}"><circle class="pulse" cx="${d.x}" cy="${d.y}" r="16"/><circle class="r" cx="${d.x}" cy="${d.y}" r="16"/><text x="${d.x}" y="${d.y+5}" text-anchor="middle">${i+1}</text></g>`).join("")}</svg>
      <div class="zoom"><div class="ph" id="dph"></div><div class="cap" id="dcap"></div></div></div>
    <div class="dl">${D.map((d,i)=>`<button class="chip" data-d="${i}" style="min-height:36px;font-size:14px">${i+1}. ${esc(d.t)}</button>`).join("")}</div></div>`:""}
  <div class="xg">${boxes.join("")}</div></div>`}

function initExtras(c){
  const D=c.dmg;
  if(D.length){const showD=k=>{const d=D[k];
    $("dph").style.backgroundImage=`url("${purl(d.ph,800)}")`;$("dph").style.backgroundPosition="50% 50%";$("dcap").innerHTML=`<b>${+k+1}. ${esc(d.t)}</b>${d.d?`<span>${esc(d.d)}</span>`:""}`;
    document.querySelectorAll(".dmg .pin").forEach(p=>p.setAttribute("aria-pressed",p.dataset.d==String(k)))};
  const dh=e=>{const p=e.target.closest("[data-d]");if(p&&(e.type==="click"||e.key==="Enter"||e.key===" ")){e.preventDefault();showD(p.dataset.d)}};
  document.querySelector(".xt").addEventListener("click",dh);document.querySelector(".xt").addEventListener("keydown",dh);showD(0);}
  if(c.cons){$("ckm").oninput=()=>costUI(c);$("cpr").oninput=()=>costUI(c);costUI(c);}
  renderFit();
  const pick=i=>{const t=TOWNS[i];routeUI(t[0],t[1],t[2],t[3],t[4]);[...$("rchips").children].forEach(b=>b.setAttribute("aria-pressed",b.dataset.t==i))};
  const geo=()=>{if(!navigator.geolocation){$("reta").innerHTML="<span>Tu navegador no deja usar la ubicación.</span>";return}
    $("reta").innerHTML="<span>Buscando dónde estás…</span>";
    navigator.geolocation.getCurrentPosition(p=>{const R=6371,toR=x=>x*Math.PI/180,a=toR(p.coords.latitude-HOME[0]),b=toR(p.coords.longitude-HOME[1]);
      const h=Math.sin(a/2)**2+Math.cos(toR(HOME[0]))*Math.cos(toR(p.coords.latitude))*Math.sin(b/2)**2,km=Math.round(2*R*Math.asin(Math.sqrt(h))*1.3);
      routeUI("donde estás",Math.max(3,Math.round(km/60*60+4)),km,p.coords.latitude,p.coords.longitude);[...$("rchips").children].forEach(x=>x.setAttribute("aria-pressed",x.id==="rgeo"))},
      ()=>{$("reta").innerHTML="<span>No hemos podido ver tu ubicación. Elige tu pueblo.</span>"},{timeout:8000})};
  $("rchips").onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.id==="rgeo"){geo();return}pick(+b.dataset.t)};pick(9);
}

/* diálogos: vídeo, avisos, compartir */
document.querySelectorAll("#vgo,#sgo,[data-waic]").forEach(a=>a.insertAdjacentHTML("afterbegin",IC.wa));
document.querySelectorAll("dialog [data-close]").forEach(b=>b.onclick=()=>b.closest("dialog").close());
const VOPTS=[["El motor arrancando en frío",'<path d="M4 14h3l2-4h6l2 4h3v4H4z"/><circle cx="8" cy="18" r="1.5"/><circle cx="16" cy="18" r="1.5"/>'],["Interior y salpicadero",'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M12 4v6M5 15l5-2M19 15l-5-2"/>'],["El maletero",'<rect x="3" y="8" width="18" height="11" rx="2"/><path d="M8 8V6h8v2"/>'],["Ruedas y bajos",'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 4v5M12 15v5M4 12h5M15 12h5"/>'],["Cómo suena en marcha",'<path d="M4 10v4h3l5 4V6L7 10z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>'],["La carrocería de cerca",'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>']];
let vCar=null,vSel=[VOPTS[0][0],VOPTS[1][0]],vMode="v";
const vMsg=()=>{const c=by(vCar),extra=$("vmore").value.trim(),q=`el ${name(c)}${c.y?" de "+c.y:""} (${eu(c.p)})`;
  const t=vMode==="v"?`Hola, me interesa ${q}. ¿Me podéis mandar un vídeo de: ${vSel.join(", ").toLowerCase()||"el coche"}${extra?". También: "+extra:""}? Gracias.`
    :`Hola, me interesa ${q}. ¿Podemos hacer una videollamada para verlo${vSel.length?" (sobre todo "+vSel.join(", ").toLowerCase()+")":""}${extra?". También: "+extra:""}? ¿Cuándo os va bien?`;
  $("vgo").href=wa(t)};
const vUI=()=>{$("vopts").innerHTML=VOPTS.map(o=>`<button type="button" class="opt" aria-pressed="${vSel.includes(o[0])}" data-o="${o[0]}"><span class="oic">${SH(o[1])}</span><span class="ot">${o[0]}</span><span class="ckm"></span></button>`).join("");vMsg()};
$("vopts").onclick=e=>{const b=e.target.closest("button");if(!b)return;const o=b.dataset.o;vSel=vSel.includes(o)?vSel.filter(x=>x!==o):[...vSel,o];vUI()};
$("vmode").onclick=e=>{const b=e.target.closest("button.mode");if(!b)return;vMode=b.dataset.v;[...$("vmode").children].forEach(x=>x.setAttribute("aria-pressed",x===b));vMsg()};
$("vmore").oninput=vMsg;
const shareOpen=ids=>{const L=ids.map(by);
  $("sitems").innerHTML=L.map(c=>`<div class="shi"><img src="${purl(c.ph[0],320)}" alt=""><div><b>${esc(name(c))}${c.y?" · "+c.y:""}</b><span>${kmf(c.km)}${c.f?" · "+esc(c.f):""}</span><div class="pr">${eu(c.p)}</div></div></div>`).join("");
  $("stext").value=(L.length>1?`Mirad estos coches que he visto en ${CFG.nombre} (Esparreguera):\n\n`:`Mirad este coche que he visto en ${CFG.nombre} (Esparreguera):\n\n`)+L.map(c=>`${name(c)} ${c.y||""} · ${eu(c.p)} · ${kmf(c.km)}\n${fichaUrl(c)}`).join("\n\n")+"\n\n¿Qué os parece?";
  const upd=()=>{$("sgo").href="https://wa.me/?text="+encodeURIComponent($("stext").value)};upd();$("stext").oninput=upd;
  $("scopy").textContent="Copiar enlace";$("scopy").onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText($("stext").value).catch(()=>{});$("scopy").textContent="Copiado";toast("Enlace copiado")};
  $("snat").hidden=!navigator.share;$("snat").onclick=()=>navigator.share({title:CFG.nombre,text:$("stext").value}).catch(()=>{});
  $("sdlg").showModal()};
$("cmpsh").onclick=()=>st.cmp.length&&shareOpen(st.cmp);
$("aform").addEventListener("submit",async e=>{e.preventDefault();const id=$("aform").dataset.id,c=by(id),correo=$("aemail").value.trim(),nov=$("anov").checked;
  const ok=await enviar({tipo:"aviso coche",correo,coche:cocheTxt(c),detalles:`Si baja de precio: ${$("a1").checked?"sí":"no"} · Si se reserva o se vende: ${$("a2").checked?"sí":"no"}`,
    acepta_avisos:"sí",acepta_novedades:nov?"sí":"no",texto_aceptado:"Acepto que me escribáis sobre este coche."+(nov?" También quiero recibir coches nuevos y novedades.":"")},e.target);
  if(!ok){$("amsg").innerHTML=`<span class="err">${FALLO}</span>`;return}
  MAIL.correo=correo;saveMail();
  ALERTS[id]={p:$("a1").checked,r:$("a2").checked};try{localStorage.setItem("mcAlerts",JSON.stringify(ALERTS))}catch(_){}
  document.querySelectorAll(`[data-alert="${id}"]`).forEach(b=>{b.setAttribute("aria-pressed","true");b.querySelector(".tlab").textContent="Avisaré"});$("adlg").close();toast("Te avisaremos de este coche")});
document.addEventListener("click",e=>{const v=e.target.closest("[data-video]"),a=e.target.closest("[data-alert]"),s=e.target.closest("[data-share]");
  if(v){vCar=v.dataset.video;const vc=by(vCar);$("vimg").src=purl(vc.ph[0],640);$("vtxt").textContent=[name(vc),vc.y,eu(vc.p)].filter(Boolean).join(" · ");$("vmore").value="";vUI();$("vdlg").showModal()}
  if(a){const c=by(a.dataset.alert);$("aform").dataset.id=c.id;$("amsg").textContent="";$("atxt").textContent=`Te escribimos si el ${name(c)} (ahora ${eu(c.p)}) baja de precio o si alguien lo reserva.`;$("adlg").showModal();setTimeout(()=>$("aemail").focus(),50)}
  if(s){shareOpen([s.dataset.share])}});

/* avisos de coches nuevos y novedades */
$("ctypes").innerHTML=["Cualquiera",...TIPOS.slice(1)].map((t,i)=>`<button type="button" class="chip" aria-pressed="${!i}">${esc(t)}</button>`).join("");
$("ctypes").onclick=e=>{const b=e.target.closest("button");if(!b)return;[...$("ctypes").children].forEach(x=>x.setAttribute("aria-pressed",x===b))};
$("npres").innerHTML=["Me da igual",...[...new Set([Q1,Q2,PMAX].map(v=>Math.round(v/1000)*1000))].filter(v=>v>0).map(eu)].map(t=>`<option>${t}</option>`).join("");
$("nform").addEventListener("submit",async e=>{e.preventDefault();const correo=$("nemail").value.trim();
  const ok=await enviar({tipo:"avisos coches nuevos",correo,detalles:`Tipo: ${$("ctypes").querySelector("[aria-pressed=true]")?.textContent||"Cualquiera"} · Hasta: ${$("npres").value}`,acepta_avisos:"sí",acepta_novedades:"sí",
    texto_aceptado:`Acepto recibir avisos de coches y novedades de ${CFG.nombre}. Puedo darme de baja cuando quiera.`},e.target);
  $("nthanks").hidden=false;
  if(ok){MAIL.correo=correo;saveMail();$("nthanks").textContent="¡Ya estás dentro! En cuanto entre un coche así, te escribimos.";e.target.querySelector("button[type=submit]").textContent="¡Apuntado!";toast("¡Apuntado! Te escribiremos")}
  else $("nthanks").innerHTML=`<span class="err">${FALLO}</span>`});
{const c=HERO[1]||HERO[0];const cb=document.querySelector(".cbg");if(c&&cb)cb.style.setProperty("--cbg",`url("${purl(c.ph[0],1600)}")`)}
{const tl=$("tline");if(tl){if("IntersectionObserver" in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){tl.classList.add("on");io.disconnect()}}),{threshold:.3});io.observe(tl)}else tl.classList.add("on")}}

{const r=$("pmax");const u=()=>r.style.setProperty("--p",((r.value-r.min)/(r.max-r.min||1)*100)+"%");r.addEventListener("input",u);u()}

/* avisos de confirmación */
function toast(t){let el=$("toast");if(!el){el=document.createElement("div");el.id="toast";el.setAttribute("role","status");document.body.appendChild(el)}el.innerHTML=`<span class="tk">✓</span>${esc(t)}`;el.classList.remove("on");void el.offsetWidth;el.classList.add("on");clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove("on"),2600)}
/* panel de favoritos */
function favPanel(){const L=st.fav.map(by).filter(Boolean);
  $("favl").innerHTML=L.length?L.map(c=>`<div class="fvi"><a href="#coche-${c.id}" data-closefav><img src="${purl(c.ph[0],320)}" alt=""></a><a href="#coche-${c.id}" data-closefav class="fvt"><b>${esc(name(c))}</b><span>${[c.y,kmf(c.km)].filter(Boolean).join(" · ")}</span><em>${eu(c.p)}</em></a><button class="x" data-unfav="${c.id}" aria-label="Quitar ${esc(name(c))} de favoritos"><svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>`).join("")
   :`<div class="fve"><span class="fvh">${IC.heart}</span><b>Aún no tienes favoritos</b><p class="mut">Toca el corazón de cualquier coche y lo verás aquí.</p><a class="btn or" href="#stock" data-closefav>Ver coches</a></div>`;
  $("favf").hidden=!L.length;$("favcmp").disabled=L.length<2;$("favcmp").style.opacity=L.length<2?.5:1;$("favcmp").title=L.length<2?"Guarda al menos 2 para comparar":"";if(!$("favdlg").open)$("favdlg").showModal()}
document.addEventListener("click",e=>{const u=e.target.closest("[data-unfav]");if(u){const id=u.dataset.unfav;doFav(id);if(MAIL.favs&&MAIL.correo)enviar({tipo:"favorito quitado",correo:MAIL.correo,coche:cocheTxt(by(id)),detalles:"Favoritos: "+st.fav.join(", "),acepta_avisos:"sí"});favPanel()}if(e.target.closest("[data-closefav]"))$("favdlg").close()});
$("favcmp").onclick=()=>{st.cmp=st.fav.slice(0,3);document.querySelectorAll("[data-cmp]").forEach(x=>x.checked=st.cmp.includes(x.dataset.cmp));trayUI();$("favdlg").close();$("cmpgo").click()};
$("favsh").onclick=()=>{$("favdlg").close();shareOpen(st.fav)};

/* privacidad */
$("privtxt").innerHTML=`<a class="back" href="#inicio">${IC.back} Volver</a><h1>Política de <b>privacidad</b></h1>
<p>Esta página explica qué hacemos con los datos que nos dejas en esta web.</p>
<h2>Quién los trata</h2><p>${esc(CFG.nombre)}, ${esc(CFG.dir)}, ${esc(CFG.cp)} Esparreguera (Barcelona). Correo: <a href="mailto:${esc(CFG.email)}">${esc(CFG.email)}</a> · Teléfono ${esc(CFG.telf)}.</p>
<h2>Qué datos y para qué</h2><ul>
<li>Tu correo electrónico, cuando nos lo das para guardar favoritos, para que te avisemos de un coche (si baja de precio, si se reserva) o de coches nuevos como el que buscas.</li>
<li>Si marcas la casilla de novedades, también para mandarte coches nuevos y novedades de ${esc(CFG.nombre)}.</li>
<li>Guardamos la fecha, lo que pediste y las casillas que marcaste, para poder demostrar que nos diste permiso.</li></ul>
<h2>Base legal</h2><p>Tu consentimiento, que das marcando la casilla. Puedes retirarlo cuando quieras, sin dar explicaciones.</p>
<h2>Cuánto tiempo</h2><p>Hasta que nos pidas la baja. Los avisos de un coche concreto dejan de tener sentido cuando se vende.</p>
<h2>Con quién se comparten</h2><p>Con nadie. Los datos se guardan en una hoja de cálculo de Google (Google actúa como proveedor de almacenamiento).</p>
<h2>Tus derechos</h2><p>Puedes pedir ver, corregir o borrar tus datos, o darte de baja, escribiendo a <a href="mailto:${esc(CFG.email)}">${esc(CFG.email)}</a> o por WhatsApp al ${esc(CFG.telf)}. Si crees que no los tratamos bien, puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).</p>
<h2>En tu móvil u ordenador</h2><p>Tus favoritos, los coches que comparas y tu correo se guardan en tu propio navegador para que no tengas que repetirlos. No usamos cookies de publicidad ni de seguimiento.</p>`;

/* rutas */
function route(){const h=location.hash.slice(1)||"inicio";
  const isF=h.startsWith("coche-"),isP=h==="privacidad";
  document.body.classList.toggle("f",isF);
  $("vInicio").hidden=isF||isP;$("vFicha").hidden=!isF;$("vPriv").hidden=!isP;
  if(!isF&&stopF){stopF();stopF=null}
  if(isF){ficha(h.slice(6));scrollTo(0,0)}
  else if(isP)scrollTo(0,0);
  else if(h!=="inicio"){const t=$(h);t&&setTimeout(()=>t.scrollIntoView(),30)}else scrollTo(0,0);
  hd.classList.toggle("solid",isF||isP||scrollY>60);
  document.querySelectorAll("dialog[open]").forEach(d=>d.close());
}
/* al abrir la reserva, la página baja hasta el calendario sin que lo tape la cabecera */
/* altura de la cabecera (la barra del coche va justo debajo en el móvil) */
{const hh=()=>{const h=document.querySelector("header");h&&document.documentElement.style.setProperty("--hh",h.offsetHeight+"px")};hh();addEventListener("resize",hh);addEventListener("hashchange",()=>setTimeout(hh,50))}

/* temas: claro / oscuro (por defecto oscuro) */
{const H=document.documentElement,K="mcTema",get=()=>{try{return localStorage.getItem(K)||"dark"}catch(e){return "dark"}};
 const apply=()=>{const t=get();H.dataset.theme=t;$("thm").setAttribute("aria-label",t==="light"?"Cambiar a modo oscuro":"Cambiar a modo claro")};
 $("thm").onclick=()=>{try{localStorage.setItem(K,get()==="light"?"dark":"light")}catch(e){}apply()};
 apply();}

/* móvil: menú inferior tipo app */
{const T=[...document.querySelectorAll("#tabs a")];
 $("tabfav").onclick=e=>{e.preventDefault();favPanel()};
 const setOn=k=>T.forEach(a=>a.classList.toggle("on",a.dataset.t===k));
 const io=new IntersectionObserver(es=>{es.forEach(en=>{if(en.isIntersecting)setOn(en.target.id)})},{rootMargin:"-45% 0px -50% 0px"});
 ["stock","test","visita"].forEach(id=>$(id)&&io.observe($(id)));
 $("inicio")&&new IntersectionObserver(es=>{es.forEach(en=>{if(en.isIntersecting)setOn("")})},{rootMargin:"-45% 0px -50% 0px"}).observe($("inicio"));
 const fc=()=>{const n=st.fav.length,b=$("tabfc");b.hidden=!n;b.textContent=n};fc();setInterval(fc,800);
 document.addEventListener("click",e=>{if(e.target.id==="more6"){$("cards").classList.add("all")}});
}
document.addEventListener("toggle",e=>{const d=e.target;if(d.id==="bookd"&&d.open){setTimeout(()=>{const hb=document.querySelector("header");const off=(hb?hb.offsetHeight:0)+14;const y=d.getBoundingClientRect().top+scrollY-off;scrollTo({top:y,behavior:reduce?"auto":"smooth"})},60)}},true);
addEventListener("hashchange",route);
renderStock();renderQ();renderFit();favUI();trayUI();route();
}
