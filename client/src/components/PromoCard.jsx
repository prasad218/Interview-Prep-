import { useState } from "react";
import { X } from "lucide-react";

const KEY = "promo-closed-at";
const WEEK = 7 * 24 * 60 * 60 * 1000;

const closedRecently = () => {
  try { return Date.now() - Number(localStorage.getItem(KEY)) < WEEK; } catch { return false; }
};

// LevelUp's own promotions on the start screen. A different one shows each day.
export default function PromoCard({ onQuickPractice, onOpenAgent }) {
  const [hidden, setHidden] = useState(closedRecently);
  if (hidden) return null;

  const promos = [
    { title: "Practise a live mock interview", text: "Your first one is free.", cta: "Start practising", run: onQuickPractice },
    { title: "Is your resume ready?", text: "Tell the AI what to change and download the new file.", cta: "Update resume", run: onOpenAgent },
    { title: "Want more interview practice?", text: "4 more live mock interviews for ₹90.", cta: "Go to live interview", run: onQuickPractice },
  ];
  const p = promos[new Date().getDate() % promos.length];

  const close = () => {
    try { localStorage.setItem(KEY, String(Date.now())); } catch { /* storage blocked */ }
    setHidden(true);
  };

  return (
    <div className="relative w-full text-left rounded-2xl border border-accent/40 bg-brand-gradient-soft p-4 pr-10">
      <button type="button" onClick={close} aria-label="Close" className="absolute top-3 right-3 text-ink-500 hover:text-ink-100">
        <X className="w-4 h-4" />
      </button>
      <p className="text-[11px] text-ink-500 mb-1">From LevelUp</p>
      <p className="font-display font-semibold text-sm text-ink-100">{p.title}</p>
      <p className="text-xs text-ink-300 mt-0.5">{p.text}</p>
      <button type="button" onClick={p.run} className="mt-2.5 rounded-lg bg-brand-gradient px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90">
        {p.cta}
      </button>
    </div>
  );
}
