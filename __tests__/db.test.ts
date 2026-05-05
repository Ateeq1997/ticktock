import { db } from "@/lib/db";

describe("db utility", () => {
  it("returns all timesheets sorted by week number descending", () => {
    const all = db.getAll();
    for (let i = 0; i < all.length - 1; i++) {
      expect(all[i].weekNumber).toBeGreaterThanOrEqual(all[i + 1].weekNumber);
    }
  });

  it("creates a new timesheet entry", () => {
    const before = db.getAll().length;
    const entry = db.create({
      weekNumber: 99,
      startDate: "2025-01-01",
      endDate: "2025-01-07",
      totalHours: 40,
      projectName: "Test Project",
      description: "Test description",
    });
    expect(entry.id).toBeDefined();
    expect(entry.status).toBe("draft");
    expect(entry.weekNumber).toBe(99);
    expect(db.getAll().length).toBe(before + 1);
  });

  it("retrieves entry by id", () => {
    const created = db.create({
      weekNumber: 50,
      startDate: "2025-01-01",
      endDate: "2025-01-07",
      totalHours: 32,
      projectName: "Lookup Test",
      description: "Lookup description",
    });
    const found = db.getById(created.id);
    expect(found).toBeDefined();
    expect(found?.projectName).toBe("Lookup Test");
  });

  it("returns undefined for non-existent id", () => {
    const found = db.getById("non-existent-id-xyz");
    expect(found).toBeUndefined();
  });

  it("updates an existing entry", () => {
    const entry = db.create({
      weekNumber: 48,
      startDate: "2025-01-01",
      endDate: "2025-01-07",
      totalHours: 25,
      projectName: "Before Update",
      description: "Original",
    });
    const updated = db.update(entry.id, { projectName: "After Update", totalHours: 35 });
    expect(updated?.projectName).toBe("After Update");
    expect(updated?.totalHours).toBe(35);
    expect(updated?.status).toBe("draft"); // unchanged
  });

  it("returns null when updating non-existent entry", () => {
    const result = db.update("no-such-id", { projectName: "X" });
    expect(result).toBeNull();
  });

  it("deletes an entry and returns true", () => {
    const entry = db.create({
      weekNumber: 47,
      startDate: "2025-01-01",
      endDate: "2025-01-07",
      totalHours: 20,
      projectName: "To Delete",
      description: "Will be removed",
    });
    const result = db.delete(entry.id);
    expect(result).toBe(true);
    expect(db.getById(entry.id)).toBeUndefined();
  });

  it("returns false when deleting non-existent entry", () => {
    const result = db.delete("ghost-id");
    expect(result).toBe(false);
  });
});
