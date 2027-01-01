import React, { useState } from "react";
import { useApp, label, Panel, Logo, Rows, Add } from "./ui";
import { Download, ArrowRight } from "lucide-react";
export function download(filename, data, type = "application/json") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data], { type }));
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export function Auth({ mode }) {
  const { send, setModal, busy } = useApp();
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        let r = await send(mode, Object.fromEntries(new FormData(e.target)));
        if (r) setModal(r.key ? { k: "key", x: r.key } : null);
      }}
    >
      {mode === "signup" && (
        <label>
          Name
          <input name="name" required />
        </label>
      )}
      <label>
        Email
        <input name="email" type="email" required />
      </label>
      {mode === "reset" && (
        <label>
          Recovery key
          <input name="key" required />
        </label>
      )}
      <label>
        {mode === "reset" ? "New password" : "Password"}
        <input type="password" name="password" required minLength={8} />
      </label>
      <button className="primary w-full mt-4" disabled={busy}>
        {
          {
            signup: "Create account",
            login: "Log in",
            reset: "Reset password",
          }[mode]
        }
        <ArrowRight size={16} />
      </button>
      <div className="between mt-3">
        <button
          className="link"
          type="button"
          onClick={() => setModal({ k: mode === "login" ? "signup" : "login" })}
        >
          {mode === "login" ? "Create account" : "Log in"}
        </button>
        {mode === "login" && (
          <button type="button" onClick={() => setModal({ k: "reset" })}>
            Forgot password?
          </button>
        )}
      </div>
    </form>
  );
}
export function Preferences({ onboard = false }) {
  const { p, send, roles, d } = useApp(),
    [step, set] = useState(0),
    [v, change] = useState(p);
  const groups = [
    ["About you", "name", "college", "degree", "year", "graduation", "picture"],
    ["Choose your career goals", "roles"],
    ["Your experience", "experience", "language", "skills"],
    [
      "Set your goals",
      "hours",
      "weekly",
      "applications",
      "target",
      "preferred",
    ],
    ["Your personalized roadmap"],
  ];
  function field(n) {
    const num = ["weekly", "applications", "hours"].includes(n);
    function update(value) {
      change({ ...v, [n]: value });
    }
    if (n === "roles")
      return (
        <div className="flex flex-wrap gap-2 wide" key={n}>
          {Object.keys(roles).map((r) => (
            <button
              type="button"
              className={v.roles.includes(r) ? "selected" : "outline"}
              key={r}
              onClick={() =>
                update(
                  v.roles.includes(r)
                    ? v.roles.filter((x) => x !== r)
                    : [...v.roles, r],
                )
              }
            >
              {r}
            </button>
          ))}
        </div>
      );
    return (
      <label key={n}>
        {n === "target"
          ? "Target internship date"
          : n === "applications"
            ? "Weekly application target"
            : label(n)}
        <input
          required={n === "name" || num}
          type={
            num
              ? "number"
              : n === "target"
                ? "date"
                : n === "picture"
                  ? "url"
                  : "text"
          }
          min="0"
          list={n === "experience" ? "levels" : undefined}
          value={v[n] ?? ""}
          onChange={(e) => update(num ? +e.target.value : e.target.value)}
        />
      </label>
    );
  }
  let form = (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (onboard && step < 4) set(step + 1);
        else await send("profile", { ...v, ready: true }, "PATCH");
      }}
    >
      <datalist id="levels">
        {["Beginner", "Intermediate", "Advanced"].map((s) => (
          <option key={s}>{s}</option>
        ))}
      </datalist>
      {groups.map(
        ([name, ...fields], i) =>
          (onboard ? i === step : i < 4) && (
            <div key={name}>
              <h3>{name}</h3>
              <div className="fields">{fields.map(field)}</div>
              {i === 4 &&
                v.roles.map((r) => (
                  <p key={r}>{roles[r].split("|").join(" → ")}</p>
                ))}
            </div>
          ),
      )}
      <div className="between mt-5">
        {onboard && (
          <button
            type="button"
            onClick={() =>
              step ? set(step - 1) : send("profile", { ready: true }, "PATCH")
            }
          >
            {step ? "Back" : "Skip setup"}
          </button>
        )}
        <button disabled={!v.roles.length} className="primary">
          {onboard
            ? step === 4
              ? "Open dashboard"
              : "Continue"
            : "Save profile"}
        </button>
      </div>
    </form>
  );
  return onboard ? (
    <main className="narrow">
      <Logo />
      <Panel name={"Welcome · " + (step + 1) + " / 5"}>{form}</Panel>
    </main>
  ) : (
    <Panel name="Profile">
      {form}
      <p>
        {d.problems.filter((x) => x.completed).length} problems solved ·{" "}
        {d.badges.map((x) => x.name).join(" · ")}
      </p>
    </Panel>
  );
}
export function Settings() {
  const { p, d, send, go } = useApp();
  return (
    <div className="grid2">
      <Panel name="Preferences">
        <button className="link" onClick={() => go("/profile")}>
          Edit profile, language and goals →
        </button>
        {Object.entries({
          dark: "Dark theme",
          noGame: "Hide gamification",
          quiet: "Disable celebrations",
          silent: "Mute all notifications",
        }).map(([k, l]) => (
          <label className="between row" key={k}>
            {l}
            <input
              type="checkbox"
              checked={!!p[k]}
              onChange={() => send("profile", { [k]: !p[k] }, "PATCH")}
            />
          </label>
        ))}
        <details>
          <summary>Reminder categories</summary>
          {[
            "applications",
            "interviews",
            "followups",
            "Revision",
            "projects",
            "milestones",
            "tasks",
            "achievement",
            "goal",
            "Online assessment",
            "Study",
            "Personal",
            "topics",
            "roadmaps",
          ].map((k) => (
            <label className="row between" key={k}>
              {label(k)}
              <input
                type="checkbox"
                checked={!p.muted?.includes(k)}
                onChange={(e) =>
                  send(
                    "profile",
                    {
                      muted: e.target.checked
                        ? p.muted.filter((t) => t !== k)
                        : [...(p.muted || []), k],
                    },
                    "PATCH",
                  )
                }
              />
            </label>
          ))}
        </details>
        <h3>Preparation weights</h3>
        <p>Weights are normalized to 100%.</p>
        <Rows
          k="categories"
          items={d.categories}
          sub={(x) => "Weight · " + (x.weight || 0)}
        />
      </Panel>
      <Panel name="Account">
        <button
          className="outline"
          onClick={() =>
            download(
              "hirehustle.json",
              JSON.stringify({ profile: p, data: d }, null, 2),
            )
          }
        >
          <Download size={16} />
          Export all records
        </button>
        {!p.demo && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const f = e.target;
              if (
                await send(
                  "profile",
                  Object.fromEntries(new FormData(f)),
                  "PATCH",
                )
              )
                f.reset();
            }}
          >
            <h3>Change password</h3>
            <label>
              Current password
              <input type="password" required name="current" />
            </label>
            <label>
              New password
              <input type="password" required minLength={8} name="password" />
            </label>
            <button className="primary mt-3">Change password</button>
            <button
              type="button"
              className="danger mt-5"
              onClick={() => {
                if (
                  confirm(
                    "Permanently delete your account and all saved data? Enter your current password above before confirming.",
                  )
                )
                  send(
                    "profile",
                    { current: document.querySelector("[name=current]").value },
                    "DELETE",
                  );
              }}
            >
              Delete account
            </button>
          </form>
        )}
      </Panel>
    </div>
  );
}
