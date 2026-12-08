import { Fragment, useState } from "react";
import type { ReactNode } from "react";
import { Check, Copy } from "@phosphor-icons/react";
import { BrandMark } from "./components/BrandMark";
import { Segmented } from "./components/Segmented";
import { Slider } from "./components/Slider";
import { Tile } from "./components/Tile";
import { useCopy } from "./components/useCopy";
import { HERO_SCENARIOS } from "./DemoFixtures";
import { Bench } from "./sections/Bench";
import { Playground } from "./sections/Playground";
import { Rules } from "./sections/Rules";
import type { BrandSlug } from "./brandPaths";

const REPO_URL = "https://github.com/nikhilsheoran/design-sdk";
const X_URL = "https://x.com/nikhilsheoran";
const INSTALL = "npx designsdk init";
const AGENT_PROMPT = `Install design-sdk in this repo (${REPO_URL}): run ${INSTALL}, wire the hooks, and tune design.config.json for this project.`;

const TOOLS: { slug: BrandSlug; name: string; color: string }[] = [
  { slug: "claude", name: "Claude Code", color: "#d97757" },
  { slug: "cursor", name: "Cursor", color: "#111110" },
  { slug: "openai", name: "Codex", color: "#111110" },
  { slug: "vercel", name: "Vercel", color: "#111110" },
  { slug: "github", name: "GitHub", color: "#111110" },
  { slug: "typescript", name: "TypeScript", color: "#3178c6" },
];

/** Hero keywords that drive the before/after stage. */
const KEYWORDS = [
  { label: "leaked copy", scenario: "billing" },
  { label: "slop heroes", scenario: "hero" },
  { label: "fake badges", scenario: "status" },
];

function CopyButton({ text, className, children }: { text: string; className: string; children: ReactNode }) {
  const { copied, copy } = useCopy(text);
  return (
    <button type="button" className={className} onClick={copy} title={text}>
      {copied ? <Check size={13} weight="bold" /> : <Copy size={13} weight="bold" />}
      <span>{copied ? "Copied" : children}</span>
    </button>
  );
}

function Keyword({ label, active, onPick }: { label: string; active: boolean; onPick: () => void }) {
  return (
    <button
      type="button"
      className="kw"
      aria-pressed={active}
      onMouseEnter={onPick}
      onFocus={onPick}
      onClick={onPick}
    >
      {label}
    </button>
  );
}

function Workbench() {
  const [tab, setTab] = useState<"check" | "rules">("check");
  return (
    <div className="bench-stage">
      <div className="bench-head">
        <Segmented
          label="Workbench"
          options={[
            { value: "check", label: "Live check" },
            { value: "rules", label: "Rules are just prompts" },
          ]}
          value={tab}
          onChange={setTab}
        />
      </div>
      {tab === "check" ? <Playground /> : <Rules />}
    </div>
  );
}

export function App() {
  const [scenario, setScenario] = useState(0);
  const activeId = HERO_SCENARIOS[scenario].id;

  return (
    <>
      <div className="sky" aria-hidden />

      <header className="top">
        <div className="wrap top-inner">
          <a href="/" className="brand">
            design-sdk
          </a>
          <div className="top-actions">
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="top-link">
              GitHub
            </a>
            <CopyButton text={AGENT_PROMPT} className="btn primary sm">
              Copy prompt
            </CopyButton>
          </div>
        </div>
      </header>

      <main>
        <section className="wrap hero">
          <div className="hero-copy">
            <h1>
              Catch AI UI slop <span className="mute">in 400ms.</span>
            </h1>
            <p className="lede">
              A hook that checks every agent edit for{" "}
              {KEYWORDS.map((k, i) => (
                <Fragment key={k.scenario}>
                  <span className="kw-wrap">
                    <Keyword
                      label={k.label}
                      active={activeId === k.scenario}
                      onPick={() => setScenario(HERO_SCENARIOS.findIndex((s) => s.id === k.scenario))}
                    />
                    {i === 0 ? "," : i === 1 ? "" : "."}
                  </span>
                  {i === 0 ? " " : i === 1 ? " and " : ""}
                </Fragment>
              ))}{" "}
              Shell and Python scripts too.
            </p>
            <div className="cta-row">
              <CopyButton text={AGENT_PROMPT} className="btn primary">
                Copy prompt for agent
              </CopyButton>
              <CopyButton text={INSTALL} className="btn soft mono">
                {INSTALL}
              </CopyButton>
            </div>
            <div className="works">
              <ul className="tiles">
                {TOOLS.map((t) => (
                  <li key={t.slug}>
                    <Tile title={t.name} color={t.color}>
                      <BrandMark mark={t.slug} label={t.name} size={17} />
                    </Tile>
                  </li>
                ))}
              </ul>
              <span className="works-note">Hooks into Claude Code, Cursor and Codex.</span>
            </div>
          </div>
          <Slider active={scenario} onChange={setScenario} />
        </section>

        <section className="wrap block">
          <div className="block-head">
            <h2>
              Try it on your own component. <span className="mute">Or write the rule in plain English.</span>
            </h2>
          </div>
          <Workbench />
        </section>

        <section className="wrap block">
          <div className="block-head split-head">
            <h2>
              Decision models, not chat models. <span className="mute">Same 12 smells, a fraction of the wait.</span>
            </h2>
            <p className="legend">Caught · p50 per file · Cost</p>
          </div>
          <Bench />
          <p className="note">
            Free hosted tier: 150 checks a day, nothing stored. Bring your own <code>AI_GATEWAY_API_KEY</code> to go
            direct, or run <code>--static-only</code> offline.
          </p>
        </section>

        <section className="wrap memo">
          <h2>
            Is this life-changing? <span className="mute">No.</span>
          </h2>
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
        </section>
      </main>

      <footer className="foot">
        <div className="wrap foot-row">
          <a href={X_URL} target="_blank" rel="noreferrer">
            Made by <BrandMark mark="x" label="X" size={12} /> @nikhilsheoran
          </a>
          <span aria-hidden>·</span>
          <a href={REPO_URL} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <span aria-hidden>·</span>
          <span>MIT</span>
        </div>
        <div className="foot-mark" aria-hidden>
          design-sdk
        </div>
      </footer>
    </>
  );
}
