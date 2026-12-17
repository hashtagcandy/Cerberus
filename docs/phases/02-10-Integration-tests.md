# 02.10 End-to-end CLI tests

[All guides](README.md)

## Try it

```bash
node --test test.mts tests/*.mts
```

## How it works

The tests create isolated temporary directories, run separate Node processes and exercise corrupt data, lock contention, approvals, duplicate IDs, search, checkpoints, hooks, profiles and workers. They do not call an AI service.

## Check your understanding

Look for zero failures. A junction check skips if Windows denies creating a test link. Review skipped tests separately.
