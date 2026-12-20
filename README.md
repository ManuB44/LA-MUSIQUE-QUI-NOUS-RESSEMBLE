# LA MUSIQUE QUI NOUS RESSEMBLE
Boutique musicale statique, en français. Prix de référence : 0,99 € par titre. Le catalogue est vide et les ventes sont désactivées par défaut. Aucun lien de paiement, fichier musical ou titre fictif n'a été ajouté.

## Fichiers
- index.html : accueil et catalogue, recherche, catégories, panier et paroles.
- styles.css : apparence responsive, inspirée de la version précédente.
- config.js : adresse professionnelle et activation des ventes.
- chansons.json : seul fichier à modifier pour ajouter les chansons.
- shop-core.js : validation, recherche, prix et génération des liens Payhip.
- script.js : affichage dynamique, écoute, panier local.
- images/pochettes/ : images des véritables chansons.
- extraits/ : extraits de 30 secondes maximum, déjà coupés ; jamais les fichiers complets.
- mentions-legales.html, cgv.html, confidentialite.html : trames non finalisées.

## Ajouter une chanson
1. Créer un produit numérique dans Payhip (https://payhip.com/), téléverser le MP3 complet et choisir EUR, 0,99 €. Vérifier la licence commerciale du titre.
2. Préparer l'image et un véritable extrait audio de 30 secondes maximum. Le lecteur ne protège pas un fichier intégral : **ne jamais placer le MP3 complet dans le dépôt public**.
3. Déposer les fichiers dans images/pochettes et extraits, avec des noms simples sans espaces ni accents (par ex. le même identifiant que le titre).
4. Ouvrir chansons.json et ajouter un objet avec les champs suivants. Le modèle ci-dessous est vide, non publié, sans faux produit. Renseigner les valeurs réelles avant de passer publie à true.

```json
[
  {
    "id": "",
    "titre": "",
    "categorie": "",
    "description": "",
    "pochette": "",
    "extrait": "",
    "paroles": "",
    "payhipKey": "",
    "publie": false
  }
]
```

- id : unique, minuscules, chiffres et tirets.
- pochette : chemin images/pochettes/ suivi du nom réel du fichier.
- extrait : chemin extraits/ suivi du vrai fichier audio court.
- paroles : texte ; utiliser `\n` pour faire des retours à la ligne.
- payhipKey : clé originale du véritable produit, visible dans l'URL Payhip après /b/ ou sur sa page d'édition ; pas l'URL entière. Respecter les majuscules/minuscules. Une clé par titre.
- publie : true rend le titre visible ; false le masque.
- Pour plusieurs chansons, séparer les objets entre accolades par des virgules.

## Paiement
Le panier local utilise le lien officiel Payhip pour une ou plusieurs clés produit :
https://help.payhip.com/article/126-direct-checkout-link
Le montant affiché sur le site est calculé en centimes. Le montant réel est celui de Payhip. Fixer chaque prix à 0,99 € en EUR sur Payhip, vérifier les taxes et frais, le panier groupé et la livraison automatique. Aucune clé secrète ni donnée bancaire ne doit figurer dans GitHub.
Avant ouverture : compléter les pages légales, vérifier droits Suno, coordonnées et statut professionnel, tester les achats/livraisons, puis passer salesEnabled à true dans config.js. Sans clé Payhip et sans activation, aucun achat n'est possible.

## Prévisualiser sur Windows
Depuis le vrai dossier du dépôt :
```powershell
py -m http.server 8000
```
Ouvrir http://localhost:8000 (Python doit être installé). Arrêter avec Ctrl+C. Le catalogue JSON nécessite un serveur HTTP, pas un double-clic sur index.html.

## Mettre à jour GitHub depuis PowerShell
Dans le dossier local existant, vérifier le dépôt et l'état :
```powershell
cd "D:\YouTube\Studio-des-Emotions"
git remote -v
git status
```
L'origine doit être https://github.com/ManuB44/LA-MUSIQUE-QUI-NOUS-RESSEMBLE.git. Si des modifications locales existent, les conserver avant de continuer. Utiliser git pull --ff-only origin main AVANT de copier les nouveaux fichiers. Si cela échoue, ne pas forcer.
Décompresser l'archive dans un dossier séparé et copier son contenu à la racine du dépôt (sans remplacer .git).
```powershell
git add .
git commit -m "Transformer le site en boutique musicale"
git push origin main
```
GitHub conserve le code. Pour les ventes, déployer sur un hébergement compatible avec le commerce, par exemple Cloudflare Pages, avec le dépôt GitHub connecté. GitHub Pages n'autorise pas les sites principalement conçus pour les transactions commerciales : https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits

## Tests
`node tests-shop.js` vérifie la logique du prix, du catalogue, de la recherche et du lien de paiement. Les données de test restent uniquement dans ce fichier et ne sont pas dans le catalogue public.

## Version 3 — publication et référencement

- Le site d'accueil publié reste une vitrine sans transactions sur GitHub Pages. Le code désactive les ventes sur manub44.github.io, même si le réglage est activé. Pour ouvrir les ventes, déployer sur un hébergeur commercial autorisé et renseigner son URL HTTPS terminée par / dans config.js.
- Après chaque ajout de chansons, ouvrir PowerShell dans le dossier du dépôt et lancer `node build-catalog.js` (Node.js installé). Ce script vérifie les chemins, crée une page HTML par titre publié dans chansons/, ajoute les liens statiques à l'accueil et régénère sitemap.xml, robots.txt et les URL canoniques.
- Le catalogue reste vide en l'absence de fichiers originaux. Les données de test ne constituent pas des produits.
- Dans Google Search Console, ajouter la propriété de type Préfixe d'URL correspondant exactement à l'adresse publiée, vérifier la propriété par la méthode proposée, puis soumettre sitemap.xml. Vérifier l'indexation des nouvelles fiches. Aucun référencement ni positionnement n'est garanti.
- Ne pas soumettre les pages juridiques provisoires à l'indexation (noindex). Après leur finalisation, décider si elles doivent être indexées.
- Pour chaque chanson : renseigner une description unique, une pochette réelle, des paroles autorisées et un extrait réellement coupé à 30 secondes maximum. Le lecteur ne protège pas un fichier intégral.
- Le catalogue et les achats n'exigent pas de compte local. Aucun suivi publicitaire n'est ajouté.
- Voir AUDIT.md pour les constats et les points restant à valider.

### Ajouter des titres sans écrire de JSON

Ouvrir `outils/catalogue.html` dans le navigateur depuis le dossier local (double-clic). Importer d'abord le chansons.json existant, remplir les champs et exporter. Copier le fichier exporté à la racine du dépôt puis lancer `node build-catalog.js`. L'outil ne publie rien lui-même et ne transmet aucune donnée.
