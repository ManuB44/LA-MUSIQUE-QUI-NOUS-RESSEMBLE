(function(root,factory){
  const api=factory();
  if(typeof module==="object"&&module.exports)module.exports=api;
  else root.MusicShop=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  const PRICE=99;
  const keyValid=k=>typeof k==="string"&&/^[A-Za-z0-9]+$/.test(k);
  const normalize=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
  const money=cents=>new Intl.NumberFormat("fr-FR",{style:"currency",currency:"EUR"}).format(cents/100);
  const asset=(value,folder,ext)=>typeof value==="string"&&value.startsWith(folder+"/")&&/^[a-zA-Z0-9_./-]+$/.test(value)&&!value.includes("..")&&ext.test(value)?value:"";
  function catalog(raw){
    if(!Array.isArray(raw))throw new Error("Le catalogue doit être un tableau JSON.");
    const seen=new Set(),keys=new Set();
    return raw.filter(x=>x&&x.publie===true).map(x=>{
      if(typeof x.id!=="string"||!/^[a-z0-9-]+$/.test(x.id)||seen.has(x.id)||typeof x.titre!=="string"||!x.titre.trim())throw new Error("Identifiant ou titre invalide dans le catalogue.");
      seen.add(x.id);
      const key=keyValid(x.payhipKey)?x.payhipKey:"";
      if(key&&keys.has(key))throw new Error("Une clé Payhip ne peut correspondre à deux chansons.");
      if(key)keys.add(key);
      return {id:x.id,titre:x.titre.trim(),categorie:String(x.categorie||"Non classé"),description:String(x.description||""),paroles:String(x.paroles||""),pochette:asset(x.pochette,"images/pochettes",/\.(jpg|jpeg|png|webp)$/i),extrait:asset(x.extrait,"extraits",/\.(mp3|ogg|wav|m4a)$/i),payhipKey:key,page:typeof x.page==="string"&&x.page==="chansons/"+x.id+".html"?x.page:""};
    });
  }
  function filter(items,q,genre){
    const words=normalize(q).split(/\s+/).filter(Boolean);
    return items.filter(x=>(!genre||x.categorie===genre)&&words.every(w=>normalize([x.titre,x.categorie,x.description].join(" ")).includes(w)));
  }
  const purchasable=(song,enabled)=>enabled===true&&keyValid(song?.payhipKey);
  function cleanCart(ids,items,enabled){return [...new Set(Array.isArray(ids)?ids:[])].filter(id=>items.some(x=>x.id===id&&purchasable(x,enabled)));}
  function checkoutURL(songs,enabled){
    if(!songs.length||!songs.every(x=>purchasable(x,enabled)))return null;
    const url=new URL("https://payhip.com/buy");
    if(songs.length===1)url.searchParams.set("link",songs[0].payhipKey);
    else songs.forEach(x=>url.searchParams.append("cart_links[]",x.payhipKey));
    return url.href;
  }
  return {PRICE,keyValid,normalize,money,catalog,filter,purchasable,cleanCart,checkoutURL};
});
