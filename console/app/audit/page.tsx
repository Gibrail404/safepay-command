"use client";
import { useConfig } from "@/components/providers";
import { useApi, type LedgerEntry } from "@/lib/api";
import { Chip, EmptyViz, ErrorBox, ICONS, Icon, Loading, PageHeader } from "@/components/ui";
import { LedgerDemo } from "@/components/ledger-demo";

const KIND_COLOR: Record<string, string> = { "case.imported": "#8a96ad", "case.investigated": "#4f7cff", "case.dispositioned": "#16a36a", decision: "#e5663d" };

export default function AuditPage() {
  const { cfg } = useConfig();
  const verify = useApi<{ ok: boolean; checked: number; reason: string | null; bad_seq: number | null }>(cfg, "/v1/audit/verify");
  const entries = useApi<LedgerEntry[]>(cfg, "/v1/audit?limit=100");
  return (
    <>
      <PageHeader title="Audit trail" lede="A permanent log of everything this system did: cases imported, investigations run, payments decided and analyst decisions. Each entry carries the fingerprint of the one before it, so editing an old entry breaks every entry after it."
        source="Real records written by this server as you use the app. Your own decisions from the Interception and Cases pages appear here."
        steps={["Check the Integrity check below: it re-verifies the whole chain.", "In the tamper demo, pick a record and press Change record to edit a copy in your browser. Watch the chain break and the first broken record turn red.", "Scroll down to see the real entries, oldest first."]} />
      <section className={`banner ${verify.data && !verify.data.ok ? "bad" : "ok"}`}>
        <span className="banner-icon"><Icon d={ICONS.shield} /></span>
        {verify.loading ? <Loading what="Checking the chain" /> : verify.error ? <ErrorBox message={verify.error} onRetry={verify.reload} /> : verify.data && (
          verify.data.ok
            ? <div><h2>Integrity check <Chip kind="good">Chain intact</Chip></h2><p>{verify.data.checked} entries checked. Every fingerprint matches the one before it.</p></div>
            : <div><h2>Integrity check <Chip kind="high">Chain broken</Chip></h2><p>{verify.data.reason} (entry {verify.data.bad_seq})</p></div>)}
      </section>
      <LedgerDemo />
      <section className="panel">
        <header className="panel-head"><div><h2>Recent entries (oldest first, up to 100)</h2><p className="panel-hint">Each entry shows what happened, who or what did it, and the first 12 characters of its fingerprint.</p></div></header>
        {entries.loading ? <Loading what="Loading entries" /> : entries.error ? <ErrorBox message={entries.error} onRetry={entries.reload} /> : !entries.data || entries.data.length === 0 ? <EmptyViz icon={ICONS.link} title="Nothing recorded yet" text="Run a payment or decide a case and it is written here." href="/interception" cta="Run a demo payment" /> : (
          <ol className="timeline">{entries.data.map((e) => (
            <li key={e.seq}>
              <span className="tl-dot" style={{ background: KIND_COLOR[e.kind] ?? "#8a96ad" }}>{e.seq}</span>
              <div className="tl-body">
                <div className="tl-top"><strong>{e.kind.replace("case.", "").replace(".", " ")}</strong><span className="muted small">{new Date(e.ts).toLocaleString()}</span></div>
                <p className="mono small tl-sum">{summary(e)}</p>
              </div>
              <code className="hashpill" title={e.hash}>{e.hash.slice(0, 12)}</code>
            </li>))}</ol>)}
      </section>
    </>
  );
}

function summary(e: LedgerEntry): string {
  const p = e.payload as Record<string, unknown>;
  if (e.kind === "case.dispositioned") return `${p.actor} → ${p.decision} (${p.labels_written} labels)`;
  if (e.kind === "case.investigated") return `${p.path}: ${p.recommendation}`;
  if (e.kind === "case.imported") return `${p.count} cases`;
  return Object.keys(p).slice(0, 3).join(", ");
}
