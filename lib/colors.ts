import type { Palette, Theme } from "./types";

/* ============================================================================
   Stratégie A — Teinte + Luminosité
   ----------------------------------------------------------------------------
   Chaque professeur reçoit une couleur UNIQUE et STABLE, dérivée de son index.

   1. La teinte tourne selon l'angle d'or (137.508°). C'est ce qui garantit que
      deux professeurs consécutifs sont toujours très éloignés sur la roue
      chromatique, et qu'aucune teinte ne se répète.

   2. La luminosité change par bandes de 13 professeurs :
        - profs 0-12  → tons normaux
        - profs 13-25 → tons foncés
        - profs 26-38 → tons clairs
        - au-delà     → le cycle recommence (avec une teinte toujours différente)

      C'est cette 2e dimension qui permet de tenir 25-40 professeurs : deux
      teintes voisines restent séparables parce que l'une est visiblement plus
      foncée que l'autre.

   Note d'honnêteté : au-delà de ~40, certaines paires deviennent difficiles à
   distinguer à l'œil, même si elles restent mathématiquement uniques. Dans ce
   calendrier ce n'est pas bloquant — le nom est toujours écrit dans la barre,
   la couleur sert à suivre un professeur, pas à l'identifier seule.
   ========================================================================== */

const GOLDEN_ANGLE = 137.508;
const BAND_SIZE = 13;

/** Luminosité / saturation de base par bande. */
const BANDS = [
  { light: 48, sat: 58 }, // normal
  { light: 34, sat: 62 }, // foncé
  { light: 62, sat: 50 }, // clair
] as const;

function bandFor(idx: number) {
  return BANDS[Math.floor(idx / BAND_SIZE) % BANDS.length];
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
