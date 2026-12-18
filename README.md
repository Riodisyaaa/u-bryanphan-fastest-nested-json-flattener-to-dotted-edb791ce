# Fastest Nested JSON Flattener to Dotted CSV

[![Bounty](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![Rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/Riodisyaaa/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![Reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/Riodisyaaa/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Entry for the make.fun bounty: https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce

`main.ts` (Node.js 22, standard library only) reads the single
`/input/<id>.in` JSON array of objects and writes `/output/<id>.out`:

- Nested plain objects flatten into dotted column names (`user.name`, `a.b.c`).
- Arrays stay as compact `JSON.stringify` text; null and missing fields are
  empty cells; empty objects name no column.
- Columns are every name any row has, sorted in JavaScript's default
  UTF-16 string order; rows keep input order.
- A field is quoted exactly when it holds a comma, double quote, LF or CR
  (inner quotes doubled); every line ends with one LF.

Approach for speed: one `JSON.parse`, one recursive walk per row into
name/cell pairs with a null-prototype column registry (safe for
`__proto__`/`constructor` keys), cells pre-formatted and pre-quoted during
the walk, then a single sort and a fill-and-join pass per row.
