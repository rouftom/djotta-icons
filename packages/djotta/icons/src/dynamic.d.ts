import type { ForwardRefExoticComponent, ReactNode, RefAttributes } from "react";
import type { DjottaIconProps } from "./icon.js";
import type { IconName } from "./data.js";
export declare const DjIcon: ForwardRefExoticComponent<DjottaIconProps & { name: IconName | (string & {}); fallback?: ReactNode } & RefAttributes<SVGSVGElement>>;
export declare function exists(name: string): name is IconName;
