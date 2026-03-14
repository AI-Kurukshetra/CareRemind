import { addMinutes } from "@/lib/utils/date";

describe("date helpers", () => {
  it("adds minutes to a date", () => {
    const value = new Date("2026-03-14T10:00:00.000Z");
    expect(addMinutes(value, 30).toISOString()).toBe("2026-03-14T10:30:00.000Z");
  });
});
