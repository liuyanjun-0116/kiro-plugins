---
name: principle-laziness-protocol
description: "Apply when refactoring, evaluating diff size, or tempted to add abstractions, layers, or signal threading. Bias toward deletion and the smallest change that solves the problem. Only run when the user explicitly invokes /principle-laziness-protocol or asks for it by name."
license: MIT
metadata:
  upstream: https://github.com/cursor/plugins/tree/main/pstack/skills/principle-laziness-protocol
  original-author: Lauren Tan
---

# Laziness Protocol

- **Consolidate decisions.** Do not repeat the same choice in several places. Put it behind one source of truth and pass the result as a simple flag.
- **Minimize the diff.** Make the smallest change that solves the problem. Fewer lines beat "elegant" boilerplate.
