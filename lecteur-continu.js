"use strict";
(() => {
  const $=id=>document.getElementById(id);
  window.initContinuousPlayer=(songs,claimAudio)=>{
    const queue=songs.filter(s=>s.extrait);
    const panel=$("continuous-player"), audio=$("continuous-audio");
    if(!queue.length||!panel||!audio)return;
    const strip=$("player-slides"), rotation=$("rotation-toggle"), feedback=$("player-feedback");
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
    let index=0, rotating=!reduced.matches, hasStarted=false, failed=0, advancing=false, manuallyNavigating=false;
    const wrap=n=>(n+queue.length)%queue.length;
    const slots=[];
    for(let offset=-2;offset<=2;offset++){
      const button=document.createElement("button");
      button.type="button";button.className="player-slide";button.dataset.offset=offset;
      const image=document.createElement("img");image.alt="";image.width=140;image.height=140;image.decoding="async";
      const placeholder=document.createElement("span");placeholder.className="player-placeholder";placeholder.textContent="♫";
      const title=document.createElement("span");title.className="player-slide-title";
      image.addEventListener("error",()=>{image.hidden=true;placeholder.hidden=false;});
      button.append(image,placeholder,title);strip.append(button);slots.push({button,image,placeholder,title,offset});
      button.addEventListener("click",()=>{hasStarted=true;failed=0;select(wrap(index+offset),true);});
    }
    function syncRotation(){
      rotation.textContent=rotating?"Pause du défilement":"Relancer le défilement";
      rotation.setAttribute("aria-pressed",String(rotating));
    }
    function update(){
      const song=queue[index];
      $("player-counter").textContent="Extrait "+(index+1)+" / "+queue.length+" · EMNAL";
      $("player-song").textContent=song.titre;
      $("player-link").href=song.page||"#catalogue";
      for(const slot of slots){
        const s=queue[wrap(index+slot.offset)];
        const hidden=Math.abs(slot.offset)>Math.floor((queue.length-1)/2);
        slot.button.hidden=hidden;
        slot.title.textContent=s.titre;
        slot.button.classList.toggle("current",slot.offset===0);
        slot.button.setAttribute("aria-label","Écouter "+s.titre);
        if(slot.offset===0)slot.button.setAttribute("aria-current","true");else slot.button.removeAttribute("aria-current");
        if(s.pochette){if(slot.image.getAttribute("src")!==s.pochette){slot.image.hidden=false;slot.placeholder.hidden=true;slot.image.src=s.pochette;}}
        else{slot.image.removeAttribute("src");slot.image.hidden=true;slot.placeholder.hidden=false;}
      }
      audio.setAttribute("aria-label","Extrait de "+song.titre);
    }
    function select(i,play=false){
      const next=wrap(i), changed=next!==index;
      index=next;update();
      if(changed&&!reduced.matches&&strip.animate)strip.animate([{transform:"translateX(12px)",opacity:.75},{transform:"translateX(0)",opacity:1}],{duration:280,easing:"ease-out"});
      const src=queue[index].extrait;
      if(audio.getAttribute("src")!==src){audio.src=src;audio.load();}
      else if(play&&audio.ended)audio.currentTime=0;
      if(play){hasStarted=true;audio.play().catch(e=>{if(e.name!=="AbortError"&&e.name!=="NotSupportedError")feedback.textContent="Appuyez sur lecture pour continuer.";});}
    }
    function browse(delta){
      const playing=!audio.paused&&!audio.ended;
      manuallyNavigating=true;failed=0;select(index+delta,playing);manuallyNavigating=false;
      if(!playing){hasStarted=true;feedback.textContent="Appuyez sur lecture pour écouter cet extrait.";}
    }
    function advance(){
      if(advancing)return;
      advancing=true;select(index+1,true);
      setTimeout(()=>{advancing=false;},0);
    }
    audio.addEventListener("play",()=>{hasStarted=true;claimAudio(audio);rotation.disabled=true;feedback.textContent="Lecture en continu · boucle de "+queue.length+" extraits.";});
    audio.addEventListener("playing",()=>{failed=0;});
    audio.addEventListener("pause",()=>{rotation.disabled=false;});
    audio.addEventListener("ended",advance);
    audio.addEventListener("timeupdate",()=>{if(audio.currentTime>=30&&!audio.paused)advance();});
    audio.addEventListener("error",()=>{
      if(!audio.getAttribute("src"))return;
      feedback.textContent="Extrait indisponible.";
      if(hasStarted&&!manuallyNavigating&&++failed<queue.length){setTimeout(()=>select(index+1,true),100);}
      else{audio.pause();feedback.textContent="Lecture interrompue : extrait indisponible. Choisissez un autre titre.";}
    });
    $("player-prev").addEventListener("click",()=>browse(-1));
    $("player-next").addEventListener("click",()=>browse(1));
    rotation.addEventListener("click",()=>{rotating=!rotating;syncRotation();if(rotating&&audio.paused)hasStarted=false;});
    let hover=false;
    panel.addEventListener("pointerenter",()=>{hover=true;});
    panel.addEventListener("pointerleave",()=>{hover=false;});
    setInterval(()=>{
      if(rotating&&!hasStarted&&audio.paused&&!hover&&!slots.some(s=>s.button===document.activeElement)&&!document.hidden)select(index+1);
    },5000);
    syncRotation();select(0);panel.hidden=false;
  };
})();
