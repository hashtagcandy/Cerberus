# 08 Context limits

[All guides](README.md)

## Try it

```bash
node cerberus.mts context "login" 500
```

## How it works

Manual recall defaults to 1800 JavaScript UTF-16 code units and accepts 1 to 12000. Hook data uses 1600 plus a fixed cautionary prefix. A fresh checkpoint uses up to 900 and must fit whole. The startup profile list fills remaining space. These limits do not cover static instructions, CLI JSON wrapping or the rest of the conversation.

## Check your understanding

Lower the budget and compare returned IDs and omissions. The limit is a text measurement, not a model token count.
