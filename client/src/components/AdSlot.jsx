// Paid ads go in this list. It is empty, so LevelUp's own message shows.
// Example:
// { name: "ABC Coaching", text: "Aptitude classes for placements.", button: "Know more",
//   url: "https://example.com", start: "2027-01-10", end: "2027-01-17" }
const ADS = [];

const today = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD

export default function AdSlot({ onCreateAccount }) {
  const ad = ADS.find((a) => a.start <= today() && today() <= a.end);
  const button = "shrink-0 rounded-lg bg-brand-gradient px-3 py-2 text-xs font-semibold text-white hover:opacity-90";

  return (
    <div className="mt-4 flex items-center gap-3 rounded-2xl border border-accent/30 bg-brand-gradient-soft p-4 text-left">
      <div className="flex-1 min-w-0">
      <p className="text-[11px] text-ink-500 mb-0.5">{ad ? "Sponsored" : "From LevelUp"}</p>
      <p className="font-display font-semibold text-sm text-ink-100">{ad ? ad.name : "New to LevelUp?"}</p>
      <p className="text-xs text-ink-300 mt-0.5">{ad ? ad.text : "Your first live mock interview is free."}</p>
      </div>
      {ad ? (
        <a href={ad.url} target="_blank" rel="noopener noreferrer sponsored" className={button}>{ad.button}</a>
      ) : (
        <button type="button" onClick={onCreateAccount} className={button}>Create account</button>
      )}
    </div>
  );
}
