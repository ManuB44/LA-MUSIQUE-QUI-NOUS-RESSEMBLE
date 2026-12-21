"use strict";
// Génère des fiches HTML indexables sans dépendance, à partir du catalogue réel.
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),core=require("./shop-core.js");
const root=__dirname, read=p=>fs.readFileSync(path.join(root,p),"utf8"),write=(p,s)=>fs.writeFileSync(path.join(root,p),s);
const context={window:{}};vm.runInNewContext(read("config.js"),context);
const base=new URL(context.window.SITE_CONFIG.siteUrl||"https://manub44.github.io/LA-MUSIQUE-QUI-NOUS-RESSEMBLE/");
if(base.protocol!=="https:"||!base.pathname.endsWith("/")||base.search||base.hash)throw Error("siteUrl : URL HTTPS terminée par /, sans paramètres.");
const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const raw=JSON.parse(read("chansons.json")),items=core.catalog(raw);
for(const s of items){
 const original=raw.find(x=>x.id===s.id);
 for(const field of ["pochette","extrait"]){
   if(original[field]&&!s[field])throw Error(s.titre+" : chemin "+field+" invalide.");
   if(s[field]&&!fs.existsSync(path.join(root,s[field])))throw Error(s.titre+" : fichier introuvable "+s[field]);
 }
 s.page="chansons/"+s.id+".html";original.page=s.page;
}
fs.mkdirSync(path.join(root,"chansons"),{recursive:true});
for(const p of fs.readdirSync(path.join(root,"chansons")))if(/^[a-z0-9-]+\.html$/.test(p)&&!items.some(s=>s.id+".html"===p))fs.unlinkSync(path.join(root,"chansons",p));
for(const s of items){
 const url=new URL(s.page,base).href, title=s.titre+" – La musique qui nous ressemble",desc=s.description||"Découvrez la chanson "+s.titre+" et ses informations.";
 const data={"@context":"https://schema.org","@type":"MusicRecording",name:s.titre,genre:s.categorie,url};
 if(s.pochette)data.image=new URL(s.pochette,base).href;
 const ogImage=s.pochette?'<meta property="og:image" content="'+esc(data.image)+'">':'';
 write(s.page,'<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><meta name="description" content="'+esc(desc)+'"><link rel="canonical" href="'+esc(url)+'"><meta property="og:type" content="music.song"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(desc)+'"><meta property="og:url" content="'+esc(url)+'">'+ogImage+'<link rel="stylesheet" href="../styles.css"><link rel="icon" href="../favicon.png"><script type="application/ld+json">'+JSON.stringify(data).replace(/</g,"\\u003c")+'</script></head><body><header class="topbar"><div class="container header-inner"><a class="brand" href="../">♫ LA MUSIQUE QUI NOUS RESSEMBLE</a><a href="../#catalogue">Toutes les chansons</a></div></header><main class="container legal"><div class="song-layout">'+(s.pochette?'<img src="../'+esc(s.pochette)+'" alt="Pochette de '+esc(s.titre)+'">':'<div class="cover" aria-hidden="true">♫</div>')+'<div><p class="eyebrow">'+esc(s.categorie)+'</p><h1>'+esc(s.titre)+'</h1><p>'+esc(desc)+'</p>'+(s.extrait?'<audio controls preload="none" src="../'+esc(s.extrait)+'" aria-label="Extrait de '+esc(s.titre)+'"></audio>':'<p class="muted">Extrait non disponible.</p>')+'<p><a class="button primary" href="../#catalogue">Retrouver dans le catalogue</a></p></div></div>'+(s.paroles?'<h2>Paroles</h2><div class="lyrics-text">'+esc(s.paroles)+'</div>':'')+'</main><footer><div class="container footer-inner"><a href="../">Accueil</a><div><a href="../mentions-legales.html">Mentions légales</a><a href="../cgv.html">CGV</a><a href="../confidentialite.html">Confidentialité</a></div></div></footer></body></html>\n');
}
write("chansons.json",JSON.stringify(raw,null,2)+"\n");
const list=items.length?'<div class="static-catalog" id="static-catalog"><ul>'+items.map(s=>'<li><a href="'+esc(s.page)+'">'+esc(s.titre)+'</a> — '+esc(s.categorie)+'</li>').join("")+'</ul></div>':"";
let index=read("index.html").replace(/<!-- STATIC_CATALOG_START -->[\s\S]*?<!-- STATIC_CATALOG_END -->/,'<!-- STATIC_CATALOG_START -->'+list+'<!-- STATIC_CATALOG_END -->');
index=index.replace(/(<link rel="canonical" href=")[^"]+/, "$1"+esc(base.href)).replace(/(<meta property="og:url" content=")[^"]+/, "$1"+esc(base.href)).replace(/("url":")[^"]+/, "$1"+esc(base.href));
index=index.replace(/(<meta name="description" content=")[^"]+/, "$1"+esc(items.length?"Découvrez les chansons, paroles et extraits musicaux de La musique qui nous ressemble.":"Découvrez La musique qui nous ressemble : chansons originales, paroles et extraits musicaux. Le catalogue est en préparation."));
write("index.html",index);
for(const f of ["mentions-legales.html","cgv.html","confidentialite.html"])write(f,read(f).replace(/(<link rel="canonical" href=")[^"]+/,"$1"+esc(new URL(f,base).href)));
write("404.html",read("404.html").replace(/href="[^"]*styles\.css"/,'href="'+esc(new URL("styles.css",base).pathname)+'"').replace(/(<a class="button primary" href=")[^"]+/,"$1"+esc(base.pathname)));
write("robots.txt","User-agent: *\nAllow: /\nSitemap: "+new URL("sitemap.xml",base).href+"\n");
write("sitemap.xml",'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[base.href,...(fs.existsSync(path.join(root,"artiste.html"))?[new URL("artiste.html",base).href]:[]),...items.map(s=>new URL(s.page,base).href)].map(u=>"  <url><loc>"+esc(u)+"</loc></url>").join("\n")+"\n</urlset>\n");
console.log(items.length+" fiche(s) et sitemap générés.");
