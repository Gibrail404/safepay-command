"use client";
import Link from "next/link";
import { useConfig } from "@/components/providers";
import { useApi, type ReportInfo } from "@/lib/api";
import { Empty, ErrorBox, ICONS, Icon, Loading, PageHeader, Provenance } from "@/components/ui";

/** One plain sentence per report: the question it answers. */
const WHAT: Record<string, string> = {
  risk_model: "How well the card-fraud model separates fraud from normal payments, on data it has not seen.",
  screening: "How well name screening catches sanctioned names without raising too many false alarms.",
  text_model: "How well a text model recognises scam-like messages.",
  graph: "Whether linking accounts into a network helps find suspicious ones (real Bitcoin data).",
  investigator: "How accurate and well-cited the AI case summaries are, with a fact check on every sentence.",
  llm_eval: "Which AI models give valid, safe answers under the production settings.",
  redaction: "How well personal details are removed before text reaches an AI model.",
  interception: "Does asking the customer questions with an AI add anything over fixed questions?",
  interception_hybrid: "Does mixing fixed and AI questions work better? Tested on fresh scenarios.",
  sandbox: "How the questioning AI copes with scammers, honest customers and attempts to trick it.",
  decision_lab: "Can a bank predict what a new policy would earn from the log of an old one? (simulated)",
  uplift: "Which payments should be held: the riskiest, or the ones where a hold helps most? (simulated)",
  flywheel: "Does the model improve as analysts' decisions are fed back in? (simulated analysts)",
  load: "How the API behaves with many users at once, on a laptop.",
};

export default function ReportsPage() {
  const { cfg } = useConfig();
  const { data, error, loading, reload } = useApi<ReportInfo[]>(cfg, "/v1/reports");
  return (
    <>
      <PageHeader title="Reports" lede="The evidence behind the system. Each report measures one part of it (the fraud model, name screening, the AI, the scam-questioning flow) on held-out data and says honestly what the result does and does not show."
        source="Written by scripts in the repository when they were run, then saved as files. They are fixed results, not live numbers. The chip on each row says whether the data is real (a public dataset) or simulated."
        steps={["Pick a report from the list. Each line says in plain words what question it answers.", "Look at the first lines of a report: they say what data was used and what the numbers mean.", "Reports with a Simulated chip are what-if experiments, not proof about real customers."]} />
      {loading ? <Loading what="Loading reports" /> : error ? <ErrorBox message={error} onRetry={reload} /> : !data || data.length === 0 ? <Empty>No reports.</Empty> : (
        <div className="report-grid">{data.map((r) => (
          <article key={r.name} className={`rcard${r.available ? "" : " off"}`}>
            <span className="rcard-icon"><Icon d={ICONS.chart} /></span>
            <div className="rcard-body">
              <h3>{r.available ? <Link href={`/reports/${r.name}`} className="stretch">{r.title}</Link> : <span>{r.title}</span>}</h3>
              {WHAT[r.name] && <p>{WHAT[r.name]}</p>}
              <div className="chips"><Provenance value={r.provenance} />{!r.available && <span className="muted small">not generated on this server</span>}</div>
            </div>
          </article>))}</div>)}
    </>
  );
}
