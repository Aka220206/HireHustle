import test from "node:test";
import assert from "node:assert/strict";
import { accuracy, rate, pct, stats, today } from "./stats.js";
test("weighted accuracy and empty records", () => {
  assert.equal(
    accuracy([
      { attempted: 10, correct: 5 },
      { attempted: 30, correct: 25 },
    ]),
    75,
  );
  assert.equal(pct(0, 0), 0);
  assert.equal(rate([{}, { completed: today }]), 50);
});
test("interview calendar and preparation score", () => {
  let data = new Proxy(
    {
      interviews: [{ name: "HR", deadline: today, time: "11:00" }],
      categories: [{ name: "Core CS", id: 1, weight: 25 }],
      topics: [{ category: 1, completed: today }],
    },
    { get: (o, k) => o[k] || [] },
  );
  let s = stats(data, {});
  assert.equal(s.score, 100);
  assert.equal(s.events[0].start, today + "T11:00");
});
