import { useEffect, useRef, useState } from "react";
import { Gamepad2, X } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const load = (k) => { try { return Number(localStorage.getItem(k)) || 0; } catch { return 0; } };
const save = (k, v) => { try { localStorage.setItem(k, String(v)); } catch { /* storage blocked */ } };
const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((p) => p[1]);
const btn = "rounded-lg border border-base-600 px-3 py-1.5 text-xs text-ink-100 hover:bg-base-800";

function Memory() {
  const deal = () => shuffle(["React", "Python", "SQL", "Java", "Git", "Node", "CSS", "HTML"].flatMap((t) => [t, t]));
  const [cards, setCards] = useState(deal);
  const [open, setOpen] = useState([]);
  const [done, setDone] = useState([]);
  const [moves, setMoves] = useState(0);
  const [best, setBest] = useState(() => load("break-memory"));
  const won = done.length === cards.length;

  useEffect(() => {
    if (open.length !== 2) return;
    const [a, b] = open;
    const t = setTimeout(() => {
      if (cards[a] === cards[b]) setDone((d) => [...d, a, b]);
      setOpen([]);
    }, 700);
    return () => clearTimeout(t);
  }, [open, cards]);

  useEffect(() => {
    if (won && (!best || moves < best)) { setBest(moves); save("break-memory", moves); }
  }, [won]);

  const flip = (i) => {
    if (open.length === 2 || open.includes(i) || done.includes(i)) return;
    if (open.length === 1) setMoves((m) => m + 1);
    setOpen([...open, i]);
  };

  return (
    <div className="space-y-3">
      <p className="text-xs text-ink-300">{won ? "All pairs found! " : ""}Moves: {moves} {best ? `(best: ${best})` : ""}</p>
      <div className="grid grid-cols-4 gap-2">
        {cards.map((c, i) => {
          const up = open.includes(i) || done.includes(i);
          return (
            <button key={i} onClick={() => flip(i)} aria-label={up ? c : "Hidden card"}
              className={`aspect-square rounded-xl text-xs font-semibold ${up ? "bg-brand-gradient text-white" : "bg-base-800 border border-base-600 text-ink-500"}`}>
              {up ? c : "?"}
            </button>
          );
        })}
      </div>
      <button className={btn} onClick={() => { setCards(deal()); setOpen([]); setDone([]); setMoves(0); }}>New game</button>
    </div>
  );
}

const spawn = (g) => {
  const empty = g.flatMap((v, i) => (v ? [] : [i]));
  const next = [...g];
  if (empty.length) next[empty[Math.floor(Math.random() * empty.length)]] = Math.random() < 0.9 ? 2 : 4;
  return next;
};

// dir: "left" | "right" | "up" | "down"
function slide(g, dir) {
  const next = [...g];
  let gained = 0;
  for (let n = 0; n < 4; n++) {
    let line = [0, 1, 2, 3].map((k) => (dir === "left" || dir === "right" ? n * 4 + k : k * 4 + n));
    if (dir === "right" || dir === "down") line = line.reverse();
    const vals = line.map((i) => g[i]).filter(Boolean);
    const out = [];
    for (let k = 0; k < vals.length; k++) {
      if (vals[k] === vals[k + 1]) { out.push(vals[k] * 2); gained += vals[k] * 2; k++; }
      else out.push(vals[k]);
    }
    line.forEach((i, k) => { next[i] = out[k] || 0; });
  }
  return { next, gained, moved: next.some((v, i) => v !== g[i]) };
}

