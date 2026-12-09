"use client";
import { useState } from "react";
import Link from "next/link";
import { useConfig } from "@/components/providers";
import { useApi, type CaseRow, type Stats } from "@/lib/api";
import { Chip, Empty, ErrorBox, ICONS, Kpi, Loading, PageHeader, Provenance } from "@/components/ui";

const PAGE = 25;

export default function CasesPage() {
  const { cfg } = useConfig();
  const [status, setStatus] = useState<"" | "open" | "dispositioned">("open");
  const [offset, setOffset] = useState(0);
  const stats = useApi<Stats>(cfg, "/v1/cases/stats");
  const list = useApi<{ total: number; cases: CaseRow[] }>(cfg, `/v1/cases?limit=${PAGE}&offset=${offset}${status ? `&status=${status}` : ""}`);
  return (
    <>
      <PageHeader title="Cases" lede="A case is a group of flagged accounts or payments that look connected and need a human to review. This is the analyst's work queue: open a case, read the AI's fact-checked summary, then decide."
        source="Stored in this server's database. Each row is marked Real data (a public dataset) or Simulated. Deciding a case writes to the audit trail."
        steps={["Pick a case from the queue below.", "Open it and press Run investigation to get a summary where every sentence points to a fact.", "Choose Escalate, or Dismiss as licit (you must give a reason if the AI recommended escalating). Your decision is recorded with your name."]} />
      <div className="kpis">
        {stats.data ? <>
          <Kpi tone="blue" icon={ICONS.doc} value={stats.data.open} label="Open cases" sub="waiting for a decision" />
          <Kpi tone="orange" icon={ICONS.pulse} value={stats.data.open_high_priority} label="High priority" sub="look at these first" />
          <Kpi tone="green" icon={ICONS.check} value={stats.data.dispositioned} label="Decided" sub="closed by an analyst" />
          <Kpi tone="violet" icon={ICONS.link} value={stats.data.labels} label="Labels collected" sub="feeds model retraining" />
        </> : stats.error ? <ErrorBox message={stats.error} onRetry={stats.reload} /> : <Loading what="Loading counts" />}
      </div>
      <section className="panel">
        <header className="panel-head"><div><h2>Queue</h2><p className="panel-hint">Highest risk is shown by the bar. Open a case to read the AI summary.</p></div>
          <div className="seg" role="group" aria-label="Show">
            {([["open", "Open"], ["dispositioned", "Decided"], ["", "All"]] as const).map(([v, l]) => <button key={v} type="button" className={status === v ? "on" : ""} aria-pressed={status === v} onClick={() => { setStatus(v); setOffset(0); }}>{l}</button>)}
          </div>
        </header>
        {list.loading ? <Loading what="Loading cases" /> : list.error ? <ErrorBox message={list.error} onRetry={list.reload} /> :
          !list.data || list.data.cases.length === 0 ? <Empty>No cases here yet. Cases appear when alerts are imported into this server.</Empty> : (
            <>
              <ul className="case-list wide">{list.data.cases.map((c) => (
                <li key={c.id}>
                  <div className="case-main">
                    <Link href={`/cases/${c.id}`} className="case-title">{c.title}</Link>
                    <span className="case-meta"><span>{c.alerts} alert{c.alerts === 1 ? "" : "s"}</span><span>score {c.max_score.toFixed(2)}</span><Provenance value={c.provenance} /></span>
                    <span className="risk" title={`Highest risk score ${c.max_score.toFixed(2)}`}><i style={{ width: `${Math.min(100, Math.max(6, c.max_score * 100))}%` }} /></span>
                  </div>
                  <Chip kind={c.priority === "high" ? "high" : "normal"}>{c.priority === "high" ? "High" : "Normal"}</Chip>
                  {c.status === "open" ? <Chip kind="open">Open</Chip> : <Chip kind="done">{labelOf(c.disposition?.decision)}</Chip>}
                </li>))}</ul>
              <div className="pager">
                <button type="button" className="btn" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - PAGE))}>Previous</button>
                <span>{offset + 1} to {Math.min(offset + PAGE, list.data.total)} of {list.data.total}</span>
                <button type="button" className="btn" disabled={offset + PAGE >= list.data.total} onClick={() => setOffset(offset + PAGE)}>Next</button>
              </div>
            </>)}
      </section>
    </>
  );
}

export function labelOf(decision?: string) {
  return decision === "confirmed_illicit" ? "Confirmed illicit" : decision === "dismissed_licit" ? "Dismissed" : decision === "escalated" ? "Escalated" : "Decided";
}
