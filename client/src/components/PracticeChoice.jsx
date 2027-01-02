import ShareRow from "./ShareRow.jsx";
import PromoCard from "./PromoCard.jsx";
import BreakZone from "./BreakZone.jsx";
import logo from "../assets/logo.png";
import InstallAppBanner from "./InstallAppBanner.jsx";
import WatchDemo from "./WatchDemo.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { ArrowLeft, Zap, Map, Sparkles } from "lucide-react";

export default function PracticeChoice({ onQuickPractice, onBuildRoadmap, onOpenAgent }) {
  const { logout } = useAuth();

  return (
    <div className="min-h-screen w-screen relative flex flex-col items-center justify-center text-center px-6 py-20 overflow-hidden bg-base-950">
      <div className="absolute inset-0 bg-aurora pointer-events-none" />

      <button
        onClick={logout}
        title="Log out"
        className="absolute top-4 left-4 sm:top-6 sm:left-6 z-10 flex items-center gap-1.5 text-ink-500 hover:text-ink-100 text-xs font-medium px-3 py-1.5 rounded-lg border border-base-700 hover:border-base-600 bg-base-900/40 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2} /> Log out
      </button>

      <div className="relative z-10 flex flex-col items-center max-w-md w-full">
        <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-glow mb-5 animate-floatSlow">
          <img src={logo} alt="LevelUp" className="w-full h-full object-contain" />
        </div>

        <h1 className="font-display text-2xl font-bold text-ink-100 mb-2">
          How do you want to start?
        </h1>
        <p className="text-ink-500 text-sm max-w-sm mb-8 leading-relaxed">
          Jump into practice questions, build a day-by-day prep roadmap for
          your target role, or let our AI update your resume.
        </p>

        <div className="w-full flex flex-col gap-4">
          <button
            onClick={onQuickPractice}
            className="w-full text-left rounded-2xl border border-base-600 bg-base-800/60 hover:border-signal-teal/40 hover:bg-base-800 transition-colors px-5 py-4"
          >
            <span className="flex items-center gap-3">
              <span className="w-10 h-10 shrink-0 rounded-xl bg-signal-teal/15 border border-signal-teal/30 flex items-center justify-center">
                <Zap className="w-[18px] h-[18px] text-signal-teal" strokeWidth={2.25} />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block font-display font-semibold text-ink-100 text-sm mb-0.5">
                  Quick practice
                </span>
                <span className="block text-xs text-ink-500 leading-relaxed">
                  Skip setup and start practicing questions right away.
                </span>
              </span>
            </span>
          </button>

          <button
            onClick={onBuildRoadmap}
            className="w-full text-left rounded-2xl border border-base-600 bg-base-800/60 hover:border-brand-500/40 hover:bg-base-800 transition-colors px-5 py-4"
          >
            <span className="flex items-center gap-3">
              <span className="w-10 h-10 shrink-0 rounded-xl bg-brand-gradient shadow-glow flex items-center justify-center">
                <Map className="w-[18px] h-[18px] text-white" strokeWidth={2.25} />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block font-display font-semibold text-ink-100 text-sm mb-0.5">
                  Build my roadmap
                </span>
                <span className="block text-xs text-ink-500 leading-relaxed">
                  Upload your resume and get a personalized, day-by-day prep
                  plan.
                </span>
              </span>
            </span>
          </button>

          {onOpenAgent && (
            <button
              onClick={onOpenAgent}
              className="w-full text-left rounded-2xl border border-accent/30 bg-brand-gradient-soft hover:border-accent/60 hover:bg-base-800 transition-colors px-5 py-4"
            >
              <span className="flex items-center gap-3">
                <span className="w-10 h-10 shrink-0 rounded-xl bg-base-900 border border-accent/40 flex items-center justify-center">
                  <Sparkles className="w-[18px] h-[18px] text-accent-soft" strokeWidth={2.25} />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="flex items-center flex-wrap gap-x-2 gap-y-1 mb-0.5">
                    <span className="font-display font-semibold text-ink-100 text-sm">
                      Update your resume
                    </span>
                    <span className="text-[10px] font-semibold text-accent-soft border border-accent/40 rounded-full px-2 py-0.5">
                      Inbuilt Agentic AI
                    </span>
                  </span>
                  <span className="block text-xs text-ink-500 leading-relaxed">
                    Say what you want changed and it rewrites your resume, then
                    gives you a Word or PDF file to download.
                  </span>
                </span>
              </span>
            </button>
          )}
          <span data-start hidden />
          <BreakZone card />
          <PromoCard onQuickPractice={onQuickPractice} onOpenAgent={onOpenAgent} />
          <ShareRow />
        </div>

        <InstallAppBanner className="w-full mt-6 text-left" />
        <WatchDemo className="w-full mt-3" />

      </div>
    </div>
  );
}
