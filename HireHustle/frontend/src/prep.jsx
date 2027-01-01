import React, { useState } from "react";
import { useApp, Add, Panel, Rows, Bar, Tabs, Empty, fmt } from "./ui";
import { pct, today, rate, accuracy, shift, sum } from "./stats";
export function Prep() {
  const { d, s, go, open, send } = useApp(),
    [revision, R] = useState(false);
  let c =
      s.categories.find(
        (x) => x.name === new URLSearchParams(location.search).get("category"),
      ) || s.categories[0],
    isDSA = c.name === "DSA",
    apt = c.name === "Aptitude",
    probs = d.problems.filter((x) => x.revision && x.revision <= today),
    items = d.topics.filter((t) => t.category === c.id);
  return (
    <>
      <div className="between">
        <Tabs
          choices={s.categories.map((x) => x.name)}
          value={c.name}
          set={(n) => go("/preparation?category=" + encodeURIComponent(n))}
        />
        <Add k="categories" />
      </div>
      <Panel
        name={c.name + " · " + c.progress + "%"}
        action={<Add k="topics" init={{ category: c.id }} />}
      >
        <Bar value={c.progress} />
        <div className="tools">
          <Add k="logs" init={{ category: c.id }} />
          {isDSA && (
            <>
              <Add k="problems" init={{ status: "Solved" }} />
              <button onClick={() => R(!revision)}>
                {revision ? "All topics" : "Revision queue · " + probs.length}
              </button>
            </>
          )}
          {apt && <Add k="practice" />}
          {["Projects", "Interview"].includes(c.name) && (
            <button
              className="link"
              onClick={() =>
                go(c.name === "Projects" ? "/projects" : "/interviews")
              }
            >
              Open workspace →
            </button>
          )}
        </div>
        {isDSA && (
          <p>
            {s.solved.length} solved ·{" "}
            {["Easy", "Medium", "Hard"]
              .map(
                (l) =>
                  s.solved.filter((x) => x.difficulty === l).length + " " + l,
              )
              .join(" · ")}{" "}
            ·{" "}
            {Math.round(sum(d.problems, "minutes") / (d.problems.length || 1))}{" "}
            min average · {s.streak} day activity streak
          </p>
        )}
        {apt && (
          <p>
            {accuracy(d.practice)}% accuracy ·{" "}
            {sum(d.practice, "attempted") - sum(d.practice, "correct")}{" "}
            incorrect
          </p>
        )}
        {isDSA && revision ? (
          <Rows
            k="problems"
            items={probs}
            extra={(x) => (
              <button
                className="link"
                onClick={() =>
                  send(
                    "problems/" + x.id,
                    { lastRevised: today, revision: shift(7) },
                    "PATCH",
                  )
                }
              >
                Revised · repeat in 7d
              </button>
            )}
          />
        ) : (
          items.map((t, i) => {
            const k = isDSA ? "problems" : apt ? "practice" : "tasks",
              rows = d[k].filter((x) => x.topic === t.id),
              solved = rows.filter((x) => x.completed).length;
            const v = apt
              ? accuracy(rows)
              : t.done
                ? 100
                : isDSA
                  ? Math.min(100, pct(solved, t.target || 1))
                  : apt
                    ? accuracy(rows)
                    : rate(rows);
            return (
              <React.Fragment key={t.id}>
                {apt && [0, 9, 15].includes(i) && (
                  <h3>
                    {i === 0
                      ? "Quantitative aptitude"
                      : i === 9
                        ? "Logical reasoning"
                        : "Verbal ability"}
                  </h3>
                )}
                <details>
                  <summary>
                    {t.name}{" "}
                    <span>
                      {isDSA
                        ? solved + "/" + (t.target || 1) + " solved · "
                        : ""}
                      {apt ? accuracy(rows) + "% accuracy · " : ""}
                      {t.done ? "Complete" : apt ? "In progress" : v + "%"}{" "}
                      {t.revision ? " · Review " + fmt(t.revision) : ""}
                    </span>
                  </summary>
                  <Bar value={v} />
                  <p>
                    {t.notes}{" "}
                    {isDSA && rows.length
                      ? "Last practice · " +
                        fmt(
                          rows
                            .map((x) => x.date)
                            .sort()
                            .at(-1),
                        )
                      : ""}
                  </p>
                  <div className="tools">
                    <button
                      className="outline"
                      onClick={() =>
                        send("topics/" + t.id, { done: !t.done }, "PATCH")
                      }
                    >
                      {t.done ? "Reopen" : "Complete topic"}
                    </button>
                    <button onClick={() => open("topics", t)}>
                      Edit topic
                    </button>
                    <Add
                      k={k}
                      init={{
                        topic: t.id,
                        category: c.id,
                        ...(isDSA ? { status: "Solved" } : {}),
                      }}
                    />
                  </div>
                  <Rows
                    k={k}
                    items={rows}
                    check={k === "tasks"}
                    sub={
                      apt
                        ? (x) =>
                            x.correct +
                            "/" +
                            x.attempted +
                            " correct · " +
                            fmt(x.date)
                        : null
                    }
                  />
                </details>
              </React.Fragment>
            );
          })
        )}
      </Panel>
      <Panel name="Study log">
        <Rows
          k="logs"
          items={d.logs.filter((x) => x.category === c.id).reverse()}
          sub={(x) => fmt(x.date) + " · " + x.minutes + " min"}
        />
      </Panel>
    </>
  );
}
export function Projects() {
  const { d, open, send } = useApp();
  return (
    <>
      <Add k="projects" />
      {!d.projects.length && (
        <Empty>
          Add a project to create its milestones and portfolio checklist.
        </Empty>
      )}
      {d.projects.map((p) => {
        const m = d.milestones.filter((x) => x.project === p.id);
        return (
          <Panel
            key={p.id}
            name={p.name + " · " + rate(m) + "%"}
            action={
              <button className="link" onClick={() => open("projects", p)}>
                Edit project
              </button>
            }
          >
            <p>
              {p.stack} · {p.status} · Due {fmt(p.deadline)}
            </p>
            <Bar value={rate(m)} />
            <Add k="milestones" init={{ project: p.id }} />
            <div className="grid3">
              {["To do", "In progress", "Done"].map((status) => (
                <div className="well" key={status}>
                  <h3>{status}</h3>
                  {m
                    .filter((x) => x.status === status)
                    .map((x) => (
                      <div key={x.id}>
                        <Rows
                          k="milestones"
                          items={[x]}
                          check="status"
                          sub={(x) =>
                            x.completed
                              ? "Finished " + fmt(x.completed)
                              : fmt(x.deadline)
                          }
                        />
                        <select
                          aria-label={"Move " + x.name}
                          value={status}
                          onChange={(e) =>
                            send(
                              "milestones/" + x.id,
                              { status: e.target.value },
                              "PATCH",
                            )
                          }
                        >
                          {["To do", "In progress", "Done"].map((t) => (
                            <option key={t}>{t}</option>
                          ))}
                        </select>
                        <details>
                          <summary>
                            {x.name === "Documentation"
                              ? "Portfolio readiness"
                              : "Tasks"}
                          </summary>
                          <Rows
                            k="tasks"
                            check
                            items={d.tasks.filter((y) => y.milestone === x.id)}
                          />
                          <Add k="tasks" init={{ milestone: x.id }} />
                        </details>
                      </div>
                    ))}
                </div>
              ))}
            </div>
          </Panel>
        );
      })}
    </>
  );
}
export function Roadmap() {
  const { d, p, open, send } = useApp(),
    [role, set] = useState(p.roles[0]);
  const rows = d.roadmaps
    .filter((x) => x.role === role)
    .sort((a, b) => a.position - b.position);
  return (
    <>
      <Tabs choices={p.roles} value={role} set={set} />
      <Panel
        name={"Your path · " + rate(rows) + "%"}
        action={<Add k="roadmaps" init={{ role, position: rows.length + 1 }} />}
      >
        <Bar value={rate(rows)} />
        {rows.map((x, i) => (
          <div className="step" key={x.id}>
            <div className="between">
              <h3>
                {i + 1}. {x.name} {x.completed ? "✓" : ""}
              </h3>
              <button onClick={() => open("roadmaps", x)}>
                Edit order & details
              </button>
            </div>
            <p>
              {fmt(x.deadline)}{" "}
              {x.resource && (
                <a href={x.resource} target="_blank" rel="noreferrer">
                  Resource ↗
                </a>
              )}
            </p>
            <button
              className="outline"
              onClick={() =>
                send("roadmaps/" + x.id, { done: !x.done }, "PATCH")
              }
            >
              {x.done ? "Reopen" : "Complete stage"}
            </button>
            <details>
              <summary>Stage tasks</summary>
              <Rows
                k="tasks"
                items={d.tasks.filter((t) => t.roadmap === x.id)}
                check
              />
              <Add k="tasks" init={{ roadmap: x.id }} />
            </details>
          </div>
        ))}
      </Panel>
    </>
  );
}
export function Interviews() {
  const { d, go } = useApp();
  return (
    <div className="grid2">
      <Panel
        name="Rounds & journals"
        action={
          d.applications.length ? (
            <Add k="interviews" />
          ) : (
            <Add k="applications" />
          )
        }
      >
        <p>
          Link a round to an application. Open it to prepare, update the outcome
          or record feedback.
        </p>
        <Rows
          k="interviews"
          items={d.interviews}
          sub={(x) =>
            d.applications.find((a) => a.id === x.application)?.name +
            " · " +
            fmt(x.deadline) +
            " " +
            x.time +
            " · " +
            x.outcome
          }
        />
      </Panel>
      <Panel name="Question bank" action={<Add k="questions" />}>
        <Rows k="questions" items={d.questions} check sub={(x) => x.kind} />
      </Panel>
    </div>
  );
}
