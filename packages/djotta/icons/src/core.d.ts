export type Role = 0 | 1 | 2;
/** Motion of a path (loaders): fixed attributes, animated path attributes, SVG animation tags. */
export interface IconMotion { a?: Record<string, string>; d?: Record<string, string>; m?: [tag: string, attrs: Record<string, string>][] }
export type IconNode = [d: string, width: number, role: Role, motion?: IconMotion][];
export interface IconOptions {
  /** Size in px or any CSS length. Default: 24. */
  size?: number | string;
  /** Main stroke color. Default: the text color (currentColor). */
  color?: string;
  /** Detail color. Default: --dj-2, otherwise the main color. */
  secondary?: string;
  /** Accent color. Default: --dj-3, otherwise the main color. */
  accent?: string;
  /** Stroke width on the 24 grid. Default: 2. */
  strokeWidth?: number | string;
  /** Keeps the same on-screen width whatever the size. */
  absoluteStrokeWidth?: boolean;
  /** Loaders only: `false` freezes the animation. Default: true. */
  animated?: boolean;
}
export declare const COLORS: string[];
export declare function colors(o?: Pick<IconOptions, "color" | "secondary" | "accent">): [string, string, string];
export declare function strokeScale(o?: Pick<IconOptions, "size" | "strokeWidth" | "absoluteStrokeWidth">): number;
export declare function roundTo(n: number): number;
export declare function toSvg(node: IconNode, options?: IconOptions & { title?: string; className?: string }): string;
