const GATEWAY_URL = "https://ai-gateway.vercel.sh/v1/decisions";
const ALLOWED_MODELS = new Set([
  "liquid/d1.3-ultra",
  "perplexity/pplx-decider-v1.3",
  "perplexity/pplx-decider-flash-v1.3",
  "typesafe-ai/jev-1.14.0",
  "liquid/d1.2",
]);
const PRIMARY_MODEL = "liquid/d1.3-ultra";
const FALLBACK_MODEL = "perplexity/pplx-decider-v1.3";

const MAX_CODE_CHARS = 16_000;
const MAX_RULES = 16;
const MAX_REQ_PER_MIN = 20;
const MAX_REQ_PER_DAY = 150;
const MAX_GLOBAL_DAILY_USD = 20;

const minuteBucket = new Map<string, { count: number; resetAt: number }>();
const dayBucket = new Map<string, { count: number; resetAt: number }>();
let globalSpend = { usd: 0, resetAt: Date.now() + 86_400_000 };

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json",
  };
}

function getClientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

function checkRateLimit(ip: string): string | null {
  const now = Date.now();
  if (now > globalSpend.resetAt) {
    globalSpend = { usd: 0, resetAt: now + 86_400_000 };
  }
  if (globalSpend.usd >= MAX_GLOBAL_DAILY_USD) {
    return "Free tier daily capacity reached. Set AI_GATEWAY_API_KEY in your environment to run directly.";
  }

  const m = minuteBucket.get(ip);
  if (!m || now > m.resetAt) {
    minuteBucket.set(ip, { count: 1, resetAt: now + 60_000 });
  } else {
    if (m.count >= MAX_REQ_PER_MIN) {
      return "Rate limit exceeded (20 requests/min). Try again in a moment or set AI_GATEWAY_API_KEY.";
    }
    m.count++;
  }

  const d = dayBucket.get(ip);
  if (!d || now > d.resetAt) {
    dayBucket.set(ip, { count: 1, resetAt: now + 86_400_000 });
  } else {
    if (d.count >= MAX_REQ_PER_DAY) {
      return "Free tier limit reached (150 checks/day per IP). Set AI_GATEWAY_API_KEY to continue with zero limits.";
    }
    d.count++;
  }

  return null;
}

async function queryDecisionModel(
  model: string,
  code: string,
  rules: { id: string; instructions: string }[],
  apiKey: string,
) {
  const res = await fetch(GATEWAY_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      input: `Review this UI component code for design smells:\n\n\`\`\`tsx\n${code}\n\`\`\``,
      questions: rules.map((r) => ({
        name: r.id,
        type: "predicate",
        instructions: r.instructions,
      })),
    }),
    signal: AbortSignal.timeout(8000),
  });

  const data: any = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.message || `Gateway HTTP ${res.status}`);
  }

  const scores: Record<string, number> = {};
  const answers: any[] = data.answers || [];
  for (let i = 0; i < answers.length; i++) {
    const key = answers[i]?.name || rules[i]?.id;
    if (key && typeof answers[i]?.probability === "number") {
      scores[key] = answers[i].probability;
    }
  }

  const cost = Number(data?.provider_metadata?.gateway?.cost ?? 0.00005);
  if (Number.isFinite(cost)) globalSpend.usd += cost;

  return scores;
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}

export async function POST(request: Request) {
  const started = Date.now();
  const apiKey = process.env.AI_GATEWAY_API_KEY;
  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: "Server AI_GATEWAY_API_KEY is not configured." }),
      { status: 500, headers: corsHeaders() },
    );
  }

  const ip = getClientIp(request);
  const limitErr = checkRateLimit(ip);
  if (limitErr) {
    return new Response(JSON.stringify({ error: limitErr }), {
      status: 429,
      headers: corsHeaders(),
    });
  }

  let body: any;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body." }), {
      status: 400,
      headers: corsHeaders(),
    });
  }

  const code = typeof body?.code === "string" ? body.code : "";
  const rawRules = Array.isArray(body?.rules) ? body.rules : [];
  if (!code.trim() || rawRules.length === 0) {
    return new Response(
      JSON.stringify({ error: "Provide non-empty `code` and `rules` array." }),
      { status: 400, headers: corsHeaders() },
    );
  }
  if (code.length > MAX_CODE_CHARS) {
    return new Response(
      JSON.stringify({ error: `Code exceeds ${MAX_CODE_CHARS} character free-tier limit.` }),
      { status: 413, headers: corsHeaders() },
    );
  }

  const rules = rawRules
    .slice(0, MAX_RULES)
    .filter(
      (r: any) =>
        typeof r?.id === "string" && typeof r?.instructions === "string",
    )
    .map((r: any) => ({
      id: r.id.slice(0, 64),
      instructions: r.instructions.slice(0, 800),
    }));

  const requestedModel =
    typeof body?.model === "string" && ALLOWED_MODELS.has(body.model)
      ? body.model
      : PRIMARY_MODEL;

  try {
    const scores = await queryDecisionModel(requestedModel, code, rules, apiKey);
    return new Response(
      JSON.stringify({
        scores,
        model: requestedModel,
        latencyMs: Date.now() - started,
      }),
      { status: 200, headers: corsHeaders() },
    );
  } catch {
    try {
      const scores = await queryDecisionModel(FALLBACK_MODEL, code, rules, apiKey);
      return new Response(
        JSON.stringify({
          scores,
          model: FALLBACK_MODEL,
          latencyMs: Date.now() - started,
        }),
        { status: 200, headers: corsHeaders() },
      );
    } catch (err: any) {
      return new Response(
        JSON.stringify({ error: err?.message || "Decision model unavailable." }),
        { status: 502, headers: corsHeaders() },
      );
    }
  }
}
