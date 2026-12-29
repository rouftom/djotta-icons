import type { ForwardRefExoticComponent, RefAttributes, SVGProps } from "react";
import type { IconNode, IconOptions } from "./core.js";
export interface DjottaIconProps extends Omit<SVGProps<SVGSVGElement>, "ref" | "color" | "strokeWidth">, IconOptions {
  /** Name read by screen readers. Without a title, the icon stays decorative. */
  title?: string;
}
export type DjottaIcon = ForwardRefExoticComponent<DjottaIconProps & RefAttributes<SVGSVGElement>> & { node: IconNode };
declare const icon: DjottaIcon;
export default icon;