function Game2048() {
  const fresh = () => ({ grid: spawn(spawn(Array(16).fill(0))), score: 0 });
  const [s, setS] = useState(fresh);
  const [best, setBest] = useState(() => load("break-2048"));
  const start = useRef(null);
  const over = ["left", "right", "up", "down"].every((d) => !slide(s.grid, d).moved);

  const move = (dir) => setS((p) => {
    const r = slide(p.grid, dir);
    return r.moved ? { grid: spawn(r.next), score: p.score + r.gained } : p;
  });

  useEffect(() => {
    const onKey = (e) => {
      if (!e.key.startsWith("Arrow")) return;
      e.preventDefault();
      move(e.key.slice(5).toLowerCase());
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (s.score > best) { setBest(s.score); save("break-2048", s.score); }
  }, [s.score, best]);

  return (
    <div className="space-y-3">
      <p className="text-xs text-ink-300">{over ? "No moves left. " : ""}Score: {s.score} (best: {best})</p>
      <div className="grid grid-cols-4 gap-2 select-none" style={{ touchAction: "none" }}
        onPointerDown={(e) => { start.current = [e.clientX, e.clientY]; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerUp={(e) => {
          if (!start.current) return;
          const dx = e.clientX - start.current[0], dy = e.clientY - start.current[1];
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
          move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
        }}>
        {s.grid.map((v, i) => (
          <div key={i} className={`aspect-square rounded-xl flex items-center justify-center font-bold ${v >= 64 ? "bg-brand-gradient text-white" : v ? "bg-base-700 text-ink-100" : "bg-base-800"}`}>
            {v || ""}
          </div>
        ))}
      </div>
      <p className="text-xs text-ink-500">Swipe or use the arrow keys.</p>
      <button className={btn} onClick={() => setS(fresh())}>New game</button>
    </div>
  );
}

function BreakModal({ onClose }) {
  const [game, setGame] = useState("memory");
  const [timeUp, setTimeUp] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setTimeUp(true), 5 * 60 * 1000);
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => { clearTimeout(t); window.removeEventListener("keydown", onKey); };
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Take a break">
      <div className="w-full max-w-xs max-h-full overflow-y-auto rounded-2xl border border-base-600 bg-base-900 p-4 text-left space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-ink-100">Take a break</h2>
          <button onClick={onClose} aria-label="Close" className="text-ink-500 hover:text-ink-100"><X className="w-5 h-5" /></button>
        </div>
        {timeUp && (
          <div className="rounded-lg border border-accent/40 p-3 text-sm text-ink-100">
            5 minutes done. Ready to get back? <button className={btn} onClick={onClose}>Back to practice</button>
          </div>
        )}
        <div className="flex gap-2">
          {[["memory", "Memory Match"], ["2048", "2048"]].map(([k, label]) => (
            <button key={k} onClick={() => setGame(k)} className={game === k ? "rounded-lg bg-brand-gradient px-3 py-1.5 text-xs text-white" : btn}>{label}</button>
          ))}
        </div>
        {game === "memory" ? <Memory /> : <Game2048 />}
      </div>
    </div>
  );
}

export default function BreakZone({ card = false }) {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  // The floating button would cover the sign-in page, so it waits for sign-in.
  if (!card && !user) return null;
  return (
    <>
      {card ? (
        <button onClick={() => setOpen(true)} className="w-full text-left rounded-2xl border border-base-600 bg-base-800/60 hover:border-accent/40 hover:bg-base-800 transition-colors px-5 py-4 flex items-center gap-3">
          <span className="w-10 h-10 shrink-0 rounded-xl bg-base-900 border border-accent/40 flex items-center justify-center">
            <Gamepad2 className="w-[18px] h-[18px] text-accent-soft" />
          </span>
          <span>
            <span className="block font-display font-semibold text-ink-100 text-sm mb-0.5">Take a break</span>
            <span className="block text-xs text-ink-500">Play a 5-minute game and come back fresh.</span>
          </span>
        </button>
      ) : (
        <button onClick={() => setOpen(true)} aria-label="Take a break" title="Take a break"
          className="break-fab group fixed right-2 bottom-20 sm:right-4 sm:bottom-24 z-20 scale-90 sm:scale-100 opacity-90 rounded-full bg-brand-gradient p-px shadow-glow transition-transform hover:-translate-y-1 active:scale-95">
          <span className="flex items-center gap-2.5 rounded-full bg-base-900/95 backdrop-blur p-1.5 sm:pr-4">
            <span className="w-9 h-9 rounded-full bg-brand-gradient flex items-center justify-center text-white">
              <Gamepad2 className="w-5 h-5 transition-transform group-hover:-rotate-12" />
            </span>
            <span className="hidden sm:block text-left leading-tight">
              <span className="block text-sm font-semibold text-ink-100">Take a break</span>
              <span className="block text-[11px] text-ink-500">5-min mind refresh</span>
            </span>
          </span>
        </button>
      )}
      <style>{"body[data-busy] .break-fab, body:has([data-start]) .break-fab{display:none}"}</style>
      {open && <BreakModal onClose={() => setOpen(false)} />}
    </>
  );
}
