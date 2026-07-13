"use client";

import { useState } from "react";
import type { AgentProposal } from "@komodo/book-model";
import { Badge, Button, IconButton } from "@komodo/ui";
import {
  ArrowUp,
  Bot,
  Check,
  CheckCircle2,
  ChevronRight,
  FileDiff,
  LoaderCircle,
  Sparkles,
  WandSparkles,
  X,
} from "lucide-react";

const proposal: AgentProposal = {
  id: "proposal-monumental",
  title: "A more monumental chapter rhythm",
  rationale:
    "The current hierarchy is quiet but compressed. More air above the title and a stronger scale contrast will make each chapter opening feel deliberate while preserving the body setting.",
  commands: [
    { type: "design.token.set", token: "titleScale", value: 4.2 },
    { type: "design.token.set", token: "pageMargin", value: 68 },
    { type: "design.token.set", token: "paragraphGap", value: 16 },
  ],
  impact: { pages: "+2 estimated", textChanges: "None", affected: "5 chapter openers" },
};

export function AgentPanel({
  onClose,
  onApply,
}: {
  onClose: () => void;
  onApply: (proposal: AgentProposal) => void;
}) {
  const [input, setInput] = useState("");
  const [submitted, setSubmitted] = useState(true);
  const [working, setWorking] = useState(false);
  const [applied, setApplied] = useState(false);

  const submit = () => {
    if (!input.trim()) return;
    setWorking(true);
    setSubmitted(false);
    window.setTimeout(() => {
      setWorking(false);
      setSubmitted(true);
    }, 900);
  };

  return (
    <aside className="agent-panel">
      <header>
        <div>
          <span className="agent-avatar">
            <Sparkles size={14} />
          </span>
          <div>
            <strong>Komodo agent</strong>
            <small>
              <i /> Book operator
            </small>
          </div>
        </div>
        <IconButton label="Close agent" onClick={onClose}>
          <X size={16} />
        </IconButton>
      </header>
      <div className="agent-thread">
        <div className="agent-intro">
          <Bot size={20} />
          <h3>
            Work on the book,
            <br />
            not around it.
          </h3>
          <p>
            I can edit content, layout, theme, structure, and production settings. Every change is
            previewed and reversible.
          </p>
          <div className="prompt-chips">
            <button
              onClick={() =>
                setInput(
                  "Make the chapter openings feel more monumental without changing the body text.",
                )
              }
            >
              Strengthen chapter openings <ChevronRight size={13} />
            </button>
            <button
              onClick={() => setInput("Find layout problems and propose the smallest fixes.")}
            >
              Run a visual audit <ChevronRight size={13} />
            </button>
            <button
              onClick={() => setInput("Create a restrained 1970s scientific manual direction.")}
            >
              Explore a visual direction <ChevronRight size={13} />
            </button>
          </div>
        </div>
        {working && (
          <div className="agent-working">
            <LoaderCircle className="spin" size={14} />
            <span>Inspecting page masters and typography…</span>
          </div>
        )}
        {submitted && (
          <>
            <div className="chat-message chat-message--user">
              Make the chapter openings feel more monumental without changing the body text.
            </div>
            <div className="tool-trace">
              <span>
                <Check size={11} /> Inspected <b>chapter-opener</b>
              </span>
              <span>
                <Check size={11} /> Compared 5 affected pages
              </span>
              <span>
                <Check size={11} /> Rendered proposal branch
              </span>
            </div>
            <div className="chat-message chat-message--agent">
              <p>{proposal.rationale}</p>
              <section className="proposal-card">
                <header>
                  <WandSparkles size={15} />
                  <div>
                    <strong>{proposal.title}</strong>
                    <small>3 proposed operations</small>
                  </div>
                </header>
                <ul>
                  <li>
                    <span>Title scale</span>
                    <b>
                      3.4× <ChevronRight size={11} /> 4.2×
                    </b>
                  </li>
                  <li>
                    <span>Top breathing room</span>
                    <b>+12 px</b>
                  </li>
                  <li>
                    <span>Paragraph rhythm</span>
                    <b>
                      14 <ChevronRight size={11} /> 16 px
                    </b>
                  </li>
                </ul>
                <div className="proposal-impact">
                  <span>
                    <small>Pages</small>
                    {proposal.impact.pages}
                  </span>
                  <span>
                    <small>Text</small>
                    {proposal.impact.textChanges}
                  </span>
                  <span>
                    <small>Affected</small>
                    {proposal.impact.affected}
                  </span>
                </div>
                <footer>
                  <button>
                    <FileDiff size={14} /> View diff
                  </button>
                  <Button
                    size="sm"
                    variant={applied ? "secondary" : "dark"}
                    disabled={applied}
                    onClick={() => {
                      onApply(proposal);
                      setApplied(true);
                    }}
                  >
                    {applied ? (
                      <>
                        <CheckCircle2 size={14} /> Applied
                      </>
                    ) : (
                      "Apply proposal"
                    )}
                  </Button>
                </footer>
              </section>
            </div>
          </>
        )}
      </div>
      <form
        className="agent-composer"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask Komodo to change anything…"
          rows={3}
        />
        <div>
          <span>
            <Badge tone="lavender">Proposal mode</Badge>
          </span>
          <button type="submit" aria-label="Send message" disabled={!input.trim()}>
            <ArrowUp size={16} />
          </button>
        </div>
      </form>
    </aside>
  );
}
