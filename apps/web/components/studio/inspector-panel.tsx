import type { ActivityItem, DesignTokens } from "@komodo/book-model";
import { activity } from "@komodo/book-model";
import { Badge, Button } from "@komodo/ui";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Circle,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Type,
} from "lucide-react";

export function InspectorPanel({
  design,
  onTokenChange,
  onOpenAgent,
}: {
  design: DesignTokens;
  onTokenChange: <K extends keyof DesignTokens>(token: K, value: DesignTokens[K]) => void;
  onOpenAgent: () => void;
}) {
  return (
    <aside className="inspector">
      <div className="inspector__agent-callout">
        <div>
          <Sparkles size={15} />
          <span>Design with Komodo</span>
        </div>
        <p>Ask the agent to explore a direction, balance a page, or fix production issues.</p>
        <Button size="sm" onClick={onOpenAgent}>
          Open agent
        </Button>
      </div>
      <InspectorSection icon={<Palette size={14} />} title="Theme">
        <button className="theme-select">
          <span>
            <i style={{ background: design.accent }} /> Quiet editorial
          </span>
          <ChevronDown size={13} />
        </button>
        <div className="swatches">
          <button
            className="is-active"
            style={{ background: "#8067a8" }}
            aria-label="Lavender accent"
            onClick={() => onTokenChange("accent", "#8067a8")}
          />
          <button
            style={{ background: "#9c795e" }}
            aria-label="Clay accent"
            onClick={() => onTokenChange("accent", "#9c795e")}
          />
          <button
            style={{ background: "#66755f" }}
            aria-label="Sage accent"
            onClick={() => onTokenChange("accent", "#66755f")}
          />
          <button
            style={{ background: "#334b68" }}
            aria-label="Blue accent"
            onClick={() => onTokenChange("accent", "#334b68")}
          />
        </div>
      </InspectorSection>
      <InspectorSection icon={<Type size={14} />} title="Typography">
        <label className="field-label">
          <span>Display style</span>
          <select
            value={design.displayFont}
            onChange={(event) =>
              onTokenChange("displayFont", event.target.value as DesignTokens["displayFont"])
            }
          >
            <option value="serif">Editorial serif</option>
            <option value="sans">Modern sans</option>
          </select>
        </label>
        <RangeField
          label="Body size"
          value={design.bodySize}
          min={8}
          max={15}
          step={0.5}
          unit="pt"
          onChange={(value) => onTokenChange("bodySize", value)}
        />
        <RangeField
          label="Line height"
          value={design.lineHeight}
          min={1.2}
          max={2}
          step={0.02}
          onChange={(value) => onTokenChange("lineHeight", value)}
        />
        <RangeField
          label="Title scale"
          value={design.titleScale}
          min={2}
          max={5}
          step={0.1}
          unit="×"
          onChange={(value) => onTokenChange("titleScale", value)}
        />
      </InspectorSection>
      <InspectorSection icon={<SlidersHorizontal size={14} />} title="Page">
        <RangeField
          label="Margins"
          value={design.pageMargin}
          min={28}
          max={84}
          step={2}
          unit="px"
          onChange={(value) => onTokenChange("pageMargin", value)}
        />
        <RangeField
          label="Paragraph gap"
          value={design.paragraphGap}
          min={6}
          max={28}
          step={1}
          unit="px"
          onChange={(value) => onTokenChange("paragraphGap", value)}
        />
      </InspectorSection>
      <InspectorSection icon={<CheckCircle2 size={14} />} title="Preflight" badge="3">
        <ul className="preflight-list">
          <li>
            <AlertTriangle size={13} />
            <span>
              <strong>Figure resolution</strong>
              <small>Borrowed Light · p. 21</small>
            </span>
          </li>
          <li>
            <Circle size={13} />
            <span>
              <strong>Widow line</strong>
              <small>Objects That Remember · p. 34</small>
            </span>
          </li>
          <li>
            <Circle size={13} />
            <span>
              <strong>Missing alt text</strong>
              <small>Walking Lines · p. 48</small>
            </span>
          </li>
        </ul>
      </InspectorSection>
      <InspectorSection icon={<RotateCcw size={14} />} title="Recent changes">
        <ActivityList items={activity} />
      </InspectorSection>
    </aside>
  );
}

function InspectorSection({
  icon,
  title,
  badge,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  badge?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="inspector-section">
      <header>
        <div>
          {icon}
          <span>{title}</span>
          {badge && <Badge tone="amber">{badge}</Badge>}
        </div>
        <ChevronDown size={13} />
      </header>
      <div className="inspector-section__body">{children}</div>
    </section>
  );
}

function RangeField({
  label,
  value,
  min,
  max,
  step,
  unit = "",
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="range-field">
      <span>
        <span>{label}</span>
        <output>
          {value}
          {unit}
        </output>
      </span>
      <input
        type="range"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

function ActivityList({ items }: { items: ActivityItem[] }) {
  return (
    <ul className="activity-list">
      {items.map((item) => (
        <li key={item.id}>
          <i className={`tone-${item.tone}`} />
          <span>
            <strong>{item.action}</strong>
            <small>{item.detail}</small>
          </span>
          <time>{item.at}</time>
        </li>
      ))}
    </ul>
  );
}
