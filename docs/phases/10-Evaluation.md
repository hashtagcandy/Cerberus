# 10 Evaluation

[All guides](README.md)

## Try it

```bash
node cerberus.mts evaluate
node --test test.mts tests/*.mts
```

## How it works

The synthetic benchmark measures top-three hits for five fixed queries, pending and archived leaks, unexpected results for empty or unrelated queries, and elapsed ranking time. It exits unsuccessfully if a required result is missing or an excluded result appears. Separate workflow tests cover project isolation. No user records are needed for the benchmark.

## Check your understanding

Record the results before changing search. Add anonymized examples to src/Evaluate.mts when testing new vocabulary. Five successful examples cannot establish general accuracy or measure model quality.
