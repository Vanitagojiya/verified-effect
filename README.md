# verified-effect

A small example that checks whether an AI agent's tool call **really did** what it claimed.

## The problem

When an agent calls a tool, it gets back a message such as `{ "ok": true }`. That message is only a claim. The tool may have done nothing, changed the wrong thing, or finished the work and then timed out.

This project ignores the message and checks the database instead.

## Results

| Scenario | Tool said | Verdict |
| --- | --- | --- |
| Tool works | ok | MATCH |
| Says ok, does nothing | ok | MISMATCH |
| Also changes another task | ok | MISMATCH |
| Works, but reports timeout | timeout | MATCH |
| Closes the wrong task | ok | MISMATCH |
| Database cannot be read | ok | UNKNOWN |

- **MATCH**: the task was closed and nothing else changed.
- **MISMATCH**: the database doesn't show the expected result.
- **UNKNOWN**: there is no evidence either way, so the checker doesn't guess.

## Run it

You need Node.js 22.13 or newer. There is nothing to install and no API key.

```bash
npm start
npm test
```

Node may print a warning that SQLite is experimental. That is expected.

## How it works

1. Create a temporary SQLite database with made-up tasks.
2. Save a copy of the data before the tool runs.
3. Run the tool.
4. Read the database again through a separate, read-only connection.
5. Compare before and after, then return a verdict.

| File | Purpose |
| --- | --- |
| `src/tools.js` | Tools that behave well or badly |
| `src/verifier.js` | Decides the verdict |
| `src/scenarios.js` | The six situations |
| `src/database.js` | Creates and reads the database |
| `test/verifier.test.js` | Automated tests |

## Limits

- The tools are scripted. No real AI model is called yet.
- It checks one kind of action (closing a task) in one local database.
- The results show that the checker works. They don't measure any AI model.

## Next step

Connect a real model that chooses and calls the tool, then check its actions the same way.

## Credits

Inspired by the discussion in [promptfoo issue #13471](https://github.com/promptfoo/promptfoo/issues/13471). Built with help from Claude.
