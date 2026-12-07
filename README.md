# design-sdk

The design and brand layer for coding agents. A zero-dependency, sub-500ms decision-model UI linter and TypeScript SDK.

- **Website & Live Playground:** [design-sdk.dev](https://design-sdk.dev)
- **Zero-dependency CLI & SDK:** `packages/designsdk` (`17 KB` CLI, `10 KB` SDK, runs on Node 20+ and Bun)
- **Hosted Free Edge Proxy + Landing Page:** `apps/web`

## Quickstart

```bash
npx designsdk init
```

This wires `PostToolUse` (`Edit|Write|MultiEdit|Bash`) and `Stop` hooks into `.claude/settings.json` and creates a starter `design.config.json`.

- Works immediately on the free hosted tier (150 checks/day per IP, zero storage, zero training).
- Set `AI_GATEWAY_API_KEY` to call any decision model directly via Vercel AI Gateway.
- Pass `--static-only` to run Tier 0 checks 100% offline in under 2ms.

## SDK Usage

```ts
import { defineConfig, lintCode } from "designsdk";

const config = defineConfig({
  model: "liquid/d1.3-ultra",
  rules: {
    context_leakage: "error",
    marketing_slop: "error",
    eyebrow_tactical: "warn",
    second_order_slop: "off",
  },
  brand: {
    domain: "B2B invoicing app",
    voice: "Plain, literal, concise.",
    avoid: ["purple gradients", "glowing blobs", "emojis in buttons"],
  },
  custom: {
    no_jargon: "Does this UI expose internal accounting codes to customers?",
  },
});

const result = await lintCode(sourceCode, { config });
```

## License

MIT
