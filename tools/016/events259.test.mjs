import assert from "node:assert/strict";
import test from "node:test";
import {
  atlas,
  catalog,
  createEventState,
  integrationContract,
  limitations,
  stepEvents,
} from "../../preview/master-002/golden/events259.js";

test("catalog holds 20 events and 5 chains", () => {
  const items = catalog();
  assert.ok(items.length >= 20, `events ${items.length}`);
  assert.ok(items.filter((item) => item.kind === "chain").length >= 5);
  for (const item of items) {
    assert.ok(item.title && item.summary);
    assert.ok(item.stages >= 1);
  }
});

test("generation is deterministic and does not mutate inputs", () => {
  const once = () => stepEvents(
    createEventState(259),
    { day: 30, dayFraction: 0.95, weather: "Дождь" },
    {},
    { present: false },
  );
  assert.equal(JSON.stringify(once().state), JSON.stringify(once().state));
  const world = Object.freeze({ present: [], absent: [] });
  const clock = Object.freeze({ day: 3, dayFraction: 0.5, weather: "Ясно" });
  const state = createEventState(1);
  const before = JSON.stringify(state);
  stepEvents(state, clock, world, { present: true });
  assert.equal(JSON.stringify(state), before);
});

test("player help is voluntary and remembered; the world does not borrow that mark", () => {
  const forced = stepEvents(createEventState(259), { day: 0, dayFraction: 0.2 }, {}, {
    present: true,
    force: [{ id: "hearth-firewood", siteId: "north-forest" }],
  });
  const open = forced.open.find((item) => item.defId === "hearth-firewood");
  assert.ok(open);
  assert.ok(open.options.every((option) => option.id !== "neighbors" && option.id !== "cold"));
  const helped = stepEvents(forced.state, { day: 0, dayFraction: 0.2 }, {}, {
    present: true,
    choices: [{ instanceId: open.instanceId, optionId: "help" }],
  });
  assert.equal(helped.state.marks.kindness, 1);
  assert.ok(helped.resolved.some((item) => item.resolver === "player" && item.choice === "help"));
  assert.ok(helped.proposals.every((item) => item.apply === false));
  const thanks = stepEvents(helped.state, { day: 2, dayFraction: 0.2 }, {}, { present: true });
  assert.ok(thanks.state.log.some((item) => item.defId === "remembered-kindness"));

  const alone = stepEvents(createEventState(259), { day: 0, dayFraction: 0.95 }, {}, {
    present: false,
    force: [{ id: "hearth-firewood", siteId: "north-forest" }],
  });
  assert.equal(alone.state.marks.kindness, 0);
  assert.ok(alone.resolved.some((item) => item.defId === "hearth-firewood" && item.stage === 2));
  const blocked = stepEvents(alone.state, { day: 1, dayFraction: 0.2 }, {}, {
    present: false,
    force: [{ id: "hearth-firewood", siteId: "north-forest" }],
  });
  assert.equal(blocked.unmetForces[0]?.reason, "cooldown");
});

test("ignoring a plea lets the world choose, and a second step at the same hour is quiet", () => {
  const opened = stepEvents(createEventState(4), { day: 0, dayFraction: 0.2 }, {}, {
    present: true,
    force: [{ id: "hearth-firewood", siteId: "river-valley" }],
  });
  const timed = stepEvents(opened.state, { day: 0, dayFraction: 0.4 }, {}, { present: true });
  const resolved = timed.resolved.find((item) => item.defId === "hearth-firewood" && item.stage === 0);
  assert.equal(resolved.resolver, "world");
  assert.ok(resolved.choice === "neighbors" || resolved.choice === "cold");
  const fair = stepEvents(createEventState(259), { day: 0, dayFraction: 0.6 }, {}, { present: false });
  const again = stepEvents(fair.state, { day: 0, dayFraction: 0.6 }, {}, { present: true });
  assert.equal(again.born.length, 0);
  assert.equal(again.resolved.length, 0);
});

