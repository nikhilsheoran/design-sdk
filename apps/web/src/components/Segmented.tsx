import type { CSSProperties, ReactNode } from "react";

export interface SegmentOption<T extends string> {
  value: T;
  label: ReactNode;
}

/**
 * Fully-rounded segmented pill. Segments share one width so the glossy thumb
 * can glide between them with a pure CSS transform.
 */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  mode = "tabs",
  className = "",
}: {
  options: SegmentOption<T>[];
  value: T | string;
  onChange: (value: T) => void;
  label: string;
  mode?: "tabs" | "radio";
  className?: string;
}) {
  const index = options.findIndex((o) => o.value === value);
  const style = { "--n": options.length, "--i": Math.max(index, 0) } as CSSProperties;

  return (
    <div
      className={`seg ${className}`}
      role={mode === "tabs" ? "tablist" : "radiogroup"}
      aria-label={label}
      data-value={index < 0 ? "none" : value}
      style={style}
    >
      <span className="seg-thumb" aria-hidden />
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            className="seg-btn"
            role={mode === "tabs" ? "tab" : "radio"}
            {...(mode === "tabs" ? { "aria-selected": on } : { "aria-checked": on })}
            onClick={() => onChange(o.value)}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
