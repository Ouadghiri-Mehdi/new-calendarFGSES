/* Types du domaine — Calendrier des séjours FGSES */

export interface Stay {
  start: Date;
  end: Date;
}

export interface Course {
  code: string;
  title: string;
  date: string;
  time: string;
}

export interface Professor {
  /** Nom complet, tel qu'il apparaît dans la source de données. Sert de clé. */
  name: string;
  /** Index stable = position dans la liste. Détermine la couleur (stratégie A). */
  idx: number;
  stays: Stay[];
  courses: Course[];
}

/** Palette résolue pour un professeur, dans un thème donné. */
export interface Palette {
  /** Pastille pleine (sidebar, frise, modale). */
  dot: string;
  /** Fond de la barre de séjour. */
  bg: string;
  /** Bordure de la barre. */
  bd: string;
  /** Texte dans la barre. */
  tx: string;
  /** Barre de la frise (couleur pleine). */
  tl: string;
}

export type Theme = "light" | "dark";

/** Un segment de séjour, découpé pour une semaine donnée de la grille. */
export interface WeekSegment {
  key: string;
  name: string;
  idx: number;
  /** Colonne de départ dans la semaine (0 = lundi). */
  col: number;
  /** Nombre de jours couverts dans cette semaine. */
  span: number;
  /** Piste verticale assignée pour éviter les collisions. */
  track: number;
}

export interface WeekLayout {
  segments: WeekSegment[];
  /** Hauteur minimale de la case, calculée selon le nombre de pistes. */
  minHeight: number;
}

/** Mois affiché. */
export interface ViewState {
  year: number;
  month: number;
}