test("festivals, caravan and vampire follow the clock", () => {
  const fair = stepEvents(createEventState(259), { day: 0, dayFraction: 0.6 }, {}, { present: false });
  assert.ok(fair.state.log.some((item) => item.defId === "spring-fair"));
  const later = createEventState(259);
  later.cursor = { day: 10, fraction: 0 };
  const skipped = stepEvents(later, { day: 10, dayFraction: 0.99 }, {}, { present: false });
  assert.equal(skipped.state.log.some((item) => item.defId === "spring-fair"), false);
  const winter = createEventState(259);
  winter.cursor = { day: 280, fraction: 0 };
  const feast = stepEvents(winter, { day: 280, dayFraction: 0.99 }, {}, { present: false });
  assert.ok(feast.state.log.some((item) => item.defId === "winter-feast"));
  const caravan = stepEvents(createEventState(259), { day: 1, dayFraction: 0.5, weather: "Буря" }, {}, { present: false });
  assert.ok(caravan.state.log.some((item) => item.defId === "caravan" && item.text.includes("Буря")));
  const night = createEventState(259);
  night.cursor = { day: 2, fraction: 0 };
  const vampire = stepEvents(night, { day: 2, dayFraction: 0.8 }, {}, { present: false });
  assert.ok(vampire.state.log.some((item) => item.defId === "vampire-round"));
  const other = createEventState(259);
  other.cursor = { day: 1, fraction: 0 };
  const quiet = stepEvents(other, { day: 1, dayFraction: 0.8 }, {}, { present: false });
  assert.equal(quiet.state.log.some((item) => item.defId === "vampire-round"), false);
});

test("dragon cave is absent until the world says so", () => {
  const places = atlas();
  assert.equal(places.find((place) => place.id === "dragon-cave").present, false);
  assert.equal(places.find((place) => place.id === "dragon-approach").present, true);
  const silent = stepEvents(createEventState(3), { day: 420, dayFraction: 0.9 }, {}, { present: false, maxDays: 430 });
  const keys = [...Object.keys(silent.state.once), ...Object.keys(silent.state.cooldowns)];
  assert.equal(keys.some((key) => key.includes("cave-mouth")), false);
  assert.ok(silent.state.proposalLog.every((item) => item.apply === false));
  assert.equal(silent.state.log.some((item) => /\{[a-zA-Z]+\}/.test(item.text)), false);
  const missing = stepEvents(createEventState(259), { day: 0, dayFraction: 0.8 }, {}, {
    present: true,
    force: [{ id: "cave-mouth" }],
  });
  assert.equal(missing.unmetForces[0].reason, "absent");
  const present = stepEvents(createEventState(259), { day: 0, dayFraction: 0.8 }, { present: ["dragon-cave"] }, {
    present: true,
    force: [{ id: "cave-mouth" }],
  });
  assert.ok(present.born.some((item) => item.defId === "cave-mouth"));
});

test("empty settlement, witch refusal, rewind and restored state", () => {
  const empty = stepEvents(createEventState(259), { day: 0, dayFraction: 0.2 }, {
    populations: { "north-forest": 0 },
  }, {
    present: true,
    force: [{ id: "hearth-firewood", siteId: "north-forest" }],
  });
  assert.equal(empty.unmetForces[0].reason, "uninhabited");
  const asked = stepEvents(createEventState(9), { day: 0, dayFraction: 0.6 }, {}, {
    present: true,
    force: [{ id: "witch-bargain" }],
  });
  const prompt = asked.open.find((item) => item.defId === "witch-bargain");
  assert.ok(prompt);
  const refused = stepEvents(asked.state, { day: 0, dayFraction: 0.6 }, {}, {
    choices: [{ instanceId: prompt.instanceId, optionId: "refuse" }],
  });
  assert.ok(refused.state.marks.witchShutUntil >= 14);
  assert.equal(refused.state.chains.some((item) => item.defId === "witch-bargain"), false);
  const forward = stepEvents(createEventState(2), { day: 1, dayFraction: 0.2 }, {}, { present: false });
  const rewind = stepEvents(forward.state, { day: 0, dayFraction: 0.1 }, {}, { present: false });
  assert.equal(rewind.rewound, true);
  const saved = JSON.parse(JSON.stringify(forward.state));
  const left = stepEvents(saved, { day: 4, dayFraction: 0.5 }, {}, { present: false });
  const right = stepEvents(JSON.parse(JSON.stringify(forward.state)), { day: 4, dayFraction: 0.5 }, {}, { present: false });
  assert.equal(JSON.stringify(left.state), JSON.stringify(right.state));
  assert.equal(integrationContract().proposalRule.includes("apply:false"), true);
  assert.ok(limitations().length >= 8);
});
