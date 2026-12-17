# 07 Reusable procedures

[All guides](README.md)

## Try it

```bash
node cerberus.mts procedure login "Browser ready" "Check locator and visibility" "Rerun scenario" "Revert locator edit"
```

## How it works

The command produces a pending procedural record with a trigger, prerequisites, steps, verification and rollback. The existing Claude session can draft these fields after a successful workflow. The procedure is retrieved as text and never run by the CLI. To preserve a previous version, create a new record and archive the previous ID after review.

## Check your understanding

Approve the procedure and try login and database queries. Inspect which steps are actually relevant before applying them.
