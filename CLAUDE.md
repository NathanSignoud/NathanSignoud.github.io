# Site personnel de Nathan Signoud — « le film »

Plan validé (architecture, méthode, vérification) :
`C:\Users\CYTech Student\.claude\plans\claude-mcp-add-playwright-dynamic-moore.md`

## État du projet
- Hébergement choisi : **GitHub Pages**, dépôt `NathanSignoud.github.io`, URL `https://nathansignoud.github.io`.
- Direction artistique choisie : **Générique 1960 (esprit Saul Bass), en papier découpé avec de la profondeur**. La première maquette (`maquettes/generique-1960.html`) a été jugée « trop plate » : l'esprit plaît, pas l'exécution. Nathan attend beaucoup plus : immersion au scroll, finition visuelle, plus de lui (il a des photos et vidéos à fournir).
- Concept retenu :
  - Matière : papier découpé à la main (bords irréguliers, ombres portées, grain d'impression, couches en profondeur qui réagissent à la souris et au scroll).
  - Fil rouge : deux bandes de papier, une **blanche pour l'ingénieur IA (CY Tech)**, une **rouge pour le manager (GEM)**. Elles se croisent dans le générique d'ouverture, encadrent la présentation, deviennent les deux pistes (tech, business) de la timeline de montage et se nouent dans le générique de fin.
  - Les formes deviennent Nathan : cercle jaune = objectif (portrait, curseur), triangle = montagne (randonnée), barre = mur de bloc (escalade).
  - Ouverture épinglée au scroll : le nom s'assemble (lettres par ordre alphabétique), se sépare ; le cercle avance et révèle le portrait ; les bandes l'encadrent.
  - Fin : fermeture à l'iris sur le cercle.
- Palette : bleu `#1B3FCF`, rouge `#E3262B`, jaune `#FFD21F`, blanc `#FAFAF5`, noir `#0D0D0D`. Polices : Jost (titres) + Besley (texte, voix).
- Palette en vigueur dans `src/styles/tokens.css` : le rouge est `#dc2227` (assombri pour le contraste AA du blanc sur rouge).
- Ordre des séquences (version 3) : 1 À propos, 2 Repérages, 3 Hors champ, 4a Bandes-annonces + 4b À l'affiche, 5 Le montage, 6 La boîte à outils du cinéaste, 7 Distribution, (Critiques presse, masquée tant que vide), 8 Générique de fin. Bêtisier et Making-of supprimés.
- Pages : accueil, `/version-courte/`, `/parcours/<slug>/`, `/projets/<slug>/` (et leurs versions `/en/…`), `404`.
- Où modifier le contenu :
  - `src/content/experiences/*.yaml` et `src/content/projects/*.yaml` : un fichier par entrée, rubriques de page détaillée optionnelles (context, mission, did, results, learned, stack, links, photos, video).
  - `src/content/recommandations.yaml` (Critiques presse) et `src/content/entreprises.yaml` (liens `?pour=<clé>`) : vides au départ, à ne remplir qu'avec du vrai.
  - `src/i18n/fr.json` et `en.json` : tous les textes d'interface. `src/data/profile.json` : contacts et outils.
  - `src/site.config.ts` : clé Web3Forms, balise Google Search Console, code GoatCounter (vides = fonctions désactivées).
  - Photos : `src/assets/photos/` (portrait, cinema, escalade, randonnee) et `src/assets/experiences/<slug>/`.
- Vérifications : `npx astro check`, `npm run build`, captures avec `node tools/shots.mjs`, blocage au chargement avec `node tools/perf.mjs` (sur `npx astro preview`). Le serveur de dev peut servir des scripts périmés (erreur 504) après un `npm install` : le relancer avec `--force`, ou tester sur la version de production.
- Performance : ne jamais animer un élément placé dans un parent qui porte un `filter` (ombre portée) ; sur téléphone, pas d'animation CSS permanente. Dernière mesure Lighthouse mobile de l'accueil : 85 en performance, 100 ailleurs.
- En attente de décision de Nathan : le son (deux concepts proposés, rien d'implémenté), et un éventuel allègement de l'ouverture sur téléphone pour dépasser 90 en performance.
- Le dossier `maquettes/` ne fait pas partie du site et sera supprimé à la fin.
- Serveurs MCP ajoutés pour ce projet : `playwright` (captures) et `context7` (doc à jour). Astro est en version 7 : vérifier sa doc avant d'écrire la structure.

## Règles à ne jamais enfreindre
- **Honnêteté** : n'inventer aucun chiffre, résultat, outil, date ou expérience au-delà du brief ci-dessous. Ce qui est en cours est présenté comme en cours.
- **Ton** : direct, chaleureux, curieux, une pointe d'humour. Phrases courtes. Pas de jargon corporate ni de clichés (« passionné depuis toujours », « dynamique et motivé »…).
- Le site ne doit pas ressembler à un template IA : pas de dégradés violets génériques, pas de cartes shadcn par défaut, pas d'Inter partout.
- Commits locaux après chaque section validée ; aucun push sans demande.

## Brief de Nathan

### Mission
Site personnel : à la fois CV, portfolio et présentation. Créatif, magnifique, UX/UI de niveau Awwwards, qu'on retient.

### Qui est Nathan
- Nathan Signoud, en double diplôme :
  - CY Tech : ingénieur Mathématiques appliquées et informatique, spécialité Intelligence artificielle (2021–2027)
  - GEM Alpine Business School : Programme Grande École, English Track (2021–2027)
  - Échange académique à la Telfer School of Management, Ottawa (2026)
- Fil conducteur : relier la technique aux enjeux métier et client, grâce au double profil ingénieur IA + manager
- Cherche un stage de fin d'études de 6 mois en IA (ou conseil tech / transformation digitale) à partir de mai 2027, en Île-de-France, Haute-Savoie ou à Genève
- Passions : cinéma et audiovisuel, escalade (bloc), randonnée
- Langues : français natif, anglais courant (TOEFL iBT 90), italien B1

### Expériences
- **Laboratoire ETIS × Fondation Léonie Chaptal**, Cergy (mai–août 2025), stagiaire ingénieur IA & full-stack :
  - portail de consentement médical (React, Node.js/Express, MongoDB, JWT)
  - intégration de LLaMA 3 via une API Flask pour résumer et traduire les documents médicaux selon le profil du patient
  - anonymisation RGPD des données et normalisation des soins selon l'ICNP
- **Velotech.AI**, Amsterdam (juin–août 2024), stagiaire Data & Computer Vision dans une start-up de 7 personnes, en anglais :
  - entraînement d'un modèle YOLOv8 de détection de lampadaires pour la maintenance urbaine (Roboflow, PyTorch)
  - premiers résultats décevants dus au manque de données → pilotage de l'annotation par des freelances (guide d'annotation, contrôle qualité)
  - algorithme de sélection de l'image optimale grâce à la profondeur d'une caméra stéréo
  - rédaction du cahier des charges et recrutement d'un freelance
- **PitStop Event**, Paris (mai–juillet 2026), développement commercial : prospection B2B, campagnes e-mail/LinkedIn (Emelia), CRM HubSpot, échanges directs avec les prospects
- **Vice-président du BDE CY Tech** (sept. 2023 – mai 2025) : voyage d'intégration de 450 personnes sur 5 jours, 43 000 € d'événements autofinancés, soirée de remise des diplômes 2025

### Projets
- **Jeu d'enquête à personnages IA** : fine-tuning QLoRA d'un LLM pour incarner des suspects cohérents, interface Gradio
- **Assistant vocal hors ligne pour agriculteurs sénégalais** (projet d'équipe de 5 à CY Tech) : benchmark Whisper / Vosk / Wav2Vec2 (Whisper retenu), recherche sémantique Sentence-BERT + FAISS sur plus de 350 vidéos
- **Détection et classification de panneaux de signalisation avec YOLOv8** : pipeline en deux étapes, EN COURS (l'afficher comme « work in progress »)

Chaque projet a des champs optionnels (lien GitHub, démo, image/vidéo) que Nathan remplira plus tard. S'ils sont vides, la carte doit rester belle.

### Compétences
- IA / data : Python, PyTorch, TensorFlow, Scikit-learn, Pandas, YOLOv8, Roboflow, LLM (LLaMA 3, fine-tuning QLoRA), Whisper, Sentence-BERT, FAISS, Gradio, Spark, Scala, Java
- Web : React, Node.js/Express, MongoDB, Flask, JWT
- Business : gestion de projet, méthodes Agile, transformation digitale, modélisation Excel, HubSpot, prospection B2B

### Contact
- Email : signoudn@gmail.com
- LinkedIn : https://www.linkedin.com/in/nathan-signoud-a114b2251/
- GitHub : https://github.com/NathanSignoud

### Direction artistique (fil rouge)
Le site est pensé comme un film dont Nathan est le sujet :
- Intro = générique d'ouverture (typographie cinétique, le nom qui se révèle)
- Les sections sont des « séquences » / « chapitres » (About, Projets, Parcours, Compétences, Contact)
- Le parcours est une timeline de montage (pellicule, timecodes)
- Les projets sont des « affiches » ou des « bandes-annonces »
- La fin du site = générique de fin avec les contacts
- Ambiance : grain de pellicule subtil, format letterbox, transitions façon coupes de montage

### Expérience et interactions attendues
- Smooth scroll (Lenis) + animations au scroll (GSAP ScrollTrigger)
- Révélations de texte lettre par lettre / ligne par ligne (SplitText)
- Curseur personnalisé qui réagit aux éléments survolés
- Boutons et liens « magnétiques »
- Transitions fluides entre les pages (View Transitions API)
- Un moment « waouh » en WebGL (shader ou scène 3D légère) dans le hero, avec un fallback statique
- Micro-interactions soignées partout (hover, focus, états de chargement)
- Une touche ludique cachée (easter egg, ex. touche clavier ou konami code)

### Stack technique
- Astro (site statique) + TypeScript
- GSAP (+ ScrollTrigger, SplitText), Lenis
- Three.js ou OGL pour l'effet WebGL (OGL retenu dans le plan)
- CSS moderne (variables, container queries)
- Contenu (projets, expériences) dans des fichiers de données séparés, faciles à modifier
- Version FR et EN

### Contraintes non négociables
- Responsive parfait, avec une expérience mobile pensée à part
- Respect de `prefers-reduced-motion`
- Accessibilité : contrastes AA, navigation clavier, balises sémantiques
- Performance : Lighthouse > 90, images optimisées, chargement progressif
- SEO de base + balises Open Graph
- Un bouton pour télécharger le CV en PDF (`public/cv.pdf`, ajouté par Nathan)
- Déployable gratuitement

### Méthode de travail
1. Construire section par section, pas tout d'un coup.
2. Après chaque section : captures Playwright (desktop + mobile), critique du rendu comme un directeur artistique exigeant, améliorations avant de passer à la suite.
3. Vérifier la doc à jour de GSAP, Astro et Lenis avec Context7.
4. Terminer par un audit performance + accessibilité et un README expliquant comment modifier le contenu et déployer.
