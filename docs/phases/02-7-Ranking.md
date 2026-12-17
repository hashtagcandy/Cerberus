# 02.7 Result ordering

[All guides](README.md)

## Try it

```bash
node cerberus.mts context "selenium login"
```

## How it works

Each distinct matching query term contributes three points for a tag or two for content. A tag match takes precedence for the same word. Ties use importance, confidence and ID. Corrective records start at importance 9 and other types at 5. User statements start at confidence 1 and model proposals at 0.6. These are design choices, not calibrated probabilities.

## Check your understanding

Create two records with identical tags and different text. Approve both. With equal term matches, expect the corrective record first.
