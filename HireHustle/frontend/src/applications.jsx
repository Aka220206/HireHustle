import React, { useState } from "react";
import {
  DndContext,
  useDraggable,
  useDroppable,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { Download, GripVertical, Plus, ArrowLeft } from "lucide-react";
import { useApp, Add, Tabs, Badge, Panel, Rows, Empty, fmt, label } from "./ui";
import { shift, today } from "./stats";
import { download } from "./account";
function Company({ x }) {
  const { go } = useApp();
  return (
    <button className="company" onClick={() => go("/applications/" + x.id)}>
      {x.logo ? (
        <img width="33" src={x.logo} alt="" />
      ) : (
        <b>{x.name.slice(0, 2).toUpperCase()}</b>
      )}
      <div>
        {x.name}
        <small>{x.role}</small>
      </div>
    </button>
  );
}
function Stage({ x }) {
  const { send, stages } = useApp();
  return (
    <select
      aria-label={"Stage for " + x.name}
      className={"tag t" + stages.indexOf(x.status)}
      value={x.status}
      onChange={(e) =>
        send("applications/" + x.id, { status: e.target.value }, "PATCH")
      }
    >
      {stages.map((s) => (
        <option key={s}>{s}</option>
      ))}
    </select>
  );
}
function Card({ x, drag }) {
  const { open } = useApp(),
    { setNodeRef, listeners, attributes, transform } = useDraggable({
      id: x.id,
      disabled: !drag,
    });
  return (
    <div
      className="panel appcard"
      ref={setNodeRef}
      style={
        transform
          ? {
              position: "relative",
              zIndex: 9,
              transform:
                "translate(" + transform.x + "px," + transform.y + "px)",
            }
          : {}
      }
    >
      <div className="between">
        <Company x={x} />
        {drag && (
          <button
            {...listeners}
            {...attributes}
            style={{ touchAction: "none", cursor: "grab" }}
          >
            <GripVertical size={16} />
          </button>
        )}
      </div>
      <Stage x={x} />
      <p>
        {x.stipend} {x.priority} priority
      </p>
      <div className="between">
        <span className={x.deadline && x.deadline <= shift(3) ? "danger" : ""}>
          {x.deadline ? "Due " + fmt(x.deadline) : "No deadline"}
        </span>
        <button className="link" onClick={() => open("applications", x)}>
          Edit
        </button>
      </div>
    </div>
  );
}
function Column({ s, items }) {
  const { setNodeRef, isOver } = useDroppable({ id: s });
  return (
    <div ref={setNodeRef} className={"column " + (isOver ? "selected" : "")}>
      <Badge>{s}</Badge> {items.length}
      {items.map((x) => (
        <Card key={x.id} x={x} drag />
      ))}
    </div>
  );
}
export function Applications() {
  const { d, p, stages, open, send, go, path } = useApp(),
    [q, Q] = useState(""),
    [mode, M] = useState("Table"),
    [priority, P] = useState(""),
    [sort, S] = useState("date"),
    [desc, D] = useState(true),
    [archive, A] = useState(false);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );
  const status = new URLSearchParams(location.search).get("status") || "",
    id = +path.split("/")[2],
    a = d.applications.find((x) => x.id === id);
  if (a)
    return (
      <>
        <div className="between">
          <button onClick={() => go("/applications")}>
            <ArrowLeft size={16} />
            Applications
          </button>
          <button className="primary" onClick={() => open("applications", a)}>
            Edit application
          </button>
        </div>
        <div className="grid2">
          <Panel name={a.name} action={<Stage x={a} />}>
            {Object.entries(a)
              .filter(
                ([k, v]) =>
                  v &&
                  !["id", "updated", "created", "name", "status"].includes(k),
              )
              .map(([k, v]) => (
                <div className="row between" key={k}>
                  <b>{label(k)}</b>
                  {["link", "logo"].includes(k) ? (
                    <a href={v} target="_blank" rel="noreferrer">
                      Open ↗
                    </a>
                  ) : (
                    String(v)
                  )}
                </div>
              ))}
            <h3>Stage history</h3>
            {d.history
              .filter((h) => h.application === id)
              .map((h) => (
                <p key={h.id}>
                  {fmt(h.date)} · {h.name}
                </p>
              ))}
          </Panel>
          <div>
            {["interviews", "tasks", "followups"].map((k) => (
              <Panel
                key={k}
                name={k === "tasks" ? "Preparation checklist" : label(k)}
                action={<Add k={k} init={{ application: id }} />}
              >
                <Rows
                  k={k}
                  items={d[k].filter((x) => x.application === id)}
                  check={k !== "interviews"}
                />
              </Panel>
            ))}
          </div>
        </div>
      </>
    );
  let items = d.applications
    .filter(
      (x) =>
        !!x.archived === archive &&
        (!priority || x.priority === priority) &&
        (!status || x.status === status) &&
        [x.name, x.role, x.source, x.notes]
          .join(" ")
          .toLowerCase()
          .includes(q.toLowerCase()),
    )
    .sort(
      (a, b) =>
        String(a[sort] || "").localeCompare(b[sort] || "") * (desc ? -1 : 1),
    );
  function csv() {
    const keys = Object.keys(items[0]),
      cell = (v) =>
        '"' +
        String(v ?? "")
          .replace(/^([=+@\-\t\r])/, "'$1")
          .replaceAll('"', '""') +
        '"';
    download(
      "applications.csv",
      [
        keys.join(","),
        ...items.map((x) => keys.map((k) => cell(x[k])).join(",")),
      ].join("\r\n"),
      "text/csv",
    );
  }
  return (
    <>
      <div className="between">
        <Tabs choices={["Table", "Board", "Cards"]} set={M} value={mode} />
        <Add k="applications" />
      </div>
      <div className="tools">
        <input
          aria-label="Search applications"
          placeholder="Search companies or roles"
          value={q}
          onChange={(e) => Q(e.target.value)}
        />
        <select
          aria-label="Stage filter"
          value={status}
          onChange={(e) =>
            go("/applications?status=" + encodeURIComponent(e.target.value))
          }
        >
          <option value="">All stages</option>
          {stages.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          aria-label="Priority"
          value={priority}
          onChange={(e) => P(e.target.value)}
        >
          <option value="">All priorities</option>
          {["High", "Medium", "Low"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <button onClick={() => A(!archive)}>
          {archive ? "Show active" : "Archived"}
        </button>
        <button disabled={!items.length} onClick={csv}>
          <Download size={15} />
          CSV
        </button>
        <button
          onClick={() => {
            let s = prompt("New stage name")?.trim();
            if (s && !stages.includes(s))
              send("profile", { custom: [...(p.custom || []), s] }, "PATCH");
          }}
        >
          <Plus size={15} /> Stage
        </button>
      </div>
      {mode === "Board" ? (
        <DndContext
          sensors={sensors}
          onDragEnd={({ active, over }) =>
            over &&
            send("applications/" + active.id, { status: over.id }, "PATCH")
          }
        >
          <div className="board">
            {stages.map((s) => (
              <Column
                key={s}
                s={s}
                items={items.filter((x) => x.status === s)}
              />
            ))}
          </div>
        </DndContext>
      ) : !items.length ? (
        <Empty>Add an application or adjust the filters.</Empty>
      ) : mode === "Cards" ? (
        <div className="cards">
          {items.map((x) => (
            <Card key={x.id} x={x} />
          ))}
        </div>
      ) : (
        <div className="panel scroll">
          <table>
            <thead>
              <tr>
                {["name", "role", "status", "date", "deadline"].map((k) => (
                  <th key={k}>
                    <button
                      onClick={() => {
                        D(k === sort ? !desc : false);
                        S(k);
                      }}
                    >
                      {k === "name" ? "Company" : label(k)}{" "}
                      {sort === k ? (desc ? "↓" : "↑") : "↕"}
                    </button>
                  </th>
                ))}
                <th />
              </tr>
            </thead>
            <tbody>
              {items.map((x) => (
                <tr key={x.id}>
                  <td>
                    <Company x={x} />
                  </td>
                  <td>{x.role}</td>
                  <td>
                    <Stage x={x} />
                  </td>
                  <td>{fmt(x.date)}</td>
                  <td>{fmt(x.deadline)}</td>
                  <td>
                    <button
                      className="link"
                      onClick={() => open("applications", x)}
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
