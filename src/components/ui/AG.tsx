"use client";
/**
 * AG — the one adaptive Liquid Glass system. Every glass element goes through AG; nothing else styles a glass background.
 *   kind="photo"   over a photo: material and glyph sampled from the pixels under it (lib/design/adaptive-glass)
 *   kind="surface" over the page or scrolling content: frosted cream from the page, never white
 *   kind="primary" the one filled action per screen: navy glass, white text
 * glisse supplies refraction, rim light and the press (light + stretch). Tokens: --ag-* in tokens.css.
 */
import { Glass } from "glisse";
import type { ComponentProps, ReactNode } from "react";

const NAVY = "#1D1F42";
export type AGKind = "photo" | "surface" | "primary";

type Props = Omit<ComponentProps<typeof Glass>, "variant" | "tint" | "interactive"> & {
  kind?: AGKind;
  /** no press light/stretch (labels, badges) */
  still?: boolean;
  /** key of a [data-ag-host] photo this glass floats over (outside the host's DOM) */
  over?: string;
  children?: ReactNode;
};

export function AG({ kind = "surface", still, over, className = "", children, ...p }: Props) {
  return (
    <Glass
      interactive={!still}
      className={className}
      variant={kind === "primary" ? "regular" : "clear"}
      data-ag={kind}
      data-ag-over={over}
      {...(kind === "primary" ? { tint: NAVY } : {})}
      {...p}
    >
      {children}
    </Glass>
  );
}
