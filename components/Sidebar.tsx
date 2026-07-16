"use client";

import { useMemo } from "react";
import Avatar from "./Avatar";
import type { Professor, Theme, ViewState } from "@/lib/types";

interface SidebarProps {
  professors: Professor[];
  active: Set<string>;
  search: string;
  view: ViewState;
  theme: Theme;
  onSearchChange: (value: string) => void;
  onToggle: (name: string) => void;
  onShowAll: () => void;
  onHideAll: () => void;
}

export default function Sidebar({
  professors,
  active,
  search,
  view,
  theme,
  onSearchChange,
  onToggle,
  onShowAll,
  onHideAll,
}: SidebarProps) {
  const listed = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return professors;
    return professors.filter((p) => p.name.toLowerCase().includes(q));
  }, [professors, search]);

  return (
    <aside className="side" style={S.side}>
      <div style={S.brand}>
        <div style={S.badge}>◈</div>
        <div>
          <div className="serif" style={S.brandName}>FGSES</div>
          <div style={S.brandSub}>Calendrier des séjours</div>
        </div>
      </div>

      <div style={{ position: "relative" }}>
        <span style={S.searchIcon} aria-hidden>⌕</span>
        <input
          className="inp"
          style={S.input}
          placeholder="Rechercher un professeur"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Rechercher un professeur"
        />
      </div>

      <div style={{ display: "flex", gap: 7 }}>
        <button className="qbtn" style={S.qbtn} onClick={onShowAll}>Tout afficher</button>
        <button className="qbtn" style={S.qbtn} onClick={onHideAll}>Tout masquer</button>
      </div>

      <div style={S.label}>
        Professeurs
        <span style={S.labelCount}>{active.size}/{professors.length}</span>
      </div>

      <div className="plist scroll-thin" style={S.list}>
        {listed.map((p) => {
          const on = active.has(p.name);
          const monthStays = p.stays.filter(
            (s) => s.start.getMonth() === view.month && s.start.getFullYear() === view.year,
          ).length;

          return (
            <button
              key={p.name}
              className="pitem"
              style={{ ...S.item, opacity: on ? 1 : 0.4 }}
              onClick={() => onToggle(p.name)}
              aria-pressed={on}
            >
              <span style={{ ...S.check, ...(on ? S.checkOn : null) }}>{on ? "✓" : ""}</span>
              <Avatar name={p.name} idx={p.idx} theme={theme} size={26} />
              <span style={S.name}>{p.name}</span>
              <span style={S.count}>{monthStays || p.stays.length}</span>
            </button>
          );
        })}

        {listed.length === 0 && (
          <p style={S.empty}>Aucun professeur ne correspond.</p>
        )}
      </div>
    </aside>
  );
}

const S: Record<string, React.CSSProperties> = {
  side: {
    padding: "24px 20px",
    borderRight: "1px solid var(--line)",
    display: "flex",
    flexDirection: "column",
    gap: 18,
    background: "var(--panel-2)",
  },
  brand: { display: "flex", alignItems: "center", gap: 11 },
  badge: {
    width: 40,
    height: 40,
    borderRadius: 11,
    background: "linear-gradient(145deg,#1f3f66,#16304f)",
    display: "grid",
    placeItems: "center",
    color: "#b8862f",
    fontSize: 17,
    flex: "none",
  },
  brandName: { fontSize: 17, fontWeight: 700, color: "var(--navy)", lineHeight: 1 },
  brandSub: { fontSize: 10.5, color: "var(--ink-mute)", marginTop: 3 },

  searchIcon: {
    position: "absolute",
    left: 11,
    top: "50%",
    transform: "translateY(-50%)",
    color: "var(--ink-mute)",
    fontSize: 12,
  },
  input: {
    width: "100%",
    padding: "9px 12px 9px 32px",
    borderRadius: 10,
    background: "var(--panel)",
    border: "1px solid var(--line-2)",
    color: "var(--ink)",
    fontSize: 12.5,
    outline: "none",
  },
  qbtn: {
    flex: 1,
    padding: 7,
    borderRadius: 9,
    border: "1px solid var(--line-2)",
    background: "var(--panel)",
    color: "var(--ink-soft)",
    fontSize: 11.5,
    fontWeight: 600,
  },
  label: {
    fontSize: 10.5,
    fontWeight: 700,
    letterSpacing: ".09em",
    textTransform: "uppercase",
    color: "var(--ink-mute)",
    display: "flex",
    justifyContent: "space-between",
  },
  labelCount: { fontVariantNumeric: "tabular-nums", letterSpacing: 0 },

  list: {
    display: "flex",
    flexDirection: "column",
    gap: 1,
    margin: "-4px -6px 0",
    padding: "0 6px",
    maxHeight: 380,
    overflowY: "auto",
  },
  item: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: 8,
    borderRadius: 9,
    border: "none",
    background: "transparent",
    textAlign: "left",
    width: "100%",
  },
  check: {
    width: 15,
    height: 15,
    borderRadius: 4,
    border: "1.5px solid var(--line-2)",
    flex: "none",
    display: "grid",
    placeItems: "center",
    background: "var(--panel)",
    fontSize: 9,
    color: "transparent",
  },
  checkOn: { background: "var(--blue)", borderColor: "var(--blue)", color: "#fff" },
  name: { fontSize: 12.5, flex: 1, lineHeight: 1.2, color: "var(--ink)" },
  count: {
    fontSize: 10.5,
    color: "var(--ink-mute)",
    fontVariantNumeric: "tabular-nums",
    background: "var(--chip-bg)",
    padding: "1px 7px",
    borderRadius: 100,
  },
  empty: { fontSize: 12, color: "var(--ink-mute)", padding: 8 },
};
