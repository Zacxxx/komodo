import type { CSSProperties } from "react";
import type { Chapter, DesignTokens } from "@komodo/book-model";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Maximize2, Minus, Plus } from "lucide-react";
import { IconButton } from "@komodo/ui";

export function PagePreview({ chapter, design }: { chapter: Chapter; design: DesignTokens }) {
  const style = {
    "--preview-paper": design.paper,
    "--preview-ink": design.ink,
    "--preview-accent": design.accent,
    "--preview-body-size": `${design.bodySize}px`,
    "--preview-leading": design.lineHeight,
    "--preview-margin": `${design.pageMargin}px`,
    "--preview-paragraph-gap": `${design.paragraphGap}px`,
    "--preview-title-scale": design.titleScale,
  } as CSSProperties;
  return (
    <section className="preview-pane" style={style}>
      <div className="preview-toolbar">
        <span>Print preview</span>
        <div>
          <span className="preview-resolution">A5 · 148 × 210 mm</span>
          <IconButton label="Zoom out">
            <Minus size={13} />
          </IconButton>
          <b>78%</b>
          <IconButton label="Zoom in">
            <Plus size={13} />
          </IconButton>
          <IconButton label="Fit page">
            <Maximize2 size={13} />
          </IconButton>
        </div>
      </div>
      <div className="preview-stage">
        <article
          className={`paper-page paper-page--${chapter.master} paper-page--${design.displayFont}`}
        >
          <div className="paper-page__folio">
            <span>The Atlas of Small Things</span>
            <b>17</b>
          </div>
          <div className="paper-page__content">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {normalizeDirectives(chapter.content)}
            </ReactMarkdown>
          </div>
          <div className="paper-page__crop paper-page__crop--tl" />
          <div className="paper-page__crop paper-page__crop--br" />
        </article>
        <span className="page-shadow-label">Page 17 of 86</span>
      </div>
    </section>
  );
}

function normalizeDirectives(content: string) {
  return content.replace(/::: figure\n([\s\S]*?)\n:::/g, (_, body: string) => {
    const caption = body.match(/caption:\s*(.+)/)?.[1] ?? "Illustration";
    const layout = body.match(/layout:\s*(.+)/)?.[1] ?? "standard";
    return `\n> **Figure · ${layout}**  \n> ${caption}\n`;
  });
}
