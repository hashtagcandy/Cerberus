# 02.6 Duplicate checks

[All guides](README.md)

## Try it

```bash
node cerberus.mts remember "Review the locator"
node cerberus.mts remember "review   THE locator"
```

## How it works

The second command fails. A single transaction checks pending and active records across all categories. Text comparison uses Unicode NFKC normalization, lowercase and collapsed whitespace. Archived text can be proposed again. The lower-level store checks ID uniqueness independently.

## Check your understanding

Try different wording with the same meaning. It can still be saved. Semantic duplicate detection requires review.
