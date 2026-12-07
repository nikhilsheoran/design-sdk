import { motion } from "motion/react";
import { Check } from "@phosphor-icons/react";
import { BeforeAfter } from "./components/BeforeAfter";
import { BrandMark } from "./components/BrandMark";
import { CopyCommand, INSTALL_CMD, useCopy } from "./components/CopyCommand";
import { Compare } from "./sections/Compare";
import { ConfigBuilder } from "./sections/ConfigBuilder";
import { Playground } from "./sections/Playground";
import type { BrandSlug } from "./brandPaths";

const REPO_URL = "https://github.com/nikhilsheoran/design-sdk";

const NAV_LINKS = [
  { href: "#demo", label: "Demo" },
  { href: "#compare", label: "Compare" },
  { href: "#config", label: "Config" },
];

const WORKS_WITH: { slug: BrandSlug; name: string }[] = [
  { slug: "claude", name: "Claude Code" },
  { slug: "cursor", name: "Cursor" },
  { slug: "openai", name: "OpenAI Codex" },
  { slug: "vercel", name: "Vercel" },
  { slug: "github", name: "GitHub" },
  { slug: "typescript", name: "TypeScript SDK" },
];

function Logo() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
      <rect width="22" height="22" rx="6" fill="#111110" />
      <path d="M11 0h5a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6h-5z" fill="#3074fe" />
      <rect x="10.25" y="4" width="1.5" height="14" rx=".75" fill="#fff" />
    </svg>
  );
}

function Nav() {
  const { copied, copy } = useCopy(INSTALL_CMD);
  return (
    <header className="nav">
      <div className="container nav-inner">
        <a href="#top" className="brand">
          <Logo />
          <span>design-sdk</span>
        </a>

        <nav className="nav-links" aria-label="Sections">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>

        <div className="nav-right">
          <a href={REPO_URL} target="_blank" rel="noreferrer" className="icon-btn" aria-label="GitHub">
            <BrandMark mark="github" label="GitHub" size={18} />
          </a>
          <motion.button
            type="button"
            className="btn-primary btn-sm"
            onClick={copy}
            whileTap={{ scale: 0.96 }}
            title={`Copy ${INSTALL_CMD}`}
          >
            {copied && <Check size={13} weight="bold" />}
            <span>{copied ? "Copied" : "Install"}</span>
          </motion.button>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section id="top" className="hero">
      <div className="container">
        <motion.div
          className="hero-copy"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <h1>Stop coding agents from shipping AI slop.</h1>
          <p className="lede">
            Catches UI smells on every agent edit in about 400ms, even files written from shell or Python.
          </p>
          <div className="hero-actions">
            <CopyCommand />
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="btn-secondary">
              <BrandMark mark="github" label="GitHub" size={15} />
              <span>View source</span>
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <BeforeAfter />
        </motion.div>

        <div className="works-with">
          <span className="muted-sm">Works with</span>
          <ul>
            {WORKS_WITH.map((b) => (
              <li key={b.slug} className="works-icon" data-tip={b.name}>
                <BrandMark mark={b.slug} label={b.name} size={19} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function App() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <div className="container">
          <Playground />
          <Compare />
          <ConfigBuilder />
        </div>
      </main>
      <footer className="footer">
        <div className="container footer-inner">
          <span>design-sdk · MIT</span>
          <a href={REPO_URL} target="_blank" rel="noreferrer">
            <BrandMark mark="github" label="GitHub" size={15} />
            <span>GitHub</span>
          </a>
        </div>
      </footer>
    </>
  );
}
