# 06 Learning from corrections

[All guides](README.md)

## Try it

```bash
node cerberus.mts reflect login "Fixed delay" "Use explicit wait" "Rerun still failing"
```

## How it works

Claude can use the approved session to summarize a mistake and propose a correction. The CLI records the topic, original observation, proposed fix and verification result as a pending corrective note. Review the evidence before approving. The program cannot establish causality or verify a claim by itself.

## Check your understanding

Run list corrective. Confirm the failure remains visible and the pending suggestion is absent from recall. Archive conflicting older guidance after reviewing it.
