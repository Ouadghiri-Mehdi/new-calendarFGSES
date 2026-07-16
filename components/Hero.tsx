"use client";

import type { Theme } from "@/lib/types";

interface HeroProps {
  theme: Theme;
  onToggleTheme: () => void;
}

export default function Hero({ theme, onToggleTheme }: HeroProps) {
  return (
    <header style={S.hero}>
      <button
        style={S.themeBtn}
        onClick={onToggleTheme}
        aria-label={theme === "light" ? "Passer en mode sombre" : "Passer en mode clair"}
        title={theme === "light" ? "Mode sombre" : "Mode clair"}
      >
        {theme === "light" ? "☾" : "☀"}
      </button>

      <div style={S.eyebrow}>
        <span style={S.spark} />
        Faculté de Gouvernance · UM6P
      </div>

      <h1 className="serif" style={S.h1}>
        Séjours des <span style={S.gold}>Professeurs</span>
      </h1>

      <p style={S.sub}>
        Vue mensuelle des présences des professeurs invités, avec une frise
        chronologique pour repérer les chevauchements d&apos;un coup d&apos;œil.
      </p>
    </header>
  );
}

const S: Record<string, React.CSSProperties> = {
  hero: {
    maxWidth: 1200,
    margin: "0 auto",
    padding: "48px 32px 30px",
    textAlign: "center",
    position: "relative",
  },
  themeBtn: {
    position: "absolute",
    top: 48,
    right: 32,
    width: 40,
    height: 40,
    borderRadius: 12,
    border: "1px solid var(--line-2)",
    background: "var(--panel)",
    color: "var(--ink-soft)",
    fontSize: 17,
  },
  eyebrow: {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    padding: "7px 16px",
    borderRadius: 100,
    background: "rgba(47,107,176,.08)",
    border: "1px solid rgba(47,107,176,.22)",
    color: "var(--blue)",
    fontSize: 12,
    fontWeight: 600,
    letterSpacing: ".14em",
    textTransform: "uppercase",
    marginBottom: 20,
  },
  spark: {
    width: 6,
    height: 6,
    borderRadius: "50%",
    background: "var(--gold)",
  },
  h1: {
    fontSize: "clamp(34px,5vw,60px)",
    fontWeight: 900,
    lineHeight: 1.03,
    letterSpacing: "-.01em",
    margin: "0 0 14px",
    color: "var(--navy)",
  },
  gold: {
    fontStyle: "italic",
    color: "var(--gold)",
  },
  sub: {
    color: "var(--ink-soft)",
    fontSize: 15,
    maxWidth: 530,
    margin: "0 auto",
  },
};
