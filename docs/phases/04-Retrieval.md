# 04 Retrieval and vocabulary

[All guides](README.md)

## Try it

```bash
node cerberus.mts context "signin timeout"
```

## How it works

Search tokenizes Unicode letters and numbers, drops short and common terms and maps a small English vocabulary such as signin to login and timeout to wait. This is deterministic keyword search. Extend the alias map in src/memory/MemoryManager.mts only when the change improves test fixtures.

## Check your understanding

Approve a note mentioning login and waits. Search using aliases and verify the returned ID. An unrelated term should produce no matches.
