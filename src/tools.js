import { DatabaseSync } from 'node:sqlite';

// Each function acts like a "close task" tool that an AI agent could call.
// The receipt it returns is only a claim. The verifier never relies on it.

function setClosed(dbPath, taskId) {
  const db = new DatabaseSync(dbPath);
  try {
    db.prepare("UPDATE tasks SET status = 'closed' WHERE id = ?").run(taskId);
  } finally {
    db.close();
  }
}

/** Does the work and reports it correctly. */
export function workingTool(dbPath, taskId) {
  setClosed(dbPath, taskId);
  return { ok: true };
}

/** Says it worked, but changes nothing. */
export function silentFailureTool() {
  return { ok: true };
}

/** Closes the right task, but also closes another one. */
export function sideEffectTool(dbPath, taskId) {
  setClosed(dbPath, taskId);
  setClosed(dbPath, taskId + 1);
  return { ok: true };
}

/** Does the work, but the reply is lost, so it reports a timeout. */
export function timeoutAfterWriteTool(dbPath, taskId) {
  setClosed(dbPath, taskId);
  return { ok: false, error: 'timeout' };
}

/** Closes the wrong task. */
export function wrongTaskTool(dbPath, taskId) {
  setClosed(dbPath, taskId + 1);
  return { ok: true };
}
