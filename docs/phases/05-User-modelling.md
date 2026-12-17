# 05 Project preferences

[All guides](README.md)

## Try it

```bash
node cerberus.mts profile tone "Prefer concise explanations" "Requested twice"
node cerberus.mts list user
```

## How it works

Claude or a person summarizes observed preferences and evidence. The first tag is the topic. Approving a newer profile archives the previous active preference for that topic in the same transaction. To roll back, restore the older archived ID and approve it. Profiles stay local to the project. Evidence is supplied by the caller. There is no continuous observation.

## Check your understanding

Approve two different proposals for tone. Only the newer one should appear in SessionStart output. Archive an unwanted suggestion to reject it.
