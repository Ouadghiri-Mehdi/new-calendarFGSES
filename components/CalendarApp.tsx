"use client";

import { useCallback, useState } from "react";
import Hero from "./Hero";
import Sidebar from "./Sidebar";
import Calendar from "./Calendar";
import Timeline from "./Timeline";
import ProfessorModal from "./ProfessorModal";
import { MONTHS } from "@/lib/calendar";
import { useTheme } from "@/lib/useTheme";
import type { Professor, ViewState } from "@/lib/types";

interface CalendarAppProps {
  professors: Professor[];
}

export default function CalendarApp({ professors }: CalendarAppProps) {
  const { theme, toggle: toggleTheme } = useTheme();

  const getTodayView = () => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  };

  const [view, setView] = useState<ViewState>(() => getTodayView());
  const [active, setActive] = useState<Set<string>>(
    () => new Set(professors.map((p) => p.name)),
  );
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Professor | null>(null);

  const shiftMonth = useCallback((delta: number) => {
    setView((v) => {
      let month = v.month + delta;
      let year = v.year;
      if (month < 0) {
        month = 11;
        year--;
      } else if (month > 11) {
        month = 0;
        year++;
      }
      return { year, month };
    });
  }, []);

  const goToday = useCallback(() => {
    const now = new Date();
    setView({ year: now.getFullYear(), month: now.getMonth() });
  }, []);

  const toggleProfessor = useCallback((name: string) => {
    setActive((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  }, []);

  return (
    <>
      <Hero theme={theme} onToggleTheme={toggleTheme} />

      <main style={S.stage}>
        <div className="app" style={S.app}>
          <Sidebar
            professors={professors}
            active={active}
            search={search}
            view={view}
            theme={theme}
            onSearchChange={setSearch}
            onToggle={toggleProfessor}
            onShowAll={() => setActive(new Set(professors.map((p) => p.name)))}
            onHideAll={() => setActive(new Set())}
          />

          <section style={S.main}>
            <div style={S.topbar}>
              <div style={S.nav}>
                <button
                  className="arrow"
                  style={S.arrow}
                  onClick={() => shiftMonth(-1)}
                  aria-label="Mois précédent"
                >
                  ‹
                </button>
                <h2 className="serif" style={S.month}>
                  {MONTHS[view.month]} <span style={S.year}>{view.year}</span>
                </h2>
                <button
                  className="arrow"
                  style={S.arrow}
                  onClick={() => shiftMonth(1)}
                  aria-label="Mois suivant"
                >
                  ›
                </button>
              </div>

              <button className="today" style={S.todayBtn} onClick={goToday}>
                Aujourd&apos;hui
              </button>
            </div>

            <Calendar
              professors={professors}
              active={active}
              view={view}
              theme={theme}
              onSelect={setSelected}
            />

            <Timeline
              professors={professors}
              active={active}
              view={view}
              theme={theme}
              onSelect={setSelected}
            />
          </section>
        </div>
      </main>

      {selected && (
        <ProfessorModal
          professor={selected}
          theme={theme}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}

const S: Record<string, React.CSSProperties> = {
  stage: { maxWidth: 1200, margin: "24px auto 0", padding: "0 32px" },
  app: {
    background: "var(--panel)",
    border: "1px solid var(--line)",
    borderRadius: 22,
    overflow: "hidden",
    boxShadow: "var(--app-shadow)",
    display: "grid",
    gridTemplateColumns: "262px 1fr",
  },
  main: { padding: "22px 24px 26px", minWidth: 0 },
  topbar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
    gap: 12,
    flexWrap: "wrap",
  },
  nav: { display: "flex", alignItems: "center", gap: 12 },
  arrow: {
    width: 32,
    height: 32,
    borderRadius: 9,
    border: "1px solid var(--line-2)",
    background: "var(--panel)",
    color: "var(--ink-soft)",
    fontSize: 16,
    flex: "none",
  },
  month: {
    fontSize: 22,
    fontWeight: 700,
    color: "var(--navy)",
    minWidth: 190,
    margin: 0,
  },
  year: { color: "var(--ink-mute)", fontWeight: 500, fontStyle: "italic" },
  todayBtn: {
    padding: "7px 14px",
    borderRadius: 9,
    border: "1px solid var(--line-2)",
    background: "var(--panel)",
    color: "var(--ink)",
    fontSize: 12,
    fontWeight: 600,
  },
};
