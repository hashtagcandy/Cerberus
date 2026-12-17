# 02.4 Memory lifecycle

[All guides](README.md)

## Try it

```bash
node cerberus.mts remember "Use explicit waits" corrective login,selenium
node cerberus.mts list corrective
node cerberus.mts approve ID
node cerberus.mts update ID "Wait for the login button to become clickable"
```

## How it works

Replace ID with the returned mem- identifier. Every edit returns the record to pending. Archive removes a record from recall. Restore returns an archive to pending. Forget removes it from the current snapshot. A previous backup or shell history may still contain the text. Approval is a workflow convention, not a separate login or security boundary.

## Check your understanding

Try approving the same ID twice. The second attempt fails. After an edit, check that recall omits the record until approved again.
