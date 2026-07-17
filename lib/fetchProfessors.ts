import Papa from "papaparse";
import type { Course, Professor, Stay } from "./types";

/** Plage Unicode des diacritiques combinants (accents), une fois le texte décomposé via NFD. */
const DIACRITICS = new RegExp("[\\u0300-\\u036f]", "g");

const STAY_DATA_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vRt_E5CMLuTjayFcmYZlU9ndKGI57j81C8oSgcvP-rrYCt5EwJmhOhG7h2QsYmzEA/pub?gid=491827363&single=true&output=csv";
const COURSE_DATA_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vRiKbTdBv2sfKE8SGN0IShxe9DVTVutNK62SBf_edzOnO9aM3XhhAkxBvMW6taxn3KjZ0TweVJI76Cs/pub?gid=456749303&single=true&output=csv";

/** "28/08/2025" -> Date locale (minuit). Renvoie null si le format ne correspond pas. */
function parseFrDate(raw: string): Date | null {
  const m = raw.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return null;
  const [, d, mo, y] = m;
  return new Date(Number(y), Number(mo) - 1, Number(d));
}

/** "28/08/2025  au 09/09/2025" -> { start, end }. Le nombre d'espaces autour de "au" varie selon les lignes. */
function parseStayCell(raw: string): Stay | null {
  const [a, b] = raw.split(/\s+au\s+/i);
  if (!a || !b) return null;
  const start = parseFrDate(a);
  const end = parseFrDate(b);
  if (!start || !end) return null;
  return { start, end };
}

async function fetchCsv(url: string): Promise<Record<string, string>[]> {
  const res = await fetch(url, { next: { revalidate: 1800 } });
  if (!res.ok) throw new Error(`Échec du chargement du CSV (${res.status}): ${url}`);
  const text = await res.text();
  const { data } = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: true,
  });
  return data;
}

/**
 * Clé de rapprochement insensible à la casse et aux accents : les deux Sheets
 * n'utilisent pas la même convention ("Andy McKay" côté séjours vs "Andy MCKAY"
 * côté cours, "Stéphane" vs "Stephane" selon qui a saisi la ligne) — il faut
 * donc merger sur une forme normalisée.
 */
function nameKey(name: string): string {
  return name
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase()
    .normalize("NFD")
    .replace(DIACRITICS, "");
}

/** Un mot "ANDY MCKAY" tout en capitales est moins lisible que "Andy McKay". */
function isShouty(name: string): boolean {
  return name.split(" ").some((w) => w.length > 1 && w === w.toUpperCase());
}

interface ProfessorDraft {
  displayName: string;
  stays: Stay[];
  courses: Course[];
}

/**
 * Charge les deux Google Sheets publiés (séjours + cours) et les fusionne
 * en Professor[]. L'index (qui détermine la couleur) est attribué par ordre
 * alphabétique du nom, pour rester déterministe d'un chargement à l'autre.
 */
export async function getProfessors(): Promise<Professor[]> {
  const [stayRows, courseRows] = await Promise.all([
    fetchCsv(STAY_DATA_URL),
    fetchCsv(COURSE_DATA_URL),
  ]);

  const drafts = new Map<string, ProfessorDraft>();

  function draftFor(rawName: string): ProfessorDraft {
    const key = nameKey(rawName);
    const existing = drafts.get(key);
    if (!existing) {
      const draft: ProfessorDraft = { displayName: rawName, stays: [], courses: [] };
      drafts.set(key, draft);
      return draft;
    }
    if (isShouty(existing.displayName) && !isShouty(rawName)) {
      existing.displayName = rawName;
    }
    return existing;
  }

  for (const row of stayRows) {
    const name = row["Professor"]?.trim();
    if (!name) continue;

    const draft = draftFor(name);
    for (const [key, value] of Object.entries(row)) {
      if (!key.startsWith("Stay") || !value?.trim()) continue;
      const stay = parseStayCell(value);
      if (stay) draft.stays.push(stay);
    }
  }

  for (const row of courseRows) {
    const name = row["Professor"]?.trim();
    if (!name) continue;

    draftFor(name).courses.push({
      code: row["Course"]?.trim() ?? "",
      title: row["Title"]?.trim() ?? "",
      date: row["Date"]?.trim() ?? "",
      time: row["Published Time"]?.trim() ?? "",
    });
  }

  return [...drafts.values()]
    .sort((a, b) => a.displayName.localeCompare(b.displayName, "fr"))
    .map((draft, idx) => ({
      name: draft.displayName,
      idx,
      stays: draft.stays,
      courses: draft.courses,
    }));
}
