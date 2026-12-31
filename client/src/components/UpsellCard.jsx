import { useState } from "react";
import { X } from "lucide-react";

const KEY = "upsell-closed-at";
const WEEK = 7 * 24 * 60 * 60 * 1000;

const closedRecently = () => {
  try { return Date.now() - Number(localStorage.getItem(KEY)) < WEEK; } catch { return false; }
};

// Shown under the report once the free interview is used up.
export default function UpsellCard({ onSeeOffer }) {
  const [hidden, setHidden] = useState(closedRecently);
  if (hidden) return null;

  const close = () => {
    try { localStorage.setItem(KEY, String(Date.now())); } catch { /* storage blocked */ }
    setHidden(true);
  };

  return (
    <div className="relative rounded-2xl border border-accent/40 bg-brand-gradient-soft p-5 pr-10">
      <button type="button" onClick={close} aria-label="Close" className="absolute top-3 right-3 text-ink-500 hover:text-ink-100">
        <X className="w-4 h-4" />
      </button>
      <p className="font-display font-semibold text-ink-100">Want to improve this score?</p>
      <p className="text-sm text-ink-300 mt-1">4 more live interviews for ₹90. Download your report before you continue.</p>
      <button type="button" onClick={onSeeOffer}
        className="mt-3 rounded-xl bg-brand-gradient px-4 py-2 text-sm font-semibold text-white hover:opacity-90">
        See the offer
      </button>
    </div>
  );
}
