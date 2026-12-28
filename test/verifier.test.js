import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { DatabaseSync } from 'node:sqlite';

import { createTaskDatabase, readTasks } from '../src/database.js';
import { runScenario, scenarios } from '../src/scenarios.js';
import { verifyTaskClosed } from '../src/verifier.js';

let folder;
let dbPath;
let before;

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'verified-effect-test-'));
  dbPath = join(folder, 'tasks.db');
  createTaskDatabase(dbPath);
  before = readTasks(dbPath);
});

afterEach(() => {
  rmSync(folder, { recursive: true, force: true });
});

function runSql(sql) {
  const db = new DatabaseSync(dbPath);
  try {
    db.exec(sql);
  } finally {
    db.close();
  }
}

for (const scenario of scenarios) {
  test(`scenario: ${scenario.name} -> ${scenario.expected}`, () => {
    assert.equal(runScenario(scenario).verdict, scenario.expected);
  });
}

test('a task that does not exist is a mismatch', () => {
  const result = verifyTaskClosed({ dbPath, taskId: 99, before });
  assert.equal(result.verdict, 'MISMATCH');
  assert.match(result.reason, /does not exist/);
});

test('deleting another task is caught', () => {
  runSql("UPDATE tasks SET status = 'closed' WHERE id = 1; DELETE FROM tasks WHERE id = 3;");
  const result = verifyTaskClosed({ dbPath, taskId: 1, before });
  assert.equal(result.verdict, 'MISMATCH');
  assert.match(result.reason, /task\(s\): 3/);
});

test('changing the title of the target task is caught', () => {
  runSql("UPDATE tasks SET status = 'closed', title = 'Something else' WHERE id = 1;");
  assert.equal(verifyTaskClosed({ dbPath, taskId: 1, before }).verdict, 'MISMATCH');
});

test('a missing table is unknown, not a mismatch', () => {
  runSql('DROP TABLE tasks;');
  assert.equal(verifyTaskClosed({ dbPath, taskId: 1, before }).verdict, 'UNKNOWN');
});
