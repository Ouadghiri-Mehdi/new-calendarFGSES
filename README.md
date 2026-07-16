# Calendrier des Séjours — FGSES / UM6P

Vue mensuelle des présences des professeurs invités, avec frise chronologique
des chevauchements.

**Stack** : Next.js 14 (App Router) · React 18 · TypeScript

---

## Lancer le projet

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:3000

Pour un build de production : `npm run build && npm start`

---

## Structure

```
app/
  layout.tsx          Fonts (Playfair + Inter), script anti-flash du thème
  globals.css         Design system — tokens des 2 thèmes, hovers, responsive
  page.tsx            Point d'entrée : fournit les données à CalendarApp
  api/professors/     (à venir) route serveur pour charger les Google Sheets

lib/
  types.ts            Types du domaine (Professor, Stay, Course, ...)
  colors.ts           Stratégie A — génération des couleurs uniques
  calendar.ts         Grille mensuelle + découpage en segments + pistes
  data.ts             Données d'exemple (30 professeurs)
  useTheme.ts         Hook thème clair/sombre, persisté en localStorage

components/
  CalendarApp.tsx     Orchestration de l'état (mois, filtres, recherche...)
  Hero.tsx            Titre doré + bouton de thème
  Sidebar.tsx         Recherche + liste des professeurs filtrable
  Calendar.tsx        Grille mensuelle + barres de séjour continues
  Timeline.tsx        Frise des présences (1 ligne par professeur)
  ProfessorModal.tsx  Détail des séjours et cours
```

---

## Les deux points techniques qui comptent

### 1. Les barres de séjour continues

Un séjour du 4 au 8 novembre est **une seule barre de 5 jours**, avec le nom
écrit une seule fois — pas une pastille répétée dans chaque case.

C'est `layoutWeek()` dans `lib/calendar.ts` qui fait ça :
- il découpe chaque séjour en **segments par semaine** (un séjour à cheval sur
  deux semaines produit deux segments) ;
- puis il assigne à chaque segment une **piste verticale libre**
  (interval partitioning) pour que deux barres ne se superposent jamais ;
- la hauteur de la case s'ajuste au nombre de pistes → tous les chevauchements
  tiennent, sans « +2 autres ».

### 2. La couleur unique par professeur (stratégie A)

Voir `lib/colors.ts`. Deux dimensions combinées :

- **Teinte** : rotation par angle d'or (137.508°) → aucune teinte ne se répète,
  et deux professeurs consécutifs sont toujours très éloignés sur la roue.
- **Luminosité** : change par bandes de 13 professeurs (normal / foncé / clair)
  → c'est ce qui permet de tenir 25-40 professeurs, deux teintes voisines
  restant séparables car l'une est visiblement plus foncée.

La couleur dérive de `professor.idx`, qui est **stable** : un professeur garde
la même couleur d'un mois à l'autre et d'une session à l'autre.

> **Limite assumée** : au-delà de ~40 professeurs, certaines paires deviennent
> difficiles à distinguer à l'œil, même si elles restent mathématiquement
> uniques. Ce n'est pas bloquant ici : le nom est toujours écrit dans la barre,
> la couleur sert à *suivre* un professeur, pas à *l'identifier* seule.

---

## Prochaine étape : brancher les Google Sheets

Aujourd'hui les données viennent de `lib/data.ts`. Pour passer aux vraies :

1. créer `app/api/professors/route.ts` qui fetch les deux CSV publiés,
   les parse avec PapaParse (déjà en dépendance) et renvoie un `Professor[]` ;
2. dans `app/page.tsx`, remplacer l'import de `PROFESSORS` par un appel à
   cette route.

**Rien d'autre ne bouge** : `CalendarApp` attend un `Professor[]`, peu importe
d'où il vient. La structure attendue est simplement :

```ts
{ name: string, idx: number, stays: [{ start: Date, end: Date }], courses: [] }
```

Le chargement côté serveur apportera : parsing CSV robuste (virgules dans les
titres, `\r\n`), cache Vercel, et URLs des Sheets non exposées au navigateur.
