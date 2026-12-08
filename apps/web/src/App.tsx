import { useState } from "react";
import { Check } from "@phosphor-icons/react";
import { BrandMark } from "./components/BrandMark";
import { Slider } from "./components/Slider";
import { useCopy } from "./components/useCopy";
import { Bench } from "./sections/Bench";
import { Playground } from "./sections/Playground";
import { Rules } from "./sections/Rules";
import type { BrandSlug } from "./brandPaths";

const REPO_URL = "https://github.com/nikhilsheoran/design-sdk";
const X_URL = "https://x.com/nikhilsheoran";
const INSTALL = "npx designsdk init";
const AGENT_PROMPT = `Install design-sdk in this repo (${REPO_URL}): run ${INSTALL}, wire the hooks, and tune design.config.json for this project.`;

const TOOLS: { slug: BrandSlug; name: string }[] = [
  { slug: "claude", name: "Claude" },
  { slug: "cursor", name: "Cursor" },
  { slug: "openai", name: "OpenAI" },
  { slug: "vercel", name: "Vercel" },
  { slug: "github", name: "GitHub" },
  { slug: "typescript", name: "TypeScript" },
];

function CopyPromptButton({ label }: { label: string }) {
  const { copied, copy } = useCopy(AGENT_PROMPT);
  return (
    <button type="button" className="btn" onClick={copy} title={AGENT_PROMPT}>
      {copied && <Check size={12} weight="bold" />}
      {copied ? "Copied" : label}
    </button>
  );
}

function InstallLink() {
  const { copied, copy } = useCopy(INSTALL);
  return (
    <button type="button" className="quiet mono" onClick={copy}>
      {copied ? "Copied" : INSTALL}
    </button>
  );
}

function TryIt() {
  const [tab, setTab] = useState<"check" | "rules">("check");
  return (
    <section className="panel">
      <div className="panel-head tabs" role="tablist">
        <button type="button" role="tab" className="tab" aria-selected={tab === "check"} onClick={() => setTab("check")}>
          Live check
        </button>
        <button type="button" role="tab" className="tab" aria-selected={tab === "rules"} onClick={() => setTab("rules")}>
          Rules are just prompts
        </button>
      </div>
      {tab === "check" ? <Playground /> : <Rules />}
    </section>
  );
}

export function App() {
  return (
    <>
      <header className="top">
        <div className="wrap top-inner">
          <a href="/" className="brand">design-sdk</a>
          <div className="row">
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="icon" aria-label="GitHub">
              <BrandMark mark="github" label="GitHub" size={18} />
            </a>
            <CopyPromptButton label="Copy prompt" />
          </div>
        </div>
      </header>

      <main className="wrap">
        <section className="hero">
          <div>
            <h1>Catch AI UI slop in 400ms.</h1>
            <p className="lede">A hook that checks every agent edit. Shell and Python scripts too.</p>
            <div className="row">
              <CopyPromptButton label="Copy prompt for agent" />
              <InstallLink />
            </div>
            <ul className="tools">
              {TOOLS.map((t) => (
                <li key={t.slug} title={t.name}>
                  <BrandMark mark={t.slug} label={t.name} size={16} />
                </li>
              ))}
            </ul>
          </div>
          <Slider />
        </section>

        <TryIt />

        <section>
          <Bench />
          <p className="muted small note">
            Free hosted tier: 150 checks a day, nothing stored. Bring your own <code>AI_GATEWAY_API_KEY</code> to go
            direct, or run <code>--static-only</code> offline.
          </p>
        </section>

        <aside className="memo">
          <h2>Is this life-changing? No.</h2>
          <ul>
            <li>You&apos;re still limited by whatever coding model you&apos;re using.</li>
            <li>
              It&apos;s just a better mechanism than writing meticulous prompts every time or stuffing rules into a skill
              file or <code>CLAUDE.md</code>. Those drift as the context window grows, and nothing scores what got written.
            </li>
            <li>
              It catches the obvious AI tells on every edit, so you stop burning mental bandwidth policing copy, fake badges
              and borders yourself.
            </li>
          </ul>
        </aside>
      </main>

      <footer className="wrap foot">
        <a href={X_URL} target="_blank" rel="noreferrer">
          Made by <BrandMark mark="x" label="X" size={11} /> @nikhilsheoran
        </a>
        <span>·</span>
        <a href={REPO_URL} target="_blank" rel="noreferrer">GitHub</a>
        <span>·</span>
        <span>MIT</span>
      </footer>
    </>
  );
}
