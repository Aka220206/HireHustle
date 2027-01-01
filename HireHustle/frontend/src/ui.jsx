import React, {
  useContext,
  createContext,
  useState,
  useRef,
  useEffect,
} from "react";
import { useForm } from "react-hook-form";
import {
  Plus,
  X,
  ChevronRight,
  Trash2,
  Check,
  Inbox,
  ExternalLink,
} from "lucide-react";
import { today, shift, pct } from "./stats";
export const Context = createContext(),
  useApp = () => useContext(Context);
export const label = (s) =>
  ({
    applications: "Applications",
    practice: "Aptitude session",
    followups: "Follow-ups",
    logs: "Study logs",
    xp: "XP",
    url: "URL",
    github: "GitHub",
    estimated: "Estimated minutes",
    actual: "Actual minutes",
    picture: "Profile picture URL",
    target: "Problem target",
    hours: "Study hours per day",
    weekly: "Weekly DSA target",
    preferred: "Preferred categories",
    position: "Stage order",
    repeat: "Repeat after completion",
    lastRevised: "Last revised",
    link: "Link",
    ready: "Ready",
  })[s] || s.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
export const title = (k) =>
  ({
    practice: "aptitude session",
    categories: "category",
    followups: "follow-up",
    logs: "study log",
    roadmaps: "roadmap stage",
    problems: "problem",
    reflections: "reflection",
  })[k] || k.slice(0, -1);
export const fmt = (d) =>
  d
    ? new Date(d + "T12:00").toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
      })
    : "—";
