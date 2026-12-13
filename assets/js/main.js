const data = window.KKN_DATA || {};
const $ = (s, root=document) => root.querySelector(s);
const initials = name => name.split(" ").filter(Boolean).slice(0,2).map(x=>x[0]).join("").toUpperCase();
const scrollRevealObserver = "IntersectionObserver" in window
  ? new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          entry.target.classList.add("is-visible");
          scrollRevealObserver.unobserve(entry.target);
        }
      });
    },{rootMargin:"0px",threshold:.08})
  : null;
function observeScrollReveal(elements,direction="up",stagger=false){
  if(!scrollRevealObserver)return;
  Array.from(elements).forEach((element,index)=>{
    element.classList.add("scroll-reveal",`scroll-reveal-${direction}`);
    if(stagger)element.style.setProperty("--scroll-reveal-delay",`${Math.min(index,5)*85}ms`);
    scrollRevealObserver.observe(element);
  });
}
const memberGrid = $("#memberGrid");
(data.members || []).forEach((m,i)=>{
  const card=document.createElement("button"); card.className="member-card";
  card.innerHTML=`<div class="member-avatar">${m.image ? `<img src="${m.image}" alt="Foto ${m.name}">` : `<span>${initials(m.name)}</span>`}<small class="member-number">${String(i+1).padStart(2,"0")}</small></div><div class="member-role">${m.division || "Divisi belum diisi"}</div><div class="member-name">${m.name}</div><div class="member-major">${m.major || "Jurusan belum diisi"}</div><div class="member-position">${m.role || "Anggota"}</div>`;
  card.addEventListener("click",()=>openMember(m,i)); memberGrid.appendChild(card);
});
$("#memberCount").textContent=`${(data.members||[]).length} ANGGOTA`;
function openMember(m,i){
  $("#memberModalContent").innerHTML=`${m.image ? `<img class="modal-photo" src="${m.image}" alt="Foto ${m.name}">` : `<div class="modal-avatar">${initials(m.name)}</div>`}<div class="eyebrow">ANGGOTA ${(i+1).toString().padStart(2,"0")}</div><h3>${m.name}</h3><p>${m.major || "Program Studi"} · ${m.role || "Anggota"}</p><p>${m.bio || "Anggota kelompok KKN."}</p><p><b>Divisi:</b> ${m.division || "-"}</p>`;
  $("#memberModal").classList.add("open"); $("#memberModal").setAttribute("aria-hidden","false");
}
document.querySelectorAll('[data-close="member"]').forEach(el=>el.addEventListener("click",closeMember));
function closeMember(){ $("#memberModal").classList.remove("open"); $("#memberModal").setAttribute("aria-hidden","true"); }
const programGrid=$("#programGrid");
function renderPrograms(filter="Semua"){
  if(scrollRevealObserver)programGrid.querySelectorAll(".scroll-reveal").forEach(element=>scrollRevealObserver.unobserve(element));
  programGrid.innerHTML="";
  const programs=(data.programs||[]).filter(p=>filter==="Semua"||p.category===filter);
  programs.forEach((p,index)=>{
    const el=document.createElement("article");el.className="program-card";
    if(filter==="Semua"&&programs.length%2===1&&index===programs.length-1)el.classList.add("program-card-centered");
    const icon=p.iconImage
      ? `<img src="${p.iconImage}" alt="">`
      : p.icon||"✳";
    el.innerHTML=`<div class="program-top"><span class="program-category">${p.category.toUpperCase()}</span><span class="program-icon">${icon}</span></div><h3>${p.title}</h3><p>${p.description}</p><div class="program-meta"><span>${p.target}</span><span>${p.status}</span></div>`;
    programGrid.appendChild(el);
  });
  observeScrollReveal(programGrid.querySelectorAll(".program-card"),"up",true);
}
renderPrograms();
$("#programFilters").addEventListener("click",e=>{const b=e.target.closest("button[data-filter]");if(!b)return;document.querySelectorAll(".filter-btn").forEach(x=>x.classList.remove("active"));b.classList.add("active");renderPrograms(b.dataset.filter);});
const timeline=$("#timeline");
(data.timeline||[]).forEach(t=>{const el=document.createElement("article");el.className="timeline-item";el.innerHTML=`<div class="timeline-date">${t.date}</div><div><h3>${t.title}</h3><p>${t.description}</p></div>`;timeline.appendChild(el);});
function observeStaggeredReveal(container,selector){
  if(!("IntersectionObserver" in window))return;
  container.classList.add("reveal-ready");
  const revealQueue=[];
  let revealTimer=null;
  const revealNext=()=>{
    const item=revealQueue.shift();
    if(!item){revealTimer=null;return;}
    item.classList.add("is-visible");
    revealTimer=window.setTimeout(revealNext,240);
  };
  const items=Array.from(container.querySelectorAll(selector));
  const observer=new IntersectionObserver((entries,currentObserver)=>{
    entries.filter(entry=>entry.isIntersecting)
      .sort((a,b)=>items.indexOf(a.target)-items.indexOf(b.target))
      .forEach(entry=>{
        currentObserver.unobserve(entry.target);
        revealQueue.push(entry.target);
      });
    if(revealTimer===null){
      revealNext();
    }
  },{rootMargin:"0px 0px -18% 0px",threshold:.12});
  items.forEach(item=>observer.observe(item));
}
observeStaggeredReveal(memberGrid,".member-card");
observeStaggeredReveal(timeline,".timeline-item");
observeScrollReveal(document.querySelectorAll(".site-header .brand, .site-header .main-nav, .site-header .nav-cta"),"up",true);
observeScrollReveal(document.querySelectorAll(".hero-copy, .section-heading, .village-visual, .map-story, .contact-inner > div:first-child"),"left");
observeScrollReveal(document.querySelectorAll(".hero-art, .village-info, .journey-map, .contact-card"),"right");
observeScrollReveal(document.querySelectorAll(".scroll-cue, .intro-strip, .member-toolbar, .potential-row > div, .filter-row, .gallery-item, .gallery-hint, .site-footer > *"),"up",true);
$("#year").textContent=new Date().getFullYear();
const campusCoordinates=data.campusCoordinates;
const villageCoordinates=data.villageCoordinates;
const routeCoordinates=[campusCoordinates.lat,campusCoordinates.lon,villageCoordinates.lat,villageCoordinates.lon];
if(!routeCoordinates.every(Number.isFinite))throw new Error("Koordinat kampus dan desa harus berupa angka.");
const campusPoint=[campusCoordinates.lat,campusCoordinates.lon];
const villagePoint=[villageCoordinates.lat,villageCoordinates.lon];
const destinationQuery=encodeURIComponent(`${villageCoordinates.lat},${villageCoordinates.lon}`);
$("#mapLink").href=`https://www.google.com/maps/search/?api=1&query=${destinationQuery}`;
const journeyScroll=$("#journeyScroll");
const journeyMap=$("#journeyMap");
const villageMap=$("#villageMap");
if(!window.L){
  journeyScroll.classList.add("map-unavailable");
  journeyMap.classList.add("map-unavailable");
  villageMap.textContent="Peta belum dapat dimuat. Periksa koneksi internet lalu coba lagi.";
  console.error("Leaflet gagal dimuat; peta perjalanan tidak dapat ditampilkan.");
}else{
  const map=L.map(villageMap,{zoomControl:false,scrollWheelZoom:false,zoomSnap:.01}).setView([-2.5,118],4);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{
    maxZoom:18,
    attribution:"&copy; OpenStreetMap"
  }).addTo(map);
  const villagePin=L.divIcon({
    className:"journey-pin",
    iconSize:[28,38],
    iconAnchor:[14,38],
    html:'<svg width="28" height="38" viewBox="0 0 28 38" aria-hidden="true"><path d="M14 0C6 0 0 6 0 14c0 10 14 24 14 24s14-14 14-24C28 6 22 0 14 0z" fill="#E9DDD3"/><circle cx="14" cy="14" r="5" fill="#3B2418"/></svg>'
  });
  L.circleMarker(campusPoint,{
    radius:5,
    color:"#3B2418",
    weight:2,
    fillColor:"#E9DDD3",
    fillOpacity:1
  }).addTo(map).bindTooltip("Universitas Siliwangi");
  L.marker(villagePoint,{icon:villagePin}).addTo(map).bindTooltip("Desa Cipaingeun");
  const journeyLine=L.polyline([],{
    color:"#E9DDD3",
    weight:3,
    dashArray:"6 8",
    lineCap:"round"
  }).addTo(map);
  const routeBounds=L.latLngBounds(campusPoint,villagePoint);
  const routeCenter=routeBounds.getCenter();
  let routeZoom=map.getBoundsZoom(routeBounds,false,L.point(40,40));
  const controlPoint=[
    (campusPoint[0]+villagePoint[0])/2+(villagePoint[1]-campusPoint[1])*.25,
    (campusPoint[1]+villagePoint[1])/2-(villagePoint[0]-campusPoint[0])*.25
  ];
  const routePoints=Array.from({length:41},(_,index)=>{
    const t=index/40;
    const inverse=1-t;
    return[
      inverse*inverse*campusPoint[0]+2*inverse*t*controlPoint[0]+t*t*villagePoint[0],
      inverse*inverse*campusPoint[1]+2*inverse*t*controlPoint[1]+t*t*villagePoint[1]
    ];
  });
  const journeyTraveler=L.circleMarker(campusPoint,{
    radius:5,
    color:"#3B2418",
    weight:2,
    fillColor:"#D6A75A",
    fillOpacity:1
  }).addTo(map);
  const journeyStamp=$("#journeyStamp");
  const journeyReducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let playbackFrame=0;
  let playbackToken=0;
  let playbackResolve=null;
  let journeyPlaying=false;
  const clamp=value=>Math.max(0,Math.min(1,value));
  const ease=value=>value*value*(3-2*value);
  const interpolate=(start,end,progress)=>start+(end-start)*progress;
  const drawJourneyRoute=progress=>{
    if(progress<=0){
      journeyLine.setLatLngs([]);
      journeyTraveler.setLatLng(campusPoint);
      return;
    }
    if(progress>=1){
      journeyLine.setLatLngs(routePoints);
      journeyTraveler.setLatLng(villagePoint);
      return;
    }
    const position=progress*(routePoints.length-1);
    const index=Math.floor(position);
    const fraction=position-index;
    const start=routePoints[index];
    const end=routePoints[index+1];
    const current=[
      interpolate(start[0],end[0],fraction),
      interpolate(start[1],end[1],fraction)
    ];
    journeyLine.setLatLngs(routePoints.slice(0,index+1).concat([current]));
    journeyTraveler.setLatLng(current);
  };
  const renderJourneyProgress=progress=>{
    let center;
    let zoom;
    if(progress<.18){
      const stage=ease(progress/.18);
      center=[
        interpolate(-2.5,-6.9,stage),
        interpolate(118,107.6,stage)
      ];
      zoom=interpolate(4,8,stage);
    }else if(progress<.32){
      const stage=ease((progress-.18)/.14);
      center=[
        interpolate(-6.9,routeCenter.lat,stage),
        interpolate(107.6,routeCenter.lng,stage)
      ];
      zoom=interpolate(8,routeZoom,stage);
    }else if(progress<.78){
      center=[routeCenter.lat,routeCenter.lng];
      zoom=routeZoom;
    }else{
      const stage=ease((progress-.78)/.22);
      center=[
        interpolate(routeCenter.lat,villagePoint[0],stage),
        interpolate(routeCenter.lng,villagePoint[1],stage)
      ];
      zoom=interpolate(routeZoom,13,stage);
    }
    map.setView(center,zoom,{animate:false});
    drawJourneyRoute(clamp((progress-.32)/.46));
    journeyStamp.classList.toggle("is-visible",journeyReducedMotion||progress>=.9);
  };
  const flyJourneyMap=(token,move)=>new Promise(resolve=>{
    const finish=()=>{
      map.off("moveend",finish);
      resolve(token===playbackToken);
    };
    map.once("moveend",finish);
    move();
  });
  const animateJourneyRoute=(token,duration)=>new Promise(resolve=>{
    let startTime=null;
    playbackResolve=resolve;
    const drawFrame=timestamp=>{
      if(token!==playbackToken){
        playbackFrame=0;
        playbackResolve=null;
        resolve(false);
        return;
      }
      if(startTime===null)startTime=timestamp;
      const progress=clamp((timestamp-startTime)/duration);
      drawJourneyRoute(ease(progress));
      if(progress<1){
        playbackFrame=window.requestAnimationFrame(drawFrame);
      }else{
        playbackFrame=0;
        playbackResolve=null;
        resolve(true);
      }
    };
    playbackFrame=window.requestAnimationFrame(drawFrame);
  });
  const cancelJourneyPlayback=()=>{
    if(!journeyPlaying)return;
    journeyPlaying=false;
    playbackToken++;
    if(playbackFrame)window.cancelAnimationFrame(playbackFrame);
    playbackFrame=0;
    if(playbackResolve){
      const resolve=playbackResolve;
      playbackResolve=null;
      resolve(false);
    }
    map.stop();
  };
  const playJourney=()=>{
    cancelJourneyPlayback();
    if(journeyReducedMotion){
      renderJourneyProgress(1);
      return;
    }
    const token=++playbackToken;
    journeyPlaying=true;
    journeyStamp.classList.remove("is-visible");
    drawJourneyRoute(0);
    const play=async()=>{
      const worldCenter=L.latLng(-2.5,118);
      const currentCenter=map.getCenter();
      const needsReset=currentCenter.distanceTo(worldCenter)>100||Math.abs(map.getZoom()-4)>.02;
      if(needsReset){
        const reset=await flyJourneyMap(token,()=>map.flyTo(worldCenter,4,{duration:1.5}));
        if(!reset)return;
      }
      await new Promise(resolve=>window.setTimeout(resolve,300));
      if(token!==playbackToken)return;
      const toRegion=await flyJourneyMap(token,()=>map.flyTo([-6.9,107.6],8,{duration:2.5}));
      if(!toRegion)return;
      const fitRoute=await flyJourneyMap(token,()=>map.flyToBounds(routeBounds,{padding:[40,40],duration:1.9}));
      if(!fitRoute)return;
      const routeDrawn=await animateJourneyRoute(token,2600);
      if(!routeDrawn)return;
      const toVillage=await flyJourneyMap(token,()=>map.flyTo(villagePoint,13,{duration:1.9}));
      if(!toVillage)return;
      journeyStamp.classList.add("is-visible");
      journeyPlaying=false;
    };
    play();
  };
  $("#journeyReplay").addEventListener("click",playJourney);
  window.addEventListener("resize",()=>{
    map.invalidateSize();
    routeZoom=map.getBoundsZoom(routeBounds,false,L.point(40,40));
  });
  map.invalidateSize();
  renderJourneyProgress(journeyReducedMotion?1:0);
  const journeyAutoplayObserver=new IntersectionObserver((entries,currentObserver)=>{
    if(entries.some(entry=>entry.isIntersecting)){
      currentObserver.disconnect();
      playJourney();
    }
  },{threshold:.35});
  journeyAutoplayObserver.observe(journeyMap);
}
const wa=(data.whatsapp||"").replace(/\D/g,"")||"62";
const productGrid=$("#productGrid");
(data.products||[]).forEach(product=>{
  const card=document.createElement("a");
  card.className="product-card";
  card.href=`https://wa.me/${wa}?text=${encodeURIComponent(`Halo, saya tertarik dengan ${product.name}. Boleh minta informasi lebih lanjut?`)}`;
  card.target="_blank";
  card.rel="noopener noreferrer";

  const visual=document.createElement("div");
  visual.className="product-visual";
  if(product.image){
    const image=document.createElement("img");
    image.src=product.image;
    image.alt=product.name;
    visual.appendChild(image);
  }else{
    const placeholder=document.createElement("span");
    placeholder.className="product-image-placeholder";
    placeholder.textContent="FOTO PRODUK";
    visual.appendChild(placeholder);
  }

  const content=document.createElement("div");
  content.className="product-content";
  const title=document.createElement("h3");
  title.textContent=product.name;
  const description=document.createElement("p");
  description.textContent=product.description;
  const price=document.createElement("span");
  price.className="product-price";
  price.textContent=product.price;
  const action=document.createElement("span");
  action.className="product-card-action";
  action.textContent="Tanya via WhatsApp ↗";
  content.append(title,description,price,action);
  card.append(visual,content);
  productGrid.appendChild(card);
});
observeScrollReveal(productGrid.querySelectorAll(".product-card"),"up",true);
$("#whatsappLink").href=`https://wa.me/${wa}?text=${encodeURIComponent("Halo, saya ingin bertanya tentang produk.")}`;
$("#whatsappNumber").textContent=data.whatsappDisplay||data.whatsapp||"";
const toggle=$("#menuToggle"),nav=$("#mainNav");toggle.addEventListener("click",()=>{const open=nav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open));});
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");toggle.setAttribute("aria-expanded","false");}));
const back=$("#backTop");window.addEventListener("scroll",()=>back.classList.toggle("show",window.scrollY>500));back.addEventListener("click",()=>window.scrollTo({top:0,behavior:"smooth"}));
const sections=[...document.querySelectorAll("main section[id]")];const navLinks=[...nav.querySelectorAll("a")];
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){navLinks.forEach(a=>a.classList.toggle("active",a.getAttribute("href")==="#"+entry.target.id));}}),{rootMargin:"-35% 0px -55% 0px"});sections.forEach(s=>observer.observe(s));
document.querySelectorAll(".gallery-item").forEach((item,i)=>{
  const galleryItem=(data.gallery||[])[i];
  if(galleryItem&&galleryItem.image){
    const image=document.createElement("img");
    image.className="gallery-photo";
    image.src=galleryItem.image;
    image.alt=galleryItem.caption||item.dataset.caption||"Dokumentasi KKN";
    item.querySelector(".gallery-placeholder").prepend(image);
    item.classList.add("has-image");
  }
  item.addEventListener("click",()=>{
    const g=(data.gallery||[])[i];
    $("#lightboxCaption").textContent=(g&&g.caption)||item.dataset.caption||"Dokumentasi KKN";
    const lightboxImage=$("#lightboxImage");
    const lightboxPlaceholder=$("#lightboxPlaceholder");
    if(g&&g.image){
      lightboxImage.src=g.image;
      lightboxImage.alt=g.caption||item.dataset.caption||"Dokumentasi KKN";
      lightboxImage.hidden=false;
      lightboxPlaceholder.hidden=true;
    }else{
      lightboxImage.hidden=true;
      lightboxImage.removeAttribute("src");
      lightboxPlaceholder.hidden=false;
    }
    $("#lightbox").classList.add("open");
    $("#lightbox").setAttribute("aria-hidden","false");
  });
});
function closeLightbox(){
  $("#lightbox").classList.remove("open");
  $("#lightbox").setAttribute("aria-hidden","true");
  $("#lightboxImage").hidden=true;
  $("#lightboxImage").removeAttribute("src");
  $("#lightboxPlaceholder").hidden=false;
}
$(".lightbox-close").addEventListener("click",closeLightbox);$("#lightbox").addEventListener("click",e=>{if(e.target.id==="lightbox")closeLightbox();});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeMember();closeLightbox();}});
