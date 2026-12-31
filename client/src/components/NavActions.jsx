import { Home, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const btn = "flex items-center gap-1.5 rounded-lg border border-base-600 px-2.5 py-1.5 text-xs text-ink-300 hover:text-ink-100 hover:border-base-500 transition-colors";

export default function NavActions({ onHome }) {
  const { logout } = useAuth();
  return (
    <div className="session-nav flex items-center gap-2 shrink-0">
      {/* Hidden during a live interview or test, so a stray tap can't end it. */}
      <style>{"body[data-busy] .session-nav{display:none}"}</style>
      {onHome && (
        <button type="button" onClick={onHome} title="Home" aria-label="Home" className={btn}>
          <Home className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Home</span>
        </button>
      )}
      <button type="button" onClick={logout} title="Log out" aria-label="Log out" className={btn}>
        <LogOut className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Log out</span>
      </button>
    </div>
  );
}