export function Logo() {
  return (
    <span className="logo">
      <svg width="35" height="35" viewBox="0 0 36 36" fill="none">
        <rect width="36" height="36" rx="11" fill="#7c3aed" />
        <path
          d="M9 26V16m8 10V10m8 16V15M9 22l16-10"
          stroke="white"
          strokeWidth="3.7"
          strokeLinecap="round"
        />
        <circle cx="26" cy="9" r="3" fill="#ffd35c" />
      </svg>
      Hire<span>Hustle</span>
    </span>
  );
}
export function Bar({ value, color }) {
  return (
    <div className="bar">
      <div style={{ width: value + "%", background: color }} />
    </div>
  );
}
export function Empty({ children }) {
  return (
    <div className="empty">
      <Inbox size={29} />
      {children || "Nothing here yet."}
    </div>
  );
}
export function Tabs({ choices, value, set }) {
  return (
    <div className="tabs">
      {choices.map((c) => (
        <button
          key={c}
          aria-pressed={value === c}
          className={c === value ? "selected" : ""}
          onClick={() => set(c)}
        >
          {c}
        </button>
      ))}
    </div>
  );
}
export function Add({ k, init, children }) {
  const { open } = useApp();
  return (
    <button className="primary" onClick={() => open(k, init)}>
      <Plus size={16} />
      {children || "Add " + title(k)}
    </button>
  );
}
export function Panel({ name, action, children, cls = "" }) {
  return (
    <section className={"panel " + cls}>
      <div className="between">
        <h2>{name}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
export function Modal({ name, children, close }) {
  const ref = useRef();
  useEffect(() => {
    ref.current.showModal();
    let r = ref.current;
    return () => r.close();
  }, []);
  return (
    <dialog ref={ref} onCancel={close}>
      <div className="between">
        <h2>{name}</h2>
        <button aria-label="Close" onClick={close}>
          <X size={19} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Badge({ children }) {
  let i = [
    "Wishlist",
    "Applied",
    "Awaiting Response",
    "Online Assessment",
    "Interview",
    "Offer Received",
    "Rejected",
    "Withdrawn",
    "High",
    "Done",
    "Solved",
  ].indexOf(children);
  return <span className={"tag t" + i}>{children}</span>;
}
export function Rows({ k, items, sub, check, extra }) {
  const { open, send, d } = useApp();
  return items.length ? (
    items.map((x) => (
      <div key={x.id} className="row">
        {check && (
          <button
            aria-label={"Toggle " + x.name}
            className={"box " + (x.completed ? "checked" : "")}
            onClick={() =>
              send(
                k + "/" + x.id,
                check === true
                  ? { done: !x.done }
                  : { status: x.completed ? "To do" : "Done" },
                "PATCH",
              )
            }
          >
            {x.completed && <Check size={14} />}
          </button>
        )}
        <button className="grow text-left" onClick={() => open(k, x)}>
          <span className={x.completed && check ? "line-through muted" : ""}>
            {x.name || d.topics.find((t) => t.id === x.topic)?.name || x.date}
          </span>
          <small>
            {sub
              ? sub(x)
              : [x.status, x.deadline || x.date, x.time]
                  .filter(Boolean)
                  .join(" · ")}
          </small>
        </button>
        {extra?.(x)}
        <ChevronRight size={15} className="muted" />
      </div>
    ))
  ) : (
    <Empty />
  );
}
export function Editor({ k, x, close }) {
  const { forms, required, stages, d, p, send, open, busy } = useApp();
  const { register, handleSubmit } = useForm({
    defaultValues: {
      date: k === "applications" && x.status === "Wishlist" ? "" : today,
      language: p.language,
      deadline: ["tasks", "events", "interviews", "followups"].includes(k)
        ? today
        : "",
      ...Object.fromEntries(Object.entries(x).filter(([_, v]) => v != null)),
    },
  });
  const [more, setMore] = useState(!!x.id);
  const fields = Object.entries(forms[k]),
    cut =
      {
        applications: 4,
        problems: 6,
        tasks: 6,
        interviews: 7,
        projects: 6,
        topics: 5,
      }[k] || 100;
  function field([n, t]) {
    let req = required[k].includes(n),
      props = register(n, { required: req }),
      choices = t === "stage" ? stages : t.includes("|") ? t.split("|") : null;
    let options = t.startsWith("@") ? d[t.slice(1)] : null;
    if (n === "role" && k === "roadmaps") choices = p.roles;
    if (n === "topic" && ["practice", "problems"].includes(k))
      options = options.filter(
        (r) =>
          r.category ===
          d.categories.find(
            (c) => c.name === (k === "practice" ? "Aptitude" : "DSA"),
          ).id,
      );
    let text =
      n === "name"
        ? {
            applications: "Company",
            interviews: "Round",
            questions: "Question",
            problems: "Problem name",
          }[k] || "Name"
        : n === "applications"
          ? "Weekly application target"
          : n === "date" && k === "applications"
            ? "Application date"
            : n === "deadline" && k === "interviews"
              ? "Interview date"
              : label(n);
    return (
      <label className={t === "textarea" || n === "name" ? "wide" : ""} key={n}>
        {text}
        {req ? " *" : ""}
        {options || choices ? (
          <select {...props} required={req}>
            {options && <option value="">Select {label(n)}</option>}
            {options
              ? options.map((r) => (
                  <option value={r.id} key={r.id}>
                    {r.name} {r.role}
                  </option>
                ))
              : choices.map((c) => <option key={c}>{c}</option>)}
          </select>
        ) : t === "textarea" ? (
          <textarea {...props} />
        ) : (
          <input
            required={req}
            {...props}
            min={t === "number" ? 0 : undefined}
            type={t === "check" ? "checkbox" : t}
          />
        )}
      </label>
    );
  }
  async function save(b) {
    let r = await send(
      k + (x.id ? "/" + x.id : ""),
      Object.fromEntries(
        fields.filter(([n]) => b[n] !== undefined).map(([n]) => [n, b[n]]),
      ),
      x.id ? "PATCH" : "POST",
    );
    if (r) close();
  }
  return (
    <>
      <form onSubmit={handleSubmit(save)}>
        <div className="fields">{fields.slice(0, cut).map(field)}</div>
        {fields.length > cut && (
          <>
            <button
              type="button"
              className="link"
              onClick={() => setMore(!more)}
            >
              {more ? "Fewer" : "More"} details {more ? "−" : "+"}
            </button>
            <div className="fields" hidden={!more}>
              {fields.slice(cut).map(field)}
            </div>
          </>
        )}
        <div className="between mt-4">
          {x.id ? (
            <button
              type="button"
              className="danger"
              onClick={async () => {
                if (
                  confirm("Delete this record and all its linked items?") &&
                  (await send(k + "/" + x.id, {}, "DELETE"))
                )
                  close();
              }}
            >
              <Trash2 size={16} /> Delete
            </button>
          ) : (
            <span />
          )}
          <button disabled={busy} className="primary">
            Save {title(k)}
          </button>
        </div>
      </form>
      {Object.values(x)
        .filter((v) => typeof v === "string" && /^https?:\/\//.test(v))
        .map((v, i) => (
          <a
            className="link block"
            key={i}
            href={v}
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={14} /> {v.slice(0, 46)}
          </a>
        ))}
      {x.id && k === "interviews" && (
        <>
          <h3>Preparation checklist</h3>
          <Add
            k="tasks"
            init={{
              interview: x.id,
              application: x.application,
              deadline: x.deadline,
            }}
          />
          <Rows
            k="tasks"
            check
            items={d.tasks.filter((t) => t.interview === x.id)}
          />
        </>
      )}
    </>
  );
}
