# 02.5 Keyword search

[All guides](README.md)

## Try it

```bash
node cerberus.mts recall "login timeout"
node cerberus.mts context "login timeout"
```

## How it works

Both commands search active content and tags. Recall updates access counts for returned records. Context is read-only. Output includes IDs, JSON lines and the number of matching records that did not fit. The CLI list and get commands are for inspection and include all statuses.

## Check your understanding

Search a term found only in a pending record and expect an empty context. Approve it and retry.
