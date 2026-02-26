import { describe, expect, it } from "vitest";
import {
  buildObjectiveWithProgress,
  calculateKeyResultProgress,
  calculateObjectiveProgress,
  type KeyResultRecord,
  type ObjectiveRecord
} from "@/lib/okr";

describe("okr progress utilities", () => {
  it("calculates key result progress and caps at 1", () => {
    expect(calculateKeyResultProgress(25, 100)).toBe(0.25);
    expect(calculateKeyResultProgress(150, 100)).toBe(1);
  });

  it("returns 0 progress for invalid or non-positive target values", () => {
    expect(calculateKeyResultProgress(10, 0)).toBe(0);
    expect(calculateKeyResultProgress(10, -5)).toBe(0);
  });

  it("calculates objective progress as average KR progress", () => {
    const progress = calculateObjectiveProgress([
      { current_value: 50, target_value: 100 },
      { current_value: 20, target_value: 40 }
    ]);

    expect(progress).toBe(0.5);
  });

  it("returns 0 objective progress when there are no key results", () => {
    expect(calculateObjectiveProgress([])).toBe(0);
  });

  it("builds objective payload with nested key results and progress", () => {
    const objective: ObjectiveRecord = {
      id: 1,
      title: "Improve retention",
      description: null,
      timeframe: "Q1 2026",
      status: "active",
      created_at: "2026-01-01T00:00:00.000Z"
    };

    const keyResults: KeyResultRecord[] = [
      {
        id: 10,
        objective_id: 1,
        title: "Reduce churn",
        target_value: 10,
        current_value: 5,
        unit: "%",
        created_at: "2026-01-01T00:00:00.000Z"
      }
    ];

    const result = buildObjectiveWithProgress(objective, keyResults);

    expect(result.progress).toBe(0.5);
    expect(result.key_results).toEqual([
      {
        ...keyResults[0],
        progress: 0.5
      }
    ]);
  });
});
