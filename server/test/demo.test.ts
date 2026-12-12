import assert from "node:assert/strict";
import { test } from "node:test";
import { getAnalyticsMetrics } from "../../client/src/services/analyticsService";
import { getFunnelData } from "../../client/src/services/funnelService";
import { getRetentionData } from "../../client/src/services/retentionService";
import type { ProductEvent } from "../../client/src/services/eventService";

// Enable the in-memory database before loading the application schema.
process.env.PRODUCTPULSE_DEMO = "1";
const db: typeof import("../src/config/database").default =
  require("../src/config/database").default;
assert.ok(db.memory);
const events = db.prepare("SELECT * FROM events WHERE product_id = 1").all() as ProductEvent[];
db.close();

test("StudyFlow funnel counts unique visitors even with repeated events", async () => {
  const stages = await getFunnelData([...events, ...events]);
  assert.deepEqual(stages.map(stage => stage.value), [100, 64, 24, 12]);
});

test("Seven-day conversion includes returning users without a new page view", async () => {
  const metrics = await getAnalyticsMetrics(events, 7);
  assert.equal(metrics[0].value, "144");
  assert.equal(metrics[3].value, "8,3%");
});

test("Retention uses completed days and hides incomplete weeks", async () => {
  const { metrics, cohorts } = await getRetentionData(events);
  assert.equal(metrics[1].value, "30,0%");
  assert.equal(metrics[2].value, "10,0%");
  assert.equal(cohorts[0].weeks[0], null);
  assert.equal(cohorts[1].weeks[0], 100);
});
