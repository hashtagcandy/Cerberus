# 09 Local job queue

[All guides](README.md)

## Try it

```bash
node cerberus.mts enqueue weekly-check audit
node cerberus.mts enqueue report stats
node cerberus.mts background
node cerberus.mts jobs
```

## How it works

Each background command launches a detached, hidden one-shot worker. Use worker for foreground execution. Audit validates records and stats reports counts. A lock serializes workers. Same ID and task are idempotent. Use a new ID for a new run. Failed jobs retry on later worker invocations up to three attempts. No permanent service or automatic schedule is installed.

## Check your understanding

Check jobs after completion. Repeating worker leaves completed attempts unchanged. After a crash check for stale locks using the FileManager recovery guide. A job interrupted before commit can be retried because both tasks are read-only.
