import type { ReactElement } from "react";
import type { DjottaIcon, DjottaIconProps } from "./icon.js";
export type Effect = "trace" | "appear" | "bounce" | "beat" | "spin";
export declare function DjAnimated(props: Omit<DjottaIconProps, "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart" | "style"> & { icon: Pick<DjottaIcon, "node">; effect?: Effect; delay?: number; style?: Record<string, string | number> }): ReactElement;
