export type Brand = "djotta" | "sarkiai" | "sarkiai-enterprise-agent" | "amana" | "xedu" | "fada";
export declare const palettes: Record<Brand, { name: string; light: [string, string, string]; dark: [string, string, string] }>;
export declare function paletteVars(brand: Brand, theme?: "light" | "dark"): { color: string; "--dj-2": string; "--dj-3": string };
