"use client";
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useConfig } from "@/components/providers";
import { useApi, type Overview } from "@/lib/api";
import { Chip, ErrorBox, Loading } from "@/components/ui";

const OUTCOME = [["allow", "Allowed", "#16a36a"], ["warn", "Warned", "#e0a02a"], ["hold", "Held for review", "#e5663d"], ["block", "Blocked", "#c2314d"]] as const;
const REASON: Record<string, string> = { LARGE_AMOUNT: "Large amount", NEW_PAYEE_LARGE_AMOUNT: "New payee, large amount", MODEL_RISK_ELEVATED: "Model risk elevated", MODEL_RISK_HIGH: "Model risk high", THIRD_PARTY_INSTRUCTED_NEW_PAYEE: "Someone told the customer to pay a new payee", PRESSURE_OR_SECRECY: "Pressure or secrecy", UNKNOWN_PAYEE_CLAIM: "Customer does not know the payee", SCREENING_HIT_CONFIRMED: "Sanctions match" };
const KIND_COLOR: Record<string, string> = { "case.imported": "#8a96ad", "case.investigated": "#4f7cff", "case.dispositioned": "#16a36a", decision: "#e5663d", event: "#9b59b6" };
const KIND_LABEL: Record<string, string> = { "case.imported": "Cases imported", "case.investigated": "Investigated", "case.dispositioned": "Decided", decision: "Payment decisions", event: "Events" };

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;

function Kpi({ icon, tone, value, label, sub }: { icon: string; tone: "blue" | "green" | "orange" | "violet"; value: ReactNode; label: string; sub: ReactNode }) {
  return (
    <div className={`kpi kpi-${tone}`}>
      <span className="kpi-icon"><Icon d={icon} /></span>
      <div><div className="kpi-value">{value}</div><div className="kpi-label">{label}</div><div className="kpi-sub">{sub}</div></div>
    </div>
  );
}

function Panel({ title, hint, children, aside }: { title: string; hint?: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="panel">
      <header className="panel-head"><div><h2>{title}</h2>{hint && <p className="panel-hint">{hint}</p>}</div>{aside}</header>
      {children}
    </section>
  );
}

function EmptyViz({ icon, title, text, href, cta }: { icon: string; title: string; text: string; href: string; cta: string }) {
  return (
    <div className="empty-viz">
      <span className="empty-icon"><Icon d={icon} /></span>
      <strong>{title}</strong>
      <p>{text}</p>
      <Link href={href} className="btn primary">{cta}</Link>
    </div>
  );
}

function Donut({ parts, total }: { parts: { label: string; value: number; color: string }[]; total: number }) {
  const R = 54, C = 2 * Math.PI * R;
  let acc = 0;
  return (
    <svg viewBox="0 0 140 140" className="donut" role="img" aria-label={parts.map((p) => `${p.label}: ${p.value}`).join(", ")}>
      <circle cx="70" cy="70" r={R} fill="none" stroke="var(--line)" strokeWidth="16" />
      {parts.filter((p) => p.value > 0).map((p) => {
        const len = (p.value / total) * C;
        const el = <circle key={p.label} cx="70" cy="70" r={R} fill="none" stroke={p.color} strokeWidth="16" strokeDasharray={`${Math.max(0, len - 2)} ${C}`} strokeDashoffset={-acc} transform="rotate(-90 70 70)"><title>{`${p.label}: ${p.value}`}</title></circle>;
        acc += len; return el;
      })}
      <text x="70" y="68" textAnchor="middle" className="donut-num">{total}</text>
      <text x="70" y="86" textAnchor="middle" className="donut-sub">payments</text>
    </svg>
  );
}

