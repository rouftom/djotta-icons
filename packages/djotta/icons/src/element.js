import { toSvg } from "./core.js";
import { nodes } from "./data.js";

/** <dj-icon name="robot" size="24"></dj-icon>: for pages without React. */
export class DjIconElement extends (globalThis.HTMLElement ?? class {}) {
  static observedAttributes = ["name", "size", "color", "secondary", "accent", "stroke-width", "label"];
  connectedCallback() { this.draw(); }
  attributeChangedCallback() { if (this.isConnected) this.draw(); }
  draw() {
    const a = (n) => this.getAttribute(n) ?? undefined;
    const node = nodes[a("name")];
    this.style.display = "inline-flex";
    this.innerHTML = node ? toSvg(node, { size: a("size"), color: a("color"), secondary: a("secondary"), accent: a("accent"), strokeWidth: a("stroke-width"), title: a("label"), animated: !globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches }) : "";
  }
}
if (globalThis.customElements && !customElements.get("dj-icon")) customElements.define("dj-icon", DjIconElement);
