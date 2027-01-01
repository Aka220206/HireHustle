import React, { useState } from "react";
import {
  ArrowRight,
  Sparkles,
  Flame,
  BriefcaseBusiness,
  Clock3,
  ClipboardList,
  MessagesSquare,
  Trophy,
  CircleX,
  LayoutDashboard,
  BookOpen,
  CalendarDays,
  ListChecks,
  Plus,
  Bell,
  Search,
  Sun,
  ChartNoAxesCombined,
  Check,
  GraduationCap,
  Target,
  ChevronRight,
} from "lucide-react";
import { useApp, Logo, Bar, Panel, Add, Rows, Empty, fmt, Badge } from "./ui";
import { week, today, shift, pct } from "./stats";
import { Heat, Weekly, colors } from "./productivity";
const metrics = [
  ["Total applications", BriefcaseBusiness, ""],
  ["Awaiting response", Clock3, "Awaiting Response"],
  ["Assessments", ClipboardList, "Online Assessment"],
  ["Interviews", MessagesSquare, "Interview"],
  ["Offers", Trophy, "Offer Received"],
  ["Rejections", CircleX, "Rejected"],
];
export function Scenery() {
  return (
    <svg
      className="scenery"
      viewBox="0 0 440 180"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="294" cy="101" r="78" fill="#d6c3ff" />
      <circle cx="294" cy="101" r="60" fill="#e0d3ff" />
      <circle cx="294" cy="101" r="44" fill="#fff1ba" />
      <path
        fill="#fff"
        d="M117 57q0-11 13-10 12-27 31 0 16-3 18 10zm210 13q0-8 13-9 15-29 34 0 21-2 23 9zM190 88q0-6 8-7 9-16 19 0 11 0 13 7z"
      />
      <path fill="#bea5fb" d="M0 180L155 98l32 12 50-42 123 90 80-56v78" />
      <path
        fill="#9971ed"
        d="M24 180l99-49 37 11 65-36 41 29 46-46 128 76v15"
      />
      <path fill="#7442da" d="M100 180L270 64l48 51 28 7 47 58" />
      <path
        fill="#4f24ad"
        d="M270 64l48 51 28 7 47 58H230l57-39-25-14 17-25z"
      />
      <path fill="#fff" d="M219 99l51-35 30 32-25-11-12 10-7-10z" />
      <path
        d="M270 64V9"
        stroke="#47298e"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M272 11c20-9 24 13 50 4l-9 14 6 9c-20 11-29-12-47-2"
        fill="#ff963d"
      />
      <path
        d="M80 179c30-32 130-25 157-44s-44-10-13-32l31-18"
        stroke="#fff"
        strokeWidth="3"
        strokeDasharray="6 6"
      />
      <path fill="#925cf5" d="M440 124q-45-7-143 56h143" />
      <path fill="#6032c7" d="M440 143q-48-5-98 37h98" />
      {[
        [163, 165],
        [377, 156],
        [400, 159],
        [116, 175],
      ].map(([x, y]) => (
        <path
          key={x}
          transform={"translate(" + x + " " + y + ")"}
          fill="#452392"
          d="M0 0l10-24-5 2 7-18 7 18-5-2L24 0z"
        />
      ))}
    </svg>
  );
}
function Metrics({ values, click }) {
  return (
    <div className="metrics">
      {metrics.map(([n, Icon, status], i) => (
        <button key={n} onClick={() => click(status)}>
          <span style={{ color: colors[[0, 2, 1, 0, 3, 4][i]] }}>
            <Icon size={18} />
          </span>
          <b>{values[i]}</b>
          <small>{n}</small>
        </button>
      ))}
    </div>
  );
}
function Progress({ cats, score, click }) {
  return (
    <div className="progress">
      <div
        className="ring"
        style={{
          background: "conic-gradient(#7c3aed " + score + "%,var(--line) 0)",
        }}
      >
        <div>
          <b>{score}%</b>
          <small>Overall</small>
        </div>
      </div>
      <div className="grow">
        {cats.map((c, i) => (
          <button key={c.name} onClick={() => click(c.name)}>
            <div className="between">
              {c.name}
              <span>{c.progress}%</span>
            </div>
            <Bar value={c.progress} color={colors[i % 7]} />
          </button>
        ))}
      </div>
    </div>
  );
}
export function Home() {
  const { p, d, s, go, open } = useApp(),
    h = new Date().getHours(),
    tasks = d.tasks.filter((x) => x.deadline === today),
    up = s.events
      .filter((e) => e.day >= today && e.active && e.k !== "tasks")
      .slice(0, 5),
    due = d.problems.filter((x) => x.revision && x.revision <= today).length;
  const progress = s.period(week, today);
  return (
    <>
      <div className="hero">
        <div>
          <span>
            {new Date().toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </span>
          <h1>
            Good {h < 12 ? "morning" : h < 17 ? "afternoon" : "evening"},{" "}
            {p.name.split(" ")[0]}!
          </h1>
          <p>Small progress is still progress.</p>
          {!p.noGame && (
            <div className="flex gap-2">
              <Badge>
                <Flame size={15} color="#f97316" />
                {s.streak} day streak
              </Badge>
              <Badge>
                <Sparkles size={15} />
                {s.xp} XP
              </Badge>
            </div>
          )}
        </div>
        <Scenery />
      </div>
      <div className="between sectiontitle">
        <h2>Application overview</h2>
        <button className="link" onClick={() => go("/applications")}>
          View all <ArrowRight size={15} />
        </button>
      </div>
      <Metrics
        values={metrics.map(([, , status]) =>
          status
            ? s.apps.filter((a) => a.status === status).length
            : d.applications.filter((a) => !a.archived).length,
        )}
        click={(status) =>
          go("/applications?status=" + encodeURIComponent(status))
        }
      />
      <div className="grid2">
        <Panel name="Today’s hustle" action={<Add k="tasks">Task</Add>}>
          <p>
            {tasks.filter((t) => t.done).length} of {tasks.length} completed
          </p>
          <Rows
            k="tasks"
            check
            items={tasks}
            sub={(x) => (x.estimated ? x.estimated + " min" : "")}
            extra={(x) => (
              <Badge>
                {d.categories.find((c) => c.id === x.category)?.name ||
                  x.priority}
              </Badge>
            )}
          />
        </Panel>
        <Panel
          name="My preparation"
          action={
            <button className="link" onClick={() => go("/preparation")}>
              View all →
            </button>
          }
        >
          <Progress
            cats={s.categories}
            score={s.score}
            click={(n) => go("/preparation?category=" + encodeURIComponent(n))}
          />
          <button
            className="well w-full"
            onClick={() => go(due ? "/preparation" : "/applications")}
          >
            <Sparkles size={17} />
            {due
              ? due + " problems due for revision"
              : progress.applications +
                " of " +
                p.applications +
                " applications this week"}
          </button>
        </Panel>
        <Panel name="Coming up" action={<Add k="events" />}>
          {up.length ? (
            up.map((e) => (
              <button
                className="row w-full"
                key={e.id}
                onClick={() => open(e.k, e.x)}
              >
                <Badge>{fmt(e.day)}</Badge>
                {e.title}
                <small>{e.time || e.x.time}</small>
              </button>
            ))
          ) : (
            <Empty>No upcoming events</Empty>
          )}
        </Panel>
        <Weekly />
      </div>
      <Heat />
    </>
  );
}
function Preview({ demo }) {
  const [tab, T] = useState(0),
    [done, D] = useState([0]);
  return (
    <div className="preview" id="preview">
      <div className="mockside">
        <Logo />
        <small>WORKSPACE</small>
        {[
          LayoutDashboard,
          BriefcaseBusiness,
          BookOpen,
          ListChecks,
          CalendarDays,
          ChartNoAxesCombined,
        ].map((Icon, i) => (
          <button
            key={i}
            className={tab === i ? "selected" : ""}
            onClick={() => (i < 3 ? T(i) : demo())}
          >
            <Icon size={17} />
            {
              [
                "Overview",
                "Applications",
                "My Preparation",
                "Daily Planner",
                "Calendar",
                "Analytics",
              ][i]
            }
          </button>
        ))}
      </div>
      <div className="grow min-w-0">
        <div className="mocknav between">
          <b>{["Hustle HQ", "Applications", "My preparation"][tab]}</b>
          <span className="sample">Demo data</span>
          <button className="primary" onClick={demo}>
            <Plus size={14} />
            Quick add
          </button>
          <Bell size={18} />
          <span className="avatar">AM</span>
        </div>
        <div className="mockbody">
          {tab === 0 && (
            <div className="hero">
              <div>
                <span>Wednesday, 30 December</span>
                <h2>Good morning, Anshika!</h2>
                <p>Small progress is still progress.</p>
                <Badge>
                  <Flame size={14} color="#ef8221" />7 day streak
                </Badge>
              </div>
              <Scenery />
            </div>
          )}
          {tab !== 2 && (
            <Metrics values={[24, 8, 4, 3, 1, 2]} click={() => T(1)} />
          )}
          {tab === 1 ? (
            [
              "Stripe · Technical interview",
              "Google · HR interview",
              "Microsoft · Coding interview",
            ].map((n) => (
              <button key={n} className="row w-full" onClick={demo}>
                {n}
                <ChevronRight size={15} />
              </button>
            ))
          ) : (
            <div className="grid2">
              <Panel name="Today’s hustle">
                <p>{done.length} of 3 complete</p>
                {[
                  "Practice sliding window problems",
                  "Revise DBMS normalization",
                  "Prepare my project pitch",
                ].map((n, i) => (
                  <button
                    key={i}
                    className="row"
                    onClick={() =>
                      D(
                        done.includes(i)
                          ? done.filter((j) => j !== i)
                          : [...done, i],
                      )
                    }
                  >
                    <span
                      className={"box " + (done.includes(i) ? "checked" : "")}
                    >
                      {done.includes(i) && <Check size={14} />}
                    </span>
                    {n}
                  </button>
                ))}
              </Panel>
              <Panel name="My preparation">
                <Progress
                  cats={[
                    "DSA",
                    "Core CS",
                    "Projects",
                    "Aptitude",
                    "Interview",
                  ].map((name, i) => ({
                    name,
                    progress: [70, 60, 80, 50, 60][i],
                  }))}
                  score={66}
                  click={demo}
                />
              </Panel>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
export function Landing() {
  const { open, send, busy } = useApp(),
    start = () => open("signup"),
    demo = () => !busy && send("demo");
  return (
    <div className="landing">
      <nav>
        <Logo />
        <div className="navlinks">
          <a href="#features">Features</a>
          <a href="#how">How it works</a>
          <a href="#preview">Preview</a>
        </div>
        <div className="flex gap-2">
          <button onClick={() => open("login")}>Log in</button>
          <button className="primary" onClick={start}>
            Get started <ArrowRight size={16} />
          </button>
        </div>
      </nav>
      <div className="intro">
        <div className="pill">
          <Sparkles size={15} /> Built for students
        </div>
        <h1>
          Your internship journey,
          <br />
          <span>
            minus the chaos.
            <svg viewBox="0 0 360 21">
              <path d="M3 17Q147 -4 355 11Q169 6 46 21Z" fill="#a78bfa" />
            </svg>
          </span>
          <svg className="plane" viewBox="0 0 180 145" fill="none">
            <path
              d="M1 131C104 163 118 46 66 73C28 102 99 134 135 42"
              stroke="#9560f4"
              strokeWidth="3"
              strokeDasharray="7 7"
            />
            <path
              d="M77 23L166 5 142 84 121 52 100 66 105 41Z"
              fill="#ceb8ff"
              stroke="#7436e8"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path d="M105 41L166 5 121 52 100 66Z" fill="#8851ee" />
            <path d="M121 52L166 5 142 84Z" fill="#a37af4" />
          </svg>
          <svg className="stars" viewBox="0 0 96 100">
            <path
              d="M40 2Q43 39 78 43Q44 46 40 84Q36 46 3 43Q37 39 40 2"
              fill="#ffbd30"
            />
            <path
              d="M80 60Q82 77 96 79Q82 81 80 98Q78 81 64 79Q78 77 80 60"
              fill="#9a69ff"
            />
          </svg>
        </h1>
        <p>
          Track applications, build skills, crush preparation goals and take
          control of your career—all in one place.
        </p>
        <div className="actions">
          <button className="primary" onClick={start}>
            Start Your Hustle <ArrowRight size={18} />
          </button>
          <button className="outline" disabled={busy} onClick={demo}>
            <LayoutDashboard size={17} />
            Explore Demo
          </button>
        </div>
      </div>
      <Preview demo={demo} />
      <div id="features">
        <h2>A home for every step</h2>
        <div className="grid3">
          {[
            [
              BriefcaseBusiness,
              "Track applications",
              "Move opportunities from wishlist to offer and schedule follow-ups.",
            ],
            [
              GraduationCap,
              "Practice with purpose",
              "Build a role-specific roadmap and schedule revisions.",
            ],
            [
              Trophy,
              "Celebrate progress",
              "Earn XP, unlock badges and see your weekly streak.",
            ],
          ].map(([Icon, n, t]) => (
            <Panel key={n} name={n} action={<Icon color="#7c3aed" />}>
              <p>{t}</p>
            </Panel>
          ))}
        </div>
      </div>
      <div id="how">
        <h2>How it works</h2>
        <p>
          Choose a career goal, plan today’s tasks, then review your progress
          each week.
        </p>
        <button className="primary" onClick={start}>
          Start Your Hustle <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
