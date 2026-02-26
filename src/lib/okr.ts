export type ObjectiveRecord = {
  id: number;
  title: string;
  description: string | null;
  timeframe: string | null;
  status: "active" | "archived";
  created_at: string;
};

export type KeyResultRecord = {
  id: number;
  objective_id: number;
  title: string;
  target_value: number;
  current_value: number;
  unit: string | null;
  created_at: string;
};

export type KeyResultWithProgress = KeyResultRecord & {
  progress: number;
};

export type ObjectiveWithProgress = ObjectiveRecord & {
  key_results: KeyResultWithProgress[];
  progress: number;
};

export function calculateKeyResultProgress(currentValue: number, targetValue: number) {
  if (!Number.isFinite(currentValue) || !Number.isFinite(targetValue) || targetValue <= 0) {
    return 0;
  }

  const ratio = currentValue / targetValue;
  return Math.max(0, Math.min(ratio, 1));
}

export function calculateObjectiveProgress(
  keyResults: Array<Pick<KeyResultRecord, "current_value" | "target_value">>
) {
  if (keyResults.length === 0) {
    return 0;
  }

  const total = keyResults.reduce((sum, keyResult) => {
    return sum + calculateKeyResultProgress(keyResult.current_value, keyResult.target_value);
  }, 0);

  return total / keyResults.length;
}

export function addProgressToKeyResult(keyResult: KeyResultRecord): KeyResultWithProgress {
  return {
    ...keyResult,
    progress: calculateKeyResultProgress(keyResult.current_value, keyResult.target_value)
  };
}

export function buildObjectiveWithProgress(
  objective: ObjectiveRecord,
  keyResults: KeyResultRecord[]
): ObjectiveWithProgress {
  const keyResultsWithProgress = keyResults.map(addProgressToKeyResult);

  return {
    ...objective,
    key_results: keyResultsWithProgress,
    progress: calculateObjectiveProgress(keyResults)
  };
}
