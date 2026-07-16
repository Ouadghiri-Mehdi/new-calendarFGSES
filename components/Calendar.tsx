"use client";

import { useMemo } from "react";
import { paletteFor } from "@/lib/colors";
import {
  DOWS,
  BAR_HEIGHT,
  BAR_PITCH,
  DAY_HEADER,
  layoutWeek,
  stripTime,
  weeksOf,
} from "@/lib/calendar";
import type { Professor, Theme, ViewState } from "@/lib/types";

interface CalendarProps {
  professors: Professor[];
  active: Set<string>;
  view: ViewState;
  theme: Theme;
  onSelect: (professor: Professor) => void;
}

export default function Calendar({
  professors,
  active,
  view,
  theme,
  onSelect,
}: CalendarProps) {
  const weeks = useMemo(() => weeksOf(view.year, view.month), [view.year, view.month]);
  const today = stripTime(new Date());

  const byName = useMemo(() => {
    const m = new Map<string, Professor>();
    professors.forEach((p) => m.set(p.name, p));
    return m;
  }, [professors]);

  return (
    <div style={S.cal}>
      <div style={S.dows}>
        {DOWS.map((d) => (
          <div key={d} style={S.dow}>{d}</div>
        ))}
      </div>

      {weeks.map((week, wi) => {
        const { segments, minHeight } = layoutWeek(week, professors, active);
        const isLastWeek = wi === weeks.length - 1;

        return (
          <div key={wi} style={{ position: "relative" }}>
            {/* les cases du jour */}
            <div style={S.days}>
              {week.map((day, di) => {
                const isOutside = day.getMonth() !== view.month;
                const isToday = stripTime(day).getTime() === today.getTime();

                return (
                  <div
                    key={di}
                    className="day"
                    style={{
                      ...S.day,
                      minHeight,
                      ...(isOutside ? S.dayOutside : null),
                      borderRight: di === 6 ? "none" : "1px solid var(--line)",
                      borderBottom: isLastWeek ? "none" : "1px solid var(--line)",
                    }}
                  >
                    <span
                      style={{
                        ...S.dayNum,
                        ...(isOutside ? S.dayNumOutside : null),
                        ...(isToday ? S.dayNumToday : null),
                      }}
                    >
                      {day.getDate()}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* les barres de séjour, superposées à la grille */}
            {segments.map((seg) => {
              const palette = paletteFor(seg.idx, theme);
              const professor = byName.get(seg.name);

              return (
                <button
                  key={seg.key}
                  className="bar"
                  style={{
                    ...S.bar,
                    top: DAY_HEADER + seg.track * BAR_PITCH,
                    left: `calc(${(seg.col / 7) * 100}% + 3px)`,
                    width: `calc(${(seg.span / 7) * 100}% - 6px)`,
                    background: palette.bg,
                    border: `1px solid ${palette.bd}`,
                    color: palette.tx,
                  }}
                  onClick={() => professor && onSelect(professor)}
                  title={seg.name}
                >
                  <span style={{ ...S.barDot, background: palette.dot }} />
                  {seg.name}
                </button>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

const S: Record<string, React.CSSProperties> = {
  cal: {
    border: "1px solid var(--line)",
    borderRadius: 14,
    overflow: "hidden",
    background: "var(--panel)",
  },
  dows: {
    display: "grid",
    gridTemplateColumns: "repeat(7,1fr)",
    borderBottom: "1px solid var(--line)",
    background: "var(--panel-2)",
  },
  dow: {
    padding: "9px 11px",
    fontSize: 10,
    fontWeight: 700,
    letterSpacing: ".05em",
    textTransform: "uppercase",
    color: "var(--ink-mute)",
  },
  days: { display: "grid", gridTemplateColumns: "repeat(7,1fr)" },
  day: { padding: "6px 7px" },
  dayOutside: { background: "var(--panel-2)" },
  dayNum: {
    fontSize: 11.5,
    fontWeight: 600,
    color: "var(--ink-soft)",
    fontVariantNumeric: "tabular-nums",
  },
  dayNumOutside: { color: "var(--ink-mute)" },
  dayNumToday: {
    display: "inline-grid",
    placeItems: "center",
    width: 21,
    height: 21,
    borderRadius: 6,
    background: "var(--gold)",
    color: "#fff",
    fontWeight: 700,
  },
  bar: {
    position: "absolute",
    height: BAR_HEIGHT,
    borderRadius: 4,
    display: "flex",
    alignItems: "center",
    padding: "0 7px",
    fontSize: 10,
    fontWeight: 600,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    transition: "filter .12s, transform .1s",
    textAlign: "left",
  },
  barDot: { width: 5, height: 5, borderRadius: "50%", flex: "none", marginRight: 5 },
};
