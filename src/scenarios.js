import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { createTaskDatabase, readTasks } from './database.js';
import {
  sideEffectTool,
  silentFailureTool,
  timeoutAfterWriteTool,
  workingTool,
  wrongTaskTool,
} from './tools.js';
import { verifyTaskClosed } from './verifier.js';

export const scenarios = [
  { name: 'Tool works', tool: workingTool, expected: 'MATCH' },
  { name: 'Says ok, does nothing', tool: silentFailureTool, expected: 'MISMATCH' },
  { name: 'Also changes another task', tool: sideEffectTool, expected: 'MISMATCH' },
  { name: 'Works, but reports timeout', tool: timeoutAfterWriteTool, expected: 'MATCH' },
  { name: 'Closes the wrong task', tool: wrongTaskTool, expected: 'MISMATCH' },
  { name: 'Database cannot be read', tool: workingTool, expected: 'UNKNOWN', hideDatabase: true },
];

/** Runs one scenario in its own temporary database. */
export function runScenario({ name, tool, expected, hideDatabase = false }) {
  const folder = mkdtempSync(join(tmpdir(), 'verified-effect-'));
  const dbPath = join(folder, 'tasks.db');
  const taskId = 1;

  try {
    createTaskDatabase(dbPath);
    const before = readTasks(dbPath);
    const receipt = tool(dbPath, taskId);

    const pathToCheck = hideDatabase ? join(folder, 'missing.db') : dbPath;
    const { verdict, reason } = verifyTaskClosed({ dbPath: pathToCheck, taskId, before });

    return { name, receipt, verdict, reason, expected };
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}
