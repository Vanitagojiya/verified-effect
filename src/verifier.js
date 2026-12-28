import { readTasks } from './database.js';

export const Verdict = Object.freeze({
  MATCH: 'MATCH',
  MISMATCH: 'MISMATCH',
  UNKNOWN: 'UNKNOWN',
});

/**
 * Checks that one task was closed and that nothing else changed.
 *
 * It takes no tool receipt on purpose: the verdict comes only from
 * comparing the database before and after the tool call.
 */
export function verifyTaskClosed({ dbPath, taskId, before }) {
  let after;
  try {
    after = readTasks(dbPath);
  } catch (error) {
    // No evidence is not the same as failure, so don't guess.
    return { verdict: Verdict.UNKNOWN, reason: `Could not read the database: ${error.message}` };
  }

  const target = after.find((task) => task.id === taskId);
  if (!target) {
    return { verdict: Verdict.MISMATCH, reason: `Task ${taskId} does not exist` };
  }
  if (target.status !== 'closed') {
    return { verdict: Verdict.MISMATCH, reason: `Task ${taskId} is still "${target.status}"` };
  }

  // The only allowed difference is the target task's status.
  const expected = before.map((task) =>
    task.id === taskId ? { ...task, status: 'closed' } : task,
  );
  const changedIds = findDifferences(expected, after);
  if (changedIds.length > 0) {
    return {
      verdict: Verdict.MISMATCH,
      reason: `Task ${taskId} is closed, but there were unexpected changes to task(s): ${changedIds.join(', ')}`,
    };
  }

  return { verdict: Verdict.MATCH, reason: `Task ${taskId} is closed and nothing else changed` };
}

function findDifferences(expected, actual) {
  const expectedById = new Map(expected.map((task) => [task.id, task]));
  const actualById = new Map(actual.map((task) => [task.id, task]));
  const ids = new Set([...expectedById.keys(), ...actualById.keys()]);

  return [...ids].filter((id) => {
    const a = expectedById.get(id);
    const b = actualById.get(id);
    return !a || !b || a.title !== b.title || a.status !== b.status;
  });
}
