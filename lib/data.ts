import type { Professor } from "./types";

/* ============================================================================
   Données d'exemple.
   ----------------------------------------------------------------------------
   La structure est EXACTEMENT celle que produira l'intégration Google Sheets :
   il suffira de remplacer ce module par un fetch — le reste du code ne bouge pas.

   30 professeurs pour éprouver la stratégie A sur ses 3 bandes de luminosité
   (0-12 normal, 13-25 foncé, 26+ clair) et vérifier la densité de chevauchement.
   ========================================================================== */

const D = (y: number, m: number, d: number) => new Date(y, m, d);

interface RawProfessor {
  name: string;
  stays: [Date, Date][];
}

const RAW: RawProfessor[] = [
  { name: "Pierre-Noël Giraud",   stays: [[D(2025, 10, 4), D(2025, 10, 8)], [D(2025, 10, 24), D(2025, 10, 26)]] },
  { name: "Paola Tubaro",         stays: [[D(2025, 10, 6), D(2025, 10, 11)]] },
  { name: "Samuel Guérineau",     stays: [[D(2025, 10, 10), D(2025, 10, 16)]] },
  { name: "Harounan Kazianga",    stays: [[D(2025, 10, 13), D(2025, 10, 15)]] },
  { name: "Stéphane Mussard",     stays: [[D(2025, 10, 18), D(2025, 10, 20)]] },
  { name: "Malik Boumediene",     stays: [[D(2025, 10, 5), D(2025, 10, 7)], [D(2025, 10, 19), D(2025, 10, 22)]] },
  { name: "Ana Palacio",          stays: [[D(2025, 10, 12), D(2025, 10, 14)]] },
  { name: "Tarik Chfadi",         stays: [[D(2025, 10, 17), D(2025, 10, 21)]] },
  { name: "Nadia Benali",         stays: [[D(2025, 10, 3), D(2025, 10, 6)]] },
  { name: "Karim Ouazzani",       stays: [[D(2025, 10, 26), D(2025, 10, 30)]] },
  { name: "Claire Lemaire",       stays: [[D(2025, 10, 9), D(2025, 10, 12)]] },
  { name: "Youssef Bensouda",     stays: [[D(2025, 10, 20), D(2025, 10, 25)]] },
  { name: "Émilie Roussel",       stays: [[D(2025, 10, 14), D(2025, 10, 18)]] },
  { name: "Rachid Alaoui",        stays: [[D(2025, 10, 2), D(2025, 10, 5)]] },
  { name: "Sophie Perrin",        stays: [[D(2025, 10, 22), D(2025, 10, 28)]] },
  { name: "Omar Zniber",          stays: [[D(2025, 10, 7), D(2025, 10, 10)]] },
  { name: "Julien Deschamps",     stays: [[D(2025, 10, 16), D(2025, 10, 19)]] },
  { name: "Leila Tazi",           stays: [[D(2025, 10, 11), D(2025, 10, 13)]] },
  { name: "Antoine Marchand",     stays: [[D(2025, 10, 25), D(2025, 10, 29)]] },
  { name: "Hicham Idrissi",       stays: [[D(2025, 10, 1), D(2025, 10, 4)]] },
  { name: "Marie Fontaine",       stays: [[D(2025, 10, 15), D(2025, 10, 17)]] },
  { name: "Amine Berrada",        stays: [[D(2025, 10, 21), D(2025, 10, 24)]] },
  { name: "Pauline Leroy",        stays: [[D(2025, 10, 8), D(2025, 10, 11)]] },
  { name: "Nabil Sekkat",         stays: [[D(2025, 10, 27), D(2025, 10, 30)]] },
  { name: "Thomas Girard",        stays: [[D(2025, 10, 5), D(2025, 10, 9)]] },
  { name: "Salma Amrani",         stays: [[D(2025, 10, 18), D(2025, 10, 23)]] },
  { name: "Lucas Moreau",         stays: [[D(2025, 10, 12), D(2025, 10, 15)]] },
  { name: "Fatima Cherkaoui",     stays: [[D(2025, 10, 23), D(2025, 10, 27)]] },
  { name: "Céline Lambert",       stays: [[D(2025, 10, 2), D(2025, 10, 7)]] },
  { name: "Mehdi Fassi",          stays: [[D(2025, 10, 19), D(2025, 10, 21)]] },
];

/**
 * L'index est attribué par ordre d'apparition et reste STABLE.
 * C'est lui qui détermine la couleur — un professeur garde donc la même
 * couleur d'un mois à l'autre et d'une session à l'autre.
 */
export const PROFESSORS: Professor[] = RAW.map((p, idx) => ({
  name: p.name,
  idx,
  stays: p.stays.map(([start, end]) => ({ start, end })),
  courses: [],
}));
