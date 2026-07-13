import Link from "next/link";
import { Badge, Button, IconButton, LogoMark, SegmentedControl } from "@komodo/ui";
import { Check, ChevronDown, Download, Eye, FileText, PanelRight, Share2 } from "lucide-react";

export type WorkspaceMode = "write" | "preview";

export function StudioTopbar({
  title,
  mode,
  onModeChange,
  rightOpen,
  onToggleRight,
}: {
  title: string;
  mode: WorkspaceMode;
  onModeChange: (mode: WorkspaceMode) => void;
  rightOpen: boolean;
  onToggleRight: () => void;
}) {
  return (
    <header className="studio-topbar">
      <div className="studio-topbar__left">
        <Link href="/" className="studio-logo">
          <LogoMark size={25} />
        </Link>
        <span className="crumb-separator">/</span>
        <button className="book-crumb">
          <span>{title}</span>
          <ChevronDown size={13} />
        </button>
        <Badge tone="green">
          <Check size={11} /> Saved
        </Badge>
      </div>
      <SegmentedControl
        value={mode}
        onChange={onModeChange}
        ariaLabel="Workspace mode"
        items={[
          { value: "write", label: "Write", icon: <FileText size={13} /> },
          { value: "preview", label: "Preview", icon: <Eye size={13} /> },
        ]}
      />
      <div className="studio-topbar__right">
        <IconButton label="Share book">
          <Share2 size={16} />
        </IconButton>
        <IconButton
          label={rightOpen ? "Close side panel" : "Open side panel"}
          className={rightOpen ? "is-active" : ""}
          onClick={onToggleRight}
        >
          <PanelRight size={16} />
        </IconButton>
        <Button variant="dark" size="sm">
          <Download size={14} /> Export <ChevronDown size={13} />
        </Button>
      </div>
    </header>
  );
}
