import React, { useState, useEffect } from "react";
import { Award, CalendarDays } from "lucide-react";
import {
  Panel,
  Rows,
  Add,
  Empty,
  useApp,
  fmt,
  label,
  Tabs,
  Bar as Meter,
} from "./ui";
import { week, shift, today, pct, accuracy, rate, sum } from "./stats";
export const colors = [
  "#7c3aed",
  "#2793ef",
  "#f59e0b",
  "#18b981",
  "#ef669d",
  "#09b8c5",
  "#626884",
];
function Timer() {
  const { d, send, p } = useApp(),
    [mode, M] = useState("Focus"),
    [duration, D] = useState(25),
    [left, L] = useState(1500),
    [end, E] = useState(0),
    [cat, C] = useState(d.categories[0].id);
  useEffect(() => {
    if (!end) return;
    function tick() {
      let next = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      L(next);
      if (!next) E(0);
    }
    const h = setInterval(tick, 250);
    return () => clearInterval(h);
  }, [end]);
  function reset(n) {
    E(0);
    D(n);
    L(n * 60);
  }
  return (
    <Panel name="Focus timer">
      <Tabs
        choices={["Focus", "Break"]}
        value={mode}
        set={(m) => {
          M(m);
          reset(m === "Focus" ? 25 : 5);
        }}
      />
      <div className="clock">
        {String(Math.floor(left / 60)).padStart(2, "0")}:
        {String(left % 60).padStart(2, "0")}
      </div>
      <div className="tools">
        <button
          className="primary"
          disabled={!left}
          onClick={() => E(end ? 0 : Date.now() + left * 1000)}
        >
          {end ? "Pause" : "Start"}
        </button>
        <button className="outline" onClick={() => reset(duration)}>
          Reset
        </button>
      </div>
      <label>
        Duration in minutes
        <input
          type="number"
          min="1"
          max="180"
          disabled={!!end}
          value={duration || ""}
          onChange={(e) =>
            reset(Math.min(180, Math.max(0, Math.floor(+e.target.value))))
          }
        />
      </label>
      {mode === "Focus" && (
        <>
          <label>
            Study category
            <select value={cat} onChange={(e) => C(+e.target.value)}>
              {d.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          {!left && duration > 0 && (
            <button
              className="primary"
              onClick={async () => {
                if (
                  await send("logs", {
                    date: today,
                    focus: true,
                    name: "Focus session",
                    minutes: duration,
                    category: cat,
                  })
                )
                  reset(duration);
              }}
            >
              Save focus session
            </button>
          )}
          <p>
            {d.logs.filter((x) => x.focus && x.date === today).length} sessions
            logged today
          </p>
        </>
      )}
    </Panel>
  );
}
export function Planner() {
  const { d } = useApp(),
    [day, set] = useState(today),
    [view, V] = useState("Day");
  const monday = shift(-((new Date(day + "T12:00").getDay() + 6) % 7), day);
  return (
    <div className="split">
      <div>
        <Panel
          name="The daily hustle"
          action={<Add k="tasks" init={{ deadline: day }} />}
        >
          <div className="tools">
            <Tabs choices={["Day", "Week"]} value={view} set={V} />
            <input
              aria-label="Planner date"
              type="date"
              value={day}
              onChange={(e) => set(e.target.value || today)}
            />
          </div>
          {(view === "Day"
            ? [day]
            : Array.from({ length: 7 }, (_, i) => shift(i, monday))
          ).map((date) => (
            <div key={date}>
              <h3>{fmt(date)}</h3>
              <Rows
                k="tasks"
                items={d.tasks.filter((x) => x.deadline === date)}
                check
                sub={(x) =>
                  [x.priority, x.estimated && x.estimated + " min", x.repeat]
                    .filter(Boolean)
                    .join(" · ")
                }
              />
            </div>
          ))}
        </Panel>
        <Panel
          name="Daily reflection"
          action={<Add k="reflections" init={{ date: day }} />}
        >
          <Rows
            k="reflections"
            items={d.reflections.filter((x) => x.date === day)}
            sub={(x) => x.accomplished}
          />
        </Panel>
        <Panel
          name="Study sessions"
          action={<Add k="logs" init={{ date: day }} />}
        >
          <Rows
            k="logs"
            items={d.logs.filter((x) => x.date === day)}
            sub={(x) => x.minutes + " min"}
          />
        </Panel>
      </div>
      <Timer />
    </div>
  );
}
export function Heat() {
  const { s, open } = useApp(),
    [day, set] = useState(today);
  return (
    <Panel
      name="Activity"
      action={<span className="muted">Last 20 weeks</span>}
    >
      <div className="heat">
        {Array.from({ length: 140 }, (_, i) => {
          let date = shift(i - 139),
            n = s.activity.filter((x) => x.date === date).length;
          return (
            <button
              key={date}
              title={date + " · " + n + " activities"}
              aria-label={date}
              style={{
                background: n
                  ? "rgba(124,58,237," + Math.min(1, 0.22 * n + 0.16) + ")"
                  : "var(--line)",
              }}
              onClick={() => set(date)}
            />
          );
        })}
      </div>
      <details key={day} open={day !== today}>
        <summary>{fmt(day)} · Activity log</summary>
        {s.activity
          .filter((x) => x.date === day)
          .map((x, i) => (
            <p key={i}>
              {x.name || "Aptitude practice"} {x.minutes && x.minutes + " min"}
            </p>
          ))}
      </details>
    </Panel>
  );
}
export function Weekly() {
  const { s } = useApp(),
    a = s.period(week, today),
    b = s.period(shift(-7, week), shift(-1, week));
  return (
    <Panel
      name="This week"
      action={<span className="muted">{a.goal}% of goals</span>}
    >
      <Meter value={a.goal} />
      {Object.entries(a)
        .slice(0, 4)
        .map(([k, v]) => (
          <div className="row between" key={k}>
            {label(k) === "Study hours per day" ? "Study hours" : label(k)}
            <b>
              {v}{" "}
              {Object.values(b).some(Boolean) && (
                <small>{b[k]} last week</small>
              )}
            </b>
          </div>
        ))}
    </Panel>
  );
}
export const levels = [
  "Rookie",
  "Hustler",
  "Code Warrior",
  "Skill Builder",
  "Interview Ninja",
  "Career Champion",
];
export function Achievements() {
  const { s, d, p } = useApp(),
    i = Math.min(5, Math.floor(s.xp / 200));
  return p.noGame ? (
    <Empty>Turn on gamification in Settings to view badges.</Empty>
  ) : (
    <>
      <Panel
        name={"Level " + (i + 1) + " · " + levels[i]}
        action={<b>{s.xp} XP</b>}
      >
        <Meter value={i === 5 ? 100 : (s.xp % 200) / 2} />
        {i < 5 && (
          <p>
            {200 - (s.xp % 200)} XP to {levels[i + 1]}
          </p>
        )}
      </Panel>
      <div className="cards">
        {Object.entries({
          "First Step": "Submit an application",
          "Hello World": "Solve a problem",
          Consistency: "Stay active for seven days",
          "Code Machine": "Solve 100 problems",
          "Application Marathon": "Submit 50 applications",
          "Interview Unlocked": "Record an interview",
          "Builder Mode": "Mark a project done",
          "Mission Accomplished": "Record an offer",
        }).map(([name, desc]) => {
          let a = d.badges.find((x) => x.name === name);
          return (
            <Panel
              key={name}
              name={name}
              action={<Award color={a ? "#e99b14" : "#999"} />}
            >
              <p>{desc}</p>
              {a ? "Unlocked · " + fmt(a.date) : "Locked"}
            </Panel>
          );
        })}
      </div>
    </>
  );
}
