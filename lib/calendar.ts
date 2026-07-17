import type { Professor, WeekSegment, WeekLayout } from "./types";

/* ============================================================================
   Logique du calendrier — grille mensuelle et placement des barres de séjour
   ========================================================================== */

export const MONTHS = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
];

export const DOWS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

const DAY_MS = 86_400_000;

/** Ramène une date à minuit local (pour comparer des jours, pas des instants). */
export function stripTime(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function formatLong(d: Date): string {
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
}

/** Nombre de jours inclusifs entre deux dates (1er au 3 = 3 jours). */
export function dayCount(a: Date, b: Date): number {
  return Math.round((stripTime(b).getTime() - stripTime(a).getTime()) / DAY_MS) + 1;
}

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

/**
 * Construit la grille du mois, en semaines de 7 jours commençant le lundi.
 * Inclut les jours débordants des mois adjacents pour compléter les semaines.
 */
export function weeksOf(year: number, month: number): Date[][] {
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() + 6) % 7; // Lundi = 0
  const dim = daysInMonth(year, month);

  const cells: Date[] = [];
  for (let i = 0; i < startOffset; i++) {
    cells.push(new Date(year, month, -(startOffset - 1 - i)));
  }
  for (let d = 1; d <= dim; d++) {
    cells.push(new Date(year, month, d));
  }
  let trailing = 1;
  while (cells.length % 7 !== 0) {
    cells.push(new Date(year, month, dim + trailing));
    trailing++;
  }

  const weeks: Date[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
}

/**
 * Découpe les séjours en segments pour une semaine donnée, puis assigne à
 * chaque segment une "piste" verticale libre.
 *
 * C'est le cœur du rendu : un séjour du 4 au 8 devient UNE barre continue de
 * 5 jours (nom écrit une seule fois), et non 5 pastilles répétées. Un séjour
 * qui traverse deux semaines produit un segment par semaine.
 *
 * L'algo de pistes est un interval-partitioning classique : on trie par date de
 * début, puis on pose chaque segment sur la première piste où il ne chevauche
 * rien. Les barres restent fines et s'empilent — la case s'agrandit d'autant.
 * Choix assumé : tous les chevauchements sont affichés, sans "+N autres" —
 * tout le monde reste visible d'un coup d'œil.
 */
export function layoutWeek(
  week: Date[],
  professors: Professor[],
  activeNames: Set<string>,
): WeekLayout {
  const weekStart = stripTime(week[0]);
  const weekEnd = stripTime(week[6]);
  const segments: WeekSegment[] = [];

  for (const prof of professors) {
    if (!activeNames.has(prof.name)) continue;

    prof.stays.forEach((stay, k) => {
      const s = stripTime(stay.start);
      const e = stripTime(stay.end);
      if (e < weekStart || s > weekEnd) return; // hors de cette semaine

      const from = s < weekStart ? weekStart : s;
      const to = e > weekEnd ? weekEnd : e;

      segments.push({
        key: `${prof.name}-${k}-${from.getTime()}`,
        name: prof.name,
        idx: prof.idx,
        col: Math.round((from.getTime() - weekStart.getTime()) / DAY_MS),
        span: Math.round((to.getTime() - from.getTime()) / DAY_MS) + 1,
        track: 0,
      });
    });
  }

  // Placement en pistes : plus tôt d'abord, plus long d'abord à égalité.
  segments.sort((a, b) => a.col - b.col || b.span - a.span);

  const tracks: WeekSegment[][] = [];
  for (const seg of segments) {
    let t = 0;
    while (
      tracks[t] &&
      tracks[t].some((o) => !(seg.col + seg.span <= o.col || seg.col >= o.col + o.span))
    ) {
      t++;
    }
    if (!tracks[t]) tracks[t] = [];
    tracks[t].push(seg);
    seg.track = t;
  }

  const trackCount = tracks.length;
  const minHeight = Math.max(96, DAY_HEADER + trackCount * BAR_PITCH + 6);

  return { segments, minHeight };
}

/** Offset vertical de la 1re barre (sous le numéro du jour). */
export const DAY_HEADER = 26;
/** Pas vertical entre deux barres empilées. */
export const BAR_PITCH = 18;
/** Hauteur d'une barre. */
export const BAR_HEIGHT = 15;

/** Professeurs ayant au moins un séjour touchant le mois affiché. */
export function professorsInMonth(
  professors: Professor[],
  activeNames: Set<string>,
  year: number,
  month: number,
): Professor[] {
  return professors.filter(
    (p) =>
      activeNames.has(p.name) &&
      p.stays.some(
        (s) =>
          (s.start.getMonth() === month && s.start.getFullYear() === year) ||
          (s.end.getMonth() === month && s.end.getFullYear() === year) ||
          (s.start < new Date(year, month, 1) && s.end > new Date(year, month + 1, 0)),
      ),
  );
}