export default function OverviewPage() {
  const { cfg } = useConfig();
  const { data, error, loading, reload } = useApi<Overview>(cfg, "/v1/overview");
  const [shown, setShown] = useState(false);
  useEffect(() => { if (data) { const t = window.setTimeout(() => setShown(true), 60); return () => window.clearTimeout(t); } }, [data]);
  if (loading && !data) return <><h1>Overview</h1><Loading what="Loading the overview" /></>;
  if (error || !data) return <><h1>Overview</h1><ErrorBox message={error ?? "Nothing to show."} onRetry={reload} /></>;

  const g = data.ai_guardrails;
  const dTotal = data.decisions.total;
  const stopped = (data.decisions.by_outcome.hold ?? 0) + (data.decisions.by_outcome.block ?? 0);
  const maxHour = Math.max(1, ...data.activity_by_hour.map((h) => h.total));
  const hasActivity = data.activity_by_hour.some((h) => h.total > 0);
  const kinds = Object.keys(data.ledger.by_kind);
  const rate = g.first_pass_rate;
  const R = 46, C = 2 * Math.PI * R;
  const BW = 480, BH = 190, PL = 26, PB = 24, PT = 10, slot = (BW - PL) / 24;
  const yTop = Math.ceil(maxHour / 2) * 2 || 2;

  return (
    <>
      <header className="dash-head">
        <div>
          <h1>Overview</h1>
          <p className="lede-sm">Live numbers from this server: cases to review, payments judged, and how the AI is behaving.</p>
        </div>
        <Link href="/interception" className="btn primary">Run a demo payment →</Link>
      </header>

      <nav className="quick" aria-label="Quick start">
        <span className="quick-title">Quick start</span>
        <Link href="/interception"><b>1</b> Run a payment</Link>
        <Link href="/audit"><b>2</b> Check the audit trail</Link>
        <Link href="/cases"><b>3</b> Review a case</Link>
        <Link href="/lab"><b>4</b> Tune the rules</Link>
      </nav>

      <div className="kpis">
        <Kpi tone="blue" icon="M4 4h16v16H4zM8 9h8M8 13h8M8 17h5" value={data.cases.open} label="Cases to review" sub={data.cases.open_high_priority > 0 ? <><b className="hot">{data.cases.open_high_priority}</b> high priority</> : "none high priority"} />
        <Kpi tone="orange" icon="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" value={dTotal} label="Payments judged" sub={dTotal ? <><b>{stopped}</b> held or blocked</> : "run a payment to start"} />
        <Kpi tone="green" icon="M5 13l4 4L19 7" value={rate === null ? "—" : `${Math.round(rate * 100)}%`} label="AI answers verified" sub={rate === null ? "no AI summaries yet" : `${g.passed_first_time} of ${g.reached_the_ai} passed first time`} />
        <Kpi tone="violet" icon="M10 14a4 4 0 010-6l2-2a4 4 0 016 6l-1 1M14 10a4 4 0 010 6l-2 2a4 4 0 01-6-6l1-1" value={data.ledger.length} label="Audit records" sub="every action, hash-chained" />
      </div>

      <div className="dash-grid">
        <Panel title="Activity, last 24 hours" hint="Every action the system records in its audit log, per hour.">
          {!hasActivity ? (
            <EmptyViz icon="M3 12h4l3-8 4 16 3-8h4" title="Nothing recorded in the last 24 hours" text="Run a payment or investigate a case and it shows up here within seconds." href="/interception" cta="Run a demo payment" />
          ) : (
            <>
              <svg viewBox={`0 0 ${BW} ${BH}`} className="bars" role="img" aria-label="Audit records per hour over the last 24 hours">
                {[0, 0.5, 1].map((t) => <g key={t}><line x1={PL} x2={BW} y1={PT + (BH - PB - PT) * (1 - t)} y2={PT + (BH - PB - PT) * (1 - t)} className="gl" /><text x={PL - 6} y={PT + (BH - PB - PT) * (1 - t) + 4} textAnchor="end" className="tick">{Math.round(yTop * t)}</text></g>)}
                {data.activity_by_hour.map((h, i) => {
                  let y = BH - PB;
                  return <g key={h.hour}><title>{`${h.hour.slice(11, 13)}:00, ${h.total} record(s)`}</title>
                    {kinds.map((k) => { const n = h.by_kind[k] ?? 0; if (!n) return null; const ht = shown ? ((BH - PB - PT) * n) / yTop : 0; y -= ht;
                      return <rect key={k} x={PL + 3 + i * slot} y={y} width={slot - 6} height={ht} rx={3} fill={KIND_COLOR[k] ?? "#888"} style={{ transition: `height .6s ease ${i * 16}ms, y .6s ease ${i * 16}ms` }} />; })}
                    {i % 4 === 0 && <text x={PL + i * slot + slot / 2} y={BH - 6} textAnchor="middle" className="tick">{h.hour.slice(11, 13)}h</text>}</g>;
                })}
              </svg>
              <ul className="legend">{kinds.map((k) => <li key={k}><i style={{ background: KIND_COLOR[k] ?? "#888" }} />{KIND_LABEL[k] ?? k} <b>{data.ledger.by_kind[k]}</b></li>)}</ul>
            </>)}
        </Panel>

        <Panel title="Payment decisions" hint="What the bank did with each payment it judged.">
          {dTotal === 0 ? (
            <EmptyViz icon="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" title="No payments judged yet" text="Send a scam scenario through Interception and the outcome appears here." href="/interception" cta="Try Interception" />
          ) : (
            <div className="donut-row">
              <Donut total={dTotal} parts={OUTCOME.map(([k, label, color]) => ({ label, value: data.decisions.by_outcome[k] ?? 0, color }))} />
              <ul className="legend vertical">{OUTCOME.map(([k, label, color]) => <li key={k}><i style={{ background: color }} />{label} <b>{data.decisions.by_outcome[k] ?? 0}</b></li>)}</ul>
            </div>)}
          {dTotal > 0 && data.decisions.top_reasons.length > 0 && (
            <div className="reasons"><h3>Why payments were stopped</h3>{data.decisions.top_reasons.slice(0, 4).map((r) => (
              <div key={r.code} className="hbar"><span className="hl">{REASON[r.code] ?? r.code}</span><span className="ht"><span style={{ width: shown ? `${(100 * r.count) / dTotal}%` : "0%", background: "#4f7cff" }} /></span><span className="hv">{r.count}</span></div>))}</div>)}
        </Panel>

        <Panel title="Cases waiting for review" hint="A case is a group of linked accounts flagged as suspicious. Open one to read the AI summary and decide." aside={<Link href="/cases" className="link-more">All cases →</Link>}>
          {data.recent_open_cases.length === 0 ? (
            <EmptyViz icon="M4 4h16v16H4zM8 9h8M8 13h8M8 17h5" title="No open cases" text="Cases appear when alerts are imported into this server." href="/cases" cta="Open Cases" />
          ) : (
            <ul className="case-list">
              {data.recent_open_cases.slice(0, 6).map((c) => (
                <li key={c.id}>
                  <Link href={`/cases/${c.id}`} className="case-main"><span className="case-title">{c.title}</span><span className="risk" title={`Highest risk score ${c.max_score.toFixed(2)}`}><i style={{ width: `${Math.min(100, Math.max(6, c.max_score * 100))}%` }} /></span></Link>
                  <Chip kind={c.priority === "high" ? "high" : "normal"}>{c.priority === "high" ? "High" : "Normal"}</Chip>
                  <Link href={`/cases/${c.id}`} className="btn small-btn">Review</Link>
                </li>))}
            </ul>)}
        </Panel>

        <Panel title="AI safety checks" hint="Every sentence the AI writes is fact-checked against the data. If it fails, a safe fixed text is used instead.">
          {rate === null ? (
            <EmptyViz icon="M5 13l4 4L19 7" title="No AI summaries yet" text="Open a case and press Run investigation. The pass rate shows here once the AI has written something." href="/cases" cta="Go to Cases" />
          ) : (
            <div className="gauge-row">
              <svg viewBox="0 0 120 120" className="gauge" role="img" aria-label={`${Math.round(rate * 100)} percent passed the fact check first time`}>
                <circle cx="60" cy="60" r={R} className="g-track" />
                <circle cx="60" cy="60" r={R} className="g-fill" strokeDasharray={C} strokeDashoffset={shown ? C * (1 - rate) : C} transform="rotate(-90 60 60)" />
                <text x="60" y="64" textAnchor="middle" className="g-num">{Math.round(rate * 100)}%</text>
              </svg>
              <ul className="plain">
                <li><b>{g.passed_first_time}</b> passed the fact check first time</li>
                <li><b>{g.by_path.fallback ?? 0}</b> used the safe fallback text</li>
                <li><b>{g.by_path.rule ?? 0}</b> stopped by a fixed rule (no AI)</li>
              </ul>
            </div>)}
          <div className="usage"><span>AI calls today</span><b>{data.ai_usage_today.requests} / {data.ai_usage_today.request_cap}</b></div>
          <div className="meter" aria-hidden="true"><span style={{ width: shown ? `${Math.min(100, (100 * data.ai_usage_today.requests) / data.ai_usage_today.request_cap)}%` : "0%" }} /></div>
        </Panel>
      </div>
    </>
  );
}
