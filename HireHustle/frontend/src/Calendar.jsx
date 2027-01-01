import React, { useState, useEffect } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGrid from "@fullcalendar/daygrid";
import timeGrid from "@fullcalendar/timegrid";
import interaction from "@fullcalendar/interaction";
import { colors } from "./productivity";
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
export default function Calendar() {
  const { s, open } = useApp(),
    [filter, F] = useState("");
  const kinds = [...new Set(s.events.map((e) => e.kind))];
  return (
    <Panel name="Schedule" action={<Add k="events" />}>
      <div className="tools">
        <select
          aria-label="Filter calendar"
          value={filter}
          onChange={(e) => F(e.target.value)}
        >
          <option value="">All activities</option>
          {kinds.map((x) => (
            <option key={x} value={x}>
              {label(x)}
            </option>
          ))}
        </select>
      </div>
      <FullCalendar
        plugins={[dayGrid, timeGrid, interaction]}
        initialView={innerWidth < 620 ? "timeGridDay" : "dayGridMonth"}
        headerToolbar={{
          left: "prev,next today",
          center: "title",
          right: "dayGridMonth,timeGridWeek,timeGridDay",
        }}
        height="auto"
        dayMaxEvents={3}
        dateClick={(e) =>
          open("events", {
            deadline: e.dateStr.slice(0, 10),
            time: e.allDay ? "" : e.dateStr.slice(11, 16),
          })
        }
        events={s.events
          .filter((e) => !filter || e.kind === filter)
          .map((e) => ({
            ...e,
            color: colors[kinds.indexOf(e.kind) % colors.length],
          }))}
        eventClick={(e) => {
          const { k, x } = e.event.extendedProps;
          open(k, x);
        }}
      />
    </Panel>
  );
}
