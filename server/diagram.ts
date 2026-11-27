import { PeleError, render } from "pele";
import { escapeTags } from "../shared/diagram";

/** Mermaid source as an SVG drawn by Pele, or null when Pele can't read it (the chat then shows the source). */
export function renderDiagramSvg({ source }: { source: string }) {
  try {
    const r = render(escapeTags(source), { links: false, images: false });
    return { svg: r.svg, width: Math.ceil(r.width), height: Math.ceil(r.height) };
  } catch (error) {
    if (error instanceof PeleError) return null;
    throw error;
  }
}
