export const iso = (d = new Date()) =>
  new Date(+d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
export const today = iso(),
  shift = (n, d = today) => {
    let x = new Date(d + "T12:00");
    x.setDate(x.getDate() + n);
    return iso(x);
  },
  week = shift(-((new Date().getDay() + 6) % 7));
export const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0),
  sum = (a, k) => a.reduce((v, r) => v + (Number(r[k]) || 0), 0),
  rate = (a) => pct(a.filter((x) => x.completed).length, a.length),
  accuracy = (a) => pct(sum(a, "correct"), sum(a, "attempted"));
export function stats(d, p) {
  const apps = d.applications.filter(
      (x) => !x.archived && x.status !== "Wishlist",
    ),
    solved = d.problems.filter((x) => x.completed);
  const activity = [
    ...d.logs,
    ...d.practice,
    ...["tasks", "topics", "milestones", "roadmaps", "problems"].flatMap((k) =>
      d[k]
        .filter((x) => x.completed)
        .map((x) => ({ ...x, date: k === "problems" ? x.date : x.completed })),
    ),
  ];
  let streak = 0,
    days = new Set(activity.map((x) => x.date)),
    start = days.has(today) ? 0 : 1;
  while (days.has(shift(-start - streak))) streak++;
  const categories = d.categories.map((c) => {
    let items = d.topics.filter((x) => x.category === c.id);
    if (c.name === "Projects" && d.projects.length)
      items = d.milestones.length ? d.milestones : d.projects;
    if (c.name === "Interview")
      items = items.concat(
        d.questions,
        d.tasks.filter((t) => t.interview),
      );
    if (c.name === "DSA")
      items = items.map((t) => ({
        ...t,
        fraction: t.completed
          ? 1
          : Math.min(
              1,
              solved.filter((x) => x.topic === t.id).length / (t.target || 1),
            ),
      }));
    return {
      ...c,
      progress:
        c.name === "DSA"
          ? pct(sum(items, "fraction"), items.length)
          : rate(items),
    };
  });
  const score = pct(
    categories.reduce((v, c) => v + c.progress * (c.weight || 0), 0),
    100 * sum(categories, "weight"),
  );
  function period(from, to) {
    const within = (x) => x.date >= from && x.date <= to;
    const minutes =
      sum(d.logs.filter(within), "minutes") +
      sum(d.practice.filter(within), "minutes") +
      sum(d.problems.filter(within), "minutes") +
      sum(
        d.tasks.filter((t) => within({ date: t.completed })),
        "actual",
      );
    const problems = solved.filter(within).length,
      applications = apps.filter(within).length,
      topics = d.topics.filter((t) => within({ date: t.completed })).length;
    const goals = [
      [minutes, p.hours * 60 * 7],
      [problems, p.weekly],
      [applications, p.applications],
    ].filter((x) => x[1]);
    return {
      hours: +(minutes / 60).toFixed(1),
      problems,
      applications,
      topics,
      goal: pct(
        goals.reduce((v, [a, b]) => v + Math.min(1, a / b), 0),
        goals.length,
      ),
    };
  }
  const events = [];
  for (const k of [
    "applications",
    "interviews",
    "followups",
    "topics",
    "problems",
    "projects",
    "milestones",
    "tasks",
    "roadmaps",
    "events",
  ]) {
    for (const x of d[k]) {
      const a = d.applications.find((a) => a.id === x.application);
      if (x.archived || a?.archived || x.outcome === "Cancelled") continue;
      for (const f of ["deadline", "revision"])
        if (x[f]) {
          let kind =
            f === "revision"
              ? "Revision"
              : x.kind && k === "events"
                ? x.kind
                : x.format === "Online assessment"
                  ? "Online assessment"
                  : k;
          events.push({
            k,
            x,
            kind,
            title: (a ? a.name + " · " : "") + x.name,
            start: x[f] + (x.time ? "T" + x.time : ""),
            day: x[f],
            id: k + x.id + f + x[f],
            active: f === "revision" || !x.completed,
          });
        }
    }
  }
  return {
    apps,
    solved,
    activity,
    streak,
    categories,
    score,
    period,
    events: events.sort((a, b) => a.start.localeCompare(b.start)),
    xp: sum(d.xp, "points"),
  };
}
