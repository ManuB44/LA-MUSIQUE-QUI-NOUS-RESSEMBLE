"use strict";
(() => {
  const core=window.MusicShop, cfg=window.SITE_CONFIG, $=id=>document.getElementById(id);
  const storageKey="lmqnr-cart-v1";
  let songs=[], cart=[], activeAudio=null;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
  function saved(){try{return JSON.parse(localStorage.getItem(storageKey)||"[]");}catch{return [];}}
  function persist(){try{localStorage.setItem(storageKey,JSON.stringify(cart));}catch{/* Le panier reste disponible pendant la session. */}}
  function announce(s){$("announcement").textContent=s;}
  function add(id){if(!songs.some(s=>s.id===id&&core.purchasable(s,cfg.salesEnabled)))return;if(!cart.includes(id))cart.push(id);persist();renderCart();announce("Chanson ajoutée au panier.");}
  function remove(id){cart=cart.filter(x=>x!==id);persist();renderCart();announce("Chanson retirée du panier.");}
  function openLyrics(song){$("lyrics-title").textContent=song.titre+" — paroles";$("lyrics-text").textContent=song.paroles;$("lyrics").showModal();}
  function makeCard(song){
    const card=el("article","track"),cover=el("div","cover","♫"),body=el("div","track-body");
    if(song.pochette){const img=el("img");img.alt="Pochette de "+song.titre;img.loading="lazy";img.src=song.pochette;img.addEventListener("error",()=>{cover.replaceChildren(document.createTextNode("♫"));});cover.replaceChildren(img);}
    body.append(el("span","genre",song.categorie),el("h3","",song.titre));
    if(song.description)body.append(el("p","desc",song.description));
    if(song.extrait){
      const audio=el("audio");audio.controls=true;audio.preload="none";audio.src=song.extrait;audio.setAttribute("aria-label","Extrait de "+song.titre);audio.setAttribute("controlsList","nodownload");
      audio.addEventListener("play",()=>{if(activeAudio&&activeAudio!==audio)activeAudio.pause();activeAudio=audio;});
      audio.addEventListener("timeupdate",()=>{if(audio.currentTime>=30){audio.pause();audio.currentTime=0;}});
      audio.addEventListener("error",()=>audio.replaceWith(el("p","preview-note","Extrait indisponible.")));
      body.append(audio,el("p","preview-note","Extrait gratuit"));
    }else body.append(el("p","preview-note","Extrait non disponible."));
    if(song.paroles){const b=el("button","text-button","Lire les paroles");b.type="button";b.onclick=()=>openLyrics(song);body.append(b);}
    const actions=el("div","track-actions"),b=el("button","button primary",core.purchasable(song,cfg.salesEnabled)?"Ajouter au panier":"Bientôt disponible");
    b.type="button";b.disabled=!core.purchasable(song,cfg.salesEnabled);b.dataset.songId=song.id;
    b.onclick=()=>add(song.id);actions.append(el("strong","",core.money(core.PRICE)),b);body.append(actions);card.append(cover,body);return card;
  }
  function renderCatalog(){
    if(activeAudio){activeAudio.pause();activeAudio=null;}
    const visible=core.filter(songs,$("search").value,$("genre").value);
    $("tracks").replaceChildren(...visible.map(makeCard));
    $("result-count").textContent=visible.length+" chanson"+(visible.length===1?"":"s");
    $("catalog-status").hidden=visible.length>0;
    $("catalog-status").textContent=songs.length?"Aucune chanson ne correspond à la recherche.":"Les premières chansons seront bientôt disponibles.";
    syncButtons();
  }
  function syncButtons(){document.querySelectorAll("[data-song-id]").forEach(b=>{const added=cart.includes(b.dataset.songId);const song=songs.find(s=>s.id===b.dataset.songId);b.disabled=added||!core.purchasable(song,cfg.salesEnabled);b.textContent=added?"Dans le panier":core.purchasable(song,cfg.salesEnabled)?"Ajouter au panier":"Bientôt disponible";});}
  function renderCart(){
    cart=core.cleanCart(cart,songs,cfg.salesEnabled);const selected=cart.map(id=>songs.find(s=>s.id===id));
    $("cart-count").textContent=cart.length;
    const rows=selected.map(song=>{const row=el("div","cart-row"),button=el("button","text-button","Retirer");button.type="button";button.setAttribute("aria-label","Retirer "+song.titre);button.onclick=()=>remove(song.id);row.append(el("span","",song.titre),el("strong","",core.money(core.PRICE)),button);return row;});
    $("cart-items").replaceChildren(...(rows.length?rows:[el("p","muted","Votre panier est vide.")]));
    $("cart-total").textContent=core.money(cart.length*core.PRICE);
    $("checkout").disabled=!core.checkoutURL(selected,cfg.salesEnabled);
    $("checkout-note").textContent=cfg.salesEnabled?"Le montant définitif et les éventuelles taxes sont affichés par Payhip avant paiement.":"Les ventes ne sont pas encore ouvertes.";
    syncButtons();
  }
  $("checkout").onclick=()=>{const url=core.checkoutURL(cart.map(id=>songs.find(s=>s.id===id)),cfg.salesEnabled);if(url)location.assign(url);};
  $("open-cart").onclick=()=>{$("cart").showModal();};
  document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>$(b.dataset.close).close());
  $("search").addEventListener("input",renderCatalog);$("genre").addEventListener("change",renderCatalog);
  $("reset").onclick=()=>{$("search").value="";$("genre").value="";renderCatalog();};
  if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cfg.contactEmail)){$("contact").href="mailto:"+cfg.contactEmail;$("contact").hidden=false;}
  fetch("chansons.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error("HTTP "+r.status);return r.json();}).then(data=>{
    songs=core.catalog(data);for(const genre of [...new Set(songs.map(s=>s.categorie))].sort((a,b)=>a.localeCompare(b,"fr"))){const option=el("option","",genre);option.value=genre;$("genre").append(option);}
    cart=core.cleanCart(saved(),songs,cfg.salesEnabled);persist();renderCatalog();renderCart();
  }).catch(()=>{$("catalog-status").textContent="Le catalogue est indisponible. Merci de réessayer plus tard.";renderCart();$("search").disabled=true;$("genre").disabled=true;$("reset").disabled=true;});
})();
