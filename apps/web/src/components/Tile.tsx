import type { ReactNode } from "react";

/** Soft, slightly inflated pillow-relief tile that holds a brand mark. */
export function Tile({
  children,
  size = 34,
  color,
  title,
}: {
  children: ReactNode;
  size?: number;
  color?: string;
  title?: string;
}) {
  return (
    <span className="tile" style={{ width: size, height: size, color }} title={title}>
      {children}
    </span>
  );
}
