import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy } from "@phosphor-icons/react";

export const INSTALL_CMD = "npx designsdk init";

export function useCopy(text: string) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function copy() {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1600);
  }

  return { copied, copy };
}

const iconSwap = {
  initial: { opacity: 0, scale: 0.4, rotate: -30 },
  animate: { opacity: 1, scale: 1, rotate: 0 },
  exit: { opacity: 0, scale: 0.4, rotate: 30 },
  transition: { type: "spring", stiffness: 700, damping: 32 },
} as const;

export function CopyCommand() {
  const { copied, copy } = useCopy(INSTALL_CMD);

  return (
    <div className="cmd-wrap">
      <AnimatePresence>
        {copied && (
          <motion.span
            className="cmd-toast"
            initial={{ opacity: 0, y: 6, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 600, damping: 30 }}
          >
            <Check size={12} weight="bold" />
            Copied to clipboard
          </motion.span>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        className="cmd"
        onClick={copy}
        whileTap={{ scale: 0.97 }}
        transition={{ type: "spring", stiffness: 600, damping: 30 }}
        aria-label={`Copy install command: ${INSTALL_CMD}`}
      >
        <span className="cmd-prompt">$</span>
        <span className="cmd-text">{INSTALL_CMD}</span>
        <span className={`cmd-icon ${copied ? "is-copied" : ""}`}>
          <AnimatePresence mode="popLayout" initial={false}>
            {copied ? (
              <motion.span key="check" className="cmd-icon-inner" {...iconSwap}>
                <Check size={15} weight="bold" />
              </motion.span>
            ) : (
              <motion.span key="copy" className="cmd-icon-inner" {...iconSwap}>
                <Copy size={15} />
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      </motion.button>
    </div>
  );
}
