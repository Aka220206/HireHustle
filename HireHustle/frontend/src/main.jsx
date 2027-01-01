import React, { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  useLocation,
  useNavigate,
  NavLink,
} from "react-router-dom";
import { motion, MotionConfig } from "framer-motion";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  BookOpen,
  ListChecks,
  CalendarDays,
  Map,
  FolderKanban,
  MessagesSquare,
  ChartNoAxesCombined,
  Trophy,
  UserRound,
  Settings as Gear,
  LogOut,
  Menu,
  Plus,
  Moon,
  Sun,
  Search,
  Bell,
  X,
  PanelLeft,
} from "lucide-react";
import "@fontsource-variable/inter";
import "@fontsource-variable/plus-jakarta-sans";
import "./style.css";
import {
  Context,
  useApp,
  Modal,
  Editor,
  Logo,
  Empty,
  title,
  label,
  fmt,
} from "./ui";
import { stats, today, shift } from "./stats";
import { Auth, Preferences, Settings } from "./account";
import { Home, Landing } from "./home";
import { Applications } from "./applications";
import { Prep, Projects, Roadmap, Interviews } from "./prep";
const Calendar = React.lazy(() => import("./Calendar")),
  Analytics = React.lazy(() => import("./Analytics"));
import { Planner, Achievements } from "./productivity";
const pages = [
  ["", "Overview", LayoutDashboard, Home],
  ["applications", "Applications", BriefcaseBusiness, Applications],
  ["preparation", "My Preparation", BookOpen, Prep],
  ["planner", "Daily Planner", ListChecks, Planner],
  ["calendar", "Calendar", CalendarDays, Calendar],
  ["roadmap", "Career Roadmap", Map, Roadmap],
  ["projects", "Projects", FolderKanban, Projects],
  ["interviews", "Interview Hub", MessagesSquare, Interviews],
  ["analytics", "Analytics", ChartNoAxesCombined, Analytics],
  ["achievements", "Achievements", Trophy, Achievements],
  ["profile", "Profile", UserRound, Preferences],
  ["settings", "Settings", Gear, Settings],
];
function Popup({ k, x, close }) {
  const { p, d, open, go, alerts, send, err } = useApp(),
    [q, Q] = useState("");
  const names = {
    key: "Save your recovery key",
    login: "Welcome back",
    signup: "Start your hustle",
    reset: "Reset password",
    search: "Search HireHustle",
    quick: "Quick add",
    alerts: "Notifications",
  };
  const items = d
    ? Object.entries(d)
        .filter(
          ([n]) => !["history", "badges", "xp", "notifications"].includes(n),
        )
        .flatMap(([n, rows]) =>
          rows
            .filter((r) =>
              Object.values(r)
                .join(" ")
                .toLowerCase()
                .includes(q.toLowerCase()),
            )
            .map((r) => ({ n, r })),
        )
    : [];
  return (
    <Modal
      close={close}
      name={names[k] || (x?.id ? "Edit " : "Add ") + title(k)}
    >
      {err && (
        <p role="alert" className="danger">
          {err}
        </p>
      )}
      {k === "key" ? (
        <>
          <p>
            Keep this key somewhere private. You’ll need it to reset your
            password. It’s shown once.
          </p>
          <code>{x}</code>
          <button className="primary mt-5" onClick={close}>
            I’ve saved it
          </button>
        </>
      ) : ["signup", "login", "reset"].includes(k) ? (
        <Auth mode={k} />
      ) : k === "search" ? (
        <>
          <input
            autoFocus
            placeholder="Search records…"
            value={q}
            onChange={(e) => Q(e.target.value)}
          />
          {items.length ? (
            items.slice(0, 60).map(({ n, r }) => (
              <button
                className="row between w-full"
                key={n + r.id}
                onClick={() => open(n, r)}
              >
                {r.name || r.date}
                <small>{label(n)}</small>
              </button>
            ))
          ) : (
            <Empty />
          )}
        </>
      ) : k === "quick" ? (
        [
          "applications",
          "tasks",
          "logs",
          "problems",
          "projects",
          "events",
          ...(d.applications.length ? ["interviews"] : []),
        ].map((n) => (
          <button
            className="row w-full"
            key={n}
            onClick={() =>
              open(n, n === "applications" ? { status: "Applied" } : {})
            }
          >
            <Plus size={16} />
            Add {title(n)}
          </button>
        ))
      ) : k === "alerts" ? (
        alerts.length ? (
          alerts.map((a) => (
            <div className="well" key={a.id}>
              <b>{a.title}</b>
              <p>
                {fmt(a.day)} · {a.notice?.status || label(a.kind)}
              </p>
              <div className="flex flex-wrap">
                {["Read", "Snoozed", "Dismissed"].map((status) => (
                  <button
                    key={status}
                    onClick={() =>
                      send(
                        "notifications" + (a.notice ? "/" + a.notice.id : ""),
                        { name: a.id, status, until: shift(1) },
                        a.notice ? "PATCH" : "POST",
                      )
                    }
                  >
                    {status === "Snoozed"
                      ? "Snooze 1d"
                      : status === "Read"
                        ? "Mark read"
                        : "Dismiss"}
                  </button>
                ))}
              </div>
            </div>
          ))
        ) : (
          <Empty>All caught up</Empty>
        )
      ) : (
        <Editor k={k} x={x} close={close} />
      )}
    </Modal>
  );
}
function Shell() {
  const { p, open, path, send, go, alerts } = useApp(),
    [collapse, C] = useState(false),
    [drawer, D] = useState(false);
  const [slug, name, Icon, Page] =
    pages.find(([n]) => n === path.split("/")[1]) || pages[0];
  return (
    <div
      className={
        "shell " + (collapse ? "collapsed " : "") + (drawer ? "drawer" : "")
      }
    >
      {drawer && (
        <button
          className="scrim"
          aria-label="Close navigation"
          onClick={() => D(false)}
        />
      )}
      <aside>
        <Logo />
        {pages.map(([n, t, I], i) => (
          <React.Fragment key={n}>
            {[0, 5, 10].includes(i) && (
              <small>
                {i === 0 ? "MAIN" : i === 5 ? "GROWTH" : "PERSONAL"}
              </small>
            )}
            <NavLink title={t} onClick={() => D(false)} to={"/" + n}>
              <I size={18} />
              <span>{t}</span>
            </NavLink>
          </React.Fragment>
        ))}
        <button
          title="Log out"
          onClick={() => {
            if (!p.demo || confirm("Leave demo and discard sample changes?"))
              send("logout");
          }}
        >
          <LogOut size={18} />
          <span>{p.demo ? "Exit demo" : "Log out"}</span>
        </button>
      </aside>
      <div className="workspace">
        <header>
          <button
            className="desktop"
            aria-label="Collapse sidebar"
            onClick={() => C(!collapse)}
          >
            <PanelLeft size={19} />
          </button>
          <button
            className="mobile"
            aria-label="Open navigation"
            onClick={() => D(true)}
          >
            <Menu size={20} />
          </button>
          <h2>{slug ? name : "Hustle HQ"}</h2>
          <button
            className="search"
            onClick={() => open("search")}
            aria-label="Search"
          >
            <Search size={17} />
            <span>Search anything</span>
          </button>
          <button
            className="primary"
            aria-label="Quick add"
            onClick={() => open("quick")}
          >
            <Plus size={17} />
            <span>Quick add</span>
          </button>
          <button
            aria-label="Theme"
            onClick={() => send("profile", { dark: !p.dark }, "PATCH")}
          >
            {p.dark ? <Sun size={19} /> : <Moon size={19} />}
          </button>
          <button
            className="relative"
            aria-label="Notifications"
            onClick={() => open("alerts")}
          >
            <Bell size={19} />
            {alerts.some((a) => a.notice?.status !== "Read") && <i />}
          </button>
          <button
            className="avatar"
            title="Profile"
            onClick={() => go("/profile")}
          >
            {p.picture ? (
              <img src={p.picture} />
            ) : (
              p.name
                .split(" ")
                .map((s) => s[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()
            )}
          </button>
        </header>
        <motion.main
          initial={{ opacity: 0.4, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          key={slug}
        >
          {p.demo && (
            <div className="demoline">
              Demo workspace · Sample data
              <button
                onClick={() =>
                  confirm("Discard demo changes and exit?") && send("logout")
                }
              >
                Exit demo
              </button>
            </div>
          )}
          <React.Suspense fallback={<div className="loading">Loading…</div>}>
            <Page />
          </React.Suspense>
        </motion.main>
      </div>
    </div>
  );
}
function App() {
  const [state, S] = useState(null),
    [modal, setModal] = useState(null),
    [busy, B] = useState(false),
    [err, E] = useState(""),
    [toast, T] = useState(""),
    timer = useRef(),
    go = useNavigate(),
    { pathname: path } = useLocation();
  const p = state?.profile,
    d = state?.data,
    s = d && stats(d, p);
  function open(k, x = {}) {
    E("");
    setModal({ k, x });
  }
  function close() {
    setModal(null);
    E("");
  }
  async function send(url, b = {}, method = "POST") {
    if (busy) return;
    B(true);
    E("");
    try {
      let res = await fetch("/api/" + url, {
        method,
        headers: {
          "Content-Type": "application/json",
          "X-CSRF": state?.csrf || "",
          "X-Day": today,
        },
        body: method === "GET" ? undefined : JSON.stringify(b),
      });
      let r = await res.json();
      if (!res.ok) throw Error(r.error || "Request failed");
      S(r);
      if (
        ["demo", "signup", "login", "reset", "logout"].includes(url) ||
        !r.profile
      ) {
        close();
        go("/");
      }
      if (method !== "GET" && p && r.profile) {
        let badge =
          r.data.badges.length > d.badges.length && !p.noGame && !p.quiet;
        T(
          badge
            ? "★ Unlocked " + r.data.badges.at(-1).name
            : method === "DELETE"
              ? "Deleted"
              : "Saved",
        );
        clearTimeout(timer.current);
        timer.current = setTimeout(() => T(""), 2400);
      }
      return r;
    } catch (e) {
      E(e.message || "Connection failed. Please retry.");
    } finally {
      B(false);
    }
  }
  useEffect(() => {
    send("state", {}, "GET");
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", !!p?.dark);
  }, [p?.dark]);
  if (!state)
    return err ? (
      <center>
        {err}
        <button onClick={() => location.reload()}>Retry</button>
      </center>
    ) : (
      <div className="loading">Loading HireHustle…</div>
    );
  const alerts =
    !p || p.silent
      ? []
      : [
          ...s.events.filter(
            (e) => e.active && e.day <= shift(7) && e.day >= shift(-7),
          ),
          ...(!p.noGame
            ? d.badges.map((x) => ({
                id: "badge" + x.id,
                title: "Unlocked " + x.name,
                kind: "achievement",
                day: x.date,
              }))
            : []),
          {
            id: "goal" + today,
            title:
              "Study goal · " +
              s.period(today, today).hours +
              " / " +
              p.hours +
              " hours",
            kind: "goal",
            day: today,
          },
        ]
          .map((a) => ({
            ...a,
            notice: d.notifications.find((n) => n.name === a.id),
          }))
          .filter(
            (a) =>
              !(p.muted || []).includes(a.kind) &&
              a.notice?.status !== "Dismissed" &&
              !(a.notice?.status === "Snoozed" && a.notice.until > today),
          );
  return (
    <Context.Provider
      value={{
        ...state,
        p,
        d,
        s,
        go,
        path,
        alerts,
        busy,
        send,
        open,
        setModal,
        err,
        stages: [...state.stages, ...(p?.custom || [])],
      }}
    >
      {!p ? <Landing /> : p.ready ? <Shell /> : <Preferences onboard />}
      {modal && <Popup key={modal.k + modal.x?.id} {...modal} close={close} />}
      {!modal && (toast || err) && (
        <button
          role="status"
          className={"toast " + (err ? "error" : "")}
          onClick={() => {
            E("");
            T("");
          }}
        >
          {err || toast}
        </button>
      )}
    </Context.Provider>
  );
}
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </BrowserRouter>,
);
