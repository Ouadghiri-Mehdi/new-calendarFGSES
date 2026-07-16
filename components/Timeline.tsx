"use client";

import { paletteFor } from "@/lib/colors";
import { daysInMonth, formatLong, professorsInMonth, stripTime } from "@/lib/calendar";
import Avatar from "./Avatar";
import type { Professor, Theme, ViewState } from "@/lib/types";

interface TimelineProps {
  professors: Professor[];
  active: Set<string>;
  view: ViewState;
  theme: Theme;
  onSelect: (professor: Professor) => void;
}

/**
 * Frise des présences — la vue complémentaire du calendrier.
 * Le calendrier répond à "quand dans le mois ?", la frise répond à
 * "qui se recoupe avec qui ?" : une ligne par professeur, un axe du 1er au 31.
 */
export default function Timeline({
  professors,
  active,
  view,
  theme,
  onSelect,
}: TimelineProps) {
  const dim = daysInMonth(view.year, view.month);
  const shown = professorsInMonth(professors, active, view.year, view.month);
  const today = stripTime(new Date());
  const showTodayLine =
    today.getMonth() === view.month && today.getFullYear() === view.year;

  return (
    <section style={S.wrap}>
      <div style={S.head}>
        <span style={S.icon} aria-hidden>⎯</span>
        <h3 style={S.title}>Frise des présences</h3>
        <span style={S.hint}>
          {shown.length} professeur{shown.length > 1 ? "s" : ""} ce mois
        </span>
      </div>

      <div className="tl-body scroll-thin" style={S.body}>
        <div style={{ minWidth: 640 }}>
          {/* axe des jours */}
          <div style={{ ...S.axis, gridTemplateColumns: `repeat(${dim},1fr)` }}>
            {Array.from({ length: dim }, (_, i) => (
              <span key={i} style={S.axisNum}>
                {(i + 1) % 5 === 0 || i === 0 ? i + 1 : ""}
              </span>
            ))}
          </div>

          {shown.map((p) => {
            const palette = paletteFor(p.idx, theme);

            return (
              <div key={p.name} style={S.row}>
                <div style={S.name}>
                  <Avatar name={p.name} idx={p.idx} theme={theme} size={20} />
                  <span style={S.nameText}>{p.name}</span>
                </div>

                <div className="tl-track" style={S.track}>
                  {p.stays.map((stay, k) => {
                    const inMonth =
                      stay.start.getMonth() === view.month ||
                      stay.end.getMonth() === view.month;
                    if (!inMonth) return null;

                    const startDay =
                      stay.start.getMonth() === view.month ? stay.start.getDate() : 1;
                    const endDay =
                      stay.end.getMonth() === view.month ? stay.end.getDate() : dim;

                    return (
                      <button
                        key={k}
                        className="tl-bar"
                        style={{
                          ...S.bar,
                          left: `${((startDay - 1) / dim) * 100}%`,
                          width: `${((endDay - startDay + 1) / dim) * 100}%`,
                          background: palette.tl,
                        }}
                        onClick={() => onSelect(p)}
                        title={`${p.name} · ${formatLong(stay.start)} → ${formatLong(stay.end)}`}
                        aria-label={`${p.name}, du ${formatLong(stay.start)} au ${formatLong(stay.end)}`}
                      />
                    );
                  })}

                  {showTodayLine && (
                    <div
                      style={{
                        ...S.todayLine,
                        left: `${((today.getDate() - 0.5) / dim) * 100}%`,
                      }}
                    />
                  )}
                </div>
              </div>
            );
          })}

          {shown.length === 0 && (
            <p style={S.empty}>Aucun professeur affiché ce mois-ci.</p>
          )}
        </div>
      </div>
    </section>
  );
}

const S: Record<string, React.CSSProperties> = {
  wrap: {
    marginTop: 22,
    border: "1px solid var(--line)",
    borderRadius: 14,
    background: "var(--panel)",
    overflow: "hidden",
  },
  head: {
    display: "flex",
    alignItems: "center",
    gap: 9,
    padding: "13px 16px",
    borderBottom: "1px solid var(--line)",
  },
  icon: { color: "var(--gold-deep)", fontSize: 14 },
  title: { fontSize: 13, fontWeight: 700, color: "var(--navy)", margin: 0 },
  hint: { fontSize: 11, color: "var(--ink-mute)", marginLeft: "auto" },
  body: { padding: "10px 16px 16px", overflowX: "auto" },
  axis: { display: "grid", marginLeft: 130, marginBottom: 6 },
  axisNum: {
    fontSize: 9.5,
    color: "var(--ink-mute)",
    textAlign: "center",
    fontVariantNumeric: "tabular-nums",
  },
  row: { display: "flex", alignItems: "center", height: 26 },
  name: {
    position: "sticky",
    left: 0,
    zIndex: 2,
    width: 130,
    flex: "none",
    fontSize: 11.5,
    color: "var(--ink)",
    display: "flex",
    alignItems: "center",
    gap: 7,
    paddingRight: 10,
    overflow: "hidden",
    background: "var(--panel)",
  },
  nameText: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  track: {
    flex: 1,
    position: "relative",
    height: "100%",
    borderLeft: "1px solid var(--line)",
  },
  bar: {
    position: "absolute",
    top: 6,
    height: 13,
    borderRadius: 4,
    border: "none",
    padding: 0,
    transition: "filter .12s",
  },
  todayLine: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 2,
    background: "var(--gold)",
    opacity: 0.55,
    pointerEvents: "none",
  },
  empty: {
    padding: 20,
    textAlign: "center",
    color: "var(--ink-mute)",
    fontSize: 12.5,
  },
};
