import { BRAND_PATHS } from "../brandPaths";
import type { BrandMarkId } from "../presets";

export function BrandMark({
  mark,
  size = 18,
  label,
}: {
  mark: BrandMarkId;
  size?: number;
  label: string;
}) {
  if (typeof mark === "object") {
    return (
      <span
        className="monogram"
        style={{ width: size + 4, height: size + 4, fontSize: size * 0.62 }}
        role="img"
        aria-label={label}
      >
        {mark.monogram}
      </span>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      role="img"
      aria-label={label}
    >
      <path d={BRAND_PATHS[mark]} />
    </svg>
  );
}
