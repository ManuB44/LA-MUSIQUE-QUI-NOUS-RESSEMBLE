# Audit — La musique qui nous ressemble — 20 décembre 2026

## Version publique observée
- Accueil, liens de navigation et trois pages légales ouverts dans le navigateur.
- Le panier s'ouvre et affiche 0,00 € ; bouton de paiement désactivé.
- Catalogue : zéro chanson. Recherche et catégories visibles malgré l'absence de titres.
- Aucune coordonnée de contact configurée ; lien masqué.
- Les documents juridiques sont explicitement provisoires.
- Le dépôt GitHub main est identique aux fichiers source locaux (SHA Git comparés pour les 11 fichiers racine).
- Le modèle Payhip de lien de paiement simple et multi-produits correspond à sa documentation officielle. Aucun achat réel testé ; aucun produit enregistré.
- SEO : absence de sitemap, URL canonique, métadonnées sociales et fiches individuelles statiques ; robots.txt absent.
- Design : identité claire et cohérente, mais navigation masquée sur petits écrans, catalogue vide donnant une impression de site inachevé.

## Corrections V3
- Navigation mobile conservée et visible, contraste renforcé, lien d'accès clavier au contenu, typographie et sections rééquilibrées, FAQ et présentation de l'univers.
- État d'ouverture explicite, filtres masqués si catalogue vide, tri alphabétique, conservation du panier, dialogue de paroles, lecteur audio et gestion des erreurs.
- Pages légales reliées entre elles, page 404, favicon, métadonnées de partage, canonique, sitemap, robots, génération des fiches HTML indexables et données MusicRecording.
- Aucune vente activée ; sécurité des fichiers complets et des secrets préservée.
- GitHub Pages : la plateforme ne permet pas l'hébergement d'un site principalement destiné aux transactions commerciales. Conserver le dépôt GitHub et déployer la boutique sur un hébergement adapté avant activation.

## Avant lancement
[ ] Ajouter chansons, pochettes, extraits et paroles réels.
[ ] Vérifier droit de publication et licence commerciale titre par titre.
[ ] Compléter contact, identité, hébergeur, CGV et confidentialité avec données exactes.
[ ] Créer et paramétrer les produits numériques Payhip à 0,99 € et tester prix, taxes, commande et livraison.
[ ] Déployer sur hébergeur commercial autorisé, modifier siteUrl et regenerer les fiches.
[ ] Activer les ventes uniquement après ces vérifications.
[ ] Vérifier propriété Search Console et soumettre sitemap.xml.

## Références
- https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- https://help.payhip.com/article/126-direct-checkout-link
- https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview

## Vérifications de la V3
- Tests Node : catalogue, recherche, panier, prix, URLs Payhip et validation.
- Génération testée avec un titre fictif dans un dossier isolé uniquement, incluant échappement HTML et suppression de fiche dépubliée.
- Contrôle statique : liens locaux, ancres, ressources, doublons d'identifiants HTML, XML sitemap.
- Limite : une vérification graphique et interactive de la V3 dans le navigateur local n'a pas pu être effectuée, le binaire Chromium étant absent. Le navigateur distant a bien permis de vérifier la version publique V2. Aucun achat réel ni résultat de Google Search Console n'a été testé.
