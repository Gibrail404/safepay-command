"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { Logo } from "@/components/ui";
import { usePathname } from "next/navigation";
import { SIGNED_OUT_EVENT, STORAGE_KEY, authenticate, call, signOutOnServer, type Config } from "@/lib/api";

const Ctx = createContext<{ cfg: Config; setCfg: (c: Config | null) => void; role: string | null; canAct: boolean } | null>(null);
export function useConfig() { const v = useContext(Ctx); if (!v) throw new Error("outside provider"); return v; }

function SignIn({ onSave }: { onSave: (c: Config) => void }) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const signup = mode === "signup";
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(null);
    try {
      const s = await authenticate(mode, { email: email.trim(), password, ...(signup ? { name: name.trim() } : {}) });
      onSave({ token: s.token, actor: s.user.name });
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }
  return (
    <main className="narrow">
      <h1>{signup ? "Create an account" : "Sign in to SafePay Command"}</h1>
      <p className="muted">This console shows only what the server returns. Your name is recorded on every decision you make.</p>
      <form className="card form" onSubmit={submit}>
        {signup && <label>Your name<input value={name} onChange={(e) => setName(e.target.value)} required maxLength={64} autoComplete="name" /></label>}
        <label>Email<input value={email} onChange={(e) => setEmail(e.target.value)} required type="email" autoComplete="email" /></label>
        <label>Password{signup && " (at least 8 characters)"}<input value={password} onChange={(e) => setPassword(e.target.value)} required type="password" minLength={signup ? 8 : undefined} maxLength={128} autoComplete={signup ? "new-password" : "current-password"} /></label>
        {error && <p role="alert" className="error-text">{error}</p>}
        <button className="btn primary" type="submit" disabled={busy}>{busy ? "Please wait…" : signup ? "Create account" : "Sign in"}</button>
        <p className="muted">{signup ? "Already have an account?" : "New here?"} <button type="button" className="linklike" onClick={() => { setMode(signup ? "login" : "signup"); setError(null); }}>{signup ? "Sign in" : "Create an account"}</button></p>
      </form>
    </main>
  );
}

export function Providers({ children }: { children: ReactNode }) {
  const [cfg, setCfgState] = useState<Config | null>(null);
  const [ready, setReady] = useState(false);
  const [role, setRole] = useState<string | null>(null);
  const path = usePathname();
  useEffect(() => {
    try { const raw = localStorage.getItem(STORAGE_KEY); if (raw) setCfgState(JSON.parse(raw)); } catch { /* storage unavailable */ }
    setReady(true);
    const out = () => setCfg(null);
    window.addEventListener(SIGNED_OUT_EVENT, out);
    return () => window.removeEventListener(SIGNED_OUT_EVENT, out);
  }, []);
  useEffect(() => {
    if (!cfg) { setRole(null); return; }
    call<{ role: string }>(cfg, "/v1/whoami").then((w) => setRole(w.role)).catch(() => setRole(null));
  }, [cfg]);
  const setCfg = (c: Config | null) => { setCfgState(c); try { c ? localStorage.setItem(STORAGE_KEY, JSON.stringify(c)) : localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ } };
  if (!ready) return <div className="state" role="status">Loading…</div>;
  if (!cfg) return <SignIn onSave={setCfg} />;
  const groups: { title: string; items: readonly (readonly [string, string, string, string])[] }[] = [
    { title: "Watch", items: [["/overview", "Overview", "Today's numbers", "M3 12l9-9 9 9M5 10v10h5v-6h4v6h5V10"], ["/cases", "Cases", "Flagged accounts to review", "M4 4h16v16H4zM8 9h8M8 13h8M8 17h5"]] },
    { title: "Try it", items: [["/interception", "Interception", "Stop a scam payment, live", "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4"], ["/lab", "Decision Lab", "How strict should the bank be?", "M5 20V10M12 20V4M19 20v-7"]] },
    { title: "Evidence", items: [["/reports", "Reports", "Measured results", "M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7"], ["/audit", "Audit trail", "Tamper-proof record", "M10 14a4 4 0 010-6l2-2a4 4 0 016 6l-1 1M14 10a4 4 0 010 6l-2 2a4 4 0 01-6-6l1-1"]] },
  ];
  return (
    <Ctx.Provider value={{ cfg, setCfg, role, canAct: role !== "viewer" }}>
      <div className="app">
        <aside className="sidebar">
          <div className="brand-row"><Logo size={36} /><div><strong className="brand">SafePay Command</strong><div className="brand-sub">AI payment-risk platform</div></div></div>
          <nav aria-label="Main">
            {groups.map((g) => (
              <div key={g.title} className="nav-group">
                <div className="nav-title" aria-hidden="true">{g.title}</div>
                {g.items.map(([href, label, hint, icon]) => (
                  <Link key={href} href={href} className={path.startsWith(href) ? "active" : ""}>
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icon} /></svg>
                    <span className="nav-text">{label}<span className="nav-hint" aria-hidden="true">{hint}</span></span>
                  </Link>))}
              </div>))}
          </nav>
          <div className="who">
            <span>{cfg.actor}{role ? ` (${role})` : ""}</span>
            <button type="button" className="linklike" onClick={() => { signOutOnServer(cfg); setCfg(null); }}>Sign out</button>
          </div>
        </aside>
        <main>{children}</main>
      </div>
    </Ctx.Provider>
  );
}
