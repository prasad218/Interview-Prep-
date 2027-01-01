import { useEffect, useState } from "react";
import * as api from "../api/client.js";

export default function AdminStats({ secret }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.adminStats(secret).then(setData).catch((e) => setError(e.message));
  }, [secret]);

  if (error) return <p className="mb-5 text-sm text-signal-rose">{error}</p>;
  if (!data) return <p className="mb-5 text-sm text-ink-500">Loading visitor stats…</p>;

  const cards = [["Total accounts", data.accounts], ["Visitors today", data.today], ["Signed in today", data.signedInToday], ["Visitors in 7 days", data.week]];
  const list = (title, rows, key) => (
    <div className="rounded-xl border border-base-600 p-4">
      <p className="text-xs text-ink-500 mb-2">{title}</p>
      {rows.length === 0 && <p className="text-sm text-ink-500">No visits counted yet.</p>}
      {rows.map((r) => (
        <div key={r[key]} className="flex justify-between text-sm text-ink-100 py-0.5 capitalize">
          <span>{r[key]}</span><span>{r.n}</span>
        </div>
      ))}
    </div>
  );

  return (
    <div className="mb-6 space-y-3">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {cards.map(([label, value]) => (
          <div key={label} className="rounded-xl border border-base-600 p-3">
            <p className="font-display font-bold text-2xl text-ink-100">{value}</p>
            <p className="text-xs text-ink-500">{label}</p>
          </div>
        ))}
      </div>
      <div className="grid sm:grid-cols-2 gap-2">
        {list("Where visitors came from (30 days)", data.sources, "source")}
        {list("Visitors per day", data.days, "day")}
      </div>
    </div>
  );
}
