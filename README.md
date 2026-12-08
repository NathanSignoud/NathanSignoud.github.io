# nathansignoud.github.io

**Mon site personnel, mis en scène comme un film.** C'est à la fois mon CV, mon portfolio et une façon de me présenter, en français et en anglais.

👉 **[nathansignoud.github.io](https://nathansignoud.github.io)**

![Générique d'ouverture du site](docs/apercu.png)

---

## Le concept

Le site s'inspire des génériques de films des années 60, façon Saul Bass, en papier découpé : bords irréguliers, ombres portées, grain d'impression, couches qui bougent avec la souris et le scroll.

Le fil rouge, ce sont deux bandes de papier : une blanche pour l'ingénieur IA (CY Tech), une rouge pour le manager (GEM). Elles se croisent dans le générique d'ouverture, puis encadrent la présentation.

Le site se déroule en séquences :

| Séquence | Contenu |
|---|---|
| Ouverture | Le nom qui s'assemble au scroll |
| Repérages | Les villes où j'ai étudié et travaillé |
| Hors champ | Ce que je fais en dehors des cours |
| Bandes-annonces, puis À l'affiche | Mes projets, avec un extrait animé pour chacun |
| La mi-temps | Une pause : le football et le ski |
| Le montage | Mon parcours sous forme de timeline de montage |
| La boîte à outils du cinéaste | Mes compétences et mes langues |
| Distribution | Les rôles que j'ai tenus, avec leur preuve |
| Générique de fin | Le contact |

La page 404 s'appelle « Scène coupée au montage ». Et il reste une scène cachée pour ceux qui connaissent le bon code.

## Fonctionnalités

- **Bilingue** français / anglais, avec le routage i18n d'Astro.
- Une **version courte** pour les recruteurs pressés, et une page détaillée par expérience et par projet.
- Des **images de partage générées au build** (Open Graph, 1200 × 630) : une affiche en papier découpé par page, avec Satori et Sharp.
- Des **liens personnalisés** `?pour=<entreprise>` : l'intro dit bonjour à l'entreprise et met en avant les projets qui la concernent. Tout se passe dans le navigateur.
- Le site respecte le réglage « réduire les animations » du système.
- Formulaire de contact (Web3Forms), statistiques sans cookies (GoatCounter), sitemap.

## Stack

| | |
|---|---|
| Framework | [Astro](https://astro.build) 7, TypeScript |
| Animation | GSAP, Lenis (scroll fluide) |
| Images | Satori + Sharp (images de partage), Fontsource (Jost, Besley) |
| Outils | Playwright (captures et mesures de performance) |
| Hébergement | GitHub Pages, déployé par GitHub Actions à chaque push sur `main` |

## Lancer le site en local

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # build de production dans dist/
npm run preview   # sert le build
npm run check     # vérification TypeScript / Astro
```

## Modifier le contenu

Tout le contenu est séparé du code :

| Fichier | Contenu |
|---|---|
| `src/content/experiences/*.yaml` | Une expérience par fichier (école, stage, association…) |
| `src/content/projects/*.yaml` | Un projet par fichier |
| `src/assets/photos/` | Photos : `portrait`, `cinema`, `escalade`, `randonnee`, `football`, `ski` (.jpg) |
| `src/assets/experiences/<nom>/` | Photos d'une expérience, nommées comme dans son fichier YAML |
| `public/cv.pdf` | Le CV à télécharger (sans ce fichier, les boutons sont masqués) |
| `src/content/entreprises.yaml` | Les liens personnalisés `?pour=` |
| `src/i18n/fr.json`, `en.json` | Tous les textes de l'interface |
| `src/data/profile.json` | Contacts et outils |
| `src/site.config.ts` | Clés Web3Forms, Search Console, GoatCounter (vide = fonction désactivée) |

## Outils de vérification

```bash
node tools/shots.mjs <url> <préfixe> [étapes…]   # captures ordinateur + mobile à différents points du scroll
node tools/perf.mjs [url]                         # temps de blocage au chargement, sur mobile simulé
```

`perf.mjs` compare le rendu avec et sans certains effets (grain, animations CSS), pour trouver ce qui coûte cher sur téléphone.

Dernière mesure Lighthouse sur mobile (accueil) : 85 en performance, 100 en accessibilité, bonnes pratiques et SEO.
