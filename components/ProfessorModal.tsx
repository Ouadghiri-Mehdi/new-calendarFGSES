"use client";

import { useEffect } from "react";
import { paletteFor } from "@/lib/colors";
import { dayCount, formatLong } from "@/lib/calendar";
import Avatar from "./Avatar";
import type { Professor, Theme } from "@/lib/types";

interface ProfessorModalProps {
  professor: Professor;
  theme: Theme;
  onClose: () => void;
}

export default function ProfessorModal({
  professor,
  theme,
  onClose,
}: ProfessorModalProps) {
  const palette = paletteFor(professor.idx, theme);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const stays = [...professor.stays].sort(
    (a, b) => a.start.getTime() - b.start.getTime(),
  );
  const totalDays = stays.reduce((sum, s) => sum + dayCount(s.start, s.end), 0);

  return (
    <div
      style={S.overlay}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div style={S.modal} role="dialog" aria-modal="true" aria-label={professor.name}>
        <div style={{ ...S.head, borderColor: palette.dot }}>
          <Avatar name={professor.name} idx={professor.idx} theme={theme} size={40} />
          <h3 className="serif" style={S.title}>{professor.name}</h3>
          <button className="m-close" style={S.close} onClick={onClose} aria-label="Fermer">
            ×
          </button>
        </div>

        <div style={S.section}>
          <div style={S.label}>
            Séjours
            <span style={S.total}>{totalDays} jours au total</span>
          </div>

          {stays.map((stay, i) => (
            <div key={i} style={S.stay}>
              <span>
                {formatLong(stay.start)} → {formatLong(stay.end)}
              </span>
              <span style={S.count}>{dayCount(stay.start, stay.end)} j</span>
            </div>
          ))}

          {stays.length === 0 && <p style={S.empty}>Aucun séjour enregistré.</p>}
        </div>

        {professor.courses.length > 0 && (
          <div style={{ ...S.section, paddingTop: 0 }}>
            <div style={S.label}>Cours ({professor.courses.length})</div>
            <div style={S.courses}>
              {professor.courses.map((c, i) => (
                <div key={i} style={S.course}>
                  <span style={S.courseCode}>{c.code}</span>
                  <span style={S.courseTitle}>{c.title}</span>
                  <span style={S.courseMeta}>
                    {c.date} · {c.time}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const S: Record<string, React.CSSProperties> = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(11,18,30,.5)",
    backdropFilter: "blur(3px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    zIndex: 50,
  },
  modal: {
    background: "var(--panel)",
    border: "1px solid var(--line-2)",
    borderRadius: 18,
    width: "min(520px,100%)",
    maxHeight: "82vh",
    overflowY: "auto",
    boxShadow: "0 30px 90px rgba(0,0,0,.3)",
  },
  head: {
    display: "flex",
    alignItems: "center",
    gap: 11,
    padding: "20px 22px 16px",
    borderBottom: "2px solid",
    position: "sticky",
    top: 0,
    background: "var(--panel)",
  },
  title: { fontSize: 19, fontWeight: 700, flex: 1, color: "var(--navy)", margin: 0 },
  close: {
    border: "none",
    background: "var(--chip-bg)",
    width: 29,
    height: 29,
    borderRadius: 8,
    fontSize: 19,
    color: "var(--ink-soft)",
    flex: "none",
  },
  section: { padding: "16px 22px" },
  label: {
    fontSize: 10.5,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: ".05em",
    color: "var(--ink-mute)",
    marginBottom: 10,
    display: "flex",
    justifyContent: "space-between",
  },
  total: { letterSpacing: 0, textTransform: "none", fontWeight: 500 },
  stay: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "9px 12px",
    background: "var(--panel-2)",
    borderRadius: 9,
    fontSize: 12.5,
    marginBottom: 6,
    color: "var(--ink)",
  },
  count: {
    fontSize: 11,
    color: "var(--ink-mute)",
    background: "var(--panel)",
    padding: "2px 8px",
    borderRadius: 100,
    border: "1px solid var(--line)",
    flex: "none",
  },
  empty: { fontSize: 12.5, color: "var(--ink-mute)" },
  courses: {
    display: "flex",
    flexDirection: "column",
    gap: 1,
    background: "var(--line)",
    border: "1px solid var(--line)",
    borderRadius: 10,
    overflow: "hidden",
  },
  course: {
    display: "grid",
    gridTemplateColumns: "74px 1fr auto",
    gap: 10,
    padding: "10px 13px",
    background: "var(--panel)",
    fontSize: 12.5,
    alignItems: "center",
  },
  courseCode: { fontWeight: 700, fontSize: 11.5, color: "var(--ink)" },
  courseTitle: {
    color: "var(--ink-soft)",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  courseMeta: { color: "var(--ink-mute)", fontSize: 11.5, whiteSpace: "nowrap" },
};
