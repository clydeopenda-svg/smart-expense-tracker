import assert from "node:assert/strict";
import { test } from "node:test";
import { formatLocalDate } from "../src/date.js";

test("formats the local calendar date with zero-padded month and day", () => {
  const originalTimezone = process.env.TZ;

  try {
    process.env.TZ = "America/Los_Angeles";
    assert.equal(
      formatLocalDate(new Date("2026-02-01T01:00:00.000Z")),
      "2026-01-31"
    );
    assert.equal(formatLocalDate(new Date(2026, 0, 5)), "2026-01-05");
  } finally {
    if (originalTimezone === undefined) {
      delete process.env.TZ;
    } else {
      process.env.TZ = originalTimezone;
    }
  }
});
