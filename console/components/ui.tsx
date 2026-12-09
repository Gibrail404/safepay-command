"use client";
import type { ReactNode } from "react";
import Link from "next/link";

export function Chip({ kind, children, title }: { kind: "real" | "simulated" | "mixed" | "high" | "normal" | "open" | "done" | "neutral" | "good" | "warn"; children: ReactNode; title?: string }) {
  return <span className={`chip chip-${kind}`} title={title}>{children}</span>;
}

export function Provenance({ value }: { value: "real" | "simulated" | "mixed" }) {
  const text = value === "real" ? "Real data" : value === "simulated" ? "Simulated" : "Mixed: real and simulated";
  const tip = value === "real" ? "Comes from a real public dataset." : value === "simulated" ? "Comes from a simulator with assumed behaviour. Not evidence about real customers." : "Some parts are real and some simulated; the page says which.";
  return <Chip kind={value} title={tip}>{text}</Chip>;
}

export function Loading({ what = "Loading", lines = 3 }: { what?: string; lines?: number }) {
  const label = what.replace(/[….]+$/, "");
  return (
    <div className="loader" role="status" aria-live="polite">
      <div className="loader-top"><span className="spinner" aria-hidden="true" /><span className="loader-label">{label}</span></div>
      <div className="skel" aria-hidden="true">{Array.from({ length: lines }, (_, i) => <span key={i} style={{ width: `${92 - i * 14}%` }} />)}</div>
    </div>
  );
}
export function Empty({ children }: { children: ReactNode }) { return <div className="state empty">{children}</div>; }
export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return <div className="state error" role="alert"><p>{message}</p>{onRetry && <button type="button" className="btn" onClick={onRetry}>Try again</button>}</div>;
}
export function Card({ title, children, aside }: { title?: string; children: ReactNode; aside?: ReactNode }) {
  return <section className="card">{(title || aside) && <header className="card-head"><h2>{title}</h2>{aside}</header>}{children}</section>;
}
export function Stat({ label, value }: { label: string; value: ReactNode }) { return <div className="stat"><div className="stat-value">{value}</div><div className="stat-label">{label}</div></div>; }

/** Every page starts the same way: what this page is, where its data comes from, and how to use it, in plain words. */
export function PageHeader({ title, lede, source, steps }: { title: string; lede: ReactNode; source?: ReactNode; steps?: ReactNode[] }) {
  return (
    <header className="page-head">
      <h1>{title}</h1>
      <p className="lede">{lede}</p>
      {source && <p className="source"><span className="source-tag">Data</span> {source}</p>}
      {steps && steps.length > 0 && (
        <details className="howto">
          <summary>How to use this page</summary>
          <ol>{steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
        </details>)}
    </header>
  );
}

export function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="logo">
      <defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5b8cff" /><stop offset="1" stopColor="#7c4dff" /></linearGradient></defs>
      <rect width="64" height="64" rx="15" fill="url(#lg)" />
      <path d="M32 11l16 6v13c0 10.5-6.8 17.6-16 21-9.2-3.4-16-10.5-16-21V17z" fill="#fff" fillOpacity=".18" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
      <path d="M24 31.5l6 6 11-12" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
export const ICONS = { doc: "M4 4h16v16H4zM8 9h8M8 13h8M8 17h5", shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z", check: "M5 13l4 4L19 7", link: "M10 14a4 4 0 010-6l2-2a4 4 0 016 6l-1 1M14 10a4 4 0 010 6l-2 2a4 4 0 01-6-6l1-1", pulse: "M3 12h4l3-8 4 16 3-8h4", chart: "M5 20V10M12 20V4M19 20v-7" };

export function Kpi({ icon, tone, value, label, sub }: { icon: string; tone: "blue" | "green" | "orange" | "violet"; value: ReactNode; label: string; sub?: ReactNode }) {
  return (
    <div className={`kpi kpi-${tone}`}>
      <span className="kpi-icon"><Icon d={icon} /></span>
      <div><div className="kpi-value">{value}</div><div className="kpi-label">{label}</div>{sub && <div className="kpi-sub">{sub}</div>}</div>
    </div>
  );
}

export function EmptyViz({ icon, title, text, href, cta }: { icon: string; title: string; text: string; href: string; cta: string }) {
  return (
    <div className="empty-viz">
      <span className="empty-icon"><Icon d={icon} /></span>
      <strong>{title}</strong>
      <p>{text}</p>
      <Link href={href} className="btn primary">{cta}</Link>
    </div>
  );
}
