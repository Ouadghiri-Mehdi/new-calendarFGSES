"use client";

import { useCallback, useEffect, useState } from "react";
import type { Theme } from "./types";

const STORAGE_KEY = "fgses-theme";

/**
 * Gère le thème clair/sombre.
 * Le thème initial est déjà posé sur <html> par le script inline du layout —
 * on se contente ici de le lire, puis de le synchroniser.
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme");
    if (current === "dark" || current === "light") setTheme(current);
  }, []);

  const toggle = useCallback(() => {
    setTheme((prev) => {
      const next: Theme = prev === "light" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        /* stockage indisponible — le thème reste valable pour la session */
      }
      return next;
    });
  }, []);

  return { theme, toggle };
}
