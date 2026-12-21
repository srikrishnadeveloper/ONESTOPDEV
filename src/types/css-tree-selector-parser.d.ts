declare module "css-tree/selector-parser" {
  import type { CssNode } from "css-tree";
  export default function parseSelector(text: string): CssNode;
}
