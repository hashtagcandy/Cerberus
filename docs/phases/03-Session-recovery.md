# 03 Session recovery

[All guides](README.md)

## Try it

```bash
node cerberus.mts checkpoint "Fix login" "Edited wait" "Test pending" none "Run login test" README.md
node cerberus.mts resume
```

## How it works

The six fields describe goal, completed work, evidence, blocker, next action and one project-relative file. The last checkpoint replaces the previous one. A SHA-256 digest detects changes to the selected file. Missing evidence also marks it stale. Choose a relevant test or report in real work. Unrelated files and branch changes are not tracked.

## Check your understanding

Change the evidence file in a disposable project. Resume reports stale true and the session hook omits it. Never put secret data in a checkpoint.
