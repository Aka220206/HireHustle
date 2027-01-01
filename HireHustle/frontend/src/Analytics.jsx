import React, { useState, useEffect } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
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
import { Heat, Weekly } from "./productivity";
export default function Analytics() {
  const { d, s } = useApp(),
    [metric, M] = useState("hours");
  const data = Array.from({ length: 8 }, (_, i) => {
    let start = shift(7 * (i - 7), week);
    return { name: fmt(start), ...s.period(start, shift(6, start)) };
  });
  const past = (a, stages) =>
    d.history.find((h) => h.application === a.id && stages.includes(h.name));
  const count = (stages) => s.apps.filter((a) => past(a, stages)).length;
  const delays = s.apps
    .map(
      (a) =>
        (Date.parse(
          past(a, [
            "Rejected",
            "Interview",
            "Offer Received",
            "Online Assessment",
          ])?.date,
        ) -
          Date.parse(a.date)) /
        86400000,
    )
    .filter((v) => v >= 0);
  return (
    <>
      <div className="grid2">
        <Panel name="Eight-week trend">
          <Tabs
            choices={["hours", "applications", "problems", "topics"]}
            value={metric}
            set={M}
          />
          <div style={{ height: 250, marginTop: 20 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid vertical={false} strokeDasharray="3 5" />
                <XAxis dataKey="name" fontSize={11} />
                <YAxis width={35} />
                <Tooltip contentStyle={{ color: "#111" }} />
                <Bar dataKey={metric} fill="#7c3aed" radius={[7, 7, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel name={s.apps.length + " applications"}>
          {["status", "role", "source"].map((k) => (
            <details key={k} open={k === "status"}>
              <summary>By {k}</summary>
              {Object.entries(
                s.apps.reduce((a, x) => {
                  let key = x[k] || "Other";
                  a[key] = (a[key] || 0) + 1;
                  return a;
                }, Object.create(null)),
              ).map(([n, v]) => (
                <div className="row between" key={n}>
                  {n}
                  <b>{v}</b>
                </div>
              ))}
            </details>
          ))}
          <p>
            Interview {pct(count(["Interview"]), s.apps.length)}% · Offer{" "}
            {pct(count(["Offer Received"]), s.apps.length)}% · Response{" "}
            {pct(delays.length, s.apps.length)}%
          </p>
          <p>
            Average first response ·{" "}
            {delays.length
              ? (delays.reduce((a, b) => a + b, 0) / delays.length).toFixed(1) +
                " days"
              : "—"}
          </p>
        </Panel>
        <Weekly />
        <Panel name={"Preparation · " + s.score + "%"}>
          <p>
            Personal progress only. This score does not predict hiring outcomes.
          </p>
          {s.categories.map((c) => (
            <div key={c.id}>
              <div className="between">
                {c.name}
                <b>{c.progress}%</b>
              </div>
              <Meter value={c.progress} />
            </div>
          ))}
          <p>
            Aptitude accuracy · {accuracy(d.practice)}% · {s.solved.length}{" "}
            problems solved
          </p>
        </Panel>
      </div>
      <Heat />
    </>
  );
}
