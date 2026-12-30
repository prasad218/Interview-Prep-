import { useEffect, useState } from "react";
import * as api from "../api/client.js";

const GROUPS = [
  ["have", "You have", "border-accent/40 text-accent-soft"],
  ["needsWork", "Needs work", "border-base-600 text-ink-100"],
  ["missing", "Not found in your resume", "border-signal-rose/30 text-signal-rose"],
];

export default function SkillGap({ resumeText, targetRole }) {
  const [job, setJob] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  // An old result no longer applies once the inputs change.
  useEffect(() => { setResult(null); setError(null); }, [resumeText, targetRole, job]);

  const check = async () => {
    if (!resumeText.trim() || !targetRole.trim()) {
      setError("Add your resume and target role first.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      setResult(await api.checkSkillGap({ resumeText, targetRole, jobDescription: job }));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-ink-100">Check your skill gap (optional)</p>
      <textarea value={job} onChange={(e) => setJob(e.target.value)} rows={3}
        placeholder="Paste the job description for a more accurate check"
        className="w-full bg-base-800 border border-base-600 rounded-lg px-3 py-2 text-sm text-ink-100 placeholder:text-ink-500 outline-none focus:border-accent resize-none" />
      <button type="button" onClick={check} disabled={busy}
        className="rounded-lg border border-accent/40 px-4 py-2 text-sm text-accent-soft hover:text-ink-100 disabled:opacity-50">
        {busy ? "Checking…" : "Check my skill gap"}
      </button>
      {error && <p className="text-sm text-signal-rose">{error}</p>}
      {result && (
        <div className="space-y-3 rounded-xl border border-base-600 p-4">
          {GROUPS.map(([key, label, style]) => result[key].length > 0 && (
            <div key={key}>
              <p className="text-xs text-ink-500 mb-1.5">{label}</p>
              <div className="flex flex-wrap gap-2">
                {result[key].map((s) => <span key={s} className={`rounded-full border px-3 py-1 text-xs ${style}`}>{s}</span>)}
              </div>
            </div>
          ))}
          {result.next.length > 0 && (
            <div>
              <p className="text-xs text-ink-500 mb-1.5">Learn next</p>
              <ol className="list-decimal pl-5 space-y-1 text-sm text-ink-300">
                {result.next.map((n) => (
                  <li key={n.skill}>
                    <span className="text-ink-100">{n.skill}</span>: {n.why}{" "}
                    {n.url && <a href={n.url} target="_blank" rel="noreferrer" className="text-accent-soft underline">Learn</a>}
                  </li>
                ))}
              </ol>
            </div>
          )}
          <p className="text-[11px] text-ink-500">AI estimate based on what your resume says. Now generate your roadmap below.</p>
        </div>
      )}
    </div>
  );
}
