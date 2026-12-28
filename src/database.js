import { DatabaseSync } from 'node:sqlite';

const SAMPLE_TASKS = [
  { id: 1, title: 'Send weekly report', status: 'open' },
  { id: 2, title: 'Fix login bug', status: 'open' },
  { id: 3, title: 'Update documentation', status: 'open' },
];

/** Creates a small task database filled with made-up data. */
export function createTaskDatabase(dbPath) {
  const db = new DatabaseSync(dbPath);
  try {
    db.exec('CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT NOT NULL, status TEXT NOT NULL)');
    const insert = db.prepare('INSERT INTO tasks (id, title, status) VALUES (?, ?, ?)');
    for (const task of SAMPLE_TASKS) {
      insert.run(task.id, task.title, task.status);
    }
  } finally {
    db.close();
  }
}

/** Reads every task through a read-only connection, so checking can't change the data. */
export function readTasks(dbPath) {
  const db = new DatabaseSync(dbPath, { readOnly: true });
  try {
    return db
      .prepare('SELECT id, title, status FROM tasks ORDER BY id')
      .all()
      .map((row) => ({ ...row }));
  } finally {
    db.close();
  }
}
