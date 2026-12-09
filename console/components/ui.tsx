"use client";
import type { ReactNode } from "react";

export function Chip({ kind, children, title }: { kind: "real" | "simulated" | "mixed" | "high" | "normal" | "open" | "done" | "neutral" | "good" | "warn"; children: ReactNode; title?: string }) {
  return <span className={`chip chip-${kind}`} title={title}>{children}</span>;
}

export function Provenance({ value }: { value: "real" | "simulated" | "mixed" }) {
  const text = value === "real" ? "Real data" : value === "simulated" ? "Simulated" : "Mixed: real and simulated";
  const tip = value === "real" ? "Comes from a real public dataset." : value === "simulated" ? "Comes from a simulator with assumed behaviour. Not evidence about real customers." : "Some parts are real and some simulated; the page says which.";
  return <Chip kind={value} title={tip}>{text}</Chip>;
}

export function Loading({ what = "Loading" }: { what?: string }) { return <div className="state" role="status">{what}…</div>; }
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
        <details className="howto" open>
          <summary>How to use this page</summary>
          <ol>{steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
        </details>)}
    </header>
  );
}
