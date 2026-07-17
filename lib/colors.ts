import type { Palette, Theme } from "./types";

/* ============================================================================
   Stratégie A — Teinte + Luminosité
   ----------------------------------------------------------------------------
   Chaque professeur reçoit une couleur UNIQUE et STABLE, dérivée de son index.

   1. La teinte tourne selon l'angle d'or (137.508°). C'est ce qui garantit que
      deux professeurs consécutifs sont toujours très éloignés sur la roue
      chromatique, et qu'aucune teinte ne se répète.

   2. La luminosité/saturation tourne sur 6 bandes, ENTRELACÉES (idx % 6) et non
      par blocs. C'est délibéré : l'angle d'or a des "quasi-répétitions" de
      teinte à certains écarts d'index — precisément les nombres de Fibonacci
      (8, 13, 21, 34...), une propriété mathématique de cette rotation. Un
      découpage par BLOCS de 13 professeurs (l'ancienne version) tombait pile
      sur ce piège : deux profs espacés de 8 avaient une teinte à seulement 20°
      d'écart ET la même bande de luminosité → quasi impossibles à distinguer.
      6 ne divise aucun de ces écarts Fibonacci, donc deux profs à teinte proche
      tombent presque toujours dans des bandes de luminosité différentes.

   Note d'honnêteté : au-delà de ~60-70 professeurs, certaines paires
   redeviennent difficiles à distinguer à l'œil, même si elles restent
   mathématiquement uniques. Dans ce calendrier ce n'est pas bloquant — le nom
   est toujours écrit dans la barre, la couleur sert à suivre un professeur,
   pas à l'identifier seule.
   ========================================================================== */

const GOLDEN_ANGLE = 137.508;

/** Luminosité / saturation par bande — 6 bandes entrelacées (idx % 6). */
const BANDS = [
  { light: 46, sat: 60 },
  { light: 62, sat: 52 },
  { light: 34, sat: 64 },
  { light: 54, sat: 46 },
  { light: 70, sat: 44 },
  { light: 28, sat: 56 },
] as const;

function bandFor(idx: number) {
  return BANDS[idx % BANDS.length];
}

export function hueFor(idx: number): number {
  return (idx * GOLDEN_ANGLE) % 360;
}

/** Couleur pleine d'un professeur (pastille) — identique dans les deux thèmes. */
export function dotColor(idx: number): string {
  const hue = hueFor(idx);
  const { light, sat } = bandFor(idx);
  return `hsl(${hue} ${sat}% ${light}%)`;
}

/** Texte lisible sur `dotColor(idx)` — la bande "clair" est trop claire pour du blanc. */
export function avatarTextColor(idx: number): string {
  return bandFor(idx).light >= 58 ? "rgba(15,23,32,.78)" : "#fff";
}

/** Palette complète, résolue pour un thème. */
export function paletteFor(idx: number, theme: Theme): Palette {
  const hue = hueFor(idx);
  const { light, sat } = bandFor(idx);

  if (theme === "dark") {
    // Sur fond sombre : barres translucides + bordure lumineuse, texte clair.
    const dl = Math.max(52, light + 14);
    return {
      dot: `hsl(${hue} ${sat + 4}% ${dl}%)`,
      bg: `hsl(${hue} ${sat}% ${dl}% / .18)`,
      bd: `hsl(${hue} ${sat}% ${dl}% / .45)`,
      tx: `hsl(${hue} ${Math.min(80, sat + 14)}% ${Math.min(84, dl + 20)}%)`,
      tl: `hsl(${hue} ${sat}% ${dl}%)`,
    };
  }

  // Sur fond clair : barres pastel + texte foncé de la même famille.
  return {
    dot: `hsl(${hue} ${sat}% ${light}%)`,
    bg: `hsl(${hue} ${sat + 4}% ${Math.min(93, light + 42)}%)`,
    bd: `hsl(${hue} ${sat - 8}% ${light + 14}%)`,
    tx: `hsl(${hue} ${sat}% ${Math.max(24, light - 22)}%)`,
    tl: `hsl(${hue} ${sat}% ${Math.max(40, light + 4)}%)`,
  };
}
