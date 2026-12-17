# 02.8 Context assembly

[All guides](README.md)

## Try it

```bash
node cerberus.mts context "login" 350
```

## How it works

The manager walks sorted results, skips duplicate text and adds entire JSON lines when they fit. Smaller matches can still fit after a large entry is omitted. An empty search never returns the whole database.

## Check your understanding

Use a budget of 1 and expect an empty context and a positive omitted count if active matches exist.
